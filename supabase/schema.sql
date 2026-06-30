-- ============================================================================
-- PulseBoard — database schema, security & demo data
-- Run this once in your Supabase project:  SQL Editor → New query → paste → Run
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  company    text,
  plan       text not null default 'starter' check (plan in ('starter','growth','scale')),
  mrr        numeric not null default 0,
  status     text not null default 'active'  check (status in ('active','trial','churned')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  amount      numeric not null,
  kind        text not null default 'subscription' check (kind in ('subscription','one_time','refund')),
  status      text not null default 'paid'         check (status in ('paid','pending','failed')),
  created_at  timestamptz not null default now()
);

create table if not exists public.metrics_daily (
  day          date primary key,
  revenue      numeric not null,
  signups      int not null,
  active_users int not null
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- PulseBoard is an internal admin tool: any authenticated (logged-in) user is
-- treated as an admin and may read/write. Anonymous users get nothing.
-- ---------------------------------------------------------------------------
alter table public.customers     enable row level security;
alter table public.transactions  enable row level security;
alter table public.metrics_daily enable row level security;

drop policy if exists "admin all customers"    on public.customers;
drop policy if exists "admin all transactions" on public.transactions;
drop policy if exists "admin all metrics"      on public.metrics_daily;

create policy "admin all customers"    on public.customers     for all to authenticated using (true) with check (true);
create policy "admin all transactions" on public.transactions  for all to authenticated using (true) with check (true);
create policy "admin all metrics"      on public.metrics_daily for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Demo data (safe to re-run: clears first)
-- ---------------------------------------------------------------------------
truncate public.transactions, public.metrics_daily restart identity cascade;
delete from public.customers;

insert into public.customers (name, email, company, plan, mrr, status, created_at) values
  ('Mara Liang',     'mara@globex.com',     'Globex',        'scale',   1490, 'active',  now() - interval '210 days'),
  ('Daniel Okoro',   'dan@initech.io',      'Initech',       'growth',   490, 'active',  now() - interval '180 days'),
  ('Sofia Reyes',    'sofia@lumio.app',     'Lumio',         'growth',   490, 'active',  now() - interval '160 days'),
  ('Liam Novak',     'liam@hooli.com',      'Hooli',         'scale',   1490, 'active',  now() - interval '140 days'),
  ('Aisha Karim',    'aisha@stark.io',      'Stark',         'starter',   49, 'trial',   now() - interval '12 days'),
  ('Noah Bennett',   'noah@wayne.co',       'Wayne Co',      'growth',   490, 'active',  now() - interval '120 days'),
  ('Yuki Tanaka',    'yuki@soylent.jp',     'Soylent',       'starter',   49, 'active',  now() - interval '95 days'),
  ('Omar Haddad',    'omar@umbrella.med',   'Umbrella',      'scale',   1490, 'active',  now() - interval '88 days'),
  ('Elena Petrova',  'elena@acme.dev',      'Acme',          'growth',   490, 'churned', now() - interval '200 days'),
  ('Marcus Cole',    'marcus@pied.io',      'Piper',         'starter',   49, 'trial',   now() - interval '6 days'),
  ('Priya Nair',     'priya@vandelay.com',  'Vandelay',      'growth',   490, 'active',  now() - interval '70 days'),
  ('Tom Fisher',     'tom@dunder.com',      'Dunder',        'starter',   49, 'active',  now() - interval '64 days'),
  ('Lina Brandt',    'lina@cyberdyne.ai',   'Cyberdyne',     'scale',   1490, 'active',  now() - interval '58 days'),
  ('Hugo Martins',   'hugo@tyrell.co',      'Tyrell',        'growth',   490, 'trial',   now() - interval '9 days'),
  ('Nadia Iqbal',    'nadia@oscorp.com',    'Oscorp',        'growth',   490, 'active',  now() - interval '50 days'),
  ('Felix Wagner',   'felix@aperture.sci',  'Aperture',      'starter',   49, 'churned', now() - interval '150 days'),
  ('Grace Lee',      'grace@nakatomi.com',  'Nakatomi',      'scale',   1490, 'active',  now() - interval '44 days'),
  ('Ivan Sokolov',   'ivan@gekko.fin',      'Gekko',         'growth',   490, 'active',  now() - interval '38 days'),
  ('Maya Singh',     'maya@wonka.com',      'Wonka',         'starter',   49, 'trial',   now() - interval '4 days'),
  ('Leo Schmidt',    'leo@bluth.co',        'Bluth Co',      'growth',   490, 'active',  now() - interval '30 days');

-- Transactions: a few per customer over the last 30 days
insert into public.transactions (customer_id, amount, kind, status, created_at)
select
  c.id,
  round((case when r.refund then -(c.mrr * 0.5) else c.mrr end)::numeric, 2),
  case when r.refund then 'refund' when r.one_time then 'one_time' else 'subscription' end,
  case when r.s < 0.85 then 'paid' when r.s < 0.95 then 'pending' else 'failed' end,
  now() - (random() * 30 || ' days')::interval
from public.customers c
cross join lateral (
  select g,
         random()        as s,
         random() < 0.08 as refund,
         random() < 0.25 as one_time
  from generate_series(1, 8) g
) r
where c.status <> 'churned' or r.g <= 2;

-- 30 days of headline metrics for the charts
insert into public.metrics_daily (day, revenue, signups, active_users)
select
  d::date,
  round((9000 + random() * 3500 + (29 - (current_date - d::date)) * 90)::numeric, 0),
  (18 + random() * 34)::int,
  (1300 + random() * 500 + (29 - (current_date - d::date)) * 18)::int
from generate_series(current_date - interval '29 days', current_date, interval '1 day') d;

-- ============================================================================
-- LAST STEP (do this in the dashboard, not SQL):
-- Authentication → Users → "Add user" → create an admin login:
--   email: admin@pulseboard.app   password: (your choice)
--   ✅ tick "Auto Confirm User"
-- Then log into PulseBoard with those credentials.
-- (Optional) Authentication → Providers → Email → turn OFF "Confirm email"
-- so future sign-ups don't need email verification.
-- ============================================================================
