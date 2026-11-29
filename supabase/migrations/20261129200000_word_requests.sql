-- Words Rohan looks up with the tutor are logged as requests of kind 'word',
-- so Mihir can see what he wants to know and add the good ones to the word
-- bank. The tutor's new 'word' action is counted towards the daily cap.

alter table public.requests drop constraint if exists requests_kind_check;
alter table public.requests add constraint requests_kind_check
  check (kind in ('section', 'feature', 'word'));

alter table public.ai_calls drop constraint if exists ai_calls_kind_check;
alter table public.ai_calls add constraint ai_calls_kind_check
  check (kind in ('article', 'chat', 'hint', 'ask', 'word'));
