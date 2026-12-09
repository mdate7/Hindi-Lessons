-- Lets Mihir sort Rohan's requests on the admin screen into "Ready to go",
-- "Needs a chat" and "Just a note". Empty means "not sorted yet": the app
-- then guesses (section requests ready, features need a chat, thank-yous are
-- notes). Mihir can already update any request (requests_update policy), so
-- no new policy or grant is needed.
alter table public.requests
  add column if not exists triage text
  check (triage is null or triage in ('ready', 'discuss', 'note'));
