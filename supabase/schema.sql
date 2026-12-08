-- Vault City initial database schema (Supabase/Postgres)
-- Run in the Supabase SQL Editor after creating a project.

create extension if not exists pgcrypto;

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
  name text not null,
  published boolean not null default false,
  content jsonb not null default '{}'::jsonb,
  shipping jsonb not null default '{"shipFlat":8,"freeOver":150}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  store_id uuid not null references public.stores(id) on delete cascade,
  n text not null,
  b text not null default 'Independent',
  t text not null default '',
  c text not null default 'Other',
  cond text not null default 'Pre-owned',
  p numeric(10,2) not null check (p > 0),
  was numeric(10,2) check (was is null or was > 0),
  img text not null default '',
  sizes jsonb not null default '[{"s":"One size","q":1}]'::jsonb,
  color text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stores_owner_idx on public.stores(owner_id);
create index if not exists products_store_published_idx on public.products(store_id, published, created_at desc);

alter table public.stores enable row level security;
alter table public.products enable row level security;

-- Public catalog reads only published stores and products.
drop policy if exists "Public can read published stores" on public.stores;
create policy "Public can read published stores" on public.stores
  for select using (published = true);

drop policy if exists "Owners manage their stores" on public.stores;
create policy "Owners manage their stores" on public.stores
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products" on public.products
  for select using (
    published = true and exists (
      select 1 from public.stores s where s.id = store_id and s.published = true
    )
  );

drop policy if exists "Owners manage their products" on public.products;
create policy "Owners manage their products" on public.products
  for all using (
    exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
  );

-- The API uses the service role only on the server, after validating the caller's
-- Supabase access token and confirming store ownership. Never expose that key.
