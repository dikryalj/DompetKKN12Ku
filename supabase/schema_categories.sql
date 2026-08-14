-- ============================================================
-- DompetKKN12Ku — Migration: Tambah Tabel Categories
-- Jalankan di Supabase Dashboard → SQL Editor
-- ============================================================

create table if not exists categories (
  id         bigint generated always as identity primary key,
  name       text not null unique,
  type       text not null check (type in ('income', 'expense', 'both')),
  icon       text not null default 'ph-tag',
  color      text default '#FFE600',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table categories enable row level security;

-- Public access policy (Anon key access for team KKN)
create policy "allow all - categories" on categories
  for all using (true) with check (true);

-- Seed default categories
insert into categories (name, type, icon, color) values
  ('Makanan',    'expense', 'ph-hamburger',        '#FF66C4'),
  ('Tagihan',    'expense', 'ph-lightning',         '#FFE600'),
  ('Transport',  'expense', 'ph-gas-pump',          '#70EEFF'),
  ('Hiburan',    'expense', 'ph-monitor-play',      '#D8B4FE'),
  ('Belanja',    'expense', 'ph-shopping-bag',      '#FF6B35'),
  ('Kesehatan',  'expense', 'ph-first-aid',         '#FF66C4'),
  ('Pendidikan', 'expense', 'ph-graduation-cap',    '#B0FF00'),
  ('Gaji',       'income',  'ph-briefcase',         '#B0FF00'),
  ('Sampingan',  'income',  'ph-paint-brush',       '#FFE600'),
  ('Investasi',  'income',  'ph-chart-line-up',     '#70EEFF'),
  ('Lainnya',    'both',    'ph-dots-three-circle', '#FFE600')
on conflict (name) do nothing;
