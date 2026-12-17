-- Presents from Mihir that Rohan can keep or gamble on ("double or nothing"),
-- starting with Christmas 2026, plus a way for Mihir's admin screen to see
-- what's in Rohan's tiffin.
--
-- Spins are decided here rather than in the app, so closing and reopening the
-- app can't buy another go. The chances default to even; Mihir can change them
-- in the Supabase SQL editor. Keep them out of this repo, because it's public.

create table if not exists public.gifts (
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  opens_at timestamptz not null,
  dosas int not null check (dosas between 1 and 10),
  consolation int not null default 1 check (consolation between 0 and 10),
  first_win numeric not null default 0.5 check (first_win between 0 and 1),
  second_win numeric not null default 0.5 check (second_win between 0 and 1)
);
alter table public.gifts enable row level security;

-- Only Mihir can read or change these; Rohan's app only sees gift_status().
drop policy if exists gifts_admin on public.gifts;
create policy gifts_admin on public.gifts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.gifts from anon, authenticated;
grant select, insert, update, delete on public.gifts to authenticated;

insert into public.gifts (id, opens_at, dosas, consolation)
values ('christmas-2026', '2026-12-25 00:00 Europe/London', 2, 1)
on conflict (id) do nothing;

-- One row per person per present, written only by gift_play().
create table if not exists public.gift_plays (
  gift_id text not null references public.gifts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  dosas int not null,
  spins int not null default 0 check (spins between 0 and 2),
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (gift_id, user_id)
);
alter table public.gift_plays enable row level security;
drop policy if exists gift_plays_select on public.gift_plays;
create policy gift_plays_select on public.gift_plays
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke all on public.gift_plays from anon, authenticated;
grant select on public.gift_plays to authenticated;

-- Where the caller is up to with a present. Never mentions the chances.
create or replace function public.gift_status(p_gift text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'available', g.opens_at <= now(),
    'dosas', coalesce(p.dosas, g.dosas),
    'spins', coalesce(p.spins, 0),
    'done', coalesce(p.done, false))
  from public.gifts g
  left join public.gift_plays p on p.gift_id = g.id and p.user_id = auth.uid()
  where g.id = p_gift;
$$;

-- Keep the present or spin. p_spins is how many spins the app thinks have
-- happened: if a reply got lost on a bad connection, a retry returns the real
-- result instead of quietly spinning again.
create or replace function public.gift_play(p_gift text, p_move text, p_spins int)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.gifts;
  p public.gift_plays;
  won boolean;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_move is null or p_move not in ('keep', 'spin') then raise exception 'Unknown move'; end if;
  select * into g from public.gifts where id = p_gift and opens_at <= now();
  if not found then raise exception 'Not open yet'; end if;

  insert into public.gift_plays (gift_id, user_id, dosas)
  values (g.id, auth.uid(), g.dosas) on conflict do nothing;
  -- Locked, so two phones tapping at once take turns.
  select * into p from public.gift_plays where gift_id = g.id and user_id = auth.uid() for update;

  if not p.done and p.spins = p_spins then
    if p_move = 'keep' then
      p.done := true;
    else
      won := random() < (case when p.spins = 0 then g.first_win else g.second_win end);
      p.dosas := case when won then p.dosas * 2 else g.consolation end;
      p.spins := p.spins + 1;
      p.done := not won or p.spins = 2;
    end if;
    update public.gift_plays set dosas = p.dosas, spins = p.spins, done = p.done, updated_at = now()
    where gift_id = g.id and user_id = auth.uid();
  end if;

  return jsonb_build_object('available', true, 'dosas', p.dosas, 'spins', p.spins, 'done', p.done);
end;
$$;

-- For the admin screen: just the snacks from each learner's saved state, so
-- Mihir sees the tiffin without opening up everything Rohan has written.
create or replace function public.admin_tiffins()
returns table (user_id uuid, name text, snacks jsonb, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select s.user_id, s.state ->> 'name', s.state -> 'snacks', s.updated_at
  from public.learner_state s
  where public.is_admin() and s.user_id not in (select a.user_id from public.admins a)
  order by s.updated_at desc;
$$;

revoke all on function public.gift_status(text) from public, anon;
revoke all on function public.gift_play(text, text, int) from public, anon;
revoke all on function public.admin_tiffins() from public, anon;
grant execute on function public.gift_status(text) to authenticated;
grant execute on function public.gift_play(text, text, int) to authenticated;
grant execute on function public.admin_tiffins() to authenticated;
