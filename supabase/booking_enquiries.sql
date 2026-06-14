create extension if not exists pgcrypto;

create table if not exists public.booking_enquiries (
  id uuid primary key default gen_random_uuid(),
  event_type text not null default '',
  event_date text not null default '',
  location text not null default '',
  budget numeric not null default 0,
  hours_needed numeric not null default 0,
  preferred_style text not null default '',
  recommended_package text not null default '',
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  message text not null default '',
  status text not null default 'New',
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.booking_enquiries enable row level security;

drop policy if exists "Public can insert booking enquiries" on public.booking_enquiries;
create policy "Public can insert booking enquiries"
on public.booking_enquiries
for insert
to anon, authenticated
with check (true);

drop policy if exists "Public can read booking enquiries" on public.booking_enquiries;
create policy "Public can read booking enquiries"
on public.booking_enquiries
for select
to anon, authenticated
using (true);

drop policy if exists "Public can update booking enquiries" on public.booking_enquiries;
create policy "Public can update booking enquiries"
on public.booking_enquiries
for update
to anon, authenticated
using (true)
with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.booking_enquiries to anon, authenticated;
