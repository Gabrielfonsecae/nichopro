-- Coleções de Feed: conjuntos de prompts que harmonizam o feed do Instagram.
-- Cada coleção tem nome escolhido pelo admin e vários prompt cards, na ordem
-- definida em feed_collection_prompts.sort_order.

create table if not exists public.feed_collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  cover_image_url text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.feed_collection_prompts (
  collection_id uuid not null references public.feed_collections (id) on delete cascade,
  prompt_id uuid not null references public.prompts (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_id, prompt_id)
);

create index if not exists feed_collections_sort_idx
  on public.feed_collections (sort_order, created_at);
create index if not exists feed_collection_prompts_prompt_id_idx
  on public.feed_collection_prompts (prompt_id);
create index if not exists feed_collection_prompts_order_idx
  on public.feed_collection_prompts (collection_id, sort_order);

alter table public.feed_collections enable row level security;
alter table public.feed_collection_prompts enable row level security;

revoke all on table public.feed_collections from public, anon, authenticated;
revoke all on table public.feed_collection_prompts from public, anon, authenticated;
grant select, insert, update, delete on public.feed_collections to authenticated;
grant select, insert, update, delete on public.feed_collection_prompts to authenticated;

-- Leitura: quem tem acesso aos prompts vê as coleções publicadas;
-- o admin vê todas, inclusive as não publicadas.
drop policy if exists "Approved users read published feed collections" on public.feed_collections;
create policy "Approved users read published feed collections"
on public.feed_collections for select to authenticated
using (
  (select public.is_admin())
  or (
    is_published
    and (select public.has_prompt_access())
  )
);

drop policy if exists "Admins manage feed collections" on public.feed_collections;
create policy "Admins manage feed collections"
on public.feed_collections for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Itens da coleção seguem a visibilidade da coleção pai.
drop policy if exists "Approved users read feed collection prompts" on public.feed_collection_prompts;
create policy "Approved users read feed collection prompts"
on public.feed_collection_prompts for select to authenticated
using (
  (select public.is_admin())
  or (
    (select public.has_prompt_access())
    and exists (
      select 1
      from public.feed_collections
      where id = collection_id
        and is_published
    )
  )
);

drop policy if exists "Admins manage feed collection prompts" on public.feed_collection_prompts;
create policy "Admins manage feed collection prompts"
on public.feed_collection_prompts for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
