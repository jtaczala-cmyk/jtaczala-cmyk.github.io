-- Morning set boss challenges and the pass-on chain. Apply after review. Do not run it from the site.
-- anon may INSERT a challenge and a result. anon may not SELECT, UPDATE or DELETE.
-- A direct reply is read through get_trening_challenge(ids), for ids the caller already knows.
-- Chain length and the team total are read through get_trening_chain(ids).
-- The chain id is the first link. Each later link stores that chain id and the parent link id.
-- Points are computed in the trigger: 25 per finished puzzle, plus up to 20 for a short time.

create table if not exists public.trening_challenges (
  id text primary key,
  puzzle_date date not null,
  lang text not null,
  chain_id text not null,
  parent_id text,
  nickname text not null default '',
  sharer_steps smallint,
  sharer_seconds integer,
  sharer_points integer,
  created_at timestamptz not null default now(),
  constraint trening_challenges_id_chk check (id ~ '^[0-9A-Za-z]{10,12}$'),
  constraint trening_challenges_chain_chk check (chain_id ~ '^[0-9A-Za-z]{10,12}$'),
  constraint trening_challenges_parent_chk check (parent_id is null or parent_id ~ '^[0-9A-Za-z]{10,12}$'),
  constraint trening_challenges_shape_chk check (
    (parent_id is null and chain_id = id)
    or (parent_id is not null and parent_id <> id and chain_id <> id)
  ),
  constraint trening_challenges_lang_chk check (lang in ('no', 'en', 'pl')),
  constraint trening_challenges_nick_chk check (char_length(nickname) <= 16),
  constraint trening_challenges_steps_chk check (sharer_steps is null or sharer_steps between 0 and 4),
  constraint trening_challenges_seconds_chk check (sharer_seconds is null or sharer_seconds between 0 and 86400),
  constraint trening_challenges_points_chk check (sharer_points is null or sharer_points between 0 and 120),
  constraint trening_challenges_result_chk check (
    (sharer_steps is null and sharer_seconds is null)
    or (sharer_steps is not null and sharer_seconds is not null)
  )
);

create index if not exists trening_challenges_chain_idx
  on public.trening_challenges (chain_id, created_at);

create table if not exists public.trening_challenge_results (
  id bigserial primary key,
  challenge_id text not null references public.trening_challenges (id) on delete cascade,
  nickname text not null default '',
  steps smallint not null,
  seconds integer not null,
  created_at timestamptz not null default now(),
  constraint trening_results_nick_chk check (char_length(nickname) <= 16),
  constraint trening_results_steps_chk check (steps between 0 and 4),
  constraint trening_results_seconds_chk check (seconds between 0 and 86400)
);

create index if not exists trening_challenge_results_challenge_idx
  on public.trening_challenge_results (challenge_id, created_at);

alter table public.trening_challenges enable row level security;
alter table public.trening_challenge_results enable row level security;

drop policy if exists trening_challenges_insert on public.trening_challenges;
create policy trening_challenges_insert on public.trening_challenges
  for insert to anon, authenticated
  with check (
    id ~ '^[0-9A-Za-z]{10,12}$'
    and lang in ('no', 'en', 'pl')
    and chain_id ~ '^[0-9A-Za-z]{10,12}$'
    and (parent_id is null or parent_id ~ '^[0-9A-Za-z]{10,12}$')
    and (
      (parent_id is null and chain_id = id)
      or (parent_id is not null and parent_id <> id and chain_id <> id)
    )
    and char_length(nickname) <= 16
    and (sharer_steps is null or sharer_steps between 0 and 4)
    and (sharer_seconds is null or sharer_seconds between 0 and 86400)
    and (sharer_points is null or sharer_points between 0 and 120)
    and (
      (sharer_steps is null and sharer_seconds is null)
      or (sharer_steps is not null and sharer_seconds is not null)
    )
    and puzzle_date between (timezone('Europe/Oslo', now()))::date - 1
                       and (timezone('Europe/Oslo', now()))::date + 1
  );

drop policy if exists trening_results_insert on public.trening_challenge_results;
create policy trening_results_insert on public.trening_challenge_results
  for insert to anon, authenticated
  with check (
    char_length(nickname) <= 16
    and steps between 0 and 4
    and seconds between 0 and 86400
  );

create or replace function public.trening_challenge_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d date;
  n int;
  parent_chain text;
begin
  if tg_table_name = 'trening_challenges' then
    if new.puzzle_date < (timezone('Europe/Oslo', now()))::date - 1
       or new.puzzle_date > (timezone('Europe/Oslo', now()))::date + 1 then
      raise exception 'puzzle date out of range';
    end if;

    new.nickname := left(btrim(regexp_replace(coalesce(new.nickname, ''), '[[:cntrl:]<>&"`\\]', '', 'g')), 16);
    if new.nickname is null then
      new.nickname := '';
    end if;

    if new.sharer_steps is null then
      new.sharer_points := null;
    else
      new.sharer_points := new.sharer_steps * 25;
      if new.sharer_steps > 0 and new.sharer_seconds > 0 then
        new.sharer_points := new.sharer_points + greatest(0, 20 - (new.sharer_seconds / 60));
      end if;
    end if;

    if new.parent_id is null then
      if new.chain_id <> new.id then
        raise exception 'chain root mismatch';
      end if;
    else
      select chain_id into parent_chain from public.trening_challenges where id = new.parent_id;
      if parent_chain is null or parent_chain <> new.chain_id then
        raise exception 'unknown chain';
      end if;
      select count(*) into n from public.trening_challenges where chain_id = new.chain_id;
      if n >= 100 then
        raise exception 'chain is full';
      end if;
    end if;
    return new;
  end if;

  new.nickname := left(btrim(regexp_replace(coalesce(new.nickname, ''), '[[:cntrl:]<>&"`\\]', '', 'g')), 16);
  if new.nickname is null then
    new.nickname := '';
  end if;

  select puzzle_date into d from public.trening_challenges where id = new.challenge_id;
  if d is null then
    raise exception 'unknown challenge';
  end if;
  if d < (timezone('Europe/Oslo', now()))::date - 1
     or d > (timezone('Europe/Oslo', now()))::date + 1 then
    raise exception 'puzzle date out of range';
  end if;

  select count(*) into n from public.trening_challenge_results where challenge_id = new.challenge_id;
  if n >= 50 then
    raise exception 'challenge is full';
  end if;
  return new;
end;
$$;

drop trigger if exists trening_challenges_guard on public.trening_challenges;
create trigger trening_challenges_guard
  before insert on public.trening_challenges
  for each row execute function public.trening_challenge_guard();

drop trigger if exists trening_results_guard on public.trening_challenge_results;
create trigger trening_results_guard
  before insert on public.trening_challenge_results
  for each row execute function public.trening_challenge_guard();

revoke all on table public.trening_challenges from public, anon, authenticated;
revoke all on table public.trening_challenge_results from public, anon, authenticated;
grant insert on table public.trening_challenges to anon, authenticated;
grant insert on table public.trening_challenge_results to anon, authenticated;
grant usage, select on sequence public.trening_challenge_results_id_seq to anon, authenticated;

create or replace function public.get_trening_challenge(ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  clean text[];
begin
  if ids is null then
    return '[]'::jsonb;
  end if;
  select coalesce(array_agg(distinct i), '{}'::text[])
    into clean
  from unnest(ids) as i
  where i ~ '^[0-9A-Za-z]{10,12}$';
  clean := clean[1:50];
  if clean is null or cardinality(clean) = 0 then
    return '[]'::jsonb;
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id,
      'puzzle_date', c.puzzle_date,
      'lang', c.lang,
      'chain_id', c.chain_id,
      'parent_id', c.parent_id,
      'nickname', c.nickname,
      'sharer_steps', c.sharer_steps,
      'sharer_seconds', c.sharer_seconds,
      'sharer_points', c.sharer_points,
      'created_at', c.created_at,
      'results', coalesce((
        select jsonb_agg(jsonb_build_object(
          'nickname', r.nickname,
          'steps', r.steps,
          'seconds', r.seconds,
          'created_at', r.created_at
        ) order by r.created_at)
        from public.trening_challenge_results r
        where r.challenge_id = c.id
      ), '[]'::jsonb)
    ) order by c.puzzle_date desc), '[]'::jsonb)
    from public.trening_challenges c
    where c.id = any (clean)
  );
end;
$$;

revoke all on function public.get_trening_challenge(text[]) from public;
grant execute on function public.get_trening_challenge(text[]) to anon, authenticated;

-- Chain stats for ids the caller already has. Nicknames only, nothing else about a person.
create or replace function public.get_trening_chain(ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  clean text[];
begin
  if ids is null then
    return '[]'::jsonb;
  end if;
  select coalesce(array_agg(distinct i), '{}'::text[])
    into clean
  from unnest(ids) as i
  where i ~ '^[0-9A-Za-z]{10,12}$';
  clean := clean[1:50];
  if clean is null or cardinality(clean) = 0 then
    return '[]'::jsonb;
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'chain_id', g.chain_id,
      'length', g.length,
      'total', g.total,
      'people', g.people
    )), '[]'::jsonb)
    from (
      select
        c.chain_id,
        count(*)::int as length,
        coalesce(sum(c.sharer_points), 0)::int as total,
        coalesce(jsonb_agg(jsonb_build_object(
          'nickname', c.nickname,
          'points', coalesce(c.sharer_points, 0)
        ) order by c.created_at), '[]'::jsonb) as people
      from public.trening_challenges c
      where c.chain_id = any (clean)
      group by c.chain_id
    ) g
  );
end;
$$;

revoke all on function public.get_trening_chain(text[]) from public;
grant execute on function public.get_trening_chain(text[]) to anon, authenticated;
