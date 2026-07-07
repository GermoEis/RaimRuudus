-- Räim Ruudus dynamic content setup
-- Run this in Supabase SQL Editor.

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.site_content enable row level security;

drop policy if exists "Admin users can read themselves" on public.admin_users;
create policy "Admin users can read themselves"
  on public.admin_users
  for select
  to authenticated
  using (email = auth.jwt() ->> 'email');

drop policy if exists "Anyone can read site content" on public.site_content;
create policy "Anyone can read site content"
  on public.site_content
  for select
  using (true);

drop policy if exists "Admins can insert site content" on public.site_content;
create policy "Admins can insert site content"
  on public.site_content
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.admin_users
      where admin_users.email = auth.jwt() ->> 'email'
    )
  );

drop policy if exists "Admins can update site content" on public.site_content;
create policy "Admins can update site content"
  on public.site_content
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.admin_users
      where admin_users.email = auth.jwt() ->> 'email'
    )
  )
  with check (
    exists (
      select 1
      from public.admin_users
      where admin_users.email = auth.jwt() ->> 'email'
    )
  );

insert into public.admin_users (email)
values ('germoeismann1@gmail.com')
on conflict (email) do nothing;
