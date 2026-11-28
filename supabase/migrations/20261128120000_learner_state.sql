-- One row per learner holding the app's whole saved state as JSON.
-- Simple on purpose: it's one learner, the app merges copies word by word,
-- and it can be split into proper tables later (snacks, requests) without
-- touching this.

create table if not exists public.learner_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.learner_state enable row level security;

-- Each signed-in user can only see and change their own row.
drop policy if exists learner_state_select_own on public.learner_state;
create policy learner_state_select_own on public.learner_state
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists learner_state_insert_own on public.learner_state;
create policy learner_state_insert_own on public.learner_state
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists learner_state_update_own on public.learner_state;
create policy learner_state_update_own on public.learner_state
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Projects created after 30 May 2026 don't expose new tables to the Data API
-- until they're granted explicitly. Signed-out visitors get nothing.
grant select, insert, update on public.learner_state to authenticated;
revoke all on public.learner_state from anon;
