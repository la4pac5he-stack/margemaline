-- Harden the private workspace history trigger against search_path hijacking.
-- All database objects referenced by the function are schema-qualified.
create or replace function private.snapshot_user_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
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
