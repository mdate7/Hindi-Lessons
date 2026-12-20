// A try-it preview of the grammar clinic, so Rohan can say what he'd change
// before it's built (his feature brief, 20 Dec 2026). Temporary: the real
// clinic replaces this file, its styles and its hooks in app.js and views.js.
//
// Nothing he does in here touches his progress: no words, boxes or snacks. The
// only things saved are that he's had the invitation, and his answers.
//
// All the Hindi comes from his own checked noun list. Keep it that way.

const CLINIC_QUESTIONS = [
  { ask: "Which ending fits?", en: "good weather", hi: "___ मौसम", rom: "mausam", answer: 0,
    opts: [["अच्छा", "accha"], ["अच्छी", "acchi"]],
    right: "अच्छा मौसम", why: "No clue in the ending. Learn it with its adjective." },
  { ask: "How do you say this?", en: "cold water", answer: 2,
    opts: [["ठंडी चाय", "thandi chai"], ["ठंडी पानी", "thandi paani"], ["ठंडा पानी", "thanda paani"], ["ठंडा दूध", "thanda doodh"]],
    right: "ठंडा पानी", why: "पानी ends in -ई, but it’s masculine." },
  { ask: "Which ending fits?", en: "cold air", hi: "___ हवा", rom: "hava", answer: 1,
    opts: [["ठंडा", "thanda"], ["ठंडी", "thandi"]],
    right: "ठंडी हवा", why: "हवा ends in -आ, but it’s feminine." },
  { ask: "One of these is wrong. Tap it.", answer: 3, spot: true,
    opts: [["बड़ा शहर", "bada shahar"], ["लंबी सड़क", "lambi sadak"], ["नई किताब", "nayi kitaab"], ["अच्छा जगह", "accha jagah"]],
    right: "अच्छी जगह", why: "जगह is feminine, so it’s अच्छी." },
  { ask: "How do you say this?", en: "long exam", answer: 0,
    opts: [["लंबी परीक्षा", "lambi pareeksha"], ["लंबा दिन", "lamba din"], ["लंबा परीक्षा", "lamba pareeksha"], ["लंबी रात", "lambi raat"]],
    right: "लंबी परीक्षा", why: "परीक्षा ends in -आ, but it’s feminine." }
];

// The nouns on his list that break the ending rule, each with its adjective.
const CLINIC_RULE_BREAKERS = {
  m: [["अच्छा आदमी", "good man"], ["छोटा भाई", "younger brother"], ["बड़ा हाथी", "big elephant"], ["ठंडा पानी", "cold water"], ["अच्छा दही", "good yoghurt"]],
  f: [["लंबी परीक्षा", "long exam"], ["नई दवा", "new medicine"], ["ठंडी हवा", "cold air"], ["नई भाषा", "new language"], ["बड़ी कक्षा", "big class"], ["बड़ी दुनिया", "big world"],
    ["बड़ी चिंता", "big worry"], ["लंबी यात्रा", "long trip"], ["अच्छी त्वचा", "good skin"], ["छोटी चिड़िया", "small bird"], ["लंबी पूजा", "long worship"]]
};

const ClinicPreview = {
  KEY: "clinic-preview", // where his answer is kept in Store.state.answers
  PLACES: { words: "Inside Words", tab: "Its own tab" },
  VERDICTS: { yes: "Yes, build it", nearly: "Nearly", no: "Not really" },
  MAX_COMMENT: 350, // the requests table allows 500 characters in all

  place: "words",  // which placement the mock clinic is showing
  quiz: null,      // {n, pick, picks, done}
  form: { where: null, verdict: null, text: "", busy: false, error: null },

  answered() { return !!(Store.state.answers || {})[this.KEY]; },

  // --- The invitation ---

  // Mihir's Christmas present comes first: true while it's waiting to be opened.
  async presentWaiting() {
    if (!Gift.isOpenDay() || Store.state.snacks.mangoPaid["gift:" + GIFT.id] || !Sync.enabled()) return false;
    if (!Sync.user) return true; // Home is asking him to sign in for it
    if (!Gift.status) await Gift.load();
    return !!(Gift.status && Gift.status.available && !Gift.status.done);
  },

  // Shown full screen once, and only to Rohan.
  async shouldInvite() {
    const s = Store.state;
    if (!s.welcomed || s.settings.clinicInvited || this.answered() || Sync.isAdmin) return false;
    return !(await this.presentWaiting());
  },

  // Called once at start-up. `untouched` says he's still where the app opened,
  // so it never lands on top of something he's started doing.
  async maybeInvite(untouched) {
    if (!untouched() || !(await this.shouldInvite()) || !untouched()) return;
    // Marked as it appears, so closing the app on it counts as seen too.
    Store.setSetting("clinicInvited", true);
    location.replace("#preview/invite");
  },

  // The card on Home, there until he's answered.
  card() {
    if (this.answered() || Sync.isAdmin) return "";
    return `<a class="panel pv-card" href="#preview/clinic"><span><b>You asked for grammar</b><span class="muted">Try the plan, then tell Mihir what to change.</span></span><span class="btn btn--sm">Try it</span></a>`;
  },

  // --- Screens ---

  render(arg) {
    switch (arg) {
      case "invite": return this.invite();
      case "list": return this.list();
      case "topic": return this.topic();
      case "practice": return this.practice();
      default: return this.start();
    }
  },

  // Screens that hide the app's real tab bar (the mock clinic draws its own).
  fullScreen(arg) { return ["invite", "list", "topic", "practice"].includes(arg); },

  invite() {
    return `<section class="pv-invite">
      <p class="pv-invite-from">From Mihir</p>
      <h1>You asked for grammar</h1>
      <p>Here’s the plan: a grammar clinic, starting with noun gender and your own word list.</p>
      <p>Have a go, then tell me what to change before I build it. It takes about two minutes.</p>
      <div class="pv-invite-actions">
        <a class="btn btn--gold btn--big" href="#preview/list">Try it</a>
        <a class="btn pv-later" href="#home">Later</a>
        <p class="small">It’ll be on your Home screen if you want it later.</p>
      </div>
    </section>`;
  },

  start() {
    const F = this.form;
    const chips = (name, opts, cur) => `<div class="pv-chips" role="group" aria-label="${name === "where" ? "Where should it live?" : "Is this what you had in mind?"}">${Object.entries(opts).map(([k, v]) =>
      `<button type="button" class="chip ${cur === k ? "is-on" : ""}" aria-pressed="${cur === k}" data-act="preview-${name}" data-v="${k}">${v}</button>`).join("")}</div>`;
    const ready = F.where && F.verdict && !F.busy;
    let feedback;
    if (this.answered()) feedback = `<div class="panel" role="status"><h2>Thanks, that’s with Mihir</h2><p class="muted">He’ll use it when he builds the real one. You can still try the preview.</p></div>`;
    else feedback = `<form id="preview-form" class="stack pv-form">
        <h2>Where should it live?</h2>${chips("where", this.PLACES, F.where)}
        <h2>Is this what you had in mind?</h2>${chips("verdict", this.VERDICTS, F.verdict)}
        <label>What would you change?<textarea id="preview-text" rows="3" maxlength="${this.MAX_COMMENT}" placeholder="Optional">${UI.esc(F.text)}</textarea></label>
        ${F.error ? `<p class="error" role="alert">${UI.esc(F.error)}</p>` : ""}
        ${Sync.user
          ? `<button class="btn" type="submit" ${ready ? "" : "disabled"}>${F.busy ? "Sending…" : "Send to Mihir"}</button>${F.where && F.verdict ? "" : `<p class="muted small center">Pick an answer to both questions to send.</p>`}`
          : `<p class="muted small">Sign in first, so your answers reach Mihir.</p><a class="btn btn--ghost" href="#settings">Sign in</a>`}
      </form>`;
    return `<section class="screen">
      <div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>
      <div><h1 class="page-title">You asked for grammar</h1>
        <p class="pv-lede">Here’s the plan. Have a go, then tell Mihir what to change before he builds it.</p></div>
      <div class="panel panel--teal"><div><h2>Grammar clinic preview</h2><span class="soft">5 questions. Nothing is saved.</span></div>
        <a class="btn btn--gold" href="#preview/list">Try it</a></div>
      ${feedback}
    </section>`;
  },

  bar(href, label) {
    return `<div class="pv-bar"><a href="${href}" class="link-back">${UI.icon("back")} ${label}</a><span class="pill pill--learning">Preview</span></div>`;
  },

  list() {
    const inWords = this.place === "words";
    const row = (title, sub, pill, cls) => `<li class="pv-row"><span><b>${title}</b><small class="muted">${sub}</small></span><span class="pill ${cls}">${pill}</span></li>`;
    const hi = (t) => `<span lang="hi">${t}</span>`;
    const header = inWords
      ? `<h1>${hi("शब्द")} · Words</h1><div class="segs segs--four" aria-hidden="true">${["My words", "Dictionary", "Phrases", "Grammar"].map((t) => `<span class="seg ${t === "Grammar" ? "is-on" : ""}">${t}</span>`).join("")}</div>`
      : `<h1>Grammar clinic</h1><p class="hero-day">Pick a topic, in any order</p>`;
    const tabs = inWords ? ["Home", "Words", "Talk", "News", "Treats"] : ["Home", "Words", "Grammar", "Talk", "News", "Treats"];
    return `${this.bar("#preview/clinic", "Your feedback")}
      <div class="pv-place"><span class="small">See it as</span><div class="pv-chips" role="group" aria-label="See it as">${Object.entries(this.PLACES).map(([k, v]) =>
        `<button type="button" class="chip ${this.place === k ? "is-on" : ""}" aria-pressed="${this.place === k}" data-act="preview-place" data-v="${k}">${v}</button>`).join("")}</div></div>
      <header class="hero hero--short">${header}</header>
      <section class="screen pv-list">
        <div class="panel panel--teal"><div><span class="soft">Suggested next</span><h2>Noun gender</h2><span>19 nouns are flagged on your own list. Start with those.</span></div>
          <div class="row"><button type="button" class="btn btn--gold" data-act="preview-start">5 questions</button><span class="soft">Or pick a topic below</span></div></div>
        <h2 class="h-section">All topics</h2>
        <ul class="list pv-rows">
          <li><a class="pv-row" href="#preview/topic"><span><b>Noun gender</b><small class="muted">199 nouns, each with an adjective</small></span><span class="pill pill--learning">New</span></a></li>
          ${row(`Simple past and ${hi("ने")}`, "Drills coming", "Covered", "pill--known")}
          ${row(`${hi("चलना")} or ${hi("चलाना")}`, "Drills coming", "Covered", "pill--known")}
          ${row("Present habitual", "Drills coming", "Covered", "pill--known")}
          ${row("Future tense", "Content coming", "Later", "pv-later-pill")}
        </ul>
      </section>
      <div class="pv-tabs" aria-hidden="true" style="--n:${tabs.length}">${tabs.map((t) => `<span class="${t === (inWords ? "Words" : "Grammar") ? "is-on" : ""}">${this.tabIcon(t)}${t}</span>`).join("")}</div>`;
  },

  // The real tabs' own icons, plus one for Grammar.
  tabIcon(name) {
    const real = typeof document !== "undefined" && document.querySelector(`#tabs a[data-tab="${name.toLowerCase()}"] svg`);
    return real ? real.outerHTML : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M15 17l2.5 2.5L22 14"/></svg>`;
  },

  topic() {
    const example = ([hi, en], label) => `<div class="panel"><b class="pv-label">${label}</b><span class="pv-hi" lang="hi">${hi}</span><span class="muted">${en}</span></div>`;
    const group = (list, note) => `<h3>${note}</h3><ul>${list.map(([hi, en]) => `<li><span class="pv-hi" lang="hi">${hi}</span><span class="muted">${en}</span></li>`).join("")}</ul>`;
    const end = (t) => `<b lang="hi">${t}</b>`;
    return `${this.bar("#preview/list", "Grammar")}
      <section class="screen">
        <h1 class="page-title">Noun gender</h1>
        <p class="pv-lede">Most nouns ending in ${end("-आ")} are masculine, and most ending in ${end("-ई")} are feminine. The adjective changes to match.</p>
        <div class="pv-pair">${example(["छोटा कमरा", "small room"], "Masculine")}${example(["पुरानी कुर्सी", "old chair"], "Feminine")}</div>
        <details class="panel pv-breakers"><summary><b>Rule breakers</b><span class="muted">16 to learn by heart, like <span lang="hi">पानी</span> and <span lang="hi">हवा</span></span></summary>
          ${group(CLINIC_RULE_BREAKERS.m, `End in ${end("-ई")}, but masculine`)}${group(CLINIC_RULE_BREAKERS.f, `End in ${end("-आ")}, but feminine`)}</details>
        <p class="muted">Many nouns give no clue, like <span lang="hi">घर</span> and <span lang="hi">मेज़</span>. Learn each one with its adjective.</p>
        <button type="button" class="btn btn--big" data-act="preview-start">Start 5 questions</button>
        <p class="muted small center">You’ll be able to pick 10 or 20 in the real one.</p>
      </section>`;
  },

  // --- Practice ---

  startQuiz() {
    this.quiz = { n: 0, pick: null, picks: [], done: false };
    if (location.hash === "#preview/practice") App.render();
    else location.hash = "#preview/practice";
  },

  // Picking only selects, so he can change his mind. Nothing says right or
  // wrong until the end, as he asked.
  pick(i) { if (this.quiz && !this.quiz.done) this.quiz.pick = i; },

  next() {
    const q = this.quiz;
    if (!q || q.done || q.pick === null) return;
    q.picks.push(q.pick);
    q.pick = null;
    if (q.n < CLINIC_QUESTIONS.length - 1) q.n++;
    else q.done = true;
  },

  missed() {
    return this.quiz.picks.map((p, i) => ({ q: CLINIC_QUESTIONS[i], p })).filter((x) => x.p !== x.q.answer)
      .map(({ q, p }) => ({ right: q.right, yours: q.opts[p][0], why: q.why, spot: !!q.spot }));
  },

  practice() {
    if (!this.quiz) this.quiz = { n: 0, pick: null, picks: [], done: false };
    if (this.quiz.done) return this.results();
    const { n, pick } = this.quiz;
    const q = CLINIC_QUESTIONS[n];
    const total = CLINIC_QUESTIONS.length;
    const roman = Store.state.settings.roman;
    return `${this.bar("#preview/topic", "Noun gender")}
      <section class="screen">
        <p class="muted small pv-count">${n + 1} of ${total}</p>
        <div class="bar"><i style="width:${(n / total) * 100}%"></i></div>
        <div class="card card--q pv-q"><p class="${q.en ? "muted" : "q-en"}">${q.ask}</p>
          ${q.en ? `<div class="q-en">${q.en}</div>` : ""}${q.hi ? `<div class="pv-ask" lang="hi">${q.hi}</div>${roman ? `<p class="muted">${q.rom}</p>` : ""}` : ""}</div>
        <div class="opts">${q.opts.map(([hi, rom], i) => `<button type="button" class="opt ${pick === i ? "is-picked" : ""}" aria-pressed="${pick === i}" data-act="preview-pick" data-i="${i}"><span class="opt-hi" lang="hi">${hi}</span>${roman ? `<small>${rom}</small>` : ""}</button>`).join("")}</div>
        <p class="muted small center">Answers come at the end</p>
        <button type="button" class="btn btn--big" id="preview-next" data-act="preview-next" ${pick === null ? "disabled" : ""}>${n < total - 1 ? "Next" : "See how it went"}</button>
      </section>`;
  },

  results() {
    const missed = this.missed();
    const total = CLINIC_QUESTIONS.length;
    return `${this.bar("#preview/topic", "Noun gender")}
      <section class="screen">
        <div class="center"><p class="muted">Noun gender</p><div class="score">${total - missed.length}/${total}</div>
          <p class="muted">The real one earns you a samosa.</p></div>
        ${missed.length ? `<h2 class="h-section">What you missed</h2><ul class="list pv-missed">${missed.map((m) => `
          <li><span class="pv-hi" lang="hi">${m.right}</span><span class="muted">You ${m.spot ? "tapped" : "chose"} <span lang="hi">${m.yours}</span></span><span>${m.why}</span></li>`).join("")}</ul>` : `<p class="center">Nothing missed.</p>`}
        <a class="btn btn--big" href="#preview/clinic">${this.answered() ? "Done" : "Tell Mihir what you think"}</a>
        <button type="button" class="btn btn--ghost" data-act="preview-start">Go again</button>
      </section>`;
  },

  // --- Feedback ---

  // One line for Mihir's email and admin screen.
  summary() {
    const F = this.form;
    const text = F.text.trim().slice(0, this.MAX_COMMENT);
    return `Grammar clinic: ${this.VERDICTS[F.verdict]}. Where: ${this.PLACES[F.where]}.${text ? ` “${text}”` : ""}`;
  },

  // Only counts as answered once it has reached Mihir, so a failed send can be
  // tried again and the card stays on Home.
  async send() {
    const F = this.form;
    if (!F.where || !F.verdict || F.busy) return;
    if (Sync.isAdmin) throw new Error("Nothing sent. This is your preview; Rohan’s answers come to you.");
    if (!Sync.user) throw new Error("Sign in first, so your answers reach Mihir.");
    F.busy = true; F.error = null;
    try {
      const { data, error } = await Sync.client.from("requests").insert({ kind: "survey", body: this.summary() }).select().single();
      if (error || !data) throw new Error("Couldn’t send that. Check your signal and try again.");
      Store.state.answers = Object.assign({}, Store.state.answers, { [this.KEY]: { option: F.verdict, where: F.where, text: F.text.trim(), t: Date.now() } });
      Store.save();
      // The email is a bonus: the answer is already in the admin screen.
      Sync.client.functions.invoke("notify", { body: { type: "request", id: data.id } }).catch((e) => console.warn("notify", e));
    } finally { F.busy = false; }
  }
};

if (typeof module !== "undefined") module.exports = { ClinicPreview, CLINIC_QUESTIONS, CLINIC_RULE_BREAKERS };
