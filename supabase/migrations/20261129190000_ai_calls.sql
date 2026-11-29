-- Phase 3: one row per AI call, so the tutor function can cap daily use and
-- a stray loop (or a leaked sign-in) can't run up the Anthropic bill.

create table if not exists public.ai_calls (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('article', 'chat', 'hint', 'ask')),
  created_at timestamptz not null default now()
);
create index if not exists ai_calls_user_time on public.ai_calls (user_id, created_at desc);

alter table public.ai_calls enable row level security;

drop policy if exists ai_calls_select_own on public.ai_calls;
create policy ai_calls_select_own on public.ai_calls
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists ai_calls_insert_own on public.ai_calls;
create policy ai_calls_insert_own on public.ai_calls
  for insert to authenticated with check (user_id = auth.uid());

grant select, insert on public.ai_calls to authenticated;
revoke all on public.ai_calls from anon;
