import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Liberação automática de acesso a partir dos webhooks da Kiwify.
 *
 * O núcleo fica separado do Supabase (interface KiwifyStore) para ser
 * testável sem banco. A rota em src/app/api/webhooks/kiwify/route.ts
 * injeta a implementação real.
 *
 * Regras (decisão do Gabriel, 15 dez 2026):
 * - order_approved / subscription_renewed: libera até access_until.
 *   Sem conta no site, cria a conta e envia e-mail para definir a senha.
 * - subscription_canceled: mantém o acesso até o fim do período pago.
 * - subscription_late: não estende; vale só o período já pago.
 * - order_refunded / chargeback: remove o acesso na hora.
 * - pix_created / billet_created e demais eventos: ignorados.
 *   Gerar cobrança não é pagamento.
 */

export const KIWIFY_HANDLED_EVENTS = [
  "order_approved",
  "subscription_renewed",
  "subscription_late",
  "subscription_canceled",
  "order_refunded",
  "chargeback",
] as const;

export type KiwifyEventType = (typeof KIWIFY_HANDLED_EVENTS)[number];

export type ProfileAccessUpdate = {
  fullName?: string;
  accessStatus: "approved" | "rejected";
  paymentStatus: "paid" | "pending";
  accessUntil: string | null;
  kiwifySubscriptionId: string | null;
  kiwifyCustomerEmail: string;
};

export interface KiwifyStore {
  /** Reserva o evento; "duplicate" se order_id+evento já foi processado. */
  claimEvent(eventKey: string, orderId: string | null, eventType: string): Promise<"claimed" | "duplicate">;
  completeEvent(eventKey: string): Promise<void>;
  failEvent(eventKey: string): Promise<void>;
  findUserIdByEmail(email: string): Promise<string | null>;
  /** Cria a conta e dispara o e-mail para definir a senha. Retorna o id. */
  inviteUser(email: string, fullName: string): Promise<string>;
  updateProfileAccess(userId: string, update: ProfileAccessUpdate): Promise<void>;
}

export type KiwifyWebhookResult =
  | { status: "processed"; eventType: string; createdAccount: boolean }
  | { status: "duplicate"; eventType: string }
  | { status: "ignored"; eventType: string; reason: string };

/** HMAC-SHA1 do corpo cru, chave = token do webhook (query `signature`). */
export function isValidKiwifySignature(
  rawBody: string,
  signature: string | null,
  token: string,
): boolean {
  if (!signature || !token) return false;
  const expected = createHmac("sha1", token).update(rawBody, "utf8").digest("hex");
  const received = signature.trim().toLowerCase();
  if (received.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** access_until pode vir ISO ou "YYYY-MM-DD HH:mm" (horário de Brasília). */
export function parseAccessUntil(value: unknown): string | null {
  const raw = asString(value);
  if (!raw) return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(raw)
    ? `${raw.replace(" ", "T")}-03:00`
    : raw;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export type ParsedKiwifyEvent = {
  eventType: string;
  orderId: string | null;
  subscriptionId: string | null;
  productId: string | null;
  email: string | null;
  fullName: string;
  accessUntil: string | null;
  hasAccess: boolean | null;
};

export function parseKiwifyPayload(payload: unknown): ParsedKiwifyEvent {
  const root = asRecord(payload);
  const customer = asRecord(root.Customer ?? root.customer);
  const subscription = asRecord(root.Subscription ?? root.subscription);
  const customerAccess = asRecord(subscription.customer_access);
  const product = asRecord(root.Product ?? root.product);

  return {
    eventType: asString(root.webhook_event_type) ?? "",
    orderId: asString(root.order_id),
    subscriptionId:
      asString(subscription.id) ?? asString(root.subscription_id),
    productId:
      asString(product.product_id) ??
      asString(product.id) ??
      asString(root.product_id),
    email: asString(customer.email)?.toLowerCase() ?? null,
    fullName: asString(customer.full_name) ?? "",
    accessUntil: parseAccessUntil(customerAccess.access_until),
    hasAccess:
      typeof customerAccess.has_access === "boolean"
        ? customerAccess.has_access
        : null,
  };
}

function accessUpdateFor(
  event: ParsedKiwifyEvent,
  now: Date,
): ProfileAccessUpdate | null {
  const base = {
    kiwifySubscriptionId: event.subscriptionId,
    kiwifyCustomerEmail: event.email ?? "",
    ...(event.fullName ? { fullName: event.fullName } : {}),
  };

  switch (event.eventType as KiwifyEventType) {
    case "order_approved":
    case "subscription_renewed":
      return {
        ...base,
        accessStatus: "approved",
        paymentStatus: "paid",
        accessUntil: event.accessUntil,
      };
    case "subscription_canceled":
    case "subscription_late": {
      // Não estende nem corta antes da hora: vale o período já pago.
      const stillPaid =
        event.accessUntil !== null &&
        new Date(event.accessUntil).getTime() > now.getTime() &&
        event.hasAccess !== false;
      return {
        ...base,
        accessStatus: "approved",
        paymentStatus: stillPaid ? "paid" : "pending",
        accessUntil: event.accessUntil,
      };
    }
    case "order_refunded":
    case "chargeback":
      return {
        ...base,
        accessStatus: "rejected",
        paymentStatus: "pending",
        accessUntil: now.toISOString(),
      };
    default:
      return null;
  }
}

export async function processKiwifyWebhook(
  payload: unknown,
  store: KiwifyStore,
  options: { expectedProductId?: string | null; now?: Date } = {},
): Promise<KiwifyWebhookResult> {
  const event = parseKiwifyPayload(payload);
  const now = options.now ?? new Date();

  if (!KIWIFY_HANDLED_EVENTS.includes(event.eventType as KiwifyEventType)) {
    return {
      status: "ignored",
      eventType: event.eventType || "unknown",
      reason: "evento não libera nem remove acesso",
    };
  }
  if (
    options.expectedProductId &&
    event.productId &&
    event.productId !== options.expectedProductId
  ) {
    return { status: "ignored", eventType: event.eventType, reason: "outro produto" };
  }
  if (!event.email) {
    return { status: "ignored", eventType: event.eventType, reason: "sem e-mail do comprador" };
  }

  const eventKey = `${event.orderId ?? event.subscriptionId ?? event.email}:${event.eventType}`;
  const claim = await store.claimEvent(eventKey, event.orderId, event.eventType);
  if (claim === "duplicate") {
    return { status: "duplicate", eventType: event.eventType };
  }

  try {
    const update = accessUpdateFor(event, now);
    if (!update) throw new Error(`Evento sem regra de acesso: ${event.eventType}`);

    let userId = await store.findUserIdByEmail(event.email);
    let createdAccount = false;
    if (!userId) {
      // Só cria conta (e manda e-mail de senha) para quem pagou.
      // Reembolso/chargeback de quem nunca teve conta não cria nada.
      if (update.paymentStatus !== "paid") {
        await store.completeEvent(eventKey);
        return { status: "processed", eventType: event.eventType, createdAccount: false };
      }
      userId = await store.inviteUser(event.email, event.fullName);
      createdAccount = true;
    }

    await store.updateProfileAccess(userId, update);
    await store.completeEvent(eventKey);
    return { status: "processed", eventType: event.eventType, createdAccount };
  } catch (error) {
    await store.failEvent(eventKey).catch(() => undefined);
    throw error;
  }
}
