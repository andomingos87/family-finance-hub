-- Family Finance Hub — schema inicial + RLS por família
-- Aplicar via Supabase CLI ou SQL Editor após revisão.

-- Extensões comuns no Supabase
create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.category_kind as enum ('income', 'expense');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.income_source as enum ('salary', 'freelancer', 'other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.expense_kind as enum ('fixed', 'variable');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.entry_mode as enum ('single', 'recurring', 'installment');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.recurrence_frequency as enum (
    'weekly',
    'biweekly',
    'monthly',
    'quarterly',
    'yearly'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.transaction_kind as enum ('income', 'expense');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.transaction_status as enum ('planned', 'paid', 'received');
exception when duplicate_object then null;
end $$;

-- Tabelas
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Minha família',
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  unique (family_id, user_id)
);

create index if not exists family_members_user_id_idx on public.family_members (user_id);
create index if not exists family_members_family_id_idx on public.family_members (family_id);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  kind public.category_kind not null,
  name text not null,
  parent_id uuid references public.categories (id) on delete set null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Nota: unique com parent nullable — Postgres trata NULLs como distintos; simplificamos com índice parcial no app ou nome único por nível.
drop index if exists categories_family_kind_name_parent_idx;
create unique index if not exists categories_family_kind_name_parent_idx
  on public.categories (family_id, kind, name, (coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid)));

create index if not exists categories_family_id_idx on public.categories (family_id);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  kind public.transaction_kind not null,
  amount numeric(14, 2) not null check (amount > 0),
  description text not null default '',
  competence_date date not null,
  income_source public.income_source,
  expense_kind public.expense_kind,
  entry_mode public.entry_mode not null default 'single',
  recurrence_frequency public.recurrence_frequency,
  recurrence_start_date date,
  recurrence_end_date date,
  installment_total int check (installment_total is null or installment_total > 0),
  installment_index int check (installment_index is null or installment_index > 0),
  installment_group_id uuid,
  recurrence_group_id uuid,
  status public.transaction_status not null default 'planned',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_income_source_ck check (
    (kind = 'income' and income_source is not null and expense_kind is null)
    or (kind = 'expense' and expense_kind is not null and income_source is null)
  )
);

create index if not exists transactions_family_date_idx on public.transactions (family_id, competence_date desc);
create index if not exists transactions_family_kind_idx on public.transactions (family_id, kind);

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  transaction_id uuid not null references public.transactions (id) on delete cascade,
  storage_path text not null,
  mime_type text,
  created_at timestamptz not null default now()
);

create index if not exists attachments_transaction_id_idx on public.attachments (transaction_id);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

-- Helper: famílias do usuário atual
create or replace function public.user_family_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select family_id from public.family_members where user_id = auth.uid();
$$;

-- RLS
alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.attachments enable row level security;

-- families
drop policy if exists families_select_member on public.families;
create policy families_select_member on public.families
  for select using (id in (select public.user_family_ids()));

drop policy if exists families_insert_auth on public.families;
create policy families_insert_auth on public.families
  for insert to authenticated with check (true);

drop policy if exists families_update_member on public.families;
create policy families_update_member on public.families
  for update using (id in (select public.user_family_ids()));

-- family_members
drop policy if exists family_members_select_own on public.family_members;
create policy family_members_select_own on public.family_members
  for select using (
    user_id = auth.uid()
    or family_id in (select public.user_family_ids())
  );

drop policy if exists family_members_insert_self on public.family_members;
create policy family_members_insert_self on public.family_members
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists family_members_delete_self on public.family_members;
create policy family_members_delete_self on public.family_members
  for delete using (user_id = auth.uid());

-- categories
drop policy if exists categories_all_member on public.categories;
create policy categories_all_member on public.categories
  for all using (family_id in (select public.user_family_ids()))
  with check (family_id in (select public.user_family_ids()));

-- transactions
drop policy if exists transactions_all_member on public.transactions;
create policy transactions_all_member on public.transactions
  for all using (family_id in (select public.user_family_ids()))
  with check (family_id in (select public.user_family_ids()));

-- attachments
drop policy if exists attachments_all_member on public.attachments;
create policy attachments_all_member on public.attachments
  for all using (family_id in (select public.user_family_ids()))
  with check (family_id in (select public.user_family_ids()));

-- Storage: bucket com policies (executar no dashboard ou migration storage)
-- Ver docs/data-model.md para nomes de bucket sugeridos.
