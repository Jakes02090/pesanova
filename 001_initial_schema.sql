-- PesaNova initial schema. Run in Supabase SQL Editor or via Supabase migrations.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone_e164 text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  currency text not null default 'USD', balance numeric(24,8) not null default 0 check (balance >= 0),
  is_demo boolean not null default true, created_at timestamptz not null default now(), unique(user_id,currency,is_demo)
);
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check(type in ('deposit','withdrawal','trade_buy','trade_sell','fee')),
  provider text, provider_reference text unique, currency text not null default 'KES', amount numeric(24,8) not null check(amount > 0),
  status text not null default 'pending' check(status in ('pending','processing','completed','failed','cancelled')),
  metadata jsonb not null default '{}', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null, side text not null check(side in ('buy','sell')), order_type text not null default 'market',
  quantity numeric(28,12) not null check(quantity > 0), price numeric(28,12), stop_loss numeric(28,12), take_profit numeric(28,12),
  is_demo boolean not null default true, status text not null default 'pending', exchange_order_id text,
  created_at timestamptz not null default now()
);
create table if not exists public.bot_strategies (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, strategy_type text not null, config jsonb not null default '{}', enabled boolean not null default false,
  is_demo boolean not null default true, created_at timestamptz not null default now()
);
create index if not exists transactions_user_created_idx on public.transactions(user_id,created_at desc);
create index if not exists orders_user_created_idx on public.orders(user_id,created_at desc);
create index if not exists bots_user_idx on public.bot_strategies(user_id);

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.orders enable row level security;
alter table public.bot_strategies enable row level security;
create policy "profiles select own" on public.profiles for select using (auth.uid()=id);
create policy "profiles update own" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
create policy "wallets read own" on public.wallets for select using (auth.uid()=user_id);
create policy "transactions read own" on public.transactions for select using (auth.uid()=user_id);
create policy "orders manage own" on public.orders for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "bots manage own" on public.bot_strategies for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
-- Financial ledger mutations must be performed only by trusted server functions using service role credentials.

-- Automatically provision a basic profile for each newly registered user.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name',''));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
