-- Sections that live in the database instead of js/data.js, so a new section
-- or a section's next level can go live without a code change. The tutor
-- drafts one for each section request, Mihir edits it on his admin screen,
-- and publishing makes it appear on Rohan's phone at his next sign-in or
-- app open. Drafts are only visible to Mihir.

create table if not exists public.sections (
  -- Also used in the app's links (#section/<id>), so keep it to a safe slug.
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  request_id uuid references public.requests (id) on delete set null,
  series text not null check (series ~ '^[a-z0-9-]{1,40}$'),
  level int not null default 1 check (level between 1 and 20),
  hi text not null check (char_length(hi) between 1 and 80),
  en text not null check (char_length(en) between 1 and 80),
  kind text not null check (kind in ('word', 'phrase')),
  -- [{ "hi": …, "rom": …, "en": …, "note": … }, …]
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 40),
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
alter table public.sections enable row level security;

-- Everyone signed in sees published sections; Mihir also sees drafts.
drop policy if exists sections_select on public.sections;
create policy sections_select on public.sections
  for select to authenticated using (status = 'published' or public.is_admin());

-- Only Mihir writes them.
drop policy if exists sections_admin_write on public.sections;
create policy sections_admin_write on public.sections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.sections to authenticated;
revoke all on public.sections from anon;

-- The tutor's new 'section' action (drafting a section) counts towards the daily cap.
alter table public.ai_calls drop constraint if exists ai_calls_kind_check;
alter table public.ai_calls add constraint ai_calls_kind_check
  check (kind in ('article', 'chat', 'hint', 'ask', 'word', 'episode', 'section'));
