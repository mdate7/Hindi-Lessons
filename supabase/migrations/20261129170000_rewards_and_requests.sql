-- Phase 2: prize redemptions and Rohan's requests, plus a way to tell the app
-- who Mihir is so he can mark prizes as delivered and reply to requests.

-- Admins: Mihir adds his own user id once (see the PR for the one-line insert).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
drop policy if exists admins_select_own on public.admins;
create policy admins_select_own on public.admins
  for select to authenticated using (user_id = auth.uid());
grant select on public.admins to authenticated;

-- security definer so policies can call it without the caller needing to read
-- the admins table directly.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Redemptions: Rohan swaps snacks for a prize; Mihir marks it fulfilled.
create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  prize_id text not null,
  prize_title text not null check (char_length(prize_title) <= 120),
  cost jsonb not null,
  status text not null default 'requested' check (status in ('requested', 'fulfilled')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);
alter table public.redemptions enable row level security;

drop policy if exists redemptions_select on public.redemptions;
create policy redemptions_select on public.redemptions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists redemptions_insert_own on public.redemptions;
create policy redemptions_insert_own on public.redemptions
  for insert to authenticated with check (user_id = auth.uid() and status = 'requested');

-- Only Mihir can mark a prize as delivered.
drop policy if exists redemptions_update_admin on public.redemptions;
create policy redemptions_update_admin on public.redemptions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update on public.redemptions to authenticated;
revoke all on public.redemptions from anon;

-- Requests: new sections or features Rohan wants, with how much he wants them
-- (votes, 1–5), Mihir's status and reply.
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('section', 'feature')),
  body text not null check (char_length(body) between 3 and 500),
  votes int not null default 1 check (votes between 1 and 5),
  status text not null default 'new' check (status in ('new', 'planned', 'in_progress', 'shipped', 'not_now')),
  reply text check (reply is null or char_length(reply) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.requests enable row level security;

drop policy if exists requests_select on public.requests;
create policy requests_select on public.requests
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists requests_insert_own on public.requests;
create policy requests_insert_own on public.requests
  for insert to authenticated with check (user_id = auth.uid() and status = 'new' and reply is null);

-- Rohan can change his own requests (votes, wording); Mihir can change any.
-- Keeping this simple rather than column-locking: it's two people who trust
-- each other, and the worst case is Rohan marking his own idea "shipped".
drop policy if exists requests_update on public.requests;
create policy requests_update on public.requests
  for update to authenticated using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists requests_delete_own on public.requests;
create policy requests_delete_own on public.requests
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.requests to authenticated;
revoke all on public.requests from anon;
