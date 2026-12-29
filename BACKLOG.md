# Backlog

Tick items off in the same PR that ships them. **Next up** is Mihir's priority order.

## Next up

- [x] Mihir: create the Supabase project, run the `learner_state` migration, and paste the URL and publishable key into `js/config.js`.
- [ ] Mihir: change the Magic Link email template to include `{{ .Token }}`, set the Site URL, and turn off sign-ups once you and Rohan have both signed in.
- [ ] Mihir: turn on GitHub Pages (Settings → Pages → deploy from `main`, root).

## Phase 1 — Foundations

- [x] PWA shell, design tokens, bottom tabs
- [x] Sections with Learn → Quiz
- [x] Script help on any Hindi word (letter-by-letter breakdown, audio)
- [x] My words, Dictionary and Phrases, with known words marked
- [x] Spaced-repetition review and "Quiz my words"
- [x] Optional Supabase sign-in and sync
- [ ] Hand-check every word and phrase in `js/data.js` with someone fluent (Mum, Dad or Aji?)
- [x] Listen and Speak switches, so Rohan can practise somewhere busy (his feedback, 7 Dec)

## Phase 2 — Motivation and feedback

- [x] Snacks: samosa (quiz or review finished), bhajiya (every 10 words known), dosa (section completed), Alphonso mango (25 words in long-term memory for now)
- [x] Prize shop: Mihir sets the prizes and their costs (`js/prizes.js`); redeeming emails Mihir; Mihir marks them fulfilled
- [x] Requests and voting: new section or feature, upvotes, status, Mihir's replies; email to Mihir (Edge Function + Resend)
- [x] "Request a section" link on Home
- [ ] Mihir: run the Phase 2 migration, add yourself to `admins`, deploy `notify` and set its secrets (see PR #2)
- [x] Snacks as one currency (5 samosas = 1 bhajiya, 5 bhajiyas = 1 mango, 4 mangoes = 1 dosa); only dosas buy prizes: a pint (1), a meal out (5), a many-dosa breakfast (10)
- [ ] Let Mihir edit prizes from the admin screen instead of `js/prizes.js`

- [x] Admin: see Rohan's tiffin, which prizes he can claim now, and the ones he's had
- [x] Christmas present: two dosas to keep or spin double or nothing
- [x] A link to the present with its own WhatsApp preview (`christmas/`)
- [x] New Year message (`js/newyear.js`)
- [ ] Mihir: run the `christmas_gift` migration and set the present's chances in Supabase before 25 December

## Grammar clinic

- [x] Group the sections on Home, with "Carry on with"

- [x] Try-it preview in the app, with a one-time invitation, a Home card and feedback to Mihir
- [x] Read Rohan's feedback and update the spec (own tab; Talk and News become Practise)
- [x] The clinic, starting with noun gender, and gender shown in Words
- [ ] Romanisation setting: Never, When I ask or Always
- [x] Clinic topics from existing sentences: past and ने, present, future, linking words
- [ ] Postpositions, का/की/के, commands, सकना/चाहना/चाहिए (need checked content)
- [ ] Word-order drills (need accepted orders per sentence)
- [ ] Roadmap view and smarter "Suggested next"
- [ ] Typed answers, with spelling slips told apart from grammar mistakes

## Phase 3 — AI features

- [x] News reader: add an article by link or pasted text; highlight new words; tap to save; "Save all"; easier-Hindi version
- [x] Scenarios: saved situations practised as AI role-play with gentle corrections, hints, voice input and "Save phrase"
- [x] Ask about anything on a card ("why मैंने?"): "Ask the tutor" in script help
- [ ] Mihir: run the Phase 3 migration, deploy `tutor` and set `ANTHROPIC_API_KEY` (see PR #3)
- [ ] Show Mihir tutor usage (calls per day) in the admin screen

## Words

- [x] Word bank of ~300 everyday words, by topic, in the Dictionary
- [x] Look up any word with the tutor; look-ups are logged for Mihir as word requests
- [x] Word of the day on Home (unknown words first, example sentence, no repeats for 30 days)
- [x] Eight more sections: Travel, News & politics, Present / Past / Future tense, Indian history, Hinduism, Cooking
- [x] "Ask for the next level" on every section; harder levels are new sections sharing a `series`
- [x] The tutor drafts a section for each section request; Mihir edits and publishes it from the admin screen, no code change
- [ ] Mihir: run the `live_sections` migration and redeploy `tutor` (see PR #11)
- [x] Sort requests on the admin screen into Ready to go / Needs a chat / Just a note; only ready section requests get auto-drafted
- [ ] Mihir: run the `request_triage` migration and redeploy `tutor` (see the request-triage PR)
- [ ] Mihir: run the word-requests migration and redeploy `tutor` (see PR #5)
- [ ] Add the best looked-up words to the word bank every so often

## Birthday launch (30 Nov)

- [x] Birthday welcome tour: message from Mihir, how it works, install and sign-in steps, a dosa as a present
- [ ] Mihir: merge #5 then #6, run the word-requests migration, redeploy `tutor`, check the live site, then send Rohan the link
- [ ] After Rohan has signed in: turn off new sign-ups in Supabase

## Listen

- [x] Tutor-written listening episodes on a topic Rohan picks, read aloud with transcript, slow mode and word saving
- [x] One-time question: does Rohan listen to Hindi podcasts, and which?
- [ ] Mihir: run the listen migration, redeploy `tutor` and `notify` (see PR #8)
- [ ] Depending on his answer: real podcast clips (transcribed with a speech-to-text service) alongside episodes

## Family tree

- [x] Rohan adds his own family, works out the Hindi word for each, sees them on a tree and plays who's who (`js/family.js`)
- [x] Add anyone's partner, children, siblings and cousins, and see everyone in one picture (`js/family-map.js`)
- [x] Write sentences about each person in Hindi, checked by the tutor
- [ ] A fluent speaker checks the borrowed words for cousins' families and great-aunts and uncles
- [ ] A fluent speaker checks the 39 new words, and the word for a younger brother's wife

## Later / ideas

- [ ] Play Store version: wrap the PWA as a Trusted Web Activity (Bubblewrap or PWABuilder) on the internal testing track
- [ ] Keep the free Supabase project from pausing after a week of no use (scheduled ping) if Rohan takes a break
- [ ] Optional reminder that Rohan sets himself (his time, his wording)
- [ ] Typing answers in Devanagari as a harder quiz mode
