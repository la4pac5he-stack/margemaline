-- MargeMaline cloud workspace backup history
-- Keep the previous 20 versions for each authenticated workspace.
create table if not exists public.user_workspace_backups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  data jsonb not null,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  reason text not null default 'before_change',
  constraint user_workspace_backups_data_is_object check (jsonb_typeof(data) = 'object')
);

create index if not exists user_workspace_backups_user_created_idx
  on public.user_workspace_backups (user_id, created_at desc, id desc);

alter table public.user_workspace_backups enable row level security;
revoke all on table public.user_workspace_backups from anon, authenticated;
grant select on table public.user_workspace_backups to authenticated;

drop policy if exists "Users read their own workspace backup history" on public.user_workspace_backups;
create policy "Users read their own workspace backup history"
  on public.user_workspace_backups for select to authenticated
  using ((select auth.uid()) = user_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.snapshot_user_workspace()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  if auth.uid() is not null and auth.uid() <> old.user_id then
    raise exception 'workspace owner mismatch';
  end if;

  if tg_op = 'UPDATE' and old.data is not distinct from new.data then
    return new;
  end if;

  insert into public.user_workspace_backups
    (user_id, data, source_updated_at, reason)
  values
    (old.user_id, old.data, old.updated_at,
     case when tg_op = 'DELETE' then 'before_delete' else 'before_update' end);

  delete from public.user_workspace_backups
  where user_id = old.user_id
    and id not in (
      select id
      from public.user_workspace_backups
      where user_id = old.user_id
      order by created_at desc, id desc
      offset 20
    );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.snapshot_user_workspace() from public, anon, authenticated;

drop trigger if exists snapshot_workspace_before_change on public.user_workspaces;
create trigger snapshot_workspace_before_change
  before update or delete on public.user_workspaces
  for each row execute function private.snapshot_user_workspace();

comment on table public.user_workspace_backups is
  'Private previous versions of MargeMaline user workspaces; readable only by the authenticated owner.';
