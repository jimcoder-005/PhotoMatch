create table if not exists public.job_requests (
  id text primary key,
  client_user_id text not null,
  client_name text not null default 'Client',
  client_image_url text not null default '',
  title text not null default '',
  photography_type text not null default '',
  location_name text not null default '',
  budget_min numeric not null default 0,
  budget_max numeric not null default 0,
  shoot_date text not null default '',
  start_time text not null default '',
  end_time text not null default '',
  duration text not null default '',
  status text not null default 'New',
  service text not null default 'Photography',
  summary text not null default '',
  description text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.set_job_requests_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists job_requests_set_updated_at
on public.job_requests;

create trigger job_requests_set_updated_at
before update on public.job_requests
for each row
execute function public.set_job_requests_updated_at();

alter table public.job_requests enable row level security;

drop policy if exists "Public can read job requests" on public.job_requests;
create policy "Public can read job requests"
on public.job_requests
for select
using (true);

drop policy if exists "Authenticated can insert job requests" on public.job_requests;
create policy "Authenticated can insert job requests"
on public.job_requests
for insert
to authenticated
with check (auth.uid()::text = client_user_id);

grant usage on schema public to anon, authenticated;
grant select on public.job_requests to anon, authenticated;
grant insert on public.job_requests to authenticated;
