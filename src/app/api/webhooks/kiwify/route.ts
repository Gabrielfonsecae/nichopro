import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  isValidKiwifySignature,
  processKiwifyWebhook,
  type KiwifyStore,
  type ProfileAccessUpdate,
} from "@/lib/kiwify/webhook";

/**
 * Webhook da Kiwify: libera/remove o acesso de quem compra, sem intervenção
 * manual. Cadastrar na Kiwify (Apps > Webhooks) a URL
 * https://SEU-DOMINIO/api/webhooks/kiwify com o token igual ao valor de
 * KIWIFY_WEBHOOK_TOKEN configurado no servidor (Vercel).
 */

function createSupabaseStore(client: SupabaseClient, request: NextRequest): KiwifyStore {
  return {
    async claimEvent(eventKey, orderId, eventType) {
      const { error } = await client.from("kiwify_webhook_events").insert({
        event_key: eventKey,
        order_id: orderId,
        event_type: eventType,
        status: "processing",
      });
      if (!error) return "claimed";
      if (error.code !== "23505") throw new Error(error.message);

      // Já existe: duplicado, exceto se a tentativa anterior falhou.
      const { data, error: readError } = await client
        .from("kiwify_webhook_events")
        .select("status")
        .eq("event_key", eventKey)
        .maybeSingle();
      if (readError) throw new Error(readError.message);
      if (data?.status !== "failed") return "duplicate";

      const { error: retryError } = await client
        .from("kiwify_webhook_events")
        .update({ status: "processing", processed_at: null })
        .eq("event_key", eventKey)
        .eq("status", "failed");
      if (retryError) throw new Error(retryError.message);
      return "claimed";
    },

    async completeEvent(eventKey) {
      const { error } = await client
        .from("kiwify_webhook_events")
        .update({ status: "processed", processed_at: new Date().toISOString() })
        .eq("event_key", eventKey);
      if (error) throw new Error(error.message);
    },

    async failEvent(eventKey) {
      const { error } = await client
        .from("kiwify_webhook_events")
        .update({ status: "failed", processed_at: new Date().toISOString() })
        .eq("event_key", eventKey);
      if (error) throw new Error(error.message);
    },

    async findUserIdByEmail(email) {
      for (let page = 1; ; page += 1) {
        const { data, error } = await client.auth.admin.listUsers({
          page,
          perPage: 1000,
        });
        if (error) throw new Error(error.message);
        const found = data.users.find(
          (user) => user.email?.toLowerCase() === email,
        );
        if (found) return found.id;
        if (data.users.length < 1000) return null;
      }
    },

    async inviteUser(email, fullName) {
      // Mesmo mecanismo do convite manual do admin: cria a conta e envia
      // e-mail para a pessoa definir a senha e entrar na plataforma.
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
      const redirectTo = siteUrl
        ? new URL("/dashboard", siteUrl).toString()
        : new URL("/dashboard", request.url).toString();
      const { data, error } = await client.auth.admin.inviteUserByEmail(email, {
        data: { full_name: fullName },
        redirectTo,
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "Não foi possível criar a conta do comprador.");
      }
      return data.user.id;
    },

    async updateProfileAccess(userId, update: ProfileAccessUpdate) {
      const { error } = await client.from("profiles").upsert(
        {
          id: userId,
          ...(update.fullName ? { full_name: update.fullName } : {}),
          // Sem "role": conta nova nasce 'user' pelo padrão da tabela e
          // um admin que compre com o próprio e-mail não é rebaixado.
          access_status: update.accessStatus,
          payment_status: update.paymentStatus,
          access_until: update.accessUntil,
          kiwify_subscription_id: update.kiwifySubscriptionId,
          kiwify_customer_email: update.kiwifyCustomerEmail,
        },
        { onConflict: "id" },
      );
      if (error) throw new Error(error.message);
    },
  };
}

export async function POST(request: NextRequest) {
  const token = process.env.KIWIFY_WEBHOOK_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Configure KIWIFY_WEBHOOK_TOKEN no ambiente do servidor." },
      { status: 503 },
    );
  }

  const client = getSupabaseAdminClient();
  if (!client) {
    return NextResponse.json(
      { error: "Configure SUPABASE_SECRET_KEY no ambiente do servidor." },
      { status: 503 },
    );
  }

  // Corpo cru antes do parse: a assinatura HMAC-SHA1 é sobre os bytes exatos.
  const rawBody = await request.text();
  const signature = request.nextUrl.searchParams.get("signature");
  if (!isValidKiwifySignature(rawBody, signature, token)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  try {
    const result = await processKiwifyWebhook(
      payload,
      createSupabaseStore(client, request),
      { expectedProductId: process.env.KIWIFY_PRODUCT_ID?.trim() || null },
    );
    return NextResponse.json({ ok: true, ...result });
  } catch {
    // 500 faz a Kiwify reenviar; o evento fica "failed" e pode ser
    // reprocessado no reenvio, sem duplicar acesso.
    return NextResponse.json(
      { error: "Não foi possível processar o evento." },
      { status: 500 },
    );
  }
}
