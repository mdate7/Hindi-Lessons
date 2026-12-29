// The quiz engine behind section quizzes, reviews and "Quiz my words".
// Every answer goes to Store.answer(), which is what moves words between
// boxes. There are no lives: a wrong answer just shows the right one.

const Quiz = {
  q: null,

  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },

  // items: dictionary items or store records. opts: {title, max, ordered, back}
  start(items, opts) {
    const pool = opts.ordered ? items.slice(0, opts.max || 8) : this.shuffle(items.slice()).slice(0, opts.max || 8);
    const canListen = Speech.supported && Speech.hasHindiVoice() && Sound.listen();
    const qs = pool.map((it) => {
      let mode;
      if (it.kind === "letter") mode = "letter";
      else {
        const modes = ["he", "eh"];
        if (canListen) modes.push("listen");
        mode = modes[Math.floor(Math.random() * modes.length)];
      }
      return { it, mode, opts: this.options(it, items) };
    });
    this.q = { title: opts.title, back: opts.back || "#home", qs, n: 0, score: 0, picked: null, missed: [], done: false };
    location.hash = "#quiz";
    App.render();
  },

  // Listen was switched off mid-quiz: listening questions still to come
  // become "what does this mean?" so the word is still practised, just read.
  readingOnly() {
    const q = this.q;
    if (!q || q.done) return;
    q.qs.forEach((c, i) => {
      const pending = i > q.n || (i === q.n && q.picked === null);
      if (pending && c.mode === "listen") { c.mode = "he"; c.quiet = true; }
    });
  },

  // How many words a line has, ignoring punctuation.
  words(s) { return String(s || "").replace(/[?।!.,]/g, " ").trim().split(/\s+/).filter(Boolean).length; },

  // How different two lines look before you've read them: length in Hindi and
  // English, and question vs statement. Distractors that look different give
  // the answer away (a sentence among three single words), so lower is better.
  shapeGap(a, b) {
    const len = (n) => Math.min(n, 4);
    return Math.abs(len(this.words(a.hi)) - len(this.words(b.hi)))
      + 0.5 * Math.abs(len(this.words(a.en)) - len(this.words(b.en)))
      + (/\?/.test(a.hi) !== /\?/.test(b.hi) ? 1.5 : 0);
  },

  // Three wrong answers that look like the right one, so Rohan has to read
  // them. Same-shape lines from the same set come first; if the set hasn't got
  // enough, look-alikes come from the dictionary and his own words. A little
  // randomness keeps the same three from turning up every time.
  options(it, pool) {
    const ok = (x) => x.hi !== it.hi && x.en !== it.en && (it.kind === "letter" ? x.kind === "letter" : x.kind !== "letter");
    if (it.kind === "letter") {
      let wrong = this.shuffle(pool.filter(ok)).slice(0, 3);
      if (wrong.length < 3) wrong = wrong.concat(this.shuffle(ITEMS.filter((x) => ok(x) && !wrong.some((w) => w.hi === x.hi))).slice(0, 3 - wrong.length));
      return this.shuffle([it, ...wrong]);
    }
    const seen = new Set();
    const cands = [];
    const add = (list, outside) => list.forEach((x) => { if (ok(x) && !seen.has(x.hi)) { seen.add(x.hi); cands.push({ x, outside }); } });
    add(pool, false);
    add(DICTIONARY, true);
    if (typeof Store !== "undefined" && Store.state) add(Store.all(), true);
    const ens = new Set([it.en]);
    const wrong = [];
    cands
      .map((c) => ({ x: c.x, score: this.shapeGap(it, c.x) + (c.outside ? 0.75 : 0) + Math.random() * 0.6 }))
      .sort((a, b) => a.score - b.score)
      .forEach((c) => { if (wrong.length < 3 && !ens.has(c.x.en)) { ens.add(c.x.en); wrong.push(c.x); } });
    return this.shuffle([it, ...wrong]);
  },

  label(x, mode) {
    if (mode === "he") return UI.esc(x.en);
    if (mode === "letter") return UI.esc(x.rom);
    const roman = Store.state.settings.roman ? `<small>${UI.esc(x.rom)}</small>` : "";
    return `<span class="opt-hi" lang="hi">${UI.esc(x.hi)}</span>${roman}`;
  },

  render() {
    const q = this.q;
    if (!q) return `<section class="screen"><p>No quiz running.</p><a class="btn" href="#home">Home</a></section>`;
    if (q.done) return this.renderResult();
    const c = q.qs[q.n];
    const ask = { he: "What does this mean?", eh: "How do you say this in Hindi?", listen: "Listen. Which one did you hear?", letter: "What sound does this letter make?" }[c.mode];
    let prompt;
    if (c.mode === "eh") prompt = `<div class="q-en">${UI.esc(c.it.en)}</div>`;
    else if (c.mode === "listen") prompt = `<button type="button" class="btn btn--big" data-say="${UI.esc(c.it.hi)}">${UI.icon("speaker")} Play again</button>`;
    else prompt = `<div class="q-hi" lang="hi">${UI.esc(c.it.hi)}</div>`;
    const answered = q.picked !== null;
    const opts = c.opts.map((o, i) => {
      let cls = "";
      if (answered && o.hi === c.it.hi) cls = "is-right";
      else if (answered && i === q.picked) cls = "is-wrong";
      return `<button type="button" class="opt ${cls}" data-act="quiz-pick" data-i="${i}" ${answered ? "disabled" : ""}>${this.label(o, c.mode)}</button>`;
    }).join("");
    const right = answered && c.opts[q.picked].hi === c.it.hi;
    const fb = !answered ? "" : `
      <div class="feedback ${right ? "ok" : "no"}" role="status">
        ${right ? ["सही! Correct", "शाबाश! Well done", "बहुत अच्छा! Very good"][q.score % 3]
          : `It’s ${UI.hi(c.it.hi)} <span class="muted">${UI.esc(c.it.rom)} · ${UI.esc(c.it.en)}</span>`}
        <button type="button" class="btn btn--wide" data-act="quiz-next">${q.n < q.qs.length - 1 ? "Next" : "See how it went"}</button>
      </div>`;
    return `<section class="screen">
      <div class="topbar"><a href="${UI.esc(q.back)}" class="link-back">${UI.icon("back")} ${UI.esc(q.title)}</a><div class="topbar-end"><span class="muted">${q.n + 1} of ${q.qs.length}</span>${Sound.switches()}</div></div>
      ${Sound.notes()}
      <div class="bar"><i style="width:${(q.n / q.qs.length) * 100}%"></i></div>
      <div class="card card--q"><p class="muted">${ask}</p>${prompt}${c.quiet ? `<p class="muted q-quiet">Reading version, because Listen is off</p>` : ""}</div>
      <div class="opts">${opts}</div>
      ${fb}
      ${answered && c.it.kind !== "letter" ? `<div class="center">${Flags.button(c.it.hi, c.it.en, `a quiz: ${q.title}`)}</div>` : ""}
    </section>`;
  },

  afterRender() {
    const q = this.q;
    if (!q || q.done || q.picked !== null) return;
    const c = q.qs[q.n];
    if (c.mode === "listen" || (c.mode === "he" && c.it.kind !== "letter")) Speech.say(c.it.hi);
  },

  pick(i) {
    const q = this.q;
    if (q.picked !== null) return;
    const c = q.qs[q.n];
    q.picked = i;
    const right = c.opts[i].hi === c.it.hi;
    if (right) q.score++; else q.missed.push(c.it);
    if (c.it.kind !== "letter") Store.answer(c.it, right);
    else Store.practised();
    App.render(true);
    if (c.mode !== "listen") Speech.say(c.it.hi);
    const next = document.querySelector('[data-act="quiz-next"]');
    if (next) next.focus();
  },

  next() {
    const q = this.q;
    q.picked = null;
    if (q.n < q.qs.length - 1) q.n++;
    else { q.done = true; q.earned = Rewards.quizFinished(q.qs.length); }
    App.render();
  },

  renderResult() {
    const q = this.q;
    const t = q.qs.length;
    const msg = q.score === t ? "Perfect. शाबाश!" : q.score >= t * 0.6 ? `Nice work, ${UI.esc(Store.state.name)}.` : "Good practice. These will come back soon.";
    return `<section class="screen center">
      <p class="muted">${UI.esc(q.title)}</p>
      <div class="score">${q.score}/${t}</div>
      <h2>${msg}</h2>
      ${q.earned && q.earned.length ? `<a href="#treats" class="earned">${UI.snack("samosa", 40)}<span>+1 samosa for your tiffin</span></a>` : ""}
      ${q.missed.length ? `<div class="list">${q.missed.map((m) => `<div class="list-row">${UI.hi(m.hi, "list-hi")}<span>${UI.esc(m.en)}<br><small class="muted">${UI.esc(m.rom)}</small></span></div>`).join("")}</div>
        <p class="muted small">Missed words are due again today, so they’ll be in your next review.</p>` : ""}
      <div class="row row--stack">
        <a class="btn" href="${UI.esc(q.back)}">Done</a>
      </div>
    </section>`;
  }
};
