-- Echo friend challenges. Apply this in the Supabase SQL editor (or as a migration).
-- Do not run it from the static site. Visitors never see this file.
--
-- anon may INSERT a challenge and a result, with the checks below.
-- anon may not SELECT, UPDATE or DELETE the tables.
-- Results are read only through get_echo_challenge(ids), and only for ids the caller already knows.

create table if not exists public.echo_challenges (
  id text primary key,
  puzzle_date date not null,
  lang text not null,
  sharer_guesses smallint,
  sharer_won boolean not null,
  created_at timestamptz not null default now(),
  constraint echo_challenges_id_chk check (id ~ '^[0-9A-Za-z]{10,12}$'),
  constraint echo_challenges_lang_chk check (lang in ('no', 'en', 'pl')),
  constraint echo_challenges_guess_chk check (sharer_guesses is null or sharer_guesses between 1 and 6),
  constraint echo_challenges_result_chk check (
    (sharer_won and sharer_guesses between 1 and 6)
    or (not sharer_won and sharer_guesses is null)
  )
);

create table if not exists public.echo_challenge_results (
  id bigserial primary key,
  challenge_id text not null references public.echo_challenges (id) on delete cascade,
  nickname text not null default '',
  guesses smallint,
  won boolean not null,
  created_at timestamptz not null default now(),
  constraint echo_results_nick_chk check (char_length(nickname) <= 16),
  constraint echo_results_guess_chk check (guesses is null or guesses between 1 and 6),
  constraint echo_results_result_chk check (
    (won and guesses between 1 and 6)
    or (not won and guesses is null)
  )
);

create index if not exists echo_challenge_results_challenge_idx
  on public.echo_challenge_results (challenge_id, created_at);

alter table public.echo_challenges enable row level security;
alter table public.echo_challenge_results enable row level security;

-- Column checks live in RLS. The date window and the 50-result cap live in the
-- trigger, because a policy subquery would itself be blocked by RLS.
drop policy if exists echo_challenges_insert on public.echo_challenges;
create policy echo_challenges_insert on public.echo_challenges
  for insert to anon, authenticated
  with check (
    id ~ '^[0-9A-Za-z]{10,12}$'
    and lang in ('no', 'en', 'pl')
    and (sharer_guesses is null or sharer_guesses between 1 and 6)
    and (
      (sharer_won and sharer_guesses between 1 and 6)
      or (not sharer_won and sharer_guesses is null)
    )
    and puzzle_date between (timezone('Europe/Oslo', now()))::date - 1
                       and (timezone('Europe/Oslo', now()))::date + 1
  );

drop policy if exists echo_results_insert on public.echo_challenge_results;
create policy echo_results_insert on public.echo_challenge_results
  for insert to anon, authenticated
  with check (
    char_length(nickname) <= 16
    and (guesses is null or guesses between 1 and 6)
    and (
      (won and guesses between 1 and 6)
      or (not won and guesses is null)
    )
  );

create or replace function public.echo_challenge_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  d date;
  n int;
begin
  if tg_table_name = 'echo_challenges' then
    if new.puzzle_date < (timezone('Europe/Oslo', now()))::date - 1
       or new.puzzle_date > (timezone('Europe/Oslo', now()))::date + 1 then
      raise exception 'puzzle date out of range';
    end if;
    return new;
  end if;

  new.nickname := left(btrim(regexp_replace(coalesce(new.nickname, ''), '[[:cntrl:]<>&"`\\]', '', 'g')), 16);
  if new.nickname is null then
    new.nickname := '';
  end if;

  select puzzle_date into d from public.echo_challenges where id = new.challenge_id;
  if d is null then
    raise exception 'unknown challenge';
  end if;
  if d < (timezone('Europe/Oslo', now()))::date - 1
     or d > (timezone('Europe/Oslo', now()))::date + 1 then
    raise exception 'puzzle date out of range';
  end if;

  select count(*) into n from public.echo_challenge_results where challenge_id = new.challenge_id;
  if n >= 50 then
    raise exception 'challenge is full';
  end if;
  return new;
end;
$$;

drop trigger if exists echo_challenges_guard on public.echo_challenges;
create trigger echo_challenges_guard
  before insert on public.echo_challenges
  for each row execute function public.echo_challenge_guard();

drop trigger if exists echo_results_guard on public.echo_challenge_results;
create trigger echo_results_guard
  before insert on public.echo_challenge_results
  for each row execute function public.echo_challenge_guard();

revoke all on table public.echo_challenges from public, anon, authenticated;
revoke all on table public.echo_challenge_results from public, anon, authenticated;
grant insert on table public.echo_challenges to anon, authenticated;
grant insert on table public.echo_challenge_results to anon, authenticated;
grant usage, select on sequence public.echo_challenge_results_id_seq to anon, authenticated;

create or replace function public.get_echo_challenge(ids text[])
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
      'sharer_guesses', c.sharer_guesses,
      'sharer_won', c.sharer_won,
      'created_at', c.created_at,
      'results', coalesce((
        select jsonb_agg(jsonb_build_object(
          'nickname', r.nickname,
          'guesses', r.guesses,
          'won', r.won,
          'created_at', r.created_at
        ) order by r.created_at)
        from public.echo_challenge_results r
        where r.challenge_id = c.id
      ), '[]'::jsonb)
    ) order by c.puzzle_date desc), '[]'::jsonb)
    from public.echo_challenges c
    where c.id = any (clean)
  );
end;
$$;

revoke all on function public.get_echo_challenge(text[]) from public;
grant execute on function public.get_echo_challenge(text[]) to anon, authenticated;
