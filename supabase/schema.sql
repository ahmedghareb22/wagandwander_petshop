-- Wag & Wander — Supabase schema, RLS policies, and Storage bucket setup.
-- Paste this entire file into the Supabase Dashboard -> SQL Editor -> Run.
--
-- IMPORTANT: Replace every occurrence of 'YOUR_ADMIN_EMAIL@example.com' below
-- with the exact email address of the single admin user you create in
-- Supabase Dashboard -> Authentication -> Users (with sign-ups disabled).

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.site_settings (
  id int primary key check (id = 1),
  offer jsonb not null,
  contact jsonb not null,
  hero jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sort_order int not null default 0,
  active bool not null default true,
  name text not null,
  price numeric not null default 0,
  unit text not null default '',
  items text[] not null default '{}'
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sort_order int not null default 0,
  active bool not null default true,
  name text not null,
  slug text not null unique,
  category text not null check (category in ('food', 'toys', 'care', 'wear')),
  price numeric not null default 0,
  description text not null default '',
  bullets text[] not null default '{}' check (cardinality(bullets) <= 4),
  variants jsonb not null default '[]'::jsonb,
  art text check (
    art is null or art in (
      'pouch', 'bone', 'rope', 'ball', 'bottle',
      'brush', 'jar', 'bandana', 'sweater', 'bow'
    )
  ),
  image_url text
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sort_order int not null default 0,
  active bool not null default true,
  image_url text not null,
  caption text not null default '',
  alt text not null default ''
);

-- ============================================================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.products enable row level security;
alter table public.gallery enable row level security;

-- Public read access (anon + authenticated)
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read services" on public.services;
create policy "Public read services"
  on public.services for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read gallery" on public.gallery;
create policy "Public read gallery"
  on public.gallery for select
  to anon, authenticated
  using (true);

-- Admin-only write access (INSERT / UPDATE / DELETE)
-- Replace 'YOUR_ADMIN_EMAIL@example.com' in all policies below:

drop policy if exists "Admin insert site_settings" on public.site_settings;
create policy "Admin insert site_settings"
  on public.site_settings for insert
  to authenticated
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin update site_settings" on public.site_settings;
create policy "Admin update site_settings"
  on public.site_settings for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin delete site_settings" on public.site_settings;
create policy "Admin delete site_settings"
  on public.site_settings for delete
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin insert services" on public.services;
create policy "Admin insert services"
  on public.services for insert
  to authenticated
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin update services" on public.services;
create policy "Admin update services"
  on public.services for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin delete services" on public.services;
create policy "Admin delete services"
  on public.services for delete
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin insert products" on public.products;
create policy "Admin insert products"
  on public.products for insert
  to authenticated
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin update products" on public.products;
create policy "Admin update products"
  on public.products for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin delete products" on public.products;
create policy "Admin delete products"
  on public.products for delete
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin insert gallery" on public.gallery;
create policy "Admin insert gallery"
  on public.gallery for insert
  to authenticated
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin update gallery" on public.gallery;
create policy "Admin update gallery"
  on public.gallery for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

drop policy if exists "Admin delete gallery" on public.gallery;
create policy "Admin delete gallery"
  on public.gallery for delete
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com'));

-- ============================================================================
-- 3. STORAGE BUCKET ("gallery")
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public read gallery bucket" on storage.objects;
create policy "Public read gallery bucket"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "Admin insert gallery bucket" on storage.objects;
create policy "Admin insert gallery bucket"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'gallery'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com')
  );

drop policy if exists "Admin update gallery bucket" on storage.objects;
create policy "Admin update gallery bucket"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'gallery'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com')
  )
  with check (
    bucket_id = 'gallery'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com')
  );

drop policy if exists "Admin delete gallery bucket" on storage.objects;
create policy "Admin delete gallery bucket"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'gallery'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('YOUR_ADMIN_EMAIL@example.com')
  );
