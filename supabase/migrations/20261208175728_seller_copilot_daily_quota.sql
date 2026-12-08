create table if not exists public.seller_copilot_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default (now() at time zone 'utc')::date,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

alter table public.seller_copilot_usage enable row level security;
revoke all on table public.seller_copilot_usage from public, anon, authenticated;
grant all on table public.seller_copilot_usage to service_role;

create or replace function public.consume_seller_copilot_quota(p_user_id uuid, p_daily_limit integer)
returns table(allowed boolean, used integer, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_date date := (now() at time zone 'utc')::date;
begin
  if p_user_id is null or p_daily_limit < 1 or p_daily_limit > 1000 then
    raise exception 'Invalid quota parameters';
  end if;

  insert into public.seller_copilot_usage(user_id, usage_date, request_count)
  values (p_user_id, v_date, 1)
  on conflict (user_id, usage_date)
  do update set request_count = public.seller_copilot_usage.request_count + 1,
                updated_at = now()
  where public.seller_copilot_usage.request_count < p_daily_limit
  returning request_count into v_count;

  if v_count is not null then
    return query select true, v_count, greatest(0, p_daily_limit - v_count);
  else
    select u.request_count into v_count
    from public.seller_copilot_usage as u
    where u.user_id = p_user_id and u.usage_date = v_date;
    return query select false, coalesce(v_count, p_daily_limit), 0;
  end if;
end;
$$;

revoke all on function public.consume_seller_copilot_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_seller_copilot_quota(uuid, integer) to service_role;
