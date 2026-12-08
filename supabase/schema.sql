-- PennyPilot database setup
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- It is safe to run more than once.

-- 1. Tables ------------------------------------------------------------------

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type         text not null check (type in ('income', 'expense')),
  amount       numeric(10, 2) not null check (amount > 0),
  category     text not null,
  note         text not null default '' check (char_length(note) <= 100),
  occurred_on  date not null default current_date,
  receipt_path text,
  created_at   timestamptz not null default now()
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, occurred_on desc);

create table if not exists public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category      text not null,
  monthly_limit numeric(10, 2) not null check (monthly_limit > 0),
  created_at    timestamptz not null default now(),
  unique (user_id, category)
);

-- 2. Row Level Security: each user can only touch their own rows --------------

alter table public.transactions enable row level security;
alter table public.budgets      enable row level security;

grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.budgets      to authenticated;

drop policy if exists "transactions: read own"   on public.transactions;
drop policy if exists "transactions: add own"    on public.transactions;
drop policy if exists "transactions: change own" on public.transactions;
drop policy if exists "transactions: delete own" on public.transactions;

create policy "transactions: read own" on public.transactions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "transactions: add own" on public.transactions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "transactions: change own" on public.transactions
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "transactions: delete own" on public.transactions
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "budgets: read own"   on public.budgets;
drop policy if exists "budgets: add own"    on public.budgets;
drop policy if exists "budgets: change own" on public.budgets;
drop policy if exists "budgets: delete own" on public.budgets;

create policy "budgets: read own" on public.budgets
  for select to authenticated using (user_id = (select auth.uid()));
create policy "budgets: add own" on public.budgets
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "budgets: change own" on public.budgets
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "budgets: delete own" on public.budgets
  for delete to authenticated using (user_id = (select auth.uid()));

-- 3. Private storage bucket for receipt photos --------------------------------
-- Files are saved as <user id>/<transaction id>.jpg, so the first folder in the
-- path is always the owner's id.

insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

drop policy if exists "receipts: read own"   on storage.objects;
drop policy if exists "receipts: add own"    on storage.objects;
drop policy if exists "receipts: change own" on storage.objects;
drop policy if exists "receipts: delete own" on storage.objects;

create policy "receipts: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "receipts: add own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "receipts: change own" on storage.objects
  for update to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "receipts: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text);
