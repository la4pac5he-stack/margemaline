-- MargeMaline cloud workspace foundation
-- Each authenticated account can access only its own workspace row.
create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{"products":[],"studies":[],"supplierOffers":[],"sellerProfile":null,"schemaVersion":1}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_workspaces_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint user_workspaces_products_is_array check (jsonb_typeof(data -> 'products') = 'array'),
  constraint user_workspaces_studies_is_array check (jsonb_typeof(data -> 'studies') = 'array'),
  constraint user_workspaces_supplier_offers_is_array check (jsonb_typeof(data -> 'supplierOffers') = 'array'),
  constraint user_workspaces_schema_version_is_number check (jsonb_typeof(data -> 'schemaVersion') = 'number')
);

alter table public.user_workspaces enable row level security;

-- Remove broad defaults, then grant only the operations required by signed-in users.
revoke all on table public.user_workspaces from anon, authenticated;
grant select, insert, update, delete on table public.user_workspaces to authenticated;

drop policy if exists "Users read their own workspace" on public.user_workspaces;
create policy "Users read their own workspace"
  on public.user_workspaces for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users create their own workspace" on public.user_workspaces;
create policy "Users create their own workspace"
  on public.user_workspaces for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own workspace" on public.user_workspaces;
create policy "Users update their own workspace"
  on public.user_workspaces for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own workspace" on public.user_workspaces;
create policy "Users delete their own workspace"
  on public.user_workspaces for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_user_workspaces_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_workspaces_updated_at on public.user_workspaces;
create trigger user_workspaces_updated_at
  before update on public.user_workspaces
  for each row execute function public.set_user_workspaces_updated_at();

comment on table public.user_workspaces is
  'Private MargeMaline cloud backup. Access is restricted to the authenticated owner by RLS.';
