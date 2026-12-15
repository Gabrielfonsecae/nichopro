import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  isValidKiwifySignature,
  processKiwifyWebhook,
  type KiwifyStore,
  type ProfileAccessUpdate,
} from "./webhook";

const NOW = new Date("2026-12-15T12:00:00.000Z");
const ACCESS_UNTIL = "2027-01-15T12:00:00.000Z";

function payload(eventType: string, overrides: Record<string, unknown> = {}) {
  return {
    webhook_event_type: eventType,
    order_id: "order-1",
    order_status: "paid",
    Customer: { full_name: "Cliente Teste", email: "Cliente@Exemplo.com" },
    Subscription: {
      id: "sub-1",
      customer_access: { has_access: true, access_until: ACCESS_UNTIL },
    },
    ...overrides,
  };
}

function fakeStore(existingUsers: Record<string, string> = {}) {
  const events = new Map<string, string>();
  const updates: Array<{ userId: string; update: ProfileAccessUpdate }> = [];
  const invites: string[] = [];
  const store: KiwifyStore = {
    async claimEvent(eventKey) {
      if (events.has(eventKey) && events.get(eventKey) !== "failed") {
        return "duplicate";
      }
      events.set(eventKey, "processing");
      return "claimed";
    },
    async completeEvent(eventKey) {
      events.set(eventKey, "processed");
    },
    async failEvent(eventKey) {
      events.set(eventKey, "failed");
    },
    async findUserIdByEmail(email) {
      return existingUsers[email] ?? null;
    },
    async inviteUser(email) {
      invites.push(email);
      return "new-user-id";
    },
    async updateProfileAccess(userId, update) {
      updates.push({ userId, update });
    },
  };
  return { store, updates, invites, events };
}

describe("assinatura do webhook da Kiwify", () => {
  it("aceita HMAC-SHA1 do corpo cru e recusa assinatura inválida", () => {
    const body = JSON.stringify(payload("order_approved"));
    const signature = createHmac("sha1", "token-secreto")
      .update(body, "utf8")
      .digest("hex");
    expect(isValidKiwifySignature(body, signature, "token-secreto")).toBe(true);
    expect(isValidKiwifySignature(body, "0".repeat(40), "token-secreto")).toBe(false);
    expect(isValidKiwifySignature(body, null, "token-secreto")).toBe(false);
    expect(isValidKiwifySignature(`${body} `, signature, "token-secreto")).toBe(false);
  });
});

describe("processKiwifyWebhook", () => {
  it("compra aprovada cria a conta, convida por e-mail e libera até access_until", async () => {
    const { store, updates, invites } = fakeStore();
    const result = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
    });
    expect(result).toEqual({
      status: "processed",
      eventType: "order_approved",
      createdAccount: true,
    });
    expect(invites).toEqual(["cliente@exemplo.com"]);
    expect(updates).toHaveLength(1);
    expect(updates[0].userId).toBe("new-user-id");
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      accessUntil: ACCESS_UNTIL,
      kiwifySubscriptionId: "sub-1",
    });
  });

  it("compra aprovada de quem já tem conta só libera, sem convite novo", async () => {
    const { store, updates, invites } = fakeStore({
      "cliente@exemplo.com": "user-9",
    });
    const result = await processKiwifyWebhook(
      payload("subscription_renewed"),
      store,
      { now: NOW },
    );
    expect(result.status).toBe("processed");
    expect(invites).toEqual([]);
    expect(updates[0].userId).toBe("user-9");
    expect(updates[0].update.paymentStatus).toBe("paid");
  });

  it("reembolso e chargeback removem o acesso na hora", async () => {
    for (const eventType of ["order_refunded", "chargeback"]) {
      const { store, updates } = fakeStore({ "cliente@exemplo.com": "user-9" });
      await processKiwifyWebhook(payload(eventType), store, { now: NOW });
      expect(updates[0].update).toMatchObject({
        accessStatus: "rejected",
        paymentStatus: "pending",
        accessUntil: NOW.toISOString(),
      });
    }
  });

  it("cancelamento mantém o acesso até o fim do período pago", async () => {
    const { store, updates } = fakeStore({ "cliente@exemplo.com": "user-9" });
    await processKiwifyWebhook(payload("subscription_canceled"), store, {
      now: NOW,
    });
    expect(updates[0].update).toMatchObject({
      accessStatus: "approved",
      paymentStatus: "paid",
      accessUntil: ACCESS_UNTIL,
    });
  });

  it("evento duplicado não libera duas vezes", async () => {
    const { store, updates, invites } = fakeStore();
    await processKiwifyWebhook(payload("order_approved"), store, { now: NOW });
    const second = await processKiwifyWebhook(payload("order_approved"), store, {
      now: NOW,
    });
    expect(second.status).toBe("duplicate");
    expect(updates).toHaveLength(1);
    expect(invites).toHaveLength(1);
  });

  it("Pix/boleto gerado não libera nem cria conta", async () => {
    const { store, updates, invites } = fakeStore();
    for (const eventType of ["pix_created", "billet_created"]) {
      const result = await processKiwifyWebhook(payload(eventType), store, {
        now: NOW,
      });
      expect(result.status).toBe("ignored");
    }
    expect(updates).toEqual([]);
    expect(invites).toEqual([]);
  });
});
