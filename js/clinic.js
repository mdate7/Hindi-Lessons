// The grammar clinic: the Grammar tab (Rohan's feature brief, 20 Dec 2026).
// Noun gender is drilled from his own checked list; the other topics
// (grammar-points.js) from sentences already in the app's sections.
//
// Rules from his brief and the app's own:
// - One question at a time, and nothing says right or wrong until the set ends.
// - Feedback is brief: his answer, the correct form, and a one-line reason.
// - Gender is always asked through an adjective, never "masculine or feminine?".
// - Clinic answers never touch his words (Store.answer) or pay bhajiyas.
//   Finishing a set pays a samosa, like any quiz.
// - Nothing is lost by time passing: "Solid" stays solid; a check-up is due instead.
// - Romanisation only shows if his setting is on.

const DAY_MS = 864e5;

const Clinic = {
  POINT: "noun-gender",
  SIZES: [5, 10, 20],
  TYPES: ["ending", "phrase", "spot"],
  CHECKUP_DAYS: 14,
  KEEP: 30, // attempts kept per point; the whole state syncs on every save

  size: 5,
  session: null, // {qs, n, pick, done, missed, right, earned}

  // His roadmap's next points (Appendix A), shown as coming. No Hindi content
  // here until someone checks it.
  COMING: [
    ["को, से, में and पर", "Content coming"],
    ["का, की and के", "Content coming"],
    ["Commands and requests", "Content coming"],
    ["सकना, चाहना and चाहिए", "Content coming"]
  ],

  // --- Data ---

  nouns() {
    return NOUN_GENDER.map(([hi, en, phrase, rom, gender, group, note, audit]) => ({ hi, en, phrase, rom, gender, group, note, audit: !!audit }));
  },

  // कलम is used in both genders, so calling either one wrong would be unfair.
  drillable() { return this.nouns().filter((n) => n.hi !== "कलम"); },

  find(hi) {
    if (!hi) return null;
    const key = String(hi).normalize("NFC");
    if (!this.byHi) this.byHi = new Map(this.nouns().map((n) => [n.hi.normalize("NFC"), n]));
    return this.byHi.get(key) || null;
  },

  state() {
    const s = Store.state;
    if (!s.clinic) s.clinic = { nouns: {}, items: {}, points: {} };
    if (!s.clinic.items) s.clinic.items = {};
    return s.clinic;
  },

  rec(hi) { return this.state().nouns[hi] || null; },

  // --- Wording ---

  genderWord(g) { return g === "m" ? "masculine" : "feminine"; },

  // The same phrase with the adjective's other ending: always wrong.
  swapped(n) {
    const [adj, ...rest] = n.phrase.split(" ");
    const other = n.gender === "m" ? GENDER_ADJ[adj] : Object.keys(GENDER_ADJ).find((m) => GENDER_ADJ[m] === adj);
    return [other, ...rest].join(" ");
  },

  adjectives(n) {
    const adj = n.phrase.split(" ")[0];
    const m = n.gender === "m" ? adj : Object.keys(GENDER_ADJ).find((k) => GENDER_ADJ[k] === adj);
    return [m, GENDER_ADJ[m]];
  },

  reason(n) {
    const g = this.genderWord(n.gender);
    if (n.group === "pattern") return `Ends in ${n.gender === "m" ? "-आ" : "-ई"}, so ${g}.`;
    if (n.group === "exception") return `Ends in ${n.gender === "m" ? "-ई" : "-आ"}, but it’s ${g}.`;
    return `No clue in the ending: it’s ${g}. Learn it as ${n.phrase}.`;
  },

  // The English without any bracketed note, and the thing it's about, so two
  // phrases that mean the same (two kinds of letter) never share a question.
  meaning(n) { return n.en.replace(/\s*\(.*\)/, "").split(" ").slice(1).join(" ").split("/")[0]; },

  // --- Progress ---

  attempts(point = this.POINT) { return (this.state().points[point] || {}).attempts || []; },

  lastPractised(point = this.POINT) {
    const a = this.attempts(point);
    return a.length ? Math.max(...a.map((x) => x.at)) : 0;
  },

  status(point = this.POINT) {
    const last = this.attempts(point).slice().sort((a, b) => a.at - b.at).slice(-10);
    if (!last.length) return "not started";
    if (last.length < 10) return "learning";
    return last.filter((a) => a.ok).length >= 8 ? "solid" : "shaky";
  },

  due(now = Date.now()) {
    return this.drillable().filter((n) => { const r = this.rec(n.hi); return r && r.due <= now; });
  },

  seenCount() { return this.drillable().filter((n) => this.rec(n.hi)).length; },

  checkupDue(now = Date.now(), point = this.POINT) {
    if (!this.attempts(point).length) return false;
    const due = point === this.POINT ? this.due(now).length : this.dueItems(this.point(point), now).length;
    return due > 0 || now - this.lastPractised(point) > this.CHECKUP_DAYS * DAY_MS;
  },

  // A box for one item and one line in the point's recent attempts.
  bump(r, ok, now) {
    r = r || { box: 0, due: now, right: 0, wrong: 0, t: 0 };
    if (ok) {
      r.right++;
      r.box = Math.min(Store.MAX_BOX, Math.max(2, r.box + 1));
      r.due = now + Math.max(1, Store.INTERVALS[r.box]) * DAY_MS;
    } else {
      r.wrong++;
      r.box = 1;
      r.due = now;
    }
    r.t = now;
    return r;
  },

  log(point, type, ok, tags, now) {
    const st = this.state();
    const p = st.points[point] || { attempts: [], t: 0 };
    p.attempts = p.attempts.concat({ id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`, at: now, type, ok, tags }).slice(-this.KEEP);
    p.t = now;
    st.points[point] = p;
  },

  // --- Sentence topics (grammar-points.js) ---

  point(id) { return GRAMMAR_POINTS.find((p) => p.id === id) || null; },

  sentences(p) { return ITEMS.filter((i) => p.sections.includes(i.section)); },

  // Every question a topic can ask: its gap-fills, then "what does this mean?"
  // for each of its sections' sentences.
  pool(p) {
    return [...p.blanks.map((b) => ({ key: "b:" + b.id, blank: b })), ...this.sentences(p).map((it) => ({ key: "m:" + it.hi, item: it }))];
  },

  itemRec(p, key) { return this.state().items[p.id + ":" + key] || null; },

  dueItems(p, now = Date.now()) { return this.pool(p).filter((x) => { const r = this.itemRec(p, x.key); return r && r.due <= now; }); },

  seenItems(p) { return this.pool(p).filter((x) => this.itemRec(p, x.key)).length; },

  pickItems(p, size, now = Date.now()) {
    const all = this.pool(p);
    const rec = (x) => this.itemRec(p, x.key);
    const hard = (x) => rec(x).wrong - rec(x).right;
    const due = all.filter((x) => rec(x) && rec(x).due <= now).sort((a, b) => hard(b) - hard(a));
    // New ones mixed, so a set isn't all one kind.
    const fresh = all.filter((x) => !rec(x));
    const blanks = fresh.filter((x) => x.blank), means = fresh.filter((x) => x.item);
    const mixed = [];
    while (blanks.length || means.length) { if (blanks.length) mixed.push(blanks.shift()); if (blanks.length) mixed.push(blanks.shift()); if (means.length) mixed.push(means.shift()); }
    const seen = all.filter((x) => rec(x) && rec(x).due > now).sort((a, b) => rec(a).due - rec(b).due);
    return [...due, ...mixed, ...seen].slice(0, size);
  },

  sentenceQuestion(p, x) {
    if (x.blank) {
      const b = x.blank;
      const opts = this.shuffle([b.answer, ...b.opts]).map((hi) => ({ hi }));
      return { type: "blank", key: x.key, ask: "Fill the gap", en: b.en, stem: b.s, opts, answer: opts.findIndex((o) => o.hi === b.answer),
        right: b.s.replace("___", b.answer), why: b.why };
    }
    const it = x.item;
    const others = this.shuffle(this.sentences(p).filter((o) => o.hi !== it.hi && o.en !== it.en)).slice(0, 3);
    const opts = this.shuffle([it, ...others]).map((o) => ({ en: o.en }));
    return { type: "meaning", key: x.key, ask: "What does this mean?", say: it.hi, rom: it.rom, opts, answer: opts.findIndex((o) => o.en === it.en),
      right: it.hi, why: it.en + (it.note ? ` (${it.note})` : "") };
  },

  recordItem(p, q, ok, now = Date.now()) {
    const st = this.state();
    st.items[p.id + ":" + q.key] = this.bump(st.items[p.id + ":" + q.key], ok, now);
    this.log(p.id, q.type, ok, [], now);
  },

  // Recorded as each answer is given, so leaving halfway keeps what he did.
  record(n, type, ok, now = Date.now()) {
    const st = this.state();
    st.nouns[n.hi] = this.bump(st.nouns[n.hi], ok, now);
    const tags = n.group === "exception" ? ["gender-exception"] : n.group === "noclue" ? ["gender-noclue"] : [];
    this.log(this.POINT, type, ok, tags, now);
  },

  // --- Choosing nouns ---

  NEW_ORDER: { pattern: 1, exception: 2, noclue: 3 },

  pickNouns(size, now = Date.now()) {
    const all = this.drillable();
    const hard = (n) => { const r = this.rec(n.hi); return r.wrong - r.right; };
    const due = all.filter((n) => { const r = this.rec(n.hi); return r && r.due <= now; }).sort((a, b) => hard(b) - hard(a));
    const fresh = all.filter((n) => !this.rec(n.hi))
      .sort((a, b) => (b.audit - a.audit) || (this.NEW_ORDER[a.group] - this.NEW_ORDER[b.group]));
    const seen = all.filter((n) => { const r = this.rec(n.hi); return r && r.due > now; })
      .sort((a, b) => this.rec(a.hi).due - this.rec(b.hi).due);
    const maxNew = size >= 20 ? 10 : 5;
    const out = due.slice(0, size);
    out.push(...fresh.slice(0, Math.min(maxNew, size - out.length)));
    out.push(...seen.slice(0, size - out.length));
    out.push(...fresh.slice(maxNew).slice(0, size - out.length));
    return out.slice(0, size);
  },

  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },

  // Correct phrases from other nouns that don't mean the same thing.
  others(n, count, avoid = []) {
    const taken = new Set([n.hi, ...avoid.map((x) => x.hi)]);
    const meanings = new Set([this.meaning(n), ...avoid.map((x) => this.meaning(x))]);
    const out = [];
    for (const x of this.shuffle(this.drillable())) {
      if (out.length === count) break;
      if (taken.has(x.hi) || meanings.has(this.meaning(x))) continue;
      out.push(x);
      meanings.add(this.meaning(x));
    }
    return out;
  },

  question(n, type) {
    if (type === "ending") {
      const [m, f] = this.adjectives(n);
      return { type, n, ask: "Which ending fits?", en: n.en, stem: "___ " + n.phrase.split(" ").slice(1).join(" "),
        opts: [m, f].map((a) => ({ hi: a, rom: GENDER_ADJ_ROM[a] })), answer: n.gender === "m" ? 0 : 1 };
    }
    const romAdj = GENDER_ADJ_ROM[this.swapped(n).split(" ")[0]];
    const wrong = { hi: this.swapped(n), rom: [romAdj, ...n.rom.split(" ").slice(1)].join(" ") };
    if (type === "phrase") {
      const opts = this.shuffle([{ hi: n.phrase, rom: n.rom, right: true }, wrong, ...this.others(n, 2).map((x) => ({ hi: x.phrase, rom: x.rom }))]);
      return { type, n, ask: "How do you say this?", en: n.en, opts, answer: opts.findIndex((o) => o.right) };
    }
    const opts = this.shuffle([Object.assign(wrong, { bad: true }), ...this.others(n, 3).map((x) => ({ hi: x.phrase, rom: x.rom }))]);
    return { type, n, ask: "One of these is wrong. Tap it.", opts, answer: opts.findIndex((o) => o.bad) };
  },

  // Every type turns up in a set of three or more, in a mixed order.
  build(size, now) {
    const nouns = this.pickNouns(size, now);
    const types = this.shuffle(nouns.map((_, i) => this.TYPES[i % this.TYPES.length]));
    return nouns.map((n, i) => this.question(n, types[i]));
  },

  // --- Session ---

  start(size, pointId = this.POINT) {
    this.size = this.SIZES.includes(size) ? size : this.size;
    const p = this.point(pointId);
    const qs = p ? this.pickItems(p, this.size).map((x) => this.sentenceQuestion(p, x)) : this.build(this.size);
    this.session = { point: p ? p.id : this.POINT, title: p ? p.title : "Noun gender", qs, n: 0, pick: null, done: false, missed: [], right: 0, earned: null };
    if (location.hash === "#clinic/session") App.render();
    else location.hash = "#clinic/session";
  },

  pick(i) { const s = this.session; if (s && !s.done) s.pick = i; },

  next(now = Date.now()) {
    const s = this.session;
    if (!s || s.done || s.pick === null) return;
    const q = s.qs[s.n];
    const ok = s.pick === q.answer;
    const p = this.point(s.point);
    if (p) this.recordItem(p, q, ok, now);
    else this.record(q.n, q.type, ok, now);
    if (ok) s.right++;
    else if (p) s.missed.push({ right: q.right, yours: q.opts[s.pick].hi || q.opts[s.pick].en, english: q.type === "meaning", why: q.why });
    else s.missed.push({ right: q.n.phrase, yours: q.opts[s.pick].hi, why: this.reason(q.n), spot: q.type === "spot", wrongWas: q.type === "spot" ? q.opts[q.answer].hi : null });
    s.pick = null;
    if (s.n < s.qs.length - 1) { s.n++; Store.save(); return; }
    s.done = true;
    Store.practised(now);
    s.earned = Rewards.quizFinished(s.qs.length); // saves
  },

  // --- Screens ---

  render(arg) {
    if (arg === "noun-gender") return this.topicPage();
    if (arg === "session") return this.sessionPage();
    if (this.point(arg)) return this.pointPage(this.point(arg));
    return this.home();
  },

  pill(st) {
    const cls = { "not started": "pill--new", learning: "pill--learning", shaky: "pill--shaky", solid: "pill--known" }[st];
    const label = { "not started": "New", learning: "Learning", shaky: "Shaky", solid: "Solid" }[st];
    return `<span class="pill ${cls}">${label}</span>`;
  },

  suggestion() {
    const due = this.due().length;
    const audit = this.drillable().filter((n) => n.audit && !this.rec(n.hi)).length;
    const fresh = this.drillable().filter((n) => !this.rec(n.hi)).length;
    if (due) return `${due} ${due === 1 ? "noun is" : "nouns are"} ready for a check-up.`;
    if (audit) return `${audit} ${audit === 1 ? "noun is" : "nouns are"} flagged on your own list. Start with those.`;
    if (this.status() === "shaky") return "Your last few answers were mixed. Another set will help.";
    if (fresh) return `${fresh} nouns you haven’t tried yet.`;
    return "All 199 tried. A set now and then keeps them fresh.";
  },

  home() {
    const st = this.status();
    const grammarSections = typeof Groups !== "undefined" ? Groups.sections(Groups.get("grammar")) : [];
    const sub = (s) => { const k = Views.knownIn(s); const n = Views.sectionItems(s).length; return k === n ? "All known" : k ? `${k} of ${n} known` : `${n} to learn`; };
    const hiOrText = (t) => t.replace(/([\u0900-\u097F]+)/g, '<span lang="hi">$1</span>');
    return `<header class="hero hero--short"><h1><span lang="hi">व्याकरण</span> · Grammar</h1><p class="hero-day">Pick a topic, in any order</p></header>
      <section class="screen">
        <div class="panel panel--teal"><div><span class="soft small">Suggested next</span><h2>Noun gender</h2><p>${UI.esc(this.suggestion())}</p></div>
          <div class="row"><button type="button" class="btn btn--gold" data-act="clinic-start" data-n="5">5 questions</button><a class="small-link" href="#clinic/noun-gender">Read the rule first</a></div></div>
        <h2 class="h-section">Topics</h2>
        <div class="list">
          <a class="group-row" href="#clinic/noun-gender"><span class="group-row-mid"><b>Noun gender</b><span class="muted small">${this.seenCount()} of ${this.drillable().length} nouns tried${this.checkupDue() ? " · check-up due" : ""}</span></span>${this.pill(st)}</a>
          ${GRAMMAR_POINTS.map((p) => `<a class="group-row" href="#clinic/${p.id}"><span class="group-row-mid"><b>${hiOrText(UI.esc(p.title))}</b><span class="muted small">${this.seenItems(p)} of ${this.pool(p).length} tried${this.checkupDue(Date.now(), p.id) ? " · check-up due" : ""}</span></span>${this.pill(this.status(p.id))}</a>`).join("")}
          ${this.COMING.map(([t, s]) => `<div class="group-row is-coming"><span class="group-row-mid"><b>${hiOrText(UI.esc(t))}</b><span class="muted small">${s}</span></span></div>`).join("")}
        </div>
        ${grammarSections.length ? `<h2 class="h-section">Sections</h2><div class="list">${grammarSections.map((s) =>
          `<a class="group-row" href="#section/${s.id}"><span class="group-row-mid"><span class="tile-hi" lang="hi">${UI.esc(s.hi)}</span><b>${UI.esc(s.en)}</b><span class="muted small">${sub(s)}</span></span><span class="group-go" aria-hidden="true">›</span></a>`).join("")}</div>` : ""}
        <a href="#ideas/feature" class="small-link">+ Ask Mihir for a topic</a>
      </section>`;
  },

  topicPage() {
    const hi = (t) => `<span class="ng-hi" lang="hi">${UI.esc(t)}</span>`;
    const breakers = (g) => this.nouns().filter((n) => n.group === "exception" && n.gender === g)
      .map((n) => `<li>${hi(n.phrase)}<span class="muted">${UI.esc(n.en)}</span></li>`).join("");
    const total = this.drillable().length;
    return `<section class="screen">
      <div class="topbar"><a href="#clinic" class="link-back">${UI.icon("back")} Grammar</a></div>
      <h1 class="page-title">Noun gender</h1>
      <p>Most nouns ending in <b lang="hi">-आ</b> are masculine, and most ending in <b lang="hi">-ई</b> are feminine. Adjectives ending in <b lang="hi">-आ</b> change to match: <b lang="hi">-आ</b> for masculine, <b lang="hi">-ई</b> for feminine.</p>
      <div class="ng-pair"><div class="panel"><b class="ng-label">Masculine</b>${hi("छोटा कमरा")}<span class="muted">small room</span></div><div class="panel"><b class="ng-label">Feminine</b>${hi("पुरानी कुर्सी")}<span class="muted">old chair</span></div></div>
      <details class="panel ng-breakers"><summary><b>Rule breakers</b> <span class="muted">16 to learn by heart, like <span lang="hi">पानी</span> and <span lang="hi">हवा</span></span></summary>
        <h3>End in <span lang="hi">-ई</span>, but masculine</h3><ul>${breakers("m")}</ul>
        <h3>End in <span lang="hi">-आ</span>, but feminine</h3><ul>${breakers("f")}</ul></details>
      <p class="muted">Many nouns give no clue, like <span lang="hi">घर</span> and <span lang="hi">मेज़</span>. Learn each one with its adjective.</p>
      <p class="muted small">${this.seenCount()} of ${total} nouns tried · ${this.pill(this.status())}</p>
      <div class="segs segs--plain segs--sizes" role="radiogroup" aria-label="How many questions">${this.SIZES.map((n) =>
        `<button type="button" class="seg-radio ${this.size === n ? "is-on" : ""}" aria-pressed="${this.size === n}" data-act="clinic-size" data-n="${n}">${n}</button>`).join("")}</div>
      <button type="button" class="btn btn--big" data-act="clinic-start" data-n="${this.size}">Start ${this.size} questions</button>
    </section>`;
  },

  sessionPage() {
    const s = this.session;
    if (!s) return `<section class="screen"><p>No set running.</p><a class="btn" href="#clinic/noun-gender">Noun gender</a></section>`;
    if (s.done) return this.results();
    const q = s.qs[s.n];
    const total = s.qs.length;
    const roman = Store.state.settings.roman;
    return `<section class="screen">
      <div class="topbar"><a href="#clinic/${s.point}" class="link-back">${UI.icon("back")} ${UI.esc(s.title)}</a><div class="topbar-end"><span class="muted">${s.n + 1} of ${total}</span>${Sound.switches()}</div></div>
      ${Sound.notes()}
      <div class="bar"><i style="width:${(s.n / total) * 100}%"></i></div>
      <div class="card card--q ng-q"><p class="${q.en ? "muted" : "q-en"}">${q.ask}</p>
        ${q.en ? `<div class="q-en">${UI.esc(q.en)}</div>` : ""}
        ${q.stem ? `<div class="${q.type === "blank" ? "gp-stem" : "ng-stem"}" lang="hi">${UI.esc(q.stem)}</div>` : ""}
        ${q.say ? `<div class="gp-stem" lang="hi">${UI.esc(q.say)}</div>${roman && q.rom ? `<p class="muted">${UI.esc(q.rom)}</p>` : ""}` : ""}</div>
      <div class="opts ${q.type === "meaning" ? "opts--en" : ""}">${q.opts.map((o, i) => `<button type="button" class="opt ${s.pick === i ? "is-picked" : ""}" aria-pressed="${s.pick === i}" data-act="clinic-pick" data-i="${i}">${o.hi
        ? `<span class="opt-hi" lang="hi">${UI.esc(o.hi)}</span>${roman && o.rom ? `<small>${UI.esc(o.rom)}</small>` : ""}`
        : `<span class="opt-en">${UI.esc(o.en)}</span>`}</button>`).join("")}</div>
      <p class="muted small center">Answers come at the end</p>
      <div class="center">${Flags.button(q.say || ((q.stem ? q.stem + " " : "") + "(" + q.opts.map((o) => o.hi).join(" / ") + ")"), q.en || "", `grammar: ${s.title}`)}</div>
      <button type="button" class="btn btn--big" data-act="clinic-next" ${s.pick === null ? "disabled" : ""}>${s.n < total - 1 ? "Next" : "See how it went"}</button>
    </section>`;
  },

  results() {
    const s = this.session;
    const total = s.qs.length;
    const hi = (t) => `<span lang="hi">${UI.esc(t)}</span>`;
    return `<section class="screen">
      <div class="center"><p class="muted">${UI.esc(s.title)}</p><div class="score">${s.right}/${total}</div></div>
      ${s.earned && s.earned.length ? `<a href="#treats" class="earned">${UI.snack("samosa", 40)}<span>+1 samosa for your tiffin</span></a>` : ""}
      ${s.missed.length ? `<h2 class="h-section">What you missed</h2><ul class="list ng-missed">${s.missed.map((m) => `
        <li><span class="ng-hi" lang="hi">${UI.esc(m.right)}</span>
          <span class="muted">${m.english ? `You chose “${UI.esc(m.yours)}”` : m.spot ? (m.yours === m.wrongWas ? "" : `You tapped ${hi(m.yours)}, which is right. The wrong one was ${hi(m.wrongWas)}.`) : `You chose ${hi(m.yours)}`}</span>
          <span>${UI.esc(m.why)}</span>${Flags.button(m.right, m.why, `grammar: ${s.title}`)}</li>`).join("")}</ul>
        <p class="muted small">These come back sooner. Your words themselves stay as they were.</p>` : `<p class="center">Nothing missed.</p>`}
      <div class="row row--stack"><button type="button" class="btn" data-act="clinic-start" data-n="${this.SIZES.includes(total) ? total : this.size}" data-p="${s.point}">Go again</button><a class="btn btn--ghost" href="#clinic">Done</a></div>
    </section>`;
  },

  // A line on Home when a check-up is due. No counts of missed days.
  homeCard() {
    const now = Date.now();
    let id = this.checkupDue(now) ? this.POINT : null;
    if (!id) { const p = GRAMMAR_POINTS.find((x) => this.checkupDue(now, x.id)); id = p && p.id; }
    if (!id) return "";
    const p = this.point(id);
    const due = p ? this.dueItems(p, now).length : this.due(now).length;
    const what = p ? (due === 1 ? "question is" : "questions are") : (due === 1 ? "noun is" : "nouns are");
    return `<a class="panel carry-on" href="#clinic/${id}"><span><span class="muted small">Grammar</span><b>${UI.esc(p ? p.title : "Noun gender")} check-up</b><span class="muted small">${due ? `${due} ${what} ready` : "A quick set keeps it fresh"}</span></span><span class="btn btn--sm btn--ghost">Open</span></a>`;
  },

  pointPage(p) {
    const hiOrText = (t) => t.replace(/([\u0900-\u097F]+(?:[\u0900-\u097F\s]*[\u0900-\u097F]+)?)/g, '<span lang="hi">$1</span>');
    const secs = p.sections.map((id) => SECTIONS.find((s) => s.id === id)).filter(Boolean);
    const total = this.pool(p).length;
    return `<section class="screen">
      <div class="topbar"><a href="#clinic" class="link-back">${UI.icon("back")} Grammar</a></div>
      <h1 class="page-title">${hiOrText(UI.esc(p.title))}</h1>
      <div class="gp-intro">${p.intro.map((t) => `<p>${hiOrText(UI.esc(t))}</p>`).join("")}</div>
      <p class="muted small">${this.seenItems(p)} of ${total} questions tried · ${this.pill(this.status(p.id))}</p>
      <div class="segs segs--plain segs--sizes segs--two" role="radiogroup" aria-label="How many questions">${[5, 10].map((n) =>
        `<button type="button" class="seg-radio ${this.size === n ? "is-on" : ""}" aria-pressed="${this.size === n}" data-act="clinic-size" data-n="${n}">${n}</button>`).join("")}</div>
      <button type="button" class="btn btn--big" data-act="clinic-start" data-n="${this.size === 20 ? 10 : this.size}" data-p="${p.id}">Start ${this.size === 20 ? 10 : this.size} questions</button>
      <h2 class="h-section">The sentences</h2>
      <p class="muted small">The questions use these, from your ${secs.length > 1 ? "sections" : "section"}:</p>
      <div class="list">${secs.map((s) => `<a class="group-row" href="#section/${s.id}"><span class="group-row-mid"><span class="tile-hi" lang="hi">${UI.esc(s.hi)}</span><b>${UI.esc(s.en)}</b></span><span class="group-go" aria-hidden="true">›</span></a>`).join("")}</div>
    </section>`;
  },

  // Gender beside a noun in Words and the script sheet. Plain text, so it
  // never reveals romanisation.
  tag(hi) {
    const n = this.find(hi);
    if (!n) return "";
    return `<a class="gender-tag" href="#clinic/noun-gender" data-no-script>${this.genderWord(n.gender)} · <span lang="hi">${UI.esc(n.phrase)}</span>${n.group === "exception" ? ` <span class="pill pill--learning">Rule breaker</span>` : ""}${n.hi === "कलम" ? ` <span class="muted">(also masculine)</span>` : ""}</a>`;
  }
};

if (typeof module !== "undefined") module.exports = { Clinic };
