-- Database Schema for DompetKKN12Ku
-- Supabase Postgres Migration Script

create table transactions (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  transaction_date timestamptz not null default now(),
  icon text,
  note text default '',
  created_at timestamptz not null default now()
);

create table budgets (
  id bigint generated always as identity primary key,
  category text not null unique,
  "limit" numeric not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table transactions enable row level security;
alter table budgets enable row level security;

-- Public access policies for team KKN usage (Anon key access)
create policy "allow all - transactions" on transactions
  for all using (true) with check (true);

create policy "allow all - budgets" on budgets
  for all using (true) with check (true);

-- Seed initial transactions matching HTML source
insert into transactions (title, category, type, amount, icon, note) values
  ('Makan Siang Nasi Padang', 'Makanan', 'expense', 35000, 'ph-hamburger', ''),
  ('Gaji Bulanan Utama', 'Gaji', 'income', 18500000, 'ph-briefcase', ''),
  ('Kopi Susu Espresso', 'Makanan', 'expense', 28000, 'ph-coffee', ''),
  ('Token Listrik & Air', 'Tagihan', 'expense', 350000, 'ph-lightning', ''),
  ('Freelance Mobile App Design', 'Sampingan', 'income', 6000000, 'ph-paint-brush', ''),
  ('Langganan Streaming Movie', 'Hiburan', 'expense', 150000, 'ph-monitor-play', ''),
  ('Bensin & Tol', 'Transport', 'expense', 120000, 'ph-gas-pump', '');

-- Seed initial budgets matching HTML source
insert into budgets (category, "limit") values
  ('Makanan', 1500000),
  ('Tagihan', 1000000),
  ('Transport', 500000),
  ('Hiburan', 300000);
