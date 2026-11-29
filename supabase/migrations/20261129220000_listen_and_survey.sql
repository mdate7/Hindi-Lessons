-- Listening episodes count towards the tutor's daily cap, and Rohan's answers
-- to Mihir's questions (starting with "do you listen to Hindi podcasts?") are
-- stored as requests of kind 'survey' so they reach Mihir's admin screen.

alter table public.requests drop constraint if exists requests_kind_check;
alter table public.requests add constraint requests_kind_check
  check (kind in ('section', 'feature', 'word', 'survey'));

alter table public.ai_calls drop constraint if exists ai_calls_kind_check;
alter table public.ai_calls add constraint ai_calls_kind_check
  check (kind in ('article', 'chat', 'hint', 'ask', 'word', 'episode'));
