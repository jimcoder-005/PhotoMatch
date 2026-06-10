create table if not exists public.portfolio_assets (
  id text primary key,
  owner_user_id text not null,
  data_url text not null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create or replace function public.set_portfolio_assets_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists portfolio_assets_set_updated_at
on public.portfolio_assets;

create trigger portfolio_assets_set_updated_at
before update on public.portfolio_assets
for each row
execute function public.set_portfolio_assets_updated_at();

alter table public.portfolio_assets enable row level security;

drop policy if exists "Public can read portfolio assets" on public.portfolio_assets;
create policy "Public can read portfolio assets"
on public.portfolio_assets
for select
using (true);

drop policy if exists "Authenticated photographers can insert portfolio assets" on public.portfolio_assets;
create policy "Authenticated photographers can insert portfolio assets"
on public.portfolio_assets
for insert
to authenticated
with check (auth.uid()::text = owner_user_id);

drop policy if exists "Authenticated photographers can update portfolio assets" on public.portfolio_assets;
create policy "Authenticated photographers can update portfolio assets"
on public.portfolio_assets
for update
to authenticated
using (auth.uid()::text = owner_user_id)
with check (auth.uid()::text = owner_user_id);

drop policy if exists "Authenticated photographers can delete portfolio assets" on public.portfolio_assets;
create policy "Authenticated photographers can delete portfolio assets"
on public.portfolio_assets
for delete
to authenticated
using (auth.uid()::text = owner_user_id);

grant usage on schema public to anon, authenticated;
grant select on public.portfolio_assets to anon, authenticated;
grant insert, update, delete on public.portfolio_assets to authenticated;
