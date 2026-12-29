// Run with: node tests/logic.test.js
// Covers the parts that are easy to get subtly wrong: spaced repetition,
// merging two copies of progress, script breakdown, and the lesson data itself.

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ctx = { console };
vm.createContext(ctx);
for (const f of ["js/data.js", "js/wordbank.js", "js/script-help.js", "js/speech.js", "js/store.js", "js/prizes.js", "js/rewards.js", "js/news.js", "js/talk.js", "js/words.js", "js/listen.js", "js/live-sections.js", "js/groups.js", "js/prior-learning.js", "js/quiz.js", "js/ideas.js", "js/gift.js", "js/noun-gender.js", "js/grammar-points.js", "js/clinic.js"]) {
  const code = fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/^const (\w+) =/gm, "var $1 =");
  vm.runInContext(code, ctx, { filename: f });
}
const { Store, Script, SECTIONS, ITEMS, DICTIONARY, Rewards, PRIZES, News, Talk, Wotd, WORD_BANK, Listen, Levels, LiveSections, Prior, PRIOR_LEARNING, Speech, Sound, Quiz, Admin, Gift, Groups, SECTION_GROUPS, Clinic, NOUN_GENDER, GENDER_ADJ, GRAMMAR_POINTS } = ctx;
const DAY = 864e5;
let passed = 0;
// Objects made inside the vm context have their own Array prototype, so
// deepStrictEqual needs plain copies.
const plain = (x) => JSON.parse(JSON.stringify(x));
const test = (name, fn) => { fn(); passed++; console.log("✓", name); };

test("lesson data: no duplicate Hindi within the dictionary", () => {
  const seen = new Set();
  for (const d of DICTIONARY) { assert.ok(!seen.has(d.hi), "duplicate " + d.hi); seen.add(d.hi); }
});

test("lesson data: every item has Hindi, romanisation and English", () => {
  for (const i of ITEMS) {
    assert.ok(Script.isHindi(i.hi), "not Devanagari: " + i.hi);
    assert.ok(i.rom && i.en, "missing fields: " + i.hi);
  }
  assert.ok(SECTIONS.every((s) => s.items.length >= 4), "every section has enough items for a 4-option quiz");
});

test("levels: every section starts at level 1, and only the top level asks for the next", () => {
  const travel = SECTIONS.find((s) => s.id === "travel");
  assert.strictEqual(Levels.of(travel), 1);
  assert.ok(Levels.isTop(travel));
  assert.strictEqual(Levels.requestKey(travel), "Next level of “Travel” (level 2)");
  // Add a level 2 for the test, then take it out again.
  const two = { id: "travel-2", series: "travel", level: 2, hi: "सफ़र २", en: "Travel 2", kind: "phrase", items: [] };
  SECTIONS.push(two);
  try {
    assert.ok(!Levels.isTop(travel), "level 1 no longer offers the next level");
    assert.ok(Levels.isTop(two));
    assert.strictEqual(Levels.requestKey(two), "Next level of “Travel” (level 3)");
  } finally { SECTIONS.pop(); }
});

test("live sections: published rows join the lessons, skip taken lines, and can be taken out", () => {
  const before = { s: SECTIONS.length, i: ITEMS.length, d: DICTIONARY.length };
  const bankWord = DICTIONARY.find((d) => d.section === "bank");
  const row = { id: "travel-2", series: "travel", level: 2, hi: "सफ़र २", en: "Travel 2", kind: "phrase", status: "published", items: [
    { hi: "प्लेटफ़ॉर्म कौन सा है?", rom: "platform kaun sa hai?", en: "Which platform is it?", note: "" },
    { hi: "ट्रेन लेट है", rom: "train late hai", en: "The train is late", note: "" },
    { hi: "मुझे खिड़की वाली सीट चाहिए", rom: "mujhe khidki waali seat chaahiye", en: "I’d like a window seat", note: "" },
    { hi: "वापसी का टिकट", rom: "vaapsi ka ticket", en: "Return ticket", note: "" },
    { hi: bankWord.hi, rom: bankWord.rom, en: bankWord.en, note: "" },
    { hi: "सीधे जाइए", rom: "seedhe jaaiye", en: "Go straight on", note: "already in Travel" },
    { hi: "not hindi", rom: "x", en: "x", note: "" }
  ] };
  LiveSections.apply([row, { id: "Bad id!", kind: "word", hi: "x", en: "x", items: [] }]);
  try {
    const k = SECTIONS.findIndex((s) => s.id === "travel-2");
    assert.ok(k > 0 && SECTIONS[k - 1].id === "travel", "next level sits right after its series");
    assert.strictEqual(SECTIONS.length, before.s + 1, "the bad row is ignored");
    const lines = ITEMS.filter((i) => i.section === "travel-2").map((i) => i.hi);
    assert.strictEqual(lines.length, 5, "the Travel duplicate and the non-Hindi line are left out");
    assert.ok(!DICTIONARY.some((d) => d.section === "bank" && d.hi === bankWord.hi), "a word-bank word moves into the section");
    const seen = new Set();
    for (const d of DICTIONARY) { assert.ok(!seen.has(d.hi), "duplicate " + d.hi); seen.add(d.hi); }
    assert.ok(!Levels.isTop(SECTIONS[k - 1]) && Levels.isTop(SECTIONS[k]), "level 2 now offers level 3");
    LiveSections.apply([row]);
    assert.strictEqual(SECTIONS.length, before.s + 1, "re-applying doesn't add it twice");
  } finally { LiveSections.remove(); }
  assert.strictEqual(SECTIONS.length, before.s);
  assert.strictEqual(ITEMS.length, before.i);
  assert.ok(!SECTIONS.some((s) => s.id === "travel-2"));
  // The moved word-bank word comes back on the next page load, not before.
  assert.strictEqual(DICTIONARY.length, before.d - 1);
  DICTIONARY.push(bankWord);
});

test("store: 'I know this' makes a word known, due in 3 days", () => {
  Store.load();
  const now = Date.UTC(2026, 10, 28);
  const r = Store.markKnown({ hi: "भाई", rom: "bhai", en: "Brother", kind: "word" }, now);
  assert.strictEqual(Store.status("भाई"), "known");
  assert.strictEqual(r.due, now + 3 * DAY);
});

test("store: right answers climb boxes, a wrong one resets to box 1 due now", () => {
  Store.load();
  const now = Date.UTC(2026, 10, 28);
  const item = { hi: "पानी", rom: "paani", en: "Water", kind: "word" };
  Store.answer(item, true, now);
  assert.strictEqual(Store.rec("पानी").box, 2);
  assert.strictEqual(Store.status("पानी"), "learning");
  Store.answer(item, true, now);
  assert.strictEqual(Store.status("पानी"), "known");
  Store.answer(item, false, now);
  const r = Store.rec("पानी");
  assert.strictEqual(r.box, 1);
  assert.strictEqual(r.due, now);
  assert.strictEqual(r.wrong, 1);
});

test("store: boxes cap at 6 (35 days)", () => {
  Store.load();
  const now = Date.UTC(2026, 10, 28);
  const item = { hi: "चाय", rom: "chai", en: "Tea", kind: "word" };
  for (let k = 0; k < 10; k++) Store.answer(item, true, now);
  assert.strictEqual(Store.rec("चाय").box, 6);
  assert.strictEqual(Store.rec("चाय").due, now + 35 * DAY);
});

test("store: due list puts the hardest words first", () => {
  Store.load();
  const now = Date.UTC(2026, 10, 28);
  Store.answer({ hi: "दाल", rom: "daal", en: "Lentils", kind: "word" }, false, now);
  Store.answer({ hi: "दाल", rom: "daal", en: "Lentils", kind: "word" }, false, now);
  Store.answer({ hi: "दूध", rom: "doodh", en: "Milk", kind: "word" }, false, now);
  Store.markKnown({ hi: "आम", rom: "aam", en: "Mango", kind: "word" }, now);
  const due = Store.due(now).map((r) => r.hi);
  assert.deepStrictEqual(plain(due), ["दाल", "दूध"]);
});

test("store: practice days count per month and never break", () => {
  Store.load();
  Store.practised(Date.UTC(2026, 10, 2, 12));
  Store.practised(Date.UTC(2026, 10, 2, 13));
  Store.practised(Date.UTC(2026, 10, 20, 12));
  Store.practised(Date.UTC(2026, 9, 30, 12));
  assert.strictEqual(Store.daysThisMonth(Date.UTC(2026, 10, 28, 12)), 2);
});

test("merge: newer word record wins, days are combined, nothing is lost", () => {
  const a = Store.blank(), b = Store.blank();
  a.words["एक"] = { hi: "एक", box: 4, t: 200 };
  b.words["एक"] = { hi: "एक", box: 1, t: 100 };
  b.words["दो"] = { hi: "दो", box: 2, t: 50 };
  a.days = ["2026-11-01"]; b.days = ["2026-11-02"];
  const m = Store.merge(a, b);
  assert.strictEqual(m.words["एक"].box, 4);
  assert.strictEqual(m.words["दो"].box, 2);
  assert.deepStrictEqual(plain(m.days), ["2026-11-01", "2026-11-02"]);
});

test("script: भाई breaks into भा + ई", () => {
  const g = Script.breakdown("भाई").filter((x) => !x.sep);
  assert.deepStrictEqual(plain(g.map((x) => x.text)), ["भा", "ई"]);
  assert.strictEqual(g[0].sound, "bhaa");
  assert.ok(g[0].parts[0].what.includes("puff of air"));
});

test("script: conjuncts stay together (बच्चा, ग्यारह)", () => {
  assert.deepStrictEqual(plain(Script.breakdown("बच्चा").filter((x) => !x.sep).map((x) => x.text)), ["ब", "च्चा"]);
  const g = Script.breakdown("ग्यारह").filter((x) => !x.sep);
  assert.deepStrictEqual(plain(g.map((x) => x.text)), ["ग्या", "र", "ह"]);
  assert.strictEqual(g[0].sound, "gyaa");
});

test("script: nasal signs, nukta and spaces", () => {
  const g = Script.breakdown("हाँ, ज़रूर");
  assert.strictEqual(g[0].text, "हाँ");
  assert.strictEqual(g[0].sound, "haan");
  assert.ok(g[1].sep);
  const z = g.filter((x) => !x.sep)[1];
  assert.strictEqual(z.sound, "za");
  assert.ok(z.parts[0].what.includes("zoo"));
});

test("script: a breakdown exists for every lesson item", () => {
  for (const i of ITEMS) {
    const g = Script.breakdown(i.hi).filter((x) => !x.sep);
    assert.ok(g.length > 0, "no letters found in " + i.hi);
    for (const x of g) assert.ok(x.parts.length > 0 && x.parts.every((p) => p.what), "unexplained part in " + i.hi);
  }
});

test("rewards: a samosa for finishing a quiz of 4+ questions, not for tiny ones", () => {
  Store.load();
  Rewards.quizFinished(3);
  assert.strictEqual(Rewards.balance("samosa"), 0);
  Rewards.quizFinished(8);
  assert.strictEqual(Rewards.balance("samosa"), 1);
});

test("rewards: a bhajiya per 10 known words, paid once, never taken back", () => {
  Store.load();
  const words = DICTIONARY.slice(0, 12);
  words.slice(0, 9).forEach((w) => Store.markKnown(w));
  Rewards.check();
  assert.strictEqual(Rewards.balance("bhajiya"), 0);
  Store.markKnown(words[9]);
  Rewards.check();
  assert.strictEqual(Rewards.balance("bhajiya"), 1);
  // A word slipping back to "learning" doesn't cost a bhajiya, and getting
  // it back doesn't pay twice.
  Store.answer(words[0], false);
  Rewards.check();
  Store.markKnown(words[0]);
  Rewards.check();
  assert.strictEqual(Rewards.balance("bhajiya"), 1);
});

test("rewards: a mango when every line in a section is known, once", () => {
  Store.load();
  const colours = ITEMS.filter((i) => i.section === "colours");
  colours.slice(0, -1).forEach((w) => Store.markKnown(w));
  Rewards.check();
  assert.strictEqual(Store.state.snacks.earned.mango, 0);
  Store.markKnown(colours[colours.length - 1]);
  const msgs = Rewards.check();
  assert.strictEqual(Store.state.snacks.earned.mango, 1);
  assert.ok(msgs.some((m) => m.includes("Colours")));
  Rewards.check();
  assert.strictEqual(Store.state.snacks.earned.mango, 1);
});

test("rewards: an Alphonso mango for 25 words in long-term memory", () => {
  Store.load();
  const now = Date.now();
  DICTIONARY.slice(0, 25).forEach((w) => { const r = Store.ensure(w, now); r.box = 5; });
  Rewards.check();
  // One mango for the 25 long-term words (the first 25 words also finish
  // Greetings, which pays a second mango of its own).
  assert.strictEqual(Store.state.snacks.mangoMilestone, 1);
  assert.strictEqual(Store.state.snacks.earned.mango, 2);
});

test("rewards: snacks roll up 5 / 5 / 4 into dosas automatically", () => {
  Store.load();
  const e = Store.state.snacks.earned;
  e.samosa = 12; e.bhajiya = 9; e.mango = 3;          // 12 + 45 + 75 = 132 samosas' worth
  assert.strictEqual(Rewards.balanceValue(), 132);
  assert.deepStrictEqual(plain(Rewards.breakdown(132)), { dosa: 1, mango: 1, bhajiya: 1, samosa: 2 });
  assert.strictEqual(Rewards.balance("dosa"), 1);
  assert.strictEqual(Rewards.nextDosa(), 0.32);
});

test("rewards: only dosas buy prizes, and spending them is final", () => {
  Store.load();
  const pint = PRIZES.find((x) => x.id === "pint");
  const meal = PRIZES.find((x) => x.id === "meal-out");
  const breakfast = PRIZES.find((x) => x.id === "dosa-breakfast");
  assert.ok(PRIZES.every((p) => Object.keys(p.cost).join() === "dosa"));
  assert.deepStrictEqual([pint.cost.dosa, meal.cost.dosa, breakfast.cost.dosa], [1, 5, 10]);
  Store.state.snacks.earned.mango = 22;                  // 5.5 dosas' worth
  assert.strictEqual(Rewards.canAfford(meal), true);
  assert.strictEqual(Rewards.toGo(breakfast), "5 more dosas");
  Store.state.snacks.spent.dosa = 5;                     // spent on the meal out
  assert.strictEqual(Rewards.balance("dosa"), 0);
  assert.strictEqual(Rewards.balance("mango"), 2);
  assert.strictEqual(Rewards.canAfford(pint), false);
  assert.strictEqual(Rewards.toGo(pint), "1 more dosa");
});

test("rewards: old section dosas become mangoes, and can't come back through sync", () => {
  const old = { earned: { samosa: 4, bhajiya: 1, dosa: 2, mango: 1 }, spent: {}, sections: { colours: 1, family: 2 } };
  const upgraded = Object.assign(Store.blank(), { snacks: Store.mergeSnacks(Store.blankSnacks(), old) });
  const stale = Object.assign(Store.blank(), { snacks: old });
  const m = Store.merge(upgraded, stale);
  assert.strictEqual(m.snacks.earned.dosa, 0);
  assert.strictEqual(m.snacks.earned.mango, 3);
  assert.strictEqual(m.snacks.v, 2);
});

test("rewards: syncing two phones keeps the larger snack counts", () => {
  const a = Store.blank(), b = Store.blank();
  a.snacks.earned.samosa = 5; b.snacks.earned.samosa = 3;
  b.snacks.earned.dosa = 2; b.snacks.sections = { colours: 1 };
  a.snacks.bhajiyaMilestone = 2;
  const m = Store.merge(a, b);
  assert.strictEqual(m.snacks.earned.samosa, 5);
  assert.strictEqual(m.snacks.earned.dosa, 2);
  assert.strictEqual(m.snacks.bhajiyaMilestone, 2);
  assert.ok(m.snacks.sections.colours);
});

test("news: saving an article's words adds them as 'learning', once", () => {
  Store.load();
  Store.state.articles.a1 = { id: "a1", added: 1, t: 1, title_hi: "सर्दी", title_en: "Winter", paragraphs: [], simplified: [],
    vocab: [{ hi: "कोहरा", rom: "kohra", en: "fog", note: "" }, { hi: "तापमान", rom: "taapmaan", en: "temperature", note: "" }],
    phrases: [{ hi: "मौसम विभाग", rom: "mausam vibhaag", en: "weather department", note: "" }] };
  const a = News.get("a1");
  assert.strictEqual(News.saveAll(a), 3);
  assert.strictEqual(Store.status("कोहरा"), "learning");
  assert.strictEqual(Store.rec("मौसम विभाग").kind, "phrase");
  assert.strictEqual(News.saveAll(a), 0);
  assert.strictEqual(News.lookup("तापमान").en, "temperature");
});

test("news: a mango once every word from an article (5+) is known", () => {
  Store.load();
  const vocab = ["एक", "दो", "तीन", "चार", "पाँच"].map((hi) => ({ hi, rom: hi, en: hi, note: "" }));
  Store.state.articles.a2 = { id: "a2", added: 1, t: 1, title_hi: "", title_en: "Numbers", paragraphs: [], simplified: [], vocab, phrases: [] };
  vocab.slice(0, 4).forEach((v) => Store.markKnown(v));
  Rewards.check();
  assert.strictEqual(Rewards.balance("mango"), 0);
  Store.markKnown(vocab[4]);
  Rewards.check();
  assert.strictEqual(Rewards.balance("mango"), 1);
  Rewards.check();
  assert.strictEqual(Rewards.balance("mango"), 1);
});

test("talk: 6 replies with at most one slip masters a scenario and pays one mango", () => {
  Store.load();
  Talk.session = { id: "uday", messages: [], mistakes: 1, mine: 6 };
  Talk.finish();
  assert.strictEqual(Talk.stats("uday").mastered, true);
  assert.strictEqual(Talk.stats("uday").best, 1);
  assert.strictEqual(Rewards.balance("mango"), 1);
  Talk.session = { id: "uday", messages: [], mistakes: 0, mine: 7 };
  Talk.finish();
  assert.strictEqual(Rewards.balance("mango"), 1, "only the first mastery pays");
  assert.strictEqual(Talk.stats("uday").practised, 2);
  Talk.session = { id: "aji", messages: [], mistakes: 2, mine: 8 };
  Talk.finish();
  assert.strictEqual(Talk.stats("aji").mastered, false);
});

test("sync: articles and scenarios merge record by record, deletions included", () => {
  const a = Store.blank(), b = Store.blank();
  a.articles = { x: { id: "x", t: 5, title_en: "kept" }, y: { id: "y", t: 1, title_en: "old" } };
  b.articles = { y: { id: "y", t: 9, deleted: true }, z: { id: "z", t: 2, title_en: "new" } };
  b.scenarios = { s1: { id: "s1", custom: true, title: "Shop", t: 3 } };
  const m = Store.merge(a, b);
  assert.strictEqual(m.articles.x.title_en, "kept");
  assert.strictEqual(m.articles.y.deleted, true);
  assert.strictEqual(m.articles.z.title_en, "new");
  assert.strictEqual(m.scenarios.s1.title, "Shop");
});

test("word bank: 300+ everyday words, complete and in Devanagari, none duplicated", () => {
  const bank = DICTIONARY.filter((d) => d.section === "bank");
  assert.ok(bank.length >= 300, "bank has " + bank.length);
  const all = Object.values(WORD_BANK).flat();
  assert.strictEqual(new Set(all.map((r) => r[0])).size, all.length, "a word appears twice in the bank");
  for (const r of all) {
    assert.ok(Script.isHindi(r[0]) && r[1] && r[2], "incomplete bank line: " + r.join(" | "));
    assert.ok(Script.breakdown(r[0]).some((g) => !g.sep), "no letters in " + r[0]);
  }
});

test("word of the day: same word all day, unknown words first, no repeats for 30 days", () => {
  Store.load();
  const day = (n) => Date.UTC(2026, 11, 1, 12) + n * 864e5;
  const w1 = Wotd.today(day(0));
  assert.strictEqual(Wotd.today(day(0) + 3600e3).hi, w1.hi, "stable through the day");
  assert.strictEqual(Store.rec(w1.hi), null, "a word Rohan hasn't met");
  const seen = new Set([w1.hi]);
  for (let n = 1; n < 30; n++) seen.add(Wotd.today(day(n)).hi);
  assert.strictEqual(seen.size, 30, "30 different words in 30 days");
});

test("word of the day: skips words Rohan already has", () => {
  Store.load();
  const words = DICTIONARY.filter((d) => d.kind === "word");
  words.slice(0, words.length - 1).forEach((w) => Store.ensure(w));
  const w = Wotd.today(Date.UTC(2026, 11, 5, 12));
  assert.strictEqual(w.hi, words[words.length - 1].hi);
});

test("word of the day: two phones on the same day keep the first pick", () => {
  const a = { date: "2026-12-01", hi: "हवा", t: 100, example: null };
  const b = { date: "2026-12-01", hi: "पेड़", t: 200, example: { hi: "x" } };
  const m = Wotd.merge(a, b);
  assert.strictEqual(m.hi, "हवा");
  assert.strictEqual(Wotd.merge(a, { date: "2026-12-02", hi: "नदी", t: 50 }).hi, "नदी");
  assert.strictEqual(Wotd.mergeHistory([{ date: "1", hi: "a" }], [{ date: "1", hi: "b" }, { date: "2", hi: "c" }]).length, 2);
});

test("listen: saving an episode's words, its mango once they're all known, and sync", () => {
  Store.load();
  const vocab = ["सूरज", "बारिश", "पेड़", "नदी", "चाँद"].map((hi) => ({ hi, rom: hi, en: hi, note: "" }));
  Store.state.episodes.e1 = { id: "e1", added: 1, t: 1, title_hi: "", title_en: "Weather", speakers: [{ name: "Riya", gender: "female" }, { name: "Arjun", gender: "male" }],
    lines: [{ speaker: "Riya", hi: "आज बारिश है", rom: "", en: "" }], vocab };
  const ep = Listen.get("e1");
  assert.strictEqual(Listen.saveAll(ep), 5);
  assert.strictEqual(Store.status("नदी"), "learning");
  assert.strictEqual(Listen.lookup("चाँद").en, "चाँद");
  vocab.forEach((v) => Store.markKnown(v));
  Rewards.check();
  assert.strictEqual(Store.state.snacks.mangoPaid["episode:e1"] > 0, true);
  const m = Store.merge(Store.state, Object.assign(Store.blank(), { episodes: { e1: { id: "e1", deleted: true, t: 2 } } }));
  assert.strictEqual(m.episodes.e1.deleted, true);
});

test("listen: two speakers get different pitches; the podcast question is asked once", () => {
  Store.load();
  const ep = { speakers: [{ name: "A", gender: "female" }, { name: "B", gender: "female" }] };
  assert.notStrictEqual(Listen.pitchFor(ep, "A"), Listen.pitchFor(ep, "B"));
  assert.strictEqual(Listen.pendingQuestion(), "podcasts");
  Store.state.answers = { podcasts: { option: "no", t: 1 } };
  assert.strictEqual(Listen.pendingQuestion(), null);
});

test("prior learning: his audit's words are added once, known and learning, with no snacks", () => {
  Store.load(); // no localStorage in the tests, so this is a fresh start
  const batch = PRIOR_LEARNING[0];
  // A word he has already met in the app stays exactly as it was.
  const met = DICTIONARY.find((d) => d.hi === batch.known[0][0]) || { hi: batch.known[0][0], rom: "x", en: "x" };
  Store.markLearning(met);
  const before = JSON.stringify(Store.rec(met.hi));
  const added = Prior.apply();
  assert.strictEqual(added, batch.known.length + batch.learning.length - 1);
  assert.strictEqual(JSON.stringify(Store.rec(met.hi)), before);
  assert.strictEqual(Store.status(batch.known[5][0]), "known");
  assert.strictEqual(Store.status(batch.learning[0][0]), "learning");
  // Settling words are spread over a few days, not all due today.
  const dueToday = batch.learning.filter((l) => Store.rec(l[0]).due <= Date.now()).length;
  assert.ok(dueToday < batch.learning.length / 2, "learning words are spread out");
  // Nothing paid, even though it crossed many bhajiya milestones and completed sections.
  const msgs = Rewards.check();
  assert.deepStrictEqual(plain(msgs), []);
  assert.strictEqual(Rewards.totalEarned(), 0);
  // Learning one more word in the app still pays as normal later on.
  const toGo = 10 - (Store.counts().words + Store.counts().phrases) % 10;
  DICTIONARY.filter((d) => !Store.rec(d.hi)).slice(0, toGo).forEach((d) => Store.markKnown(d));
  Rewards.check();
  assert.strictEqual(Rewards.balance("bhajiya"), 1);
  // Running again (or on another phone after sync) adds nothing.
  assert.strictEqual(Prior.apply(), 0);
  const other = Object.assign(Store.blank(), { imports: {} });
  const merged = Store.merge(other, Store.state);
  assert.ok(merged.imports[batch.id], "the import flag syncs");
});

test("prior learning: every line is complete and in Devanagari, none repeated", () => {
  const seen = new Set();
  for (const b of PRIOR_LEARNING) for (const l of [...b.known, ...b.learning]) {
    assert.ok(Script.isHindi(l[0]) && l[1] && l[2], "incomplete: " + l[0]);
    assert.ok(!seen.has(l[0]), "repeated: " + l[0]);
    seen.add(l[0]);
  }
});

test("sound switches: on by default, and older saves without them get them on", () => {
  Store.load();
  assert.strictEqual(Store.state.settings.listen, true);
  assert.strictEqual(Store.state.settings.speak, true);
  assert.strictEqual(Store.state.settings.soundTip, false);
  const saved = { v: 1, name: "Rohan", settings: { roman: true, rate: 0.85, theme: "system", t: 5 }, words: {} };
  ctx.localStorage = { getItem: () => JSON.stringify(saved), setItem: () => {} };
  try {
    Store.load();
    assert.strictEqual(Store.state.settings.listen, true);
    assert.strictEqual(Store.state.settings.speak, true);
    assert.strictEqual(Store.state.settings.roman, true, "keeps his other settings");
  } finally { delete ctx.localStorage; Store.load(); }
});

test("sound switches: with Listen off nothing plays, and a chained episode stops rather than racing on", () => {
  Store.load();
  let ended = 0;
  Store.state.settings.listen = false;
  assert.ok(Speech.muted());
  Speech.speak("नमस्ते", { onend: () => ended++ });
  assert.strictEqual(ended, 0, "onend isn't called, so the next line doesn't start");
  Store.state.settings.listen = true;
  assert.ok(!Speech.muted());
  const html = Sound.switches();
  assert.ok(html.includes('data-act="sound-listen" aria-pressed="true"'));
  Store.state.settings.speak = false;
  assert.ok(Sound.switches().includes('data-act="sound-speak" aria-pressed="false"'));
  Store.load();
});

test("sound switches: turning Listen off mid-quiz makes the listening questions still to come reading ones", () => {
  const it = (hi) => ({ hi, rom: hi, en: hi, kind: "word" });
  Quiz.q = { qs: [{ it: it("एक"), mode: "listen" }, { it: it("दो"), mode: "listen" }, { it: it("तीन"), mode: "eh" }, { it: it("चार"), mode: "listen" }], n: 1, picked: null, done: false };
  Quiz.readingOnly();
  assert.deepStrictEqual(plain(Quiz.q.qs.map((c) => c.mode)), ["listen", "he", "eh", "he"], "already answered stays; the rest switch");
  assert.ok(Quiz.q.qs[1].quiet && Quiz.q.qs[3].quiet && !Quiz.q.qs[2].quiet);
  Quiz.q = { qs: [{ it: it("एक"), mode: "listen" }, { it: it("दो"), mode: "listen" }], n: 0, picked: 2, done: false };
  Quiz.readingOnly();
  assert.strictEqual(Quiz.q.qs[0].mode, "listen", "a question he's already answered isn't changed under him");
  assert.strictEqual(Quiz.q.qs[1].mode, "he");
  Quiz.q = null;
});

test("quiz: wrong answers look like the right one, so a sentence isn't the only sentence", () => {
  const it = { hi: "वह बाज़ार से आई", rom: "vah baazaar se aayi", en: "She came from the market", kind: "phrase" };
  const pool = [it, ...DICTIONARY.filter((d) => ["चाचा", "दस", "पचास"].includes(d.hi))];
  for (let k = 0; k < 50; k++) {
    const opts = Quiz.options(it, pool);
    assert.strictEqual(opts.length, 4);
    assert.ok(opts.every((o) => Quiz.words(o.hi) >= 3), "single-word distractor next to a sentence");
    assert.strictEqual(new Set(opts.map((o) => o.en)).size, 4, "two options mean the same thing");
  }
  const word = DICTIONARY.find((d) => d.hi === "चाचा");
  for (let k = 0; k < 50; k++) assert.ok(Quiz.options(word, ITEMS.filter((i) => i.section === "family")).every((o) => Quiz.words(o.hi) === 1));
});

test("admin triage: sections are ready, features need a chat, thank-yous are notes, and Mihir's choice wins", () => {
  const g = (kind, body, triage) => Admin.triage({ kind, body, triage });
  assert.strictEqual(g("section", "Next level of numbers, using numbers 1-100 In sentences for me to identify, translate and use"), "ready");
  assert.strictEqual(g("section", "Great thank you - didn't mean to upgrade it to 2. That works very well"), "note");
  assert.strictEqual(g("feature", "A dark mode would be nice, could you add it?"), "discuss");
  assert.strictEqual(g("section", "Thanks! Could I have more food words?"), "ready");
  assert.strictEqual(g("section", "Great thank you", "discuss"), "discuss");
  assert.ok(Admin.done({ status: "shipped" }) && !Admin.done({ status: "planned" }));
});

test("gift: the wheel always stops on the side the server chose", () => {
  for (const won of [true, false]) for (let pick = 0; pick < 3; pick++) for (const wobble of [-1, 0, 1]) {
    // Segment under the pointer after turning clockwise by `deg`; even = double.
    const deg = Gift.landing(won, pick, wobble);
    const k = Math.round((((-deg % 360) + 360) % 360) / 60) % 6;
    assert.strictEqual(k % 2 === 0, won);
  }
});

test("gift: dosas are paid once, only when it's settled, and never in a preview", () => {
  Store.state = Store.blank();
  Gift.status = { available: true, dosas: 4, spins: 1, done: false };
  Gift.pay();
  assert.strictEqual(Store.state.snacks.earned.dosa, 0, "still deciding");
  assert.strictEqual(Gift.screenFor(Gift.status), "won", "he comes back to the second offer");
  Gift.status.done = true;
  Gift.preview = { dosas: 8, done: true };
  Gift.pay();
  assert.strictEqual(Store.state.snacks.earned.dosa, 0, "a preview pays nothing");
  Gift.preview = null;
  const other = JSON.parse(JSON.stringify(Store.state));
  Gift.pay(); Gift.pay();
  assert.strictEqual(Store.state.snacks.earned.dosa, 4);
  // A second phone that also paid it merges to the same total.
  const mine = Store.state;
  Store.state = other; Gift.pay();
  assert.strictEqual(Store.merge(mine, Store.state).snacks.earned.dosa, 4);
  assert.ok(Gift.isChristmas(new Date(2026, 11, 25, 9)) && !Gift.isOpenDay(new Date(2026, 11, 24, 23)));
});

test("new year: snacks are only hidden, new ones still show, and everything comes back", () => {
  const code = fs.readFileSync(path.join(__dirname, "../js/newyear.js"), "utf8").replace(/^const (\w+) =/gm, "var $1 =");
  vm.runInContext(code, ctx, { filename: "js/newyear.js" });
  const { NewYear } = ctx;
  const on = (m, d, h) => new Date(m === 12 ? 2026 : 2027, m - 1, d, h || 0).getTime();
  assert.deepStrictEqual([on(12, 31, 23), on(1, 1), on(1, 2, 23), on(1, 3), on(2, 1)].map((t) => NewYear.phase(t)), ["notice", "gone", "gone", "back", "over"]);
  Store.state = Store.blank();
  Store.state.snacks.earned.dosa = 3;
  const today = Store.today;
  const at = (t) => { Store.today = (n) => today.call(Store, n || t); };
  try {
    at(on(12, 31, 23)); NewYear.ready = true; NewYear.tick();
    assert.strictEqual(Rewards.balance("dosa"), 3);
    assert.strictEqual(NewYear.due(), null);
    at(on(1, 1));
    assert.strictEqual(Rewards.balanceValue(), 0, "empty even before the first look");
    NewYear.tick();
    assert.strictEqual(NewYear.due(), "gone");
    Rewards.quizFinished(5);
    NewYear.tick();
    assert.strictEqual(Rewards.balanceValue(), 1, "a samosa earned on the 1st shows");
    assert.strictEqual(Rewards.realBalance(), 301);
    assert.ok(!Rewards.canAfford(PRIZES[0]));
    const other = Store.blank(); other.newYear = { at: 5, held: 300, goneSeen: true };
    const m = Store.merge(Store.state, other).newYear;
    assert.ok(m.at === 5 && m.goneSeen, "the earlier look wins, seen anywhere is seen");
    at(on(1, 3));
    assert.strictEqual(Rewards.balanceValue(), 301);
    assert.strictEqual(Store.state.snacks.earned.dosa, 3);
    assert.strictEqual(NewYear.due(), "back");
    Store.state.newYear.backSeen = true;
    assert.strictEqual(NewYear.due(), null);
  } finally { Store.today = today; NewYear.ready = false; Store.load(); }
});

test("family: every relation has its word, a spot on a tree, and four fair options", () => {
  const code = fs.readFileSync(path.join(__dirname, "../js/family.js"), "utf8").replace(/^const (\w+) =/gm, "var $1 =");
  vm.runInContext(code, ctx, { filename: "js/family.js" });
  const { Family } = ctx;
  Store.state = Store.blank();
  const keys = Family.keys();
  assert.strictEqual(new Set(keys).size, keys.length, "a key is used twice");
  assert.strictEqual(new Set(keys.map((k) => Family.rel(k).hi)).size, 67);
  for (const k of keys) {
    assert.ok(DICTIONARY.some((d) => d.hi === Family.rel(k).hi), k + " isn't in the dictionary");
    assert.ok(Family.treeOf(k), k + " has nowhere to go on a tree");
    for (let n = 0; n < 10; n++) {
      const o = Family.options(k);
      assert.strictEqual(new Set(o.map((x) => Family.rel(x).hi)).size, 4, k);
      assert.ok(o.includes(k) && o.every((x) => Family.rel(x).sex === Family.rel(k).sex), k);
      assert.ok(o.every((x) => x === k || !Family.accepts(k, x)), k + " is offered with another right answer");
    }
  }
  for (const id of Object.keys(Family.TREES)) for (const k of Family.treeKeys(id)) assert.ok(Family.rel(k), "unknown key " + k);
});

test("family: people are saved, moved between phones, and stay removed", () => {
  const { Family } = ctx;
  Store.state = Store.blank();
  const id = Family.save({ name: "  Test   Person ", rel: "phupha", say: "" });
  assert.strictEqual(Family.people("phupha")[0].name, "Test Person");
  const other = JSON.parse(JSON.stringify(Store.state));
  assert.deepStrictEqual(plain(Family.slot("bhai|bhaiya")), ["bhai"], "an empty spot shows the first word");
  const b = Family.save({ name: "B", rel: "bhaiya" });
  assert.deepStrictEqual(plain(Family.slot("bhai|bhaiya")), ["bhaiya"]);
  assert.deepStrictEqual(plain(Family.slot("?pardada")), []);
  Family.remove(id);
  Store.state.family[id].t += 5;
  assert.ok(!JSON.stringify(Store.state.family[id]).includes("Test"), "the name goes too");
  const m = Store.merge(other, Store.state);
  assert.ok(m.family[id].deleted && m.family[b].name === "B");
  Store.state = m;
  Store.state.family.x = { id: "x", name: "Later", rel: "from-a-newer-version", added: 1, t: 1 };
  assert.strictEqual(Family.people().length, 1, "an unknown relation is skipped, not lost");
});

test("family: who's who needs four relations, counts like a quiz, and pays a samosa", () => {
  const { Family } = ctx;
  Store.state = Store.blank();
  ctx.UI = Object.assign({}, ctx.UI, { lookup: (hi) => DICTIONARY.find((d) => d.hi === hi) });
  for (const [n, rel] of [["A", "dadi"], ["B", "bua"], ["C", "phupha"]]) Family.save({ name: n, rel });
  assert.strictEqual(Family.start(), false);
  Family.save({ name: "D", rel: "nani" });
  assert.strictEqual(Family.start(), true);
  assert.ok(Family.game.qs.every((q) => (q.key === "nani" ? q.opts : q.tree === "dad")), "a tree with one person on it asks for the word instead");
  const first = Family.game.qs[0].key;
  const wrong = first === "bua" ? "dadi" : "bua";
  Family.answer(wrong);
  Family.answer(first); // a second tap doesn't count
  assert.strictEqual(Family.game.score, 0);
  assert.strictEqual(Store.rec(Family.rel(first).hi).box, 1);
  Family.next();
  while (!Family.game.done) { Family.answer(Family.game.qs[Family.game.n].key); Family.next(); }
  assert.strictEqual(Family.game.score, 3);
  assert.strictEqual(Store.state.snacks.earned.samosa, 1);
  assert.ok(Family.accepts("bhai", "bhaiya") && !Family.accepts("bhaiya", "bhai") && !Family.accepts("chacha", "taau"));
  delete ctx.UI;
  Store.load();
});

test("family: partners, children, siblings and cousins at every level get the right word, or none", () => {
  const { Family } = ctx;
  Store.state = Store.blank();
  const add = (name, rel) => Family.get(Family.save({ name, rel }));
  const words = (p, link) => plain(Family.derive(p, link)).map((c) => c.rel || c.as);
  const link = (p, l, name) => { const c = Family.derive(p, l)[0] || {}; return Family.get(Family.save({ name, rel: c.rel || "", as: c.as || "", of: p.id, link: l, sex: Family.linkInfo(l).sex })); };
  const bua = add("B", "bua");
  assert.deepStrictEqual(words(bua, "husband"), ["phupha"]);
  assert.deepStrictEqual(words(bua, "son"), ["phuphera"]);
  assert.deepStrictEqual(words(bua, "brother"), ["taau", "chacha"], "depends on age, so he's asked");
  const dadi = add("G", "dadi");
  assert.deepStrictEqual(words(dadi, "son"), ["pita", "taau", "chacha"]);
  assert.deepStrictEqual(words(dadi, "sister"), ["dadi"]);
  // Every relation's own answers are real relations of the right sex.
  for (const k of Family.keys()) for (const l of ["husband", "wife", "son", "daughter", "brother", "sister", "cousin-m", "cousin-f"]) {
    for (const c of Family.derive({ id: "t", rel: k }, l)) assert.strictEqual(Family.rel(c.rel || c.as).sex, Family.linkInfo(l).sex, k + " " + l);
  }
  // Further out: a cousin's family borrows words; past that there's no checked one.
  const cousin = link(bua, "son", "C");
  const wife = link(cousin, "wife", "W");
  assert.deepStrictEqual([wife.rel, wife.as], ["", "bhabhi"]);
  assert.deepStrictEqual(words(wife, "daughter"), ["bhateeji"], "through the wife is the same as through the cousin");
  const girl = link(wife, "daughter", "D");
  const boy = link(girl, "son", "S");
  assert.deepStrictEqual([boy.rel, boy.as || ""], ["", ""]);
  assert.strictEqual(Family.how(boy), "D’s son");
  const names = (list) => plain(list.map((p) => p.name)).sort();
  const k = Family.kin(cousin);
  assert.deepStrictEqual([names(k.parents), names(k.partners), names(k.kids)], [["B"], ["W"], ["D"]]);
  assert.strictEqual(Family.beyond(cousin.id), 3);
  assert.strictEqual(Family.people("bhabhi").length, 0, "a cousin's wife isn't put in the brother's wife spot");
  // Editing keeps the link; removing takes the people who hang off them.
  Family.save({ id: wife.id, name: "Wife", rel: "", say: "x" });
  assert.strictEqual(Family.get(wife.id).of, cousin.id);
  Family.remove(cousin.id);
  assert.deepStrictEqual(names(Family.everyone()), ["B", "G"]);
});

test("family: sentences stay with the person, through edits, and have a limit", () => {
  const { Family } = ctx;
  Store.state = Store.blank();
  const id = Family.save({ name: "A", rel: "bua" });
  assert.strictEqual(Family.saveFact(id, { hi: "   " }), false);
  assert.ok(Family.saveFact(id, { hi: " वह  दिल्ली में रहती है। ", en: "She lives in Delhi." }));
  const f = Family.facts(Family.get(id))[0];
  assert.strictEqual(f.hi, "वह दिल्ली में रहती है।");
  Family.save({ id, name: "B", rel: "bua", say: "" }); // changing the name keeps them
  assert.strictEqual(Family.facts(Family.get(id)).length, 1);
  Family.saveFact(id, { id: f.id, hi: "नया" });
  assert.deepStrictEqual(plain(Family.facts(Family.get(id)).map((x) => x.hi)), ["नया"]);
  for (let i = 0; i < 20; i++) Family.saveFact(id, { hi: "x" + i });
  assert.strictEqual(Family.facts(Family.get(id)).length, Family.FACTS);
  Family.removeFact(id, f.id);
  assert.ok(!Family.facts(Family.get(id)).some((x) => x.id === f.id));
  Store.load();
});

test("family map: everyone appears exactly once, nobody overlaps, whatever is missing", () => {
  const { Family } = ctx;
  const code = fs.readFileSync(path.join(__dirname, "../js/family-map.js"), "utf8").replace(/^const (\w+) =/gm, "var $1 =");
  vm.runInContext(code, ctx, { filename: "js/family-map.js" });
  const { FamilyMap } = ctx;
  let seed = 7;
  const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const links = ["husband", "wife", "son", "daughter", "brother", "sister", "cousin-m", "cousin-f"];
  for (let round = 0; round < 200; round++) {
    Store.state = Store.blank();
    const keys = Family.keys();
    for (let n = rnd(25) + 1; n; n--) {
      const now = Family.everyone();
      if (now.length && rnd(2)) {
        const p = now[rnd(now.length)], l = links[rnd(8)], c = Family.derive(p, l);
        const pick = c.length ? c[rnd(c.length)] : {};
        Family.save({ name: "P" + n, rel: pick.rel || "", as: pick.as || "", of: p.id, link: l, sex: Family.linkInfo(l).sex });
      } else Family.save({ name: "P" + n, rel: keys[rnd(keys.length)] });
    }
    const { nodes, lines, at } = FamilyMap.layout();
    const real = nodes.filter((x) => !x.ghost && !x.you).map((x) => x.id).sort();
    assert.deepStrictEqual(plain(real), plain(Family.everyone().map((p) => p.id).sort()), "round " + round);
    assert.strictEqual(new Set(nodes.map((x) => x.id)).size, nodes.length);
    for (const a of nodes) for (const b of nodes) if (a !== b && a.gen === b.gen) assert.ok(Math.abs(a.x - b.x) > 45, "overlap in round " + round);
    lines.forEach((l) => [...l.from, ...l.to].forEach((id) => assert.ok(at[id], "a line to nobody")));
    Family.everyone().forEach((p) => Family.kin(p));
  }
  Store.load();
});

test("admin: Rohan's balance is what he earned minus his own redemptions", () => {
  const t = { user_id: "r", snacks: { v: 2, earned: { dosa: 3, mango: 2 }, spent: { dosa: 0 } } };
  Admin.redemptions = [{ user_id: "r", cost: { dosa: 1 } }, { user_id: "mihir", cost: { dosa: 5 } }];
  const v = Admin.balanceOf(t);
  assert.strictEqual(v, 250);
  assert.ok(Rewards.canAfford(PRIZES[0], v) && !Rewards.canAfford(PRIZES[1], v));
  assert.strictEqual(Rewards.toGo(PRIZES[1], v), "3 more dosas");
});

test("groups: every built-in section is in exactly one group, levels with their series", () => {
  const ids = SECTION_GROUPS.flatMap((g) => g.series);
  assert.strictEqual(new Set(ids).size, ids.length, "no series is in two groups");
  for (const s of SECTIONS.filter((x) => !x.live)) assert.notStrictEqual(Groups.of(s).id, "new", "no group: " + s.id);
  const people = Groups.get("people");
  const family = Groups.series(people).find((r) => r.key === "family");
  assert.deepStrictEqual(plain(family.levels.map((s) => s.id)), ["family", "family-2"]);
  assert.strictEqual(Groups.sections(Groups.get("script")).every((s) => s.script), true);
  assert.ok(!Groups.list().some((g) => g.id === "new"), "no empty New group");
  for (const g of SECTION_GROUPS) for (const k of g.series) assert.ok(SECTIONS.some((s) => Levels.series(s) === k), "unknown series " + k);
});

test("groups: a published next level joins its series; a new series goes in New from Mihir", () => {
  const before = SECTIONS.length;
  const items = (p) => [1, 2, 3, 4, 5].map((n) => ({ hi: p + "नमूना" + "क".repeat(n), rom: "x" + n, en: "x" + n }));
  LiveSections.apply([
    { id: "colours-2", kind: "word", hi: "रंग २", en: "Colours 2", series: "colours", level: 2, items: items("र") },
    { id: "sports", kind: "word", hi: "खेल", en: "Sports", level: 1, items: items("ख") }
  ]);
  assert.strictEqual(Groups.of(SECTIONS.find((s) => s.id === "colours-2")).id, "everyday");
  assert.strictEqual(Groups.of(SECTIONS.find((s) => s.id === "sports")).id, "new");
  assert.strictEqual(Groups.list()[0].id, "new");
  LiveSections.remove();
  assert.strictEqual(SECTIONS.length, before);
});

test("groups: Carry on shows the last section he opened until it's all known", () => {
  Store.load();
  assert.strictEqual(Groups.carryOn(), null);
  Store.state.settings.lastSection = "colours";
  assert.strictEqual(Groups.carryOn().s.id, "colours");
  ITEMS.filter((i) => i.section === "colours").forEach((i) => Store.markKnown(i));
  assert.strictEqual(Groups.carryOn(), null);
  Store.state.settings.lastSection = "vowels";
  assert.strictEqual(Groups.carryOn(), null, "not for the script refresher");
  Store.load();
});

test("clinic: Rohan's noun list is complete, with the group counts from the spec", () => {
  assert.strictEqual(NOUN_GENDER.length, 200);
  const count = (g) => NOUN_GENDER.filter((n) => n[5] === g).length;
  assert.deepStrictEqual([count("pattern"), count("exception"), count("noclue")], [63, 16, 121]);
  assert.strictEqual(NOUN_GENDER.filter((n) => n[7]).length, 19);
  for (const [hi, en, phrase, rom, g] of NOUN_GENDER) {
    assert.ok(Script.isHindi(hi) && en && rom && ["m", "f"].includes(g), hi);
    const adj = phrase.split(" ")[0];
    assert.ok(g === "m" ? adj in GENDER_ADJ : Object.values(GENDER_ADJ).includes(adj), "adjective agrees: " + phrase);
    assert.ok(phrase.endsWith(" " + hi), phrase);
  }
  assert.strictEqual(Clinic.drillable().length, 199);
  assert.ok(!Clinic.drillable().some((n) => n.hi === "कलम"), "कलम is never drilled");
});

test("clinic: every wrong option is really wrong, and every question has one right answer", () => {
  const good = new Set(NOUN_GENDER.map((n) => n[2]));
  for (const n of Clinic.drillable()) {
    assert.ok(!good.has(Clinic.swapped(n)), "swap is wrong: " + Clinic.swapped(n));
    // The wrong option is romanised like the others, so it doesn't stand out.
    assert.ok(Clinic.question(n, "phrase").opts.every((o) => o.rom), "romanised: " + n.hi);
    for (const type of Clinic.TYPES) {
      const q = Clinic.question(n, type);
      const full = q.opts.map((o) => (q.stem ? q.stem.replace("___", o.hi) : o.hi));
      if (type === "spot") full.forEach((p, i) => assert.strictEqual(good.has(p), i !== q.answer, p));
      else full.forEach((p, i) => assert.strictEqual(p === n.phrase, i === q.answer, p));
      const meanings = q.opts.map((o) => NOUN_GENDER.find((x) => x[2] === o.hi)).filter(Boolean).map((x) => Clinic.meaning(Clinic.find(x[0])));
      assert.strictEqual(new Set(meanings).size, meanings.length, "no two options mean the same: " + n.hi);
    }
  }
});

test("clinic: sets mix the types, start with his flagged nouns and cap new ones", () => {
  Store.load();
  const now = Date.now();
  const qs = Clinic.build(5, now);
  assert.strictEqual(qs.length, 5);
  assert.deepStrictEqual(plain([...new Set(qs.map((q) => q.type))].sort()), ["ending", "phrase", "spot"]);
  assert.ok(qs.every((q) => q.n.audit), "flagged nouns first");
  assert.strictEqual(Clinic.pickNouns(20, now).length, 20, "fills a set of 20");
  // Anything due comes before new nouns.
  const n = Clinic.drillable().find((x) => x.group === "noclue" && !x.audit);
  Clinic.record(n, "ending", false, now - 1000);
  assert.strictEqual(Clinic.pickNouns(5, now)[0].hi, n.hi);
  Store.load();
});

test("clinic: answers change no words or bhajiyas; finishing pays a samosa and counts the day", () => {
  Store.load();
  ctx.location = { hash: "" };
  ctx.App = { render() {} };
  const words = JSON.stringify(Store.state.words);
  Clinic.start(5);
  Clinic.session.qs.forEach((q, i) => { Clinic.pick(i < 2 ? (q.answer + 1) % q.opts.length : q.answer); Clinic.next(); });
  const s = Clinic.session;
  assert.strictEqual(s.done, true);
  assert.strictEqual(s.right, 3);
  assert.strictEqual(s.missed.length, 2);
  assert.strictEqual(JSON.stringify(Store.state.words), words);
  assert.strictEqual(Rewards.balance("samosa"), 1);
  assert.strictEqual(Rewards.balance("bhajiya"), 0);
  assert.strictEqual(Store.daysThisMonth(), 1);
  assert.strictEqual(Clinic.attempts().length, 5);
  assert.strictEqual(Clinic.status(), "learning");
  delete ctx.location; delete ctx.App;
  Store.load();
});

test("clinic: leaving halfway keeps the answers so far and pays nothing", () => {
  Store.load();
  ctx.location = { hash: "" };
  ctx.App = { render() {} };
  Clinic.start(5);
  Clinic.pick(0); Clinic.next(); Clinic.pick(0); Clinic.next();
  Clinic.session = null;
  assert.strictEqual(Clinic.attempts().length, 2);
  assert.strictEqual(Rewards.balance("samosa"), 0);
  delete ctx.location; delete ctx.App;
  Store.load();
});

test("clinic: status needs ten answers, and time alone never makes it worse", () => {
  Store.load();
  const n = Clinic.drillable()[0];
  const t0 = Date.UTC(2026, 11, 1);
  assert.strictEqual(Clinic.status(), "not started");
  for (let i = 0; i < 10; i++) Clinic.record(n, "ending", i !== 0, t0 + i);
  assert.strictEqual(Clinic.status(), "solid");
  assert.strictEqual(Clinic.checkupDue(t0 + 2 * DAY), false);
  assert.strictEqual(Clinic.status(), "solid");
  assert.strictEqual(Clinic.checkupDue(t0 + 60 * DAY), true, "a check-up instead");
  for (let i = 0; i < 4; i++) Clinic.record(n, "ending", false, t0 + 20 + i);
  assert.strictEqual(Clinic.status(), "shaky");
  Store.load();
});

test("clinic: two phones' progress merges without losing attempts; old saves load empty", () => {
  Store.load();
  const n = Clinic.drillable()[0], m = Clinic.drillable()[1];
  const a = Store.blank(), b = Store.blank();
  Store.state = a; Clinic.record(n, "ending", true, 1000);
  Store.state = b; Clinic.record(m, "spot", false, 2000); Clinic.record(n, "phrase", false, 3000);
  const out = Store.merge(a, b);
  assert.strictEqual(out.clinic.points["noun-gender"].attempts.length, 3);
  assert.strictEqual(out.clinic.nouns[n.hi].t, 3000, "newer record wins");
  assert.ok(out.clinic.nouns[m.hi]);
  const old = Store.merge(Object.assign(Store.blank(), { clinic: undefined }), { v: 1, words: {} });
  assert.deepStrictEqual(plain(old.clinic), { nouns: {}, items: {}, points: {} });
  // Attempts stay capped so the synced state stays small.
  Store.state = Store.blank();
  for (let i = 0; i < 50; i++) Clinic.record(n, "ending", true, 5000 + i);
  assert.strictEqual(Store.merge(Store.state, Store.state).clinic.points["noun-gender"].attempts.length, 30);
  Store.load();
});

test("clinic: romanisation and the gender tag follow his setting", () => {
  Store.load();
  ctx.UI = { icon: () => "", esc: (x) => String(x) };
  ctx.Sound = Object.assign({}, Sound, { switches: () => "", notes: () => "" });
  ctx.location = { hash: "" }; ctx.App = { render() {} };
  Clinic.start(5);
  const rom = Clinic.session.qs.map((q) => q.opts.map((o) => o.rom).filter(Boolean)).flat();
  assert.ok(!rom.some((r) => Clinic.sessionPage().includes("<small>" + r)));
  Store.state.settings.roman = true;
  assert.ok(rom.some((r) => Clinic.sessionPage().includes("<small>" + r)));
  assert.ok(Clinic.tag("पानी").includes("masculine") && Clinic.tag("पानी").includes("Rule breaker"));
  assert.ok(!Clinic.tag("पानी").includes("paani"), "the tag never shows romanisation");
  assert.strictEqual(Clinic.tag("नमस्ते"), "");
  ["UI", "Sound", "location", "App"].forEach((k) => delete ctx[k]);
  Store.load();
});

test("groups: the Grammar sections live in the Grammar tab, not on Home", () => {
  assert.ok(!Groups.list().some((g) => g.id === "grammar"));
  assert.strictEqual(Groups.of(SECTIONS.find((s) => s.id === "past-2")).id, "grammar");
});

test("grammar topics: every gap-fill's answer rebuilds a checked sentence from its sections", () => {
  for (const p of GRAMMAR_POINTS) {
    const sentences = new Set(ITEMS.filter((i) => p.sections.includes(i.section)).map((i) => i.hi.normalize("NFC")));
    assert.ok(p.sections.every((id) => SECTIONS.some((s) => s.id === id)), "sections exist: " + p.id);
    const ids = new Set();
    for (const b of p.blanks) {
      assert.ok(!ids.has(b.id), "repeated id " + b.id); ids.add(b.id);
      assert.strictEqual((b.s.match(/___/g) || []).length, 1, b.id);
      assert.ok(sentences.has(b.s.replace("___", b.answer).normalize("NFC")), "not a section sentence: " + b.id);
      assert.ok(b.opts.length >= 2 && !b.opts.includes(b.answer) && new Set(b.opts).size === b.opts.length, b.id);
      assert.ok(b.en && b.why, b.id);
    }
  }
});

test("grammar topics: questions have one right answer and no repeated meanings", () => {
  for (const p of GRAMMAR_POINTS) for (const x of Clinic.pool(p)) {
    const q = Clinic.sentenceQuestion(p, x);
    assert.ok(q.answer >= 0, x.key);
    const labels = q.opts.map((o) => o.hi || o.en);
    assert.strictEqual(new Set(labels).size, labels.length, "repeated option: " + x.key);
    if (q.type === "meaning") assert.ok(q.opts.length >= 3, "enough options: " + x.key);
  }
});

test("grammar topics: a set mixes gap-fills and meanings, and records against its own topic", () => {
  Store.load();
  ctx.location = { hash: "" }; ctx.App = { render() {} };
  Clinic.start(5, "past-ne");
  const s = Clinic.session;
  assert.strictEqual(s.point, "past-ne");
  assert.deepStrictEqual(plain([...new Set(s.qs.map((q) => q.type))].sort()), ["blank", "meaning"]);
  const words = JSON.stringify(Store.state.words);
  s.qs.forEach((q, i) => { Clinic.pick(i === 0 ? (q.answer + 1) % q.opts.length : q.answer); Clinic.next(); });
  assert.strictEqual(s.done, true);
  assert.strictEqual(s.missed.length, 1);
  assert.strictEqual(Clinic.attempts("past-ne").length, 5);
  assert.strictEqual(Clinic.attempts().length, 0, "noun gender untouched");
  assert.strictEqual(JSON.stringify(Store.state.words), words);
  assert.strictEqual(Rewards.balance("samosa"), 1);
  // The missed one is due first next time.
  const missedKey = s.qs[0].key;
  assert.strictEqual(Clinic.pickItems(Clinic.point("past-ne"), 5)[0].key, missedKey);
  const merged = Store.merge(Store.blank(), Store.state);
  assert.ok(Object.keys(merged.clinic.items).length === 5, "items sync");
  delete ctx.location; delete ctx.App;
  Store.load();
});

console.log(`\n${passed} tests passed`);
