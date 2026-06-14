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

create or replace function public.verify_legacy_login(login_email text, login_password text)
returns setof public.app_users
language sql
security definer
set search_path = public
as $$
  select *
  from public.app_users
  where lower(email) = lower(coalesce(login_email, ''))
    and coalesce(user_data->>'password', '') = coalesce(login_password, '')
  limit 1;
$$;

revoke all on function public.verify_legacy_login(text, text) from public;
grant execute on function public.verify_legacy_login(text, text) to anon, authenticated;

create or replace function public.repair_app_user_identity(
  target_user_id text,
  target_email text,
  target_name text default '',
  target_phone text default ''
)
returns public.app_users
language plpgsql
security definer
set search_path = public
as $$
declare
  repaired_row public.app_users;
  normalized_user_id text := nullif(trim(coalesce(target_user_id, '')), '');
  normalized_email text := lower(nullif(trim(coalesce(target_email, '')), ''));
  normalized_name text := trim(coalesce(target_name, ''));
  normalized_phone text := trim(coalesce(target_phone, ''));
begin
  if normalized_user_id is null or normalized_email is null then
    return null;
  end if;

  update public.app_users
  set
    id = normalized_user_id,
    email = normalized_email,
    name = case when normalized_name <> '' then normalized_name else name end,
    phone = case when normalized_phone <> '' then normalized_phone else phone end,
    profile_image_url = coalesce(profile_image_url, ''),
    user_data = jsonb_set(
      jsonb_set(
        jsonb_set(coalesce(user_data, '{}'::jsonb), '{id}', to_jsonb(normalized_user_id), true),
        '{email}',
        to_jsonb(normalized_email),
        true
      ),
      '{phone}',
      to_jsonb(case when normalized_phone <> '' then normalized_phone else coalesce(user_data->>'phone', phone, '') end),
      true
    ),
    updated_at = timezone('utc'::text, now())
  where lower(email) = normalized_email
    and id <> normalized_user_id
  returning * into repaired_row;

  if repaired_row.id is not null then
    return repaired_row;
  end if;

  select *
  into repaired_row
  from public.app_users
  where id = normalized_user_id
     or lower(email) = normalized_email
  order by case when id = normalized_user_id then 0 else 1 end
  limit 1;

  return repaired_row;
end;
$$;

revoke all on function public.repair_app_user_identity(text, text, text, text) from public;
grant execute on function public.repair_app_user_identity(text, text, text, text) to authenticated;
