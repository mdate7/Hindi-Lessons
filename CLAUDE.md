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
| `js/wordbank.js` | `WORD_BANK`: ~300 everyday words by topic, added to `DICTIONARY` (skipping anything a section teaches) |
| `js/script-help.js` | `Script.breakdown(text)` splits Devanagari into letters and sounds for script help |
| `js/speech.js` | `Speech.say(text, slow)` uses the phone's Hindi voice. `Sound`: Rohan's Listen and Speak switches (see below) |
| `js/store.js` | `Store`: local-first state and spaced repetition (Leitner boxes) |
| `js/sync.js` | `Sync`: optional Supabase email sign-in and state sync |
| `js/ui.js` | `UI`: escaping, the script-help sheet, toasts, small render helpers |
| `js/prizes.js` | `SNACKS` and `PRIZES`: what Rohan earns and what he can swap it for (Mihir edits this) |
| `js/rewards.js` | `Rewards`: snack earning rules, balances, and redeeming prizes |
| `js/newyear.js` | `NEW_YEAR` and `NewYear`: the New Year message (`#newyear`), see Presents |
| `js/ideas.js` | `Ideas` (Rohan's requests and votes), `Admin` (Mihir's view of requests and prizes owed) and `Drafts` (AI-drafted sections Mihir edits and publishes) |
| `js/ai.js` | `AI.call(action, payload)`: calls the `tutor` Edge Function (needs sign-in) |
| `js/prior-learning.js` | `PRIOR_LEARNING` and `Prior`: words Rohan knows from his other lessons (his Vocabulary Audit), added once as known or learning, with their snacks marked as already paid |
| `js/live-sections.js` | `LiveSections`: published sections from the `sections` table, merged into `SECTIONS`, `ITEMS` and `DICTIONARY` (cached on the phone for offline) |
| `js/news.js` | `News`: saved articles, their words and phrases, tappable/highlighted paragraphs |
| `js/talk.js` | `Talk` (practice conversations, presets in `PRESET_SCENARIOS`) and `Voice` (speech-to-text) |
| `js/words.js` | `Lookup` (ask the tutor for any word; logged as a `word` request) and `Wotd` (word of the day) |
| `js/listen.js` | `Listen` (tutor-written listening episodes read aloud, with transcript), `LISTEN_TOPICS`, and `QUESTIONS` (Mihir's one-time questions to Rohan) |
| `js/quiz.js` | `Quiz`: the quiz engine used by sections, reviews and "Quiz my words" |
| `js/views.js` | `Views`: Home, Learn, Words, News, Talk, Treats, Ideas, Admin and Settings |
| `js/welcome.js` | `WELCOME` (Mihir's birthday message and gift) and `Welcome`, the swipe-through tour shown on first launch or at `#birthday` |
| `js/gift.js` | `GIFT` and `Gift`: Mihir's Christmas present, two dosas to keep or spin for at `#gift` (`#gift/preview` for Mihir) |
| `js/groups.js` | `SECTION_GROUPS` and `Groups`: Home shows section groups, each opening `#group/<id>`. A new series must be added to a group here, or it shows under "New from Mihir" |
| `js/family.js` | `FAMILY_WORDS` and `Family`: the family tree at `#family` (`/add`, `/words`, `/play`), see below |
| `js/family-map.js` | `FamilyMap`: the whole family in one picture at `#family/all` |
| `js/clinic.js` | `Clinic`: the Grammar tab (`#clinic`), starting with noun gender (see below) |
| `js/grammar-points.js` | `GRAMMAR_POINTS`: the other clinic topics (past and ने, present, future, linking words), built from the sentences in their sections |
| `js/noun-gender.js` | `NOUN_GENDER`: Rohan's 200 checked nouns with adjective phrases; `GENDER_ADJ` for swapping endings |
| `christmas/` | The shareable link to the Christmas present, with its WhatsApp preview |
| `js/app.js` | Hash router and start-up |
| `supabase/migrations/` | SQL for Mihir to review and run with `supabase db push` |
| `supabase/functions/notify/` | Edge Function that emails Mihir (via Resend) when Rohan claims a prize or sends a request |
| `supabase/functions/tutor/` | Edge Function that calls Claude: `article`, `chat`, `hint`, `ask`, `word`, `episode`, `section` (Mihir only), with fixed JSON output shapes and a daily cap |
| `tests/logic.test.js` | Node tests for `Store` and `Script` (`node tests/logic.test.js`) |

## Spaced repetition

Each word Rohan meets gets a record in `Store.state.words`, keyed by its Hindi text: `{hi, rom, en, kind, box, due, right, wrong, added, t}`. Boxes run from 1 to 6, with intervals of 0, 1, 3, 7, 16 and 35 days. A correct answer moves the word up a box; a wrong one sends it back to box 1, due again today. A word in box 3 or higher counts as **known**. "I know this" puts a word straight into box 3. `t` is the record's last-change time, used to merge records when syncing.

## Snacks

Snacks are **one currency in four sizes**: 5 samosas = 1 bhajiya, 5 bhajiyas = 1 mango, 4 mangoes = 1 dosa (`value` in `js/prizes.js`, in samosas: 1, 5, 25, 100). Lower snacks roll up automatically: the balance is one number (earned value − spent value) shown in its biggest pieces. **Only dosas buy prizes** (a pint = 1, a meal out = 5, a many-dosa breakfast = 10), and spent dosas are gone, so Rohan chooses between spending and saving.

Snacks live in `Store.state.snacks`. **Earned counters only ever go up**, and milestones record what has already been paid, so a word slipping back to "learning" never takes a snack away or pays it twice.

| Snack | Earned directly for |
|---|---|
| Samosa | Finishing a quiz or review of 4+ questions |
| Bhajiya | Every 10 words or phrases known (box 3+) |
| Alphonso mango | Knowing every line in a (non-script) section; mastering a Talk scenario (6+ replies, at most 1 real slip); knowing every word from an article (5+ words); every 25 words in long-term memory (box 5+). Each once |
| Dosa | Only by rolling up 4 mangoes |

The exceptions to "earned by learning" are Mihir's presents. Birthday: `WELCOME.giftDosas` (default 1), paid once when the welcome is finished and recorded as `mangoPaid["gift:birthday"]` so sync can't pay it twice. Christmas: see below.

Spent snacks are the sum of the `redemptions` rows (the source of truth). The local copy is only there so the balance shows offline. Claiming a prize and sending a request both need sign-in, because that's how they reach Mihir. `snacks.v = 2` marks the one-currency version; older copies (where sections paid a dosa) are upgraded on load and before every sync merge.

## Presents

- **New Year 2027** (`js/newyear.js`): a joke. Until midnight on 31 December a notice says dosas expire; on 1 and 2 January the balance looks empty; from 3 January a screen says it was a joke. `Rewards.balanceValue()` leaves out `Store.state.newYear.held` for those two days; earned and spent counters are never touched. Mihir previews at `#newyear/gone` and `#newyear/back`. After January the file can go.
- **Christmas 2026** (`js/gift.js`): from 25 December, Home shows a present holding two dosas. Rohan keeps them, or spins double or nothing; after a win he can keep four or spin once more for eight. Losing either spin leaves him one dosa. It waits until he opens it.
- **The server decides.** `gift_play` picks the result and stores it in `gift_plays`; the wheel only acts it out. The app passes how many spins it knows about, so a retry after a lost reply never spins again. The payout is recorded as `mangoPaid["gift:christmas-2026"]`.
- **The chances are set in the `gifts` table, not in this repo.** It's public, so keep them out of code, migrations, PRs and commit messages.
- **Sharing it:** `christmas/` is the link Mihir sends. It has its own preview picture (`present.jpg`) and goes straight to `#gift`, so the main app link keeps its normal preview.

## Tabs

Home, Words, **Grammar** (`#clinic`), **Practise**, Treats. Practise holds Talk (`#talk`), Read (`#news`) and Listen (`#listen`) as segments (`Views.mediaTabs`); the tab opens whichever he used last. Sections in the Grammar group (`js/groups.js`) show in the Grammar tab, not on Home.

## Grammar clinic

- `js/clinic.js`, from Rohan's feature brief. The build spec is `grammar-clinic-spec.md` in the claude.ai project. The first topic is noun gender, from his checked list in `js/noun-gender.js`.
- **Don't write Hindi for it.** Content comes from Rohan's lists or from Mihir, checked by a fluent speaker. The romanisation in `noun-gender.js` was added for the app and is the one part to double-check.
- One question at a time; nothing says right or wrong until the set ends, then each miss shows his answer, the correct phrase and a reason.
- Gender is always asked through an adjective. Wrong options only ever swap the adjective's ending using `GENDER_ADJ`. कलम (both genders) is never drilled.
- Progress is `Store.state.clinic`: a box per noun and the last 30 attempts per point, merged by `Store.mergeClinic`. It never calls `Store.answer()`, so his words and bhajiyas are untouched. Finishing a set pays a samosa (`Rewards.quizFinished`).
- Status comes from the last 10 attempts. Time never lowers it; a "check-up" card shows on Home instead when nouns are due or it's been 14 days.
- Nouns on the list show their gender in the Dictionary and the script sheet (`Clinic.tag`), without romanisation.
- **Other topics** (`grammar-points.js`) use sentences already in their sections. Gap-fill answers must rebuild a section sentence exactly (a test checks this); the wrong options are the only Hindi written for them, so add new ones carefully and get them checked. "What does this mean?" questions use the sentences as they are. Progress is `Store.state.clinic.items`, keyed `<point>:<question>`.
- No word-order drills yet: Hindi allows several orders, so each sentence would need its accepted orders listed.

## Words

- **Adding words:** lesson words go in a section in `js/data.js`; everyday words go in a topic in `js/wordbank.js`. Same line format: `[Hindi, romanisation, English, optional note]`. Tests check for duplicates and missing fields.
- **Levels:** every section is level 1 of its own series. The top level of each series ends with "Want level 2?", which opens the Ideas form with a request filled in (`Levels.requestText`), so Rohan can add what he'd like before sending. Once sent, the card shows its status and Mihir's reply, matched by `Levels.requestKey`. Next levels are normally shipped as AI drafts (below); by hand, add a section straight after the last one with `series` set to the first section's id and `level` one higher (e.g. `{ id: "travel-2", series: "travel", level: 2, … }`).
- **AI-drafted sections:** when Mihir opens his admin screen, the tutor's `section` action drafts a section for every open section request that hasn't got one (`Drafts.autoDraft`). A next-level request (matched by `Levels.requestKey`) is drafted as the next level of that series, given the earlier levels' lines so it doesn't repeat them. Mihir reviews it at `#admin/<id>`, then **Publish to Rohan** marks the row published and the request shipped with a reply. Published rows load at start-up (`LiveSections.refresh`) and slot in after their series, or before the script refresher. A line another section already teaches is left out; a word-bank word moves into the section. "Take it down" turns a published section back into a draft. Built-in sections stay in `js/data.js`.
- **Look-ups:** typing a word in the Words search and pressing Enter (or "Ask the tutor for …") calls the tutor's `word` action. The look-up is logged as a `requests` row with `kind = 'word'` (no email); Mihir sees these in his admin screen, and they're kept out of Rohan's Ideas list.
- **Word of the day:** `Wotd.today()` picks from words Rohan hasn't met yet, stable for the day (hashed from the date), with no repeats for 30 days. An example sentence is fetched from the tutor once a day and kept in `Store.state.wotd`. It's never a notification, just a card on Home.

## Family tree

- Rohan's idea, Dec 2026; opens from a card on Home and from both Family sections. He adds a name, says how they're related, picks the Hindi word, then sees them on a tree and can play who's who.
- **No names or relations of real people in this repo.** They're only in `Store.state.family` (merged by id; a removal keeps a marker without the name). `Family.SUGGEST` offers a few names already used in the app, without saying how they're related.
- `FAMILY_WORDS` holds the relations; `TREES` says where each one sits. A slot starting with `?` only shows once someone's there. Tests check that every relation has a dictionary entry, a place on a tree and four fair options.
- **Every person has their own page** (`#family/<id>`) where a partner, children, siblings and cousins can be added, as far out as he likes. `Family.derive` works out who that makes them: a relation with its own spot, a borrowed word (`as`), or nothing. **Only add a borrowed word with a source**; otherwise the app says there's no checked word.
- `Family.kin` works out someone's family from links plus what the relations imply, and only when that can mean one person.
- `FamilyMap.layout` must place everyone exactly once; a test tries 200 random families. Wide families are drawn sideways.
- **Sentences about someone** (`facts` on a person) are written in Hindi on their page. The tutor's `chat` action checks them (`Family.checkFact`); it's sent the sentence and the relation, not the name. Without sign-in he can still save.
- **`CLASH`** lists words that could both be right (भैया/भाई, जीजा/बहनोई), so they're never offered against each other.
- Adding someone doesn't touch his words. Who's who does (`Store.answer`), and pays a samosa like any quiz. It needs four relations.
- The rarer words are the "More family" topic in `js/wordbank.js`, left out of word of the day. Sources and doubts are in `family-words.md` in the claude.ai project. A younger brother's wife is left out until a fluent speaker confirms the word.

## Listen

- The Practise tab has **Talk**, **Read** (articles, `#news`) and **Listen** (`#listen`). An episode is a 10–24 line two-person chat the tutor writes on a topic Rohan picks, weaving in words he's learning. The phone's Hindi voice reads it line by line (`Speech.speak` with a different pitch per speaker), highlighting the current line. Tapping a speaker's name plays from that line; there are Slow and English toggles.
- Episodes live in `Store.state.episodes` (newest 30, merged by id like articles). Knowing every word from an episode (5+) pays a mango, once.
- `QUESTIONS` in `js/listen.js` are one-time questions from Mihir, shown on the Listen screen to a signed-in Rohan until answered. Answers are saved in `Store.state.answers` (so they're asked once across phones), sent as a `requests` row of `kind = 'survey'` (emailed via `notify`), and listed under "Rohan's answers" in the admin screen. Add a new key to ask something else.

## Sound switches

- Two round switches, **Listen** (headphones) and **Speak** (microphone), sit in the top bar of Home, learn cards, quizzes, Talk chats and listening episodes (`Sound.switches()`), and in Settings. Saved as `settings.listen` / `settings.speak`. They're separate because on the tube with headphones in, Rohan can listen but can't talk.
- **Listen off:** `Speech.speak` plays nothing (one check, in `Speech.muted()`), every `[data-say]` button is hidden by the `listen-off` body class, new quizzes leave out listening questions, and a quiz in progress turns the ones still to come into reading questions (`Quiz.readingOnly`). Episodes show the transcript with a "Turn Listen on" button.
- **Speak off:** Talk hides the microphone, so replies are typed.
- `Sound.notes()` shows a one-off tip (`settings.soundTip`) and, when both are off, a "Quiet practice" reminder with a **Sound on** button. Any new screen with audio should include both.

## The AI tutor (Phase 3)

- The API key lives only in the `tutor` function. The app calls it with the user's sign-in, and each call is logged in `ai_calls` so the function can cap use (`DAILY_AI_LIMIT`, default 150 a day).
- Every answer is forced into a JSON schema (structured outputs, `output_config.format`). The app still treats every string as untrusted and escapes it.
- Articles and Rohan's messages are wrapped in tags and described to the model as material, not instructions.
- Writing in English letters in Talk is a "script" correction, not a mistake. Only "grammar" and "word" corrections count as slips.
- Saved articles (`Store.state.articles`, newest 30) and custom scenarios plus practice stats (`Store.state.scenarios`) sync record by record by `t`; deletions are kept as `{deleted: true}`.

## Conventions

- **Escape anything user-typed or synced** with `UI.esc()` before it goes into `innerHTML`. That includes words that came from news articles or the AI later on.
- **Design tokens only:** `var(--…)` from `tokens.css`, never hard-coded hex in components.
- **44 px touch targets,** visible focus, real `<button>`s.
- **Content accuracy matters:** Rohan is learning from this. Romanisation follows the simple style already in `data.js` (aa, ee, oo; no diacritics except ṭ/ḍ in the alphabet). Note gendered forms, e.g. "(said by a man)".
- **Comments explain *why*.**

## Supabase rules

- Tables: `learner_state` (one jsonb row per user), `redemptions`, `requests` and `admins`. RLS keeps each user to their own rows; `public.is_admin()` lets Mihir (whose user id is in `admins`) see and update everything. Projects created after 30 May 2026 also need explicit `grant`s for the Data API; the migrations include them.
- Tables also include `ai_calls` (one row per tutor call, for the daily cap) and `sections` (AI-drafted sections: everyone signed in reads published rows, only Mihir sees drafts and writes; `id` and `series` are slugs because they go into links).
- `gifts` (a present's date, size and chances; admin only) and `gift_plays` (what Rohan did with it; written only by `gift_play`). `admin_tiffins()` gives the admin screen each learner's snacks and nothing else from `learner_state`.
- Edge Function secrets: `RESEND_API_KEY`, `NOTIFY_TO`, `NOTIFY_FROM` (notify); `ANTHROPIC_API_KEY`, optional `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`) and `DAILY_AI_LIMIT` (tutor). Both functions' CORS origin is `https://mdate7.github.io`; change it if the app moves to a custom domain.
- **Claude writes migrations; Mihir reviews them and runs `supabase db push` himself.** Never commit service-role, Anthropic or email keys.

## Shipping

1. Work on a branch, never directly on `main`.
2. **If any JS or CSS file is added or renamed, bump `CACHE_NAME` in `sw.js`** and add it to `CORE_ASSETS`.
3. Test locally: run `python3 -m http.server 8000` from the repo root, then check the changed flow at phone width. Run `node tests/logic.test.js`.
4. Open a PR with a plain-English summary, how to test it, and any migration that has to run alongside it.
5. Mihir reviews and merges. Tick shipped items off in `BACKLOG.md` in the same PR.
