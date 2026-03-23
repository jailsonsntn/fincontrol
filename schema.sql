-- ============================================================
-- SCHEMA - Sistema de Controle Financeiro
-- Execute este SQL no Supabase SQL Editor
-- ============================================================

-- ── Tabela de perfis (estende auth.users) ──────────────────
create table if not exists public.profiles (
  id        uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email     text,
  created_at timestamptz default now()
);

-- ── Categorias ─────────────────────────────────────────────
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  name       text not null,
  color      text not null default '#6b7280',
  icon       text not null default '📁',
  type       text not null default 'both' check (type in ('income', 'expense', 'both')),
  created_at timestamptz default now()
);

-- ── Transações ─────────────────────────────────────────────
create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  description text not null,
  amount      numeric(15,2) not null,
  type        text not null check (type in ('income', 'expense')),
  category_id   uuid references public.categories(id) on delete set null,
  date          date not null,
  notes         text,
  payment_method text not null default 'dinheiro'
                  check (payment_method in ('dinheiro','pix','debito','credito')),
  paid          boolean not null default false,
  created_at    timestamptz default now()
);

-- ── Cartões de crédito ─────────────────────────────────────
create table if not exists public.cards (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  owner       text not null,
  closing_day smallint not null check (closing_day between 1 and 31),
  due_day     smallint not null check (due_day between 1 and 31),
  color       text not null default '#6366f1',
  "limit"     numeric(15,2),
  created_at  timestamptz default now()
);

-- ── Compras no cartão ──────────────────────────────────────
create table if not exists public.card_purchases (
  id              uuid primary key default gen_random_uuid(),
  card_id         uuid not null references public.cards(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  description     text not null,
  total_amount    numeric(15,2) not null,
  installments    smallint not null default 1,
  purchase_date   date not null,
  category_label  text,
  notes           text,
  created_at      timestamptz default now()
);

-- ── Row Level Security ─────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.categories     enable row level security;
alter table public.transactions   enable row level security;
alter table public.cards          enable row level security;
alter table public.card_purchases enable row level security;

-- Policies: profiles
create policy "Ver próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Atualizar próprio perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- Policies: categories
create policy "Gerenciar próprias categorias"
  on public.categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policies: transactions
create policy "Gerenciar próprias transações"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policies: cards
create policy "Gerenciar próprios cartões"
  on public.cards for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Policies: card_purchases
create policy "Gerenciar próprias compras de cartão"
  on public.card_purchases for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Trigger: criar perfil automaticamente ao cadastrar ─────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$;

-- Remove trigger antigo se existir
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- FIM DO SCHEMA

-- ── Migration: adicionar payment_method nas transações ──────
-- Execute se a tabela já existia sem essa coluna:
alter table public.transactions
  add column if not exists payment_method text not null default 'dinheiro'
    check (payment_method in ('dinheiro','pix','debito','credito'));
-- ============================================================
