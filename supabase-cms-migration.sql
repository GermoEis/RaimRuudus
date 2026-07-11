-- Räim Ruudus CMS extension
-- Run this file once in Supabase SQL Editor after supabase-setup.sql.

create extension if not exists pgcrypto;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(admin_users.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  public_url text,
  title text,
  alt_text text,
  description text,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image_path text,
  cover_image_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'hidden')),
  published_at timestamptz,
  sort_order integer not null default 0,
  facebook_post_url text,
  show_facebook_embed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  storage_path text not null unique,
  public_url text,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  draft_data jsonb,
  published_data jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists page_sections_sort_order_idx
  on public.page_sections (sort_order, section_key);
create index if not exists gallery_images_public_order_idx
  on public.gallery_images (is_visible, sort_order, created_at desc);
create index if not exists posts_publication_idx
  on public.posts (status, published_at desc, sort_order);
create index if not exists post_images_post_order_idx
  on public.post_images (post_id, sort_order);
create index if not exists pages_public_slug_idx
  on public.pages (slug)
  where is_published = true and published_data is not null;

drop trigger if exists page_sections_set_updated_at on public.page_sections;
create trigger page_sections_set_updated_at
before update on public.page_sections
for each row execute function public.set_updated_at();

drop trigger if exists gallery_images_set_updated_at on public.gallery_images;
create trigger gallery_images_set_updated_at
before update on public.gallery_images
for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

drop trigger if exists pages_set_updated_at on public.pages;
create trigger pages_set_updated_at
before update on public.pages
for each row execute function public.set_updated_at();

alter table public.page_sections enable row level security;
alter table public.gallery_images enable row level security;
alter table public.posts enable row level security;
alter table public.post_images enable row level security;
alter table public.pages enable row level security;

drop policy if exists "Public can read visible page sections" on public.page_sections;
create policy "Public can read visible page sections"
  on public.page_sections for select
  using (is_visible or public.is_site_admin());

drop policy if exists "Admins manage page sections" on public.page_sections;
create policy "Admins manage page sections"
  on public.page_sections for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Public can read visible gallery images" on public.gallery_images;
create policy "Public can read visible gallery images"
  on public.gallery_images for select
  using (is_visible or public.is_site_admin());

drop policy if exists "Admins manage gallery images" on public.gallery_images;
create policy "Admins manage gallery images"
  on public.gallery_images for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts for select
  using (
    public.is_site_admin()
    or (
      status = 'published'
      and published_at is not null
      and published_at <= now()
    )
  );

drop policy if exists "Admins manage posts" on public.posts;
create policy "Admins manage posts"
  on public.posts for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Public can read published post images" on public.post_images;
create policy "Public can read published post images"
  on public.post_images for select
  using (
    public.is_site_admin()
    or exists (
      select 1
      from public.posts
      where posts.id = post_images.post_id
        and posts.status = 'published'
        and posts.published_at is not null
        and posts.published_at <= now()
    )
  );

drop policy if exists "Admins manage post images" on public.post_images;
create policy "Admins manage post images"
  on public.post_images for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Public can read published pages" on public.pages;
create policy "Public can read published pages"
  on public.pages for select
  to anon
  using (
    is_published = true and published_data is not null
  );

drop policy if exists "Admins can read pages" on public.pages;
create policy "Admins can read pages"
  on public.pages for select
  to authenticated
  using (public.is_site_admin());

drop policy if exists "Admins manage pages" on public.pages;
create policy "Admins manage pages"
  on public.pages for all
  to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

insert into public.page_sections (section_key, title, sort_order, is_visible)
values
  ('hero', null, 0, true),
  ('about', null, 10, true),
  ('route', null, 20, true),
  ('bar', null, 30, true),
  ('events', null, 40, true),
  ('posts', null, 50, true),
  ('gallery', null, 60, true),
  ('practical', null, 70, true),
  ('lost-found', null, 80, true),
  ('contact', null, 90, true)
on conflict (section_key) do nothing;

insert into public.pages (slug, title, is_published)
values ('home', 'Avaleht', false)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read gallery files" on storage.objects;
create policy "Public can read gallery files"
  on storage.objects for select
  using (bucket_id = 'gallery');

drop policy if exists "Admins can upload gallery files" on storage.objects;
create policy "Admins can upload gallery files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gallery' and public.is_site_admin());

drop policy if exists "Admins can update gallery files" on storage.objects;
create policy "Admins can update gallery files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery' and public.is_site_admin())
  with check (bucket_id = 'gallery' and public.is_site_admin());

drop policy if exists "Admins can delete gallery files" on storage.objects;
create policy "Admins can delete gallery files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery' and public.is_site_admin());

grant select on public.page_sections, public.gallery_images, public.posts, public.post_images to anon, authenticated;
revoke all on public.pages from anon;
grant select (slug, title, published_data, is_published, published_at) on public.pages to anon;
grant select, insert, update, delete on public.pages to authenticated;
grant insert, update, delete on public.page_sections, public.gallery_images, public.posts, public.post_images to authenticated;
