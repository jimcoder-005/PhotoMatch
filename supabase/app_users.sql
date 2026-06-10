create table if not exists public.app_users (
  id text primary key,
  email text not null unique,
  name text not null default '',
  role text not null default 'client' check (role in ('client', 'photographer')),
  phone text not null default '',
  linked_creator_id text,
  profile_image_url text not null default '',
  user_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.set_app_users_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists app_users_set_updated_at
on public.app_users;

create trigger app_users_set_updated_at
before update on public.app_users
for each row
execute function public.set_app_users_updated_at();

alter table public.app_users enable row level security;

drop policy if exists "Authenticated users can read app users" on public.app_users;
create policy "Authenticated users can read app users"
on public.app_users
for select
to authenticated
using (true);

drop policy if exists "Authenticated users can insert app users" on public.app_users;
create policy "Authenticated users can insert app users"
on public.app_users
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update app users" on public.app_users;
create policy "Authenticated users can update app users"
on public.app_users
for update
to authenticated
using (true)
with check (true);

grant usage on schema public to authenticated;
grant select, insert, update on public.app_users to authenticated;
