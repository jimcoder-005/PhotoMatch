create extension if not exists pgcrypto;

create table if not exists public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  photographer_id text not null,
  image_url text not null,
  image_path text not null unique,
  event_type text not null,
  title text not null default '',
  caption text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists portfolio_images_photographer_idx
  on public.portfolio_images (photographer_id);

create index if not exists portfolio_images_event_idx
  on public.portfolio_images (event_type);

create index if not exists portfolio_images_display_order_idx
  on public.portfolio_images (photographer_id, event_type, display_order, created_at);

alter table public.portfolio_images enable row level security;

drop policy if exists "Public can read portfolio images" on public.portfolio_images;
create policy "Public can read portfolio images"
on public.portfolio_images
for select
using (true);

drop policy if exists "Photographers can insert their own portfolio images" on public.portfolio_images;
create policy "Photographers can insert their own portfolio images"
on public.portfolio_images
for insert
to authenticated
with check (auth.uid()::text = photographer_id);

drop policy if exists "Photographers can update their own portfolio images" on public.portfolio_images;
create policy "Photographers can update their own portfolio images"
on public.portfolio_images
for update
to authenticated
using (auth.uid()::text = photographer_id)
with check (auth.uid()::text = photographer_id);

drop policy if exists "Photographers can delete their own portfolio images" on public.portfolio_images;
create policy "Photographers can delete their own portfolio images"
on public.portfolio_images
for delete
to authenticated
using (auth.uid()::text = photographer_id);

grant usage on schema public to anon, authenticated;
grant select on public.portfolio_images to anon, authenticated;
grant insert, update, delete on public.portfolio_images to authenticated;

insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update
set public = excluded.public;

drop policy if exists "Public can read portfolio image files" on storage.objects;
create policy "Public can read portfolio image files"
on storage.objects
for select
using (bucket_id = 'portfolio-images');

drop policy if exists "Photographers can upload their own portfolio image files" on storage.objects;
create policy "Photographers can upload their own portfolio image files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'portfolio-images'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "Photographers can update their own portfolio image files" on storage.objects;
create policy "Photographers can update their own portfolio image files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'portfolio-images'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'portfolio-images'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "Photographers can delete their own portfolio image files" on storage.objects;
create policy "Photographers can delete their own portfolio image files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'portfolio-images'
  and split_part(name, '/', 1) = auth.uid()::text
);
