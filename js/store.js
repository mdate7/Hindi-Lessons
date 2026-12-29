// Local-first state. Everything Rohan does is saved on the phone straight away,
// so the app works offline and never loses progress if sync is down. Sync.js
// pushes a copy to Supabase when it's configured.

const DAY = 864e5;

const Store = {
  KEY: "hindi-lessons-v1",
  // Days until a word is due again, by Leitner box (index = box). Box 3+ is "known".
  INTERVALS: [0, 0, 1, 3, 7, 16, 35],
  KNOWN_BOX: 3,
  MAX_BOX: 6,
  state: null,
  listeners: [],

  blank() {
    return {
      v: 1,
      name: "Rohan",
      // listen/speak are Rohan's sound switches, for practising somewhere busy
      // (the tube): Listen off = no audio; Speak off = no microphone.
      // soundTip records that he's seen the one-off tip explaining them.
      settings: { roman: false, rate: 0.85, theme: "system", listen: true, speak: true, soundTip: false, lastSection: null, t: 0 },
      words: {},
      days: [],
      // Snacks (Phase 2). Earned counters only ever go up; milestones record
      // the highest one already paid out so a word slipping back to "learning"
      // never takes a snack away or pays the same one twice.
      snacks: this.blankSnacks(),
      newYear: {},    // which New Year screens he's seen, and what they hide (newyear.js)
      // Phase 3. Both are keyed by id and merged record by record on sync.
      articles: {},   // saved news articles, as the tutor returned them
      scenarios: {},  // Rohan's own Talk scenarios, plus practice stats for every scenario
      episodes: {},   // listening episodes the tutor wrote, like articles
      answers: {},    // Rohan's answers to Mihir's one-time questions, by key
      family: {},     // the people on his family tree, by id (family.js)
      wotd: null,     // today's word of the day {date, hi, example, revealed, t}
      wotdHistory: [], // [{date, hi}], so words of the day don't repeat
      imports: {},    // audits from Rohan's other lessons already added, by id (prior-learning.js)
      // Grammar clinic (clinic.js): gender boxes by noun, and recent attempts by point.
      clinic: { nouns: {}, items: {}, points: {} },
      flags: {},      // his "Doesn't look right?" flags (flags.js), by id
      t: 0
    };
  },

  blankSnacks() {
    return {
      v: 2, // v2: snacks are one currency; sections pay mangoes instead of dosas
      earned: { samosa: 0, bhajiya: 0, dosa: 0, mango: 0 },
      // Spent comes from the redemptions table (the source of truth); this is
      // the last copy fetched, so the balance shows offline too.
      spent: { samosa: 0, bhajiya: 0, dosa: 0, mango: 0 },
      bhajiyaMilestone: 0,
      mangoMilestone: 0,
      sections: {},
      mangoPaid: {} // "article:<id>" / "scenario:<id>" → when its mango was paid
    };
  },

  storage() {
    try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; }
  },

  load() {
    this.state = this.blank();
    const ls = this.storage();
    if (!ls) return this.state;
    try {
      const saved = JSON.parse(ls.getItem(this.KEY) || "null");
      if (saved && saved.v === 1) {
        this.state = Object.assign(this.blank(), saved);
        this.state.settings = Object.assign(this.blank().settings, saved.settings || {});
        this.state.snacks = this.mergeSnacks(this.blankSnacks(), saved.snacks);
        this.state.articles = saved.articles || {};
        this.state.scenarios = saved.scenarios || {};
        this.state.wotdHistory = saved.wotdHistory || [];
        this.state.episodes = saved.episodes || {};
        this.state.answers = saved.answers || {};
        this.state.imports = saved.imports || {};
        this.state.clinic = this.mergeClinic(null, saved.clinic);
        this.state.flags = saved.flags || {};
      }
    } catch (e) { /* a corrupt save starts fresh rather than blanking the app */ }
    return this.state;
  },

  save(fromSync) {
    this.state.t = Date.now();
    const ls = this.storage();
    if (ls) { try { ls.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) { /* storage full or blocked */ } }
    this.listeners.forEach((fn) => { try { fn(fromSync); } catch (e) { console.error(e); } });
  },

  onChange(fn) { this.listeners.push(fn); },

  today(now) { return new Date(now || Date.now()).toLocaleDateString("en-CA"); },

  practised(now) {
    const d = this.today(now);
    if (!this.state.days.includes(d)) { this.state.days.push(d); this.state.days = this.state.days.slice(-400); }
  },

  daysThisMonth(now) {
    const m = this.today(now).slice(0, 7);
    return this.state.days.filter((d) => d.startsWith(m)).length;
  },

  rec(hi) { return this.state.words[hi] || null; },

  status(hi) {
    const r = this.rec(hi);
    if (!r) return null;
    return r.box >= this.KNOWN_BOX ? "known" : "learning";
  },

  // Creates the record if needed. `item` is a dictionary item or any
  // {hi, rom, en, kind} (later: words saved from news or conversations).
  ensure(item, now) {
    now = now || Date.now();
    let r = this.state.words[item.hi];
    if (!r) {
      r = { hi: item.hi, rom: item.rom || "", en: item.en || "", kind: item.kind === "phrase" ? "phrase" : "word",
        note: item.note || "", src: item.section || item.src || "", box: 1, due: now, right: 0, wrong: 0, added: now, t: now };
      this.state.words[item.hi] = r;
    }
    return r;
  },

  setBox(r, box, now) {
    r.box = Math.max(1, Math.min(this.MAX_BOX, box));
    r.due = now + this.INTERVALS[r.box] * DAY;
    r.t = now;
  },

  markKnown(item, now) {
    now = now || Date.now();
    const r = this.ensure(item, now);
    if (r.box < this.KNOWN_BOX) this.setBox(r, this.KNOWN_BOX, now);
    this.practised(now);
    this.save();
    return r;
  },

  markLearning(item, now) {
    now = now || Date.now();
    const r = this.ensure(item, now);
    this.setBox(r, 1, now);
    this.practised(now);
    this.save();
    return r;
  },

  // A quiz or review answer. Wrong answers cost nothing except seeing the word sooner.
  answer(item, correct, now) {
    now = now || Date.now();
    const r = this.ensure(item, now);
    if (correct) { r.right++; this.setBox(r, r.box + 1, now); }
    else { r.wrong++; this.setBox(r, 1, now); }
    this.practised(now);
    this.save();
    return r;
  },

  remove(hi) { delete this.state.words[hi]; this.save(); },

  all() { return Object.values(this.state.words); },

  due(now) {
    now = now || Date.now();
    return this.all().filter((r) => r.due <= now).sort(this.hardestFirst);
  },

  hardest(n) { return this.all().sort(this.hardestFirst).slice(0, n); },

  hardestFirst(a, b) { return a.box - b.box || (b.wrong - b.right) - (a.wrong - a.right) || a.due - b.due; },

  counts() {
    const all = this.all();
    const known = all.filter((r) => r.box >= this.KNOWN_BOX);
    return {
      words: known.filter((r) => r.kind === "word").length,
      phrases: known.filter((r) => r.kind === "phrase").length,
      learning: all.length - known.length
    };
  },

  // Merging two copies of the state (this phone and the cloud). Each word keeps
  // whichever side changed it last; practice days are combined, so a phone that
  // was offline for a week never undoes anything.
  merge(local, remote) {
    if (!remote || remote.v !== 1) return local;
    const out = Object.assign(this.blank(), local);
    out.words = Object.assign({}, local.words);
    for (const [k, r] of Object.entries(remote.words || {})) {
      if (!out.words[k] || (r.t || 0) > (out.words[k].t || 0)) out.words[k] = r;
    }
    out.days = Array.from(new Set([...(local.days || []), ...(remote.days || [])])).sort().slice(-400);
    if ((remote.settings?.t || 0) > (local.settings?.t || 0)) { out.settings = remote.settings; out.name = remote.name || out.name; }
    out.snacks = this.mergeSnacks(this.mergeSnacks(this.blankSnacks(), local.snacks), remote.snacks);
    if (typeof NewYear !== "undefined") out.newYear = NewYear.merge(local.newYear, remote.newYear);
    out.articles = this.mergeById(local.articles, remote.articles);
    out.scenarios = this.mergeById(local.scenarios, remote.scenarios);
    out.episodes = this.mergeById(local.episodes, remote.episodes);
    out.answers = this.mergeById(local.answers, remote.answers);
    out.family = this.mergeById(local.family, remote.family);
    // So an audit added on one phone isn't added again on another.
    out.imports = this.mergeById(local.imports, remote.imports);
    out.clinic = this.mergeClinic(local.clinic, remote.clinic);
    out.flags = this.mergeById(local.flags, remote.flags);
    if (typeof Wotd !== "undefined") {
      out.wotd = Wotd.merge(local.wotd, remote.wotd);
      out.wotdHistory = Wotd.mergeHistory(local.wotdHistory, remote.wotdHistory);
    }
    return out;
  },

  // Clinic progress from two phones: each noun's newer record wins; attempts
  // are joined by id, so two phones practising the same day both count.
  mergeClinic(a, b) {
    a = a || {}; b = b || {};
    const nouns = this.mergeById(a.nouns, b.nouns);
    const items = this.mergeById(a.items, b.items);
    const points = {};
    for (const id of new Set([...Object.keys(a.points || {}), ...Object.keys(b.points || {})])) {
      const pa = (a.points || {})[id] || {}, pb = (b.points || {})[id] || {};
      const byId = new Map();
      for (const x of [...(pa.attempts || []), ...(pb.attempts || [])]) if (x && x.id) byId.set(x.id, x);
      points[id] = { attempts: [...byId.values()].sort((x, y) => x.at - y.at).slice(-30), t: Math.max(pa.t || 0, pb.t || 0) };
    }
    return { nouns, items, points };
  },

  // Records keyed by id, each with a `t` last-changed time; the newer one wins.
  // Deletions are kept as {deleted: true} so they sync too.
  mergeById(a, b) {
    const out = Object.assign({}, a || {});
    for (const [k, r] of Object.entries(b || {})) {
      if (!out[k] || (r.t || 0) > (out[k].t || 0)) out[k] = r;
    }
    return out;
  },

  // Before v2, finishing a section paid a dosa (and nothing else did), so those
  // dosas become the mangoes a section pays now. Done on every copy before
  // merging, so an old copy from another phone can't bring the dosas back.
  upgradeSnacks(side) {
    if (!side || side.v === 2) return side;
    const up = JSON.parse(JSON.stringify(side));
    up.earned = Object.assign({ samosa: 0, bhajiya: 0, dosa: 0, mango: 0 }, up.earned);
    up.earned.mango += up.earned.dosa;
    up.earned.dosa = 0;
    up.v = 2;
    return up;
  },

  // Every snack counter only grows, so the larger of the two copies is right.
  mergeSnacks(a, b) {
    const out = this.blankSnacks();
    for (const side of [a, b].map((x) => this.upgradeSnacks(x))) {
      if (!side) continue;
      for (const k of Object.keys(out.earned)) {
        out.earned[k] = Math.max(out.earned[k], side.earned?.[k] || 0);
        out.spent[k] = Math.max(out.spent[k], side.spent?.[k] || 0);
      }
      out.bhajiyaMilestone = Math.max(out.bhajiyaMilestone, side.bhajiyaMilestone || 0);
      out.mangoMilestone = Math.max(out.mangoMilestone, side.mangoMilestone || 0);
      Object.assign(out.sections, side.sections || {});
      Object.assign(out.mangoPaid, side.mangoPaid || {});
    }
    return out;
  },

  setName(name) {
    this.state.name = name;
    this.state.settings.t = Date.now();
    this.save();
  },

  setSetting(key, value) {
    this.state.settings[key] = value;
    this.state.settings.t = Date.now();
    this.save();
  }
};

if (typeof module !== "undefined") module.exports = Store;
