-- Liberação automática via webhook da Kiwify (15 dez 2026).
-- profiles ganha a data até quando o acesso pago vale e a referência da
-- assinatura; kiwify_webhook_events guarda cada evento processado para
-- idempotência (order_id + tipo do evento).

alter table public.profiles
  add column if not exists access_until timestamptz,
  add column if not exists kiwify_subscription_id text,
  add column if not exists kiwify_customer_email text;

create index if not exists profiles_kiwify_subscription_idx
  on public.profiles (kiwify_subscription_id);

create table if not exists public.kiwify_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  order_id text,
  event_type text not null,
  status text not null default 'processing'
    check (status in ('processing', 'processed', 'failed')),
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

alter table public.kiwify_webhook_events enable row level security;

-- Sem políticas para anon/authenticated: só o servidor (service_role)
-- lê e escreve os eventos do webhook.
revoke all on table public.kiwify_webhook_events from public, anon, authenticated;
grant all on table public.kiwify_webhook_events to service_role;

-- Acesso aos prompts passa a respeitar a data paga. access_until nulo
-- mantém o comportamento atual (contas liberadas manualmente sem prazo).
create or replace function public.has_prompt_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'user'
      and access_status = 'approved'
      and payment_status = 'paid'
      and (access_until is null or access_until > now())
  );
$$;
