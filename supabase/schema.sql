-- SAHOO Ventures: database schema. Run once in Supabase -> SQL Editor.
create extension if not exists pgcrypto;

-- ---------- admins (who may use /admin) ----------
create table if not exists admins (email text primary key);
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- ---------- content ----------
create table if not exists settings (id int primary key default 1 check (id = 1), data jsonb not null default '{}', updated_at timestamptz default now());
insert into settings (id, data) values (1, '{}') on conflict do nothing;

create table if not exists page_seo (path text primary key, title text, description text, og_image text, updated_at timestamptz default now());

create table if not exists projects (
  id uuid primary key default gen_random_uuid(), name text not null, category text not null default '', url text not null default '',
  image_url text not null default '', logo_url text, color text not null default '#B50A14', sort int not null default 0,
  published boolean not null default true, created_at timestamptz default now());

create table if not exists themes (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, subtitle text not null default 'Shopify 2.0 theme',
  customers_label text not null default '', likes int not null default 0, logo_text text not null default '', logo_bg text not null default '#141212',
  logo_fg text not null default '#ffffff', fade text not null default '#F2F2F0', ink text not null default '#141212', preview_image text, demo_url text,
  live_stores jsonb not null default '[]', sort int not null default 0, published boolean not null default true, created_at timestamptz default now());

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(), name text not null, role text not null default '', quote text not null, avatar_url text,
  rating int not null default 5 check (rating between 1 and 5), featured boolean not null default false, sort int not null default 0,
  published boolean not null default true, created_at timestamptz default now());

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, summary text not null default '',
  type text not null default 'Full-time', location text not null default 'Remote (India)', description text not null default '',
  sort int not null default 0, published boolean not null default true, created_at timestamptz default now());

create table if not exists insta_posts (
  id uuid primary key default gen_random_uuid(), image_url text not null, link text not null, caption text not null default '',
  sort int not null default 0, published boolean not null default true, created_at timestamptz default now());

-- private: tokens for connected services (no public read; only admins and the server's service key)
create table if not exists integrations (
  key text primary key, token text, username text, refreshed_at timestamptz, updated_at timestamptz default now());

-- ---------- inbox ----------
create table if not exists leads (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(), name text not null, phone text not null,
  email text, service text, message text, page text, status text not null default 'new' check (status in ('new','contacted','won','lost')), notes text);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(), job_id uuid references jobs(id) on delete set null,
  job_title text, name text not null, email text not null, phone text, portfolio text, resume_path text, message text,
  status text not null default 'new' check (status in ('new','shortlisted','rejected','hired')));

-- ---------- theme likes (public, via API with service key) ----------
create or replace function bump_theme_like(theme_slug text, d int) returns int language sql security definer set search_path = public as $$
  update themes set likes = greatest(0, likes + case when d < 0 then -1 else 1 end) where slug = theme_slug returning likes;
$$;
revoke all on function bump_theme_like(text, int) from public, anon, authenticated;

-- ---------- row level security ----------
alter table admins enable row level security;
alter table settings enable row level security;
alter table page_seo enable row level security;
alter table projects enable row level security;
alter table themes enable row level security;
alter table reviews enable row level security;
alter table jobs enable row level security;
alter table insta_posts enable row level security;
alter table integrations enable row level security;
alter table leads enable row level security;
alter table applications enable row level security;

do $$ declare t text; begin
  foreach t in array array['settings','page_seo'] loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
  end loop;
  foreach t in array array['projects','themes','reviews','jobs','insta_posts'] loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (published or is_admin())', t);
  end loop;
  foreach t in array array['settings','page_seo','projects','themes','reviews','jobs','insta_posts','integrations','leads','applications','admins'] loop
    execute format('drop policy if exists "admin all" on %I', t);
    execute format('create policy "admin all" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

-- ---------- storage ----------
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false) on conflict (id) do nothing;
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for all to authenticated
  using (bucket_id = 'media' and is_admin()) with check (bucket_id = 'media' and is_admin());
drop policy if exists "resumes admin read" on storage.objects;
create policy "resumes admin read" on storage.objects for select to authenticated using (bucket_id = 'resumes' and is_admin());
