-- Persistent team for a morning-set chain. Apply after review. Do not run it from the site.
-- trening_challenges.sql is already applied. This file only adds the daily check-in,
-- the high five, a tighter member cap, and the read function.
-- anon may INSERT. anon may not SELECT, UPDATE or DELETE.
-- A team is the chain id saved on the device. One play per member per day.
-- One high five per sender per teammate per day. Counts only: no message column.
-- to_member is not a row id. It is trening_member_handle(member id, team id):
-- the first 12 hex characters of sha256(member id || team id). The sender still
-- sends their own challenge id as from_member. The team read returns only handles.

create table if not exists public.trening_team_plays (
  id bigserial primary key,
  team_id text not null,
  member_id text not null,
  puzzle_date date not null,
  nickname text not null default '',
  best_game text,
  created_at timestamptz not null default now(),
  constraint trening_team_plays_ids_chk check (
    team_id ~ '^[0-9A-Za-z]{10,12}$'
    and member_id ~ '^[0-9A-Za-z]{10,12}$'
  ),
  constraint trening_team_plays_nick_chk check (char_length(nickname) <= 16),
  constraint trening_team_plays_game_chk check (best_game is null or best_game in ('logikk', 'echo', 'rebus', 'tall')),
  constraint trening_team_plays_once unique (team_id, member_id, puzzle_date)
);

create table if not exists public.trening_team_fives (
  id bigserial primary key,
  team_id text not null,
  puzzle_date date not null,
  from_member text not null,
  to_member text not null,
  created_at timestamptz not null default now(),
  constraint trening_team_fives_ids_chk check (
    team_id ~ '^[0-9A-Za-z]{10,12}$'
    and from_member ~ '^[0-9A-Za-z]{10,12}$'
    and to_member ~ '^[0-9A-Za-z]{10,12}$'
    and from_member <> to_member
  ),
  constraint trening_team_fives_once unique (team_id, puzzle_date, from_member, to_member)
);

create index if not exists trening_team_plays_day_idx
  on public.trening_team_plays (team_id, puzzle_date);
create index if not exists trening_team_fives_day_idx
  on public.trening_team_fives (team_id, puzzle_date);

alter table public.trening_team_plays enable row level security;
alter table public.trening_team_fives enable row level security;

drop policy if exists trening_team_plays_insert on public.trening_team_plays;
create policy trening_team_plays_insert on public.trening_team_plays
  for insert to anon, authenticated
  with check (
    team_id ~ '^[0-9A-Za-z]{10,12}$'
    and member_id ~ '^[0-9A-Za-z]{10,12}$'
    and char_length(nickname) <= 16
    and (best_game is null or best_game in ('logikk', 'echo', 'rebus', 'tall'))
    and puzzle_date between (timezone('Europe/Oslo', now()))::date - 1
                       and (timezone('Europe/Oslo', now()))::date + 1
  );

drop policy if exists trening_team_fives_insert on public.trening_team_fives;
create policy trening_team_fives_insert on public.trening_team_fives
  for insert to anon, authenticated
  with check (
    team_id ~ '^[0-9A-Za-z]{10,12}$'
    and from_member ~ '^[0-9A-Za-z]{10,12}$'
    and to_member ~ '^[0-9A-Za-z]{10,12}$'
    and from_member <> to_member
    and puzzle_date between (timezone('Europe/Oslo', now()))::date - 1
                       and (timezone('Europe/Oslo', now()))::date + 1
  );

create or replace function public.trening_team_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  today date;
begin
  today := (timezone('Europe/Oslo', now()))::date;
  if new.puzzle_date < today - 1 or new.puzzle_date > today + 1 then
    raise exception 'puzzle date out of range';
  end if;

  if tg_table_name = 'trening_team_plays' then
    new.nickname := left(btrim(regexp_replace(coalesce(new.nickname, ''), '[[:cntrl:]<>&"`\\]', '', 'g')), 16);
    if new.nickname is null then
      new.nickname := '';
    end if;
    if new.best_game is not null and new.best_game not in ('logikk', 'echo', 'rebus', 'tall') then
      new.best_game := null;
    end if;
    if not exists (
      select 1 from public.trening_challenges c
      where c.id = new.member_id and c.chain_id = new.team_id
    ) then
      raise exception 'unknown team member';
    end if;
    return new;
  end if;

  if not exists (
    select 1 from public.trening_challenges c
    where c.id = new.from_member and c.chain_id = new.team_id
  ) then
    raise exception 'unknown team member';
  end if;
  if public.trening_member_handle(new.from_member, new.team_id) = new.to_member then
    raise exception 'unknown team member';
  end if;
  if not exists (
    select 1 from public.trening_challenges c
    where c.chain_id = new.team_id
      and public.trening_member_handle(c.id, new.team_id) = new.to_member
  ) then
    raise exception 'unknown team member';
  end if;
  return new;
end;
$$;

drop trigger if exists trening_team_plays_guard on public.trening_team_plays;
create trigger trening_team_plays_guard
  before insert on public.trening_team_plays
  for each row execute function public.trening_team_guard();

drop trigger if exists trening_team_fives_guard on public.trening_team_fives;
create trigger trening_team_fives_guard
  before insert on public.trening_team_fives
  for each row execute function public.trening_team_guard();

-- Tighten the already-applied chain cap from 100 to 50. The rest of the guard is unchanged.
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
      if n >= 50 then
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

revoke all on table public.trening_team_plays from public, anon, authenticated;
revoke all on table public.trening_team_fives from public, anon, authenticated;
grant insert on table public.trening_team_plays to anon, authenticated;
grant insert on table public.trening_team_fives to anon, authenticated;
grant usage, select on sequence public.trening_team_plays_id_seq to anon, authenticated;
grant usage, select on sequence public.trening_team_fives_id_seq to anon, authenticated;

-- Same bytes as the page: UTF-8 of member id immediately followed by team id.
create or replace function public.trening_member_handle(p_member_id text, p_team_id text)
returns text
language sql
immutable
strict
set search_path = public, extensions
as $$
  select substring(encode(extensions.digest(convert_to(p_member_id || p_team_id, 'UTF8'), 'sha256'), 'hex') from 1 for 12);
$$;

revoke all on function public.trening_member_handle(text, text) from public, anon, authenticated;

drop function if exists public.get_trening_team(text);
create or replace function public.get_trening_team(p_team_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  today date;
  cursor date;
  members int;
  played int;
  streak int := 0;
  guard int := 0;
  skip_today boolean := false;
begin
  if p_team_id is null or p_team_id !~ '^[0-9A-Za-z]{10,12}$' then
    return '{}'::jsonb;
  end if;
  if not exists (select 1 from public.trening_challenges c where c.chain_id = p_team_id) then
    return '{}'::jsonb;
  end if;

  today := (timezone('Europe/Oslo', now()))::date;

  select count(*) into members
    from public.trening_challenges c
    where c.chain_id = p_team_id
      and (timezone('Europe/Oslo', c.created_at))::date <= today;
  select count(distinct p.member_id) into played
    from public.trening_team_plays p
    join public.trening_challenges c on c.id = p.member_id and c.chain_id = p_team_id
    where p.team_id = p_team_id and p.puzzle_date = today;
  if not (members > 0 and played * 2 >= members) then
    skip_today := true;
  end if;

  cursor := case when skip_today then today - 1 else today end;
  while guard < 400 loop
    select count(*) into members
      from public.trening_challenges c
      where c.chain_id = p_team_id
        and (timezone('Europe/Oslo', c.created_at))::date <= cursor;
    select count(distinct p.member_id) into played
      from public.trening_team_plays p
      join public.trening_challenges c on c.id = p.member_id and c.chain_id = p_team_id
      where p.team_id = p_team_id and p.puzzle_date = cursor;
    exit when not (members > 0 and played * 2 >= members);
    streak := streak + 1;
    cursor := cursor - 1;
    guard := guard + 1;
  end loop;

  return jsonb_build_object(
    'team_id', p_team_id,
    'length', (select count(*) from public.trening_challenges c where c.chain_id = p_team_id),
    'streak', streak,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', public.trening_member_handle(c.id, p_team_id),
        'nickname', c.nickname,
        'played', exists (
          select 1 from public.trening_team_plays p
          where p.team_id = p_team_id and p.member_id = c.id and p.puzzle_date = today
        ),
        'best_game', (
          select p.best_game from public.trening_team_plays p
          where p.team_id = p_team_id and p.member_id = c.id and p.puzzle_date = today
          limit 1
        ),
        'fives', (
          select count(*) from public.trening_team_fives f
          where f.team_id = p_team_id
            and f.to_member = public.trening_member_handle(c.id, p_team_id)
            and f.puzzle_date = today
        )
      ) order by c.created_at)
      from public.trening_challenges c
      where c.chain_id = p_team_id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_trening_team(text) from public;
grant execute on function public.get_trening_team(text) to anon, authenticated;
