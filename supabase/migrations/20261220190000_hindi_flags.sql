-- Rohan's "Doesn't look right?" flags on the app's Hindi are stored as
-- requests of kind 'report', so they reach Mihir by email and in the admin
-- screen. The existing policies already let him insert his own and Mihir
-- update any.

alter table public.requests drop constraint if exists requests_kind_check;
alter table public.requests add constraint requests_kind_check
  check (kind in ('section', 'feature', 'word', 'survey', 'report'));
