# Liberação automática de acesso (webhook da Kiwify)

Quem compra na Kiwify tem o acesso liberado sozinho, sem aprovação manual.
Sem conta no site, a conta é criada e a pessoa recebe e-mail para definir a
senha (mesmo convite usado pelo admin em `src/app/api/admin/users/route.ts`).

## Como funciona

- Rota: `POST /api/webhooks/kiwify`
  (`src/app/api/webhooks/kiwify/route.ts`, núcleo testável em
  `src/lib/kiwify/webhook.ts`).
- Segurança: valida o HMAC-SHA1 do corpo cru com `KIWIFY_WEBHOOK_TOKEN`
  (a Kiwify manda a assinatura no parâmetro `signature` da URL).
- Idempotência: cada `order_id + webhook_event_type` é gravado em
  `kiwify_webhook_events`; reenvio não libera duas vezes. Evento que
  falhou pode ser reprocessado no reenvio da Kiwify.
- Regras de acesso em `public.profiles`
  (`access_status`, `payment_status`, `access_until`):
  - `order_approved` / `subscription_renewed`: aprovado + pago até
    `Subscription.customer_access.access_until`.
  - `subscription_canceled` / `subscription_late`: mantém até o fim do
    período já pago, sem estender.
  - `order_refunded` / `chargeback`: remove o acesso na hora.
  - `pix_created` / `billet_created` e outros: ignorados.
- `has_prompt_access()` (RLS) respeita `access_until`; nulo mantém o
  comportamento das contas liberadas manualmente.

## Antes do deploy

1. Aplicar a migração `supabase/migrations/202612150001_kiwify_webhook.sql`
   no Supabase (SQL Editor ou CLI).
2. Configurar na Vercel (só os nomes; valores fora do código e do chat):
   - `KIWIFY_WEBHOOK_TOKEN` — token longo e aleatório, o mesmo que será
     cadastrado no webhook da Kiwify.
   - `SUPABASE_SECRET_KEY` (ou `SUPABASE_SERVICE_ROLE_KEY`) — já usada
     pela administração de usuários.
   - `NEXT_PUBLIC_SUPABASE_URL` — já usada pelo site.
   - `NEXT_PUBLIC_SITE_URL` — opcional; base do link do e-mail de senha.
     Sem ela, usa a origem da requisição do webhook.
   - `KIWIFY_PRODUCT_ID` — opcional; se preenchido, eventos de outro
     produto são ignorados.
3. Conferir no Supabase Auth que o e-mail de convite está ativo e que a
   URL de redirecionamento do site está permitida.

## Cadastrar na Kiwify (depois do deploy)

1. Kiwify > Apps > Webhooks > Criar webhook.
2. URL: `https://SEU-DOMINIO/api/webhooks/kiwify`
3. Token: o mesmo valor de `KIWIFY_WEBHOOK_TOKEN`.
4. Produto: NichoPro. Eventos: compra aprovada, assinatura renovada,
   assinatura atrasada, assinatura cancelada, compra reembolsada e
   chargeback.
5. Usar "Testar Webhook" e conferir a resposta e a linha em
   `kiwify_webhook_events`.
6. Compra real de teste no plano mensal: conferir conta criada, e-mail de
   senha recebido e acesso liberado sem intervenção manual; depois simular
   cancelamento/reembolso e conferir a remoção.
