-- Durable per-user and global daily counters for the Magic guide.
-- Run once in the Supabase SQL editor (project oqvqvpvlmmyxivqpaifl).
--
-- The Edge Function works without this table: it then uses an in-memory
-- guard on that isolate, which resets on a cold start and is not shared
-- across regions. Run this script so the daily caps survive cold starts
-- and the global circuit breaker counts every AI call.
--
-- Buckets store only salted hashes (no IP address, no message text).
-- The table is not granted to anon or authenticated. RLS is on with no
-- policies. Only service_role can execute the increment function.
--
-- New tables are not auto-exposed on the Data API (April 2026). This
-- table stays unexposed. The function is called with the service role
-- through POST /rest/v1/rpc/increment_guide_usage.

create table if not exists public.guide_usage (
  bucket text primary key,
  n integer not null default 0 check (n >= 0),
  updated_at timestamptz not null default now()
);

alter table public.guide_usage enable row level security;

revoke all on table public.guide_usage from public, anon, authenticated;

comment on table public.guide_usage is
  'Hashed usage buckets for the Magic guide. No personal data. Service role only.';

create or replace function public.increment_guide_usage(
  p_user_day text,
  p_user_hour text,
  p_global_day text,
  p_max_user_daily integer,
  p_max_user_hourly integer,
  p_max_global integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day integer;
  v_hour integer;
  v_global integer;
begin
  if p_user_day is null or p_user_hour is null or p_global_day is null
     or p_max_user_daily is null or p_max_user_hourly is null or p_max_global is null
     or p_max_user_daily < 1 or p_max_user_hourly < 1 or p_max_global < 1
     or length(p_user_day) > 80 or length(p_user_hour) > 80 or length(p_global_day) > 80
     or p_user_day !~ '^d:[0-9a-f]{32}:[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     or p_user_hour !~ '^h:[0-9a-f]{32}:[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}$'
     or p_global_day !~ '^g:[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  then
    return jsonb_build_object('ok', false, 'reason', 'bad_args');
  end if;

  insert into public.guide_usage (bucket, n) values
    (p_user_day, 0),
    (p_user_hour, 0),
    (p_global_day, 0)
  on conflict (bucket) do nothing;

  perform 1
    from public.guide_usage
    where bucket in (p_user_day, p_user_hour, p_global_day)
    order by bucket
    for update;

  select n into v_day from public.guide_usage where bucket = p_user_day;
  select n into v_hour from public.guide_usage where bucket = p_user_hour;
  select n into v_global from public.guide_usage where bucket = p_global_day;

  if v_day >= p_max_user_daily then
    return jsonb_build_object('ok', true, 'allowed', false, 'reason', 'user_daily', 'remaining', 0);
  end if;
  if v_hour >= p_max_user_hourly then
    return jsonb_build_object('ok', true, 'allowed', false, 'reason', 'user_hourly', 'remaining', greatest(0, p_max_user_daily - v_day));
  end if;
  if v_global >= p_max_global then
    return jsonb_build_object('ok', true, 'allowed', false, 'reason', 'global_daily', 'remaining', greatest(0, p_max_user_daily - v_day));
  end if;

  update public.guide_usage
    set n = n + 1, updated_at = now()
    where bucket in (p_user_day, p_user_hour, p_global_day);

  return jsonb_build_object(
    'ok', true,
    'allowed', true,
    'reason', 'ok',
    'remaining', greatest(0, p_max_user_daily - (v_day + 1))
  );
end;
$$;

revoke all on function public.increment_guide_usage(text, text, text, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.increment_guide_usage(text, text, text, integer, integer, integer)
  to service_role;

notify pgrst, 'reload schema';

-- Optional tidy-up (not required):
-- delete from public.guide_usage where updated_at < now() - interval '3 days';
