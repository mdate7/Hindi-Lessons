# Hindi Lessons

A calm, Indian-themed Hindi learning app that Mihir is building for his brother Rohan. Mihir is the only developer. Open work is listed in `BACKLOG.md`. The product plan (anti-Duolingo principles, features, phases) is in the claude.ai project "Rohan Hindi App" as `app-plan.md`.

## Product rules (don't break these)

- **No nagging.** No notifications unless Rohan turns them on himself, no guilt copy, no streak that can be lost. Progress only goes up: words known, days practised this month.
- **No limits.** No hearts, energy or lives. A mistake only means the word comes back sooner.
- **Script first.** Devanagari is the default everywhere. Romanisation is shown only when Rohan asks, through script help or the "Always show romanisation" setting.
- **Any Hindi on screen is tappable.** Wrap it in an element with `data-hi="…"` and the global script-help sheet handles the tap.
- **Rewards follow real learning** (Phase 2): snacks come from mastering words and sections, never from taps.

## Stack

- **Frontend:** plain HTML/CSS/JS with no framework and no build step. Every file is a classic `<script>` loaded from `index.html`, so top-level names share one global scope. Each module is a single `const` object (`Store`, `Sync`, `Script`, `Speech`, `Views`…) so names don't clash.
- **Hosting:** GitHub Pages from `main`. **Anything merged to `main` is live.**
- **Backend (optional per device):** Supabase, kept as a separate project from The Clubhouse. With `js/config.js` empty, the app runs fully offline from localStorage. Filling it in enables email sign-in and sync.
- **PWA:** `manifest.json` and `sw.js`. Installed from Chrome on Android, it opens full screen with its own icon.

## File map

| File | What lives there |
|---|---|
| `index.html` | App shell: `#view`, the bottom tab bar, the script-help sheet, and script load order |
| `styles/tokens.css` | Design tokens ("Marigold & peacock"), light and dark |
| `styles/app.css` | Components and screens |
| `js/config.js` | Supabase URL and publishable key (public by design) |
| `js/data.js` | `SECTIONS`: every lesson's words and phrases (`kind: word, phrase or letter`) |
| `js/script-help.js` | `Script.breakdown(text)` splits Devanagari into letters and sounds for script help |
| `js/speech.js` | `Speech.say(text, slow)` uses the phone's Hindi voice |
| `js/store.js` | `Store`: local-first state and spaced repetition (Leitner boxes) |
| `js/sync.js` | `Sync`: optional Supabase email sign-in and state sync |
| `js/ui.js` | `UI`: escaping, the script-help sheet, toasts, small render helpers |
| `js/prizes.js` | `SNACKS` and `PRIZES`: what Rohan earns and what he can swap it for (Mihir edits this) |
| `js/rewards.js` | `Rewards`: snack earning rules, balances, and redeeming prizes |
| `js/ideas.js` | `Ideas` (Rohan's requests and votes) and `Admin` (Mihir's view of requests and prizes owed) |
| `js/quiz.js` | `Quiz`: the quiz engine used by sections, reviews and "Quiz my words" |
| `js/views.js` | `Views`: Home, Learn, Words, Treats, Ideas, Admin, Settings and the Phase 3 placeholders |
| `js/app.js` | Hash router and start-up |
| `supabase/migrations/` | SQL for Mihir to review and run with `supabase db push` |
| `supabase/functions/notify/` | Edge Function that emails Mihir (via Resend) when Rohan claims a prize or sends a request |
| `tests/logic.test.js` | Node tests for `Store` and `Script` (`node tests/logic.test.js`) |

## Spaced repetition

Each word Rohan meets gets a record in `Store.state.words`, keyed by its Hindi text: `{hi, rom, en, kind, box, due, right, wrong, added, t}`. Boxes run from 1 to 6, with intervals of 0, 1, 3, 7, 16 and 35 days. A correct answer moves the word up a box; a wrong one sends it back to box 1, due again today. A word in box 3 or higher counts as **known**. "I know this" puts a word straight into box 3. `t` is the record's last-change time, used to merge records when syncing.

## Snacks

Snacks live in `Store.state.snacks`. **Earned counters only ever go up**, and milestones record what has already been paid, so a word slipping back to "learning" never takes a snack away or pays it twice.

| Snack | Earned for |
|---|---|
| Samosa | Finishing a quiz or review of 4+ questions |
| Bhajiya | Every 10 words or phrases known (box 3+) |
| Dosa | Every line in a (non-script) section known, once per section |
| Alphonso mango | Every 25 words in long-term memory (box 5+). Phase 3 adds scenarios and articles |

Spent snacks are the sum of the `redemptions` rows (the source of truth). The local copy is only there so the balance shows offline. Claiming a prize and sending a request both need sign-in, because that's how they reach Mihir.

## Conventions

- **Escape anything user-typed or synced** with `UI.esc()` before it goes into `innerHTML`. That includes words that came from news articles or the AI later on.
- **Design tokens only:** `var(--…)` from `tokens.css`, never hard-coded hex in components.
- **44 px touch targets,** visible focus, real `<button>`s.
- **Content accuracy matters:** Rohan is learning from this. Romanisation follows the simple style already in `data.js` (aa, ee, oo; no diacritics except ṭ/ḍ in the alphabet). Note gendered forms, e.g. "(said by a man)".
- **Comments explain *why*.**

## Supabase rules

- Tables: `learner_state` (one jsonb row per user), `redemptions`, `requests` and `admins`. RLS keeps each user to their own rows; `public.is_admin()` lets Mihir (whose user id is in `admins`) see and update everything. Projects created after 30 May 2026 also need explicit `grant`s for the Data API; the migrations include them.
- Edge Function secrets: `RESEND_API_KEY`, `NOTIFY_TO`, `NOTIFY_FROM`. Its CORS origin is `https://mdate7.github.io`; change it if the app moves to a custom domain.
- **Claude writes migrations; Mihir reviews them and runs `supabase db push` himself.** Never commit service-role, Anthropic or email keys.

## Shipping

1. Work on a branch, never directly on `main`.
2. **If any JS or CSS file is added or renamed, bump `CACHE_NAME` in `sw.js`** and add it to `CORE_ASSETS`.
3. Test locally: run `python3 -m http.server 8000` from the repo root, then check the changed flow at phone width. Run `node tests/logic.test.js`.
4. Open a PR with a plain-English summary, how to test it, and any migration that has to run alongside it.
5. Mihir reviews and merges. Tick shipped items off in `BACKLOG.md` in the same PR.
