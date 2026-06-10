create table if not exists public.photographer_public_profiles (
  user_id text primary key,
  email text not null unique,
  name text not null default '',
  phone text not null default '',
  linked_creator_id text,
  profile_image_url text not null default '',
  profile_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.set_photographer_public_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists photographer_public_profiles_set_updated_at
on public.photographer_public_profiles;

create trigger photographer_public_profiles_set_updated_at
before update on public.photographer_public_profiles
for each row
execute function public.set_photographer_public_profiles_updated_at();

alter table public.photographer_public_profiles enable row level security;

drop policy if exists "Public can read photographer public profiles" on public.photographer_public_profiles;
create policy "Public can read photographer public profiles"
on public.photographer_public_profiles
for select
using (true);

drop policy if exists "Public can insert photographer public profiles" on public.photographer_public_profiles;
create policy "Authenticated can insert photographer public profiles"
on public.photographer_public_profiles
for insert
to authenticated
with check (true);

drop policy if exists "Public can update photographer public profiles" on public.photographer_public_profiles;
create policy "Authenticated can update photographer public profiles"
on public.photographer_public_profiles
for update
to authenticated
using (true)
with check (true);

grant usage on schema public to anon, authenticated;
grant select on public.photographer_public_profiles to anon, authenticated;
grant insert, update on public.photographer_public_profiles to authenticated;
