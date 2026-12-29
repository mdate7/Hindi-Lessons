// Screens. Each returns an HTML string; App puts it in #view and wires the
// data-act buttons. Anything typed or synced goes through UI.esc().

const Views = {
  learn: { id: null, idx: 0, revealed: false },
  words: { tab: "mine", filter: "all", query: "", topic: "all" },
  wotdOpen: false,

  section(id) { return SECTIONS.find((s) => s.id === id); },

  sectionItems(s) { return ITEMS.filter((i) => i.section === s.id); },

  knownIn(s) {
    if (s.script) return null;
    return this.sectionItems(s).filter((i) => Store.status(i.hi) === "known").length;
  },

  kolam() {
    let dots = "";
    for (let x = 10; x < 400; x += 20) dots += `<circle cx="${x}" cy="6" r="3"/>`;
    let small = "";
    for (let x = 20; x < 400; x += 40) small += `<circle cx="${x}" cy="6" r="1.5"/>`;
    return `<svg class="kolam" viewBox="0 0 400 12" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="kolam-a">${dots}</g><g class="kolam-b">${small}</g></svg>`;
  },

  home() {
    const due = Store.due().length;
    const c = Store.counts();
    const empty = Store.all().length === 0;
    const day = new Date().toLocaleDateString("en-GB", { weekday: "long" });
    let review;
    if (due) {
      review = `<h2>${due} ${due === 1 ? "word is" : "words are"} due for a quick review</h2>
        <div class="row"><button type="button" class="btn btn--gold" data-act="review">Start</button><span class="soft">Or skip today. Nothing is lost.</span></div>`;
    } else if (empty) {
      review = `<h2>Pick a section to start</h2><p class="soft">Tap any Hindi word, anywhere, to see how it’s written and hear it.</p>`;
    } else {
      review = `<h2>Nothing due. Your words are resting.</h2>
        <div class="row"><button type="button" class="btn btn--gold" data-act="quiz-mine">Quiz my words anyway</button></div>`;
    }
    const groupTile = (g) => {
      const rows = Groups.series(g);
      const secs = rows.flatMap((r) => r.levels);
      const names = rows.map((r) => r.levels[0].en.replace(/^Script: (.)/, (m, c) => c.toUpperCase()));
      const shown = names.length > 4 ? names.slice(0, 3).join(", ") + " and more" : names.join(", ");
      let sub;
      if (g.id === "script") sub = `${secs.reduce((n, s) => n + this.sectionItems(s).length, 0)} letters`;
      else {
        const n = secs.reduce((t, s) => t + this.sectionItems(s).length, 0);
        const k = secs.reduce((t, s) => t + this.knownIn(s), 0);
        sub = k === n ? "All known" : k ? `${k} of ${n} known` : `${n} to learn`;
      }
      return `<a class="tile group-tile ${g.id === "new" ? "group-tile--new" : ""}" href="#group/${g.id}"><span class="group-title">${UI.esc(g.title)}</span><span class="tile-sub">${UI.esc(shown)}</span><span class="group-count">${secs.length} ${secs.length === 1 ? "section" : "sections"} · ${sub}</span></a>`;
    };
    const go = Groups.carryOn();
    const carry = !go ? "" : `<a class="panel carry-on" href="#section/${go.s.id}"><span><span class="muted small">Carry on with</span><b>${UI.esc(go.s.en)}${Levels.of(go.s) > 1 ? ` · level ${Levels.of(go.s)}` : ""}</b><span class="muted small">${go.known ? `${go.known} of ${go.total} known` : `${go.total} to learn`}</span></span><span class="btn btn--sm btn--ghost">Open</span></a>`;
    return `<header class="hero">
        <div class="hero-top"><p class="hero-day">${day} · no rush, pick anything</p><div class="hero-actions">${Sound.switches()}<a href="#settings" class="icon-btn" aria-label="Settings">${UI.icon("cog")}</a></div></div>
        <h1><span lang="hi">${Gift.isChristmas() ? "बड़ा दिन मुबारक" : "नमस्ते"}</span>, ${UI.esc(Store.state.name)}</h1>
        ${this.kolam()}
      </header>
      <section class="screen">
        ${Sound.notes()}
        ${NewYear.notice()}
        ${Gift.card()}
        <div class="panel panel--teal">${review}</div>
        ${Clinic.homeCard()}
        ${carry}
        <div class="h-row"><h2 class="h-section">Sections</h2><a href="#ideas/section" class="small-link">+ Request one</a></div>
        <div class="tiles">${Groups.list().map(groupTile).join("")}</div>
        ${this.wotdCard()}
        <p class="progress-line"><b>${c.words}</b> ${c.words === 1 ? "word" : "words"} · <b>${c.phrases}</b> ${c.phrases === 1 ? "phrase" : "phrases"} known · practised <b>${Store.daysThisMonth()}</b> ${Store.daysThisMonth() === 1 ? "day" : "days"} this month</p>
        ${this.tiffinCard()}
      </section>`;
  },

  // One group's sections. Levels of a series share a row.
  groupPage(id) {
    const g = Groups.get(id);
    if (!g || !Groups.series(g).length) return this.notFound();
    const sub = (s) => {
      const k = this.knownIn(s);
      const n = this.sectionItems(s).length;
      return k === null ? `${n} letters` : k === n ? "All known" : k ? `${k} of ${n} known` : `${n} to learn`;
    };
    const rows = Groups.series(g).map(({ levels }) => {
      const first = levels[0];
      const head = `<span class="tile-hi" lang="hi">${UI.esc(first.hi)}</span><b>${UI.esc(first.en)}</b>`;
      if (levels.length === 1) return `<a class="group-row" href="#section/${first.id}"><span class="group-row-mid">${head}<span class="muted small">${sub(first)}</span></span><span class="group-go" aria-hidden="true">›</span></a>`;
      return `<div class="group-row"><span class="group-row-mid">${head}<span class="group-levels">${levels.map((s) =>
        `<a class="chip" href="#section/${s.id}">Level ${Levels.of(s)} <small>${sub(s)}</small></a>`).join("")}</span></span></div>`;
    }).join("");
    return `<section class="screen">
      <div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>
      <h1 class="page-title">${UI.esc(g.title)}</h1>
      ${g.id === "new" ? `<p class="muted">New sections from Mihir. They’ll move into a group later.</p>` : ""}
      <div class="list">${rows}</div>
      ${g.id === "script" ? "" : `<a href="#ideas/section" class="small-link">+ Request a section</a>`}
    </section>`;
  },

  sectionPage(id) {
    const s = this.section(id);
    if (!s) return this.notFound();
    const items = this.sectionItems(s);
    const rows = items.map((i) => {
      const st = s.script ? null : Store.status(i.hi);
      const right = s.script ? `<small class="muted">${UI.esc(i.rom)}</small>` : st === "known" ? `<span class="pill pill--known">Known</span>` : st ? `<span class="pill pill--learning">Learning</span>` : "";
      const meaning = s.script ? `${UI.hi(i.ex)} <small class="muted">${UI.esc(i.exRom)} · ${UI.esc(i.en)}</small>` : `${UI.esc(i.en)}${i.note ? ` <small class="muted">(${UI.esc(i.note)})</small>` : ""}`;
      return `<div class="list-row">${UI.hi(i.hi, "list-hi")}<span class="list-mid">${meaning}</span>${right}</div>`;
    }).join("");
    return `<section class="screen">
      <div class="topbar">${Groups.of(s).id === "grammar" ? `<a href="#clinic" class="link-back">${UI.icon("back")} Grammar</a>` : `<a href="#group/${Groups.of(s).id}" class="link-back">${UI.icon("back")} ${UI.esc(Groups.of(s).title)}</a>`}</div>
      <h1 class="page-title"><span lang="hi">${UI.esc(s.hi)}</span> · ${UI.esc(s.en)}</h1>
      ${s.script ? "" : `<p class="muted small">Level ${Levels.of(s)}</p>`}
      ${Levels.series(s) === "family" ? Family.card() : ""}
      <div class="row"><a class="btn" href="#learn/${s.id}">Learn the cards</a><button type="button" class="btn btn--ghost" data-act="quiz-section" data-id="${s.id}">Quiz me</button></div>
      <div class="list">${rows}</div>
      ${this.nextLevelCard(s)}
    </section>`;
  },

  // At the bottom of the top level of each section: ask Mihir for a harder one.
  // It opens the Ideas form with the request filled in, so Rohan can add what
  // he'd like in it before sending. Once sent, the card shows its status instead.
  nextLevelCard(s) {
    if (s.script || !Levels.isTop(s)) return "";
    const next = Levels.of(s) + 1;
    if (Sync.user && !Ideas.mine) this.fetchOnce("ideas", () => Ideas.load());
    const sent = (Ideas.mine || []).find((r) => r.kind === "section" && String(r.body).startsWith(Levels.requestKey(s)));
    if (sent) {
      return `<div class="panel stack"><h2>Level ${next} is on Mihir’s list</h2>
        <p class="muted">${UI.esc(STATUS_LABELS[sent.status] || sent.status)}${sent.reply ? ` · Mihir: “${UI.esc(sent.reply)}”` : ""}</p>
        <a class="small-link" href="#ideas">See your requests</a></div>`;
    }
    return `<div class="panel stack"><h2>Want level ${next}?</h2>
      <p class="muted">Ask Mihir for a harder ${UI.esc(Levels.name(s))} section, with more words and longer sentences. Add anything you’d like in it.</p>
      <button type="button" class="btn btn--ghost" data-act="ask-next-level" data-id="${s.id}">Ask for level ${next}</button></div>`;
  },

  learnCard(id) {
    const s = this.section(id);
    if (!s) return this.notFound();
    if (this.learn.id !== id) this.learn = { id, idx: 0, revealed: false };
    const items = this.sectionItems(s);
    const L = this.learn;
    if (L.idx >= items.length) {
      return `<section class="screen center">
        <div class="topbar"><a href="#section/${s.id}" class="link-back">${UI.icon("back")} ${UI.esc(s.en)}</a></div>
        <h2>That’s all ${items.length} cards.</h2>
        <p class="muted">Try the quiz, or come back any time. Words you marked “still learning” will turn up in reviews.</p>
        <div class="row row--stack"><button type="button" class="btn" data-act="quiz-section" data-id="${s.id}">Quiz me</button><button type="button" class="btn btn--ghost" data-act="learn-restart">Go through again</button></div>
      </section>`;
    }
    const it = items[L.idx];
    const showRom = L.revealed || Store.state.settings.roman;
    let back = "";
    if (L.revealed) {
      back = s.script
        ? `<p class="card-rom">${UI.esc(it.rom)}</p><p class="card-ex">${UI.hi(it.ex)} <span>${UI.esc(it.exRom)} · ${UI.esc(it.en)}</span></p>`
        : `<p class="card-en">${UI.esc(it.en)}${it.note ? ` <small>(${UI.esc(it.note)})</small>` : ""}</p>`;
    }
    const st = s.script ? null : Store.status(it.hi);
    return `<section class="screen screen--learn">
      <div class="topbar"><a href="#section/${s.id}" class="link-back">${UI.icon("back")} ${UI.esc(s.en)}</a><div class="topbar-end"><span class="muted">${L.idx + 1}/${items.length}</span>${Sound.switches()}</div></div>
      ${Sound.notes()}
      <div class="bar"><i style="width:${((L.idx + 1) / items.length) * 100}%"></i></div>
      <div class="card card--learn">
        <div class="card-hi ${it.hi.length > 8 ? "card-hi--long" : ""}" lang="hi">${UI.esc(it.hi)}</div>
        ${showRom && !s.script ? `<p class="card-rom">${UI.esc(it.rom)}</p>` : ""}
        ${back}
        ${!L.revealed ? `<button type="button" class="btn btn--ghost" data-act="learn-reveal">Show ${s.script ? "the sound" : "the meaning"}</button>` : ""}
        <div class="row row--center">
          <button type="button" class="btn btn--ghost" data-say="${UI.esc(it.hi)}">${UI.icon("speaker")} Hear it</button>
          <button type="button" class="btn btn--ghost" data-hi="${UI.esc(it.hi)}">How it’s written</button>
        </div>
        ${st ? `<p class="muted small">${st === "known" ? "Already in My words" : "In My words, still learning"}</p>` : ""}
        ${s.script ? "" : Flags.button(it.hi, it.en, `learn cards: ${s.en}`)}
      </div>
      <div class="learn-actions">
        ${s.script
          ? `<button type="button" class="btn btn--ghost" data-act="learn-prev" ${L.idx ? "" : "disabled"}>Previous</button><button type="button" class="btn" data-act="learn-next">Next</button>`
          : `<button type="button" class="btn btn--ghost" data-act="learn-still">Still learning</button><button type="button" class="btn" data-act="learn-know">I know this</button>`}
      </div>
      ${s.script ? "" : `<p class="muted small center">No lives, no penalties. “Still learning” just brings it back sooner.</p>`}
    </section>`;
  },

  learnAnswer(known) {
    const s = this.section(this.learn.id);
    const it = this.sectionItems(s)[this.learn.idx];
    if (known) Store.markKnown(it); else Store.markLearning(it);
    this.learn.idx++;
    this.learn.revealed = false;
    App.render();
  },

  wordsList() {
    const W = this.words;
    let rows;
    if (W.tab === "mine") rows = Store.all().sort((a, b) => b.added - a.added);
    else if (W.tab === "phrases") {
      const extra = Store.all().filter((r) => r.kind === "phrase" && !DICTIONARY.some((d) => d.hi === r.hi));
      rows = DICTIONARY.filter((d) => d.kind === "phrase").concat(extra);
    } else {
      rows = DICTIONARY.filter((d) => d.kind === "word");
      if (W.topic !== "all") rows = rows.filter((d) => d.topic === W.topic || d.section === W.topic);
    }
    const q = W.query.trim().toLowerCase();
    if (q) rows = rows.filter((r) => r.hi.includes(W.query.trim()) || (r.rom || "").toLowerCase().includes(q) || (r.en || "").toLowerCase().includes(q));
    if (W.filter !== "all") rows = rows.filter((r) => (Store.status(r.hi) || "new") === W.filter);
    // Searching for something that isn't here? Offer the tutor.
    const cta = q && typeof AI !== "undefined" && AI.available() && !(Lookup.entries && Lookup.query === W.query.trim())
      ? `<div class="lookup-cta"><span>${rows.length ? "Not what you meant?" : "Not in the dictionary yet."}</span><button type="button" class="btn btn--sm" data-act="lookup">Ask the tutor for “${UI.esc(W.query.trim())}”</button></div>` : "";
    if (!rows.length) {
      return cta + `<p class="empty">${W.tab === "mine" && !Store.all().length ? "Nothing here yet. Words you mark “I know this” or meet in quizzes land here." : "No matches."}</p>`;
    }
    return (rows.length ? "" : cta) + rows.map((r) => {
      const st = Store.status(r.hi);
      const right = st === "known" ? `<span class="pill pill--known">${UI.icon("check")} Known</span>`
        : st ? `<span class="pill pill--learning">Learning</span>`
        : `<button type="button" class="btn btn--sm btn--ghost" data-add="${UI.esc(r.hi)}">+ Add</button>`;
      return `<div class="list-row">${UI.hi(r.hi, "list-hi")}<span class="list-mid">${UI.esc(r.en)}${r.note ? ` <small class="muted">(${UI.esc(r.note)})</small>` : ""}<br><small class="muted">${UI.esc(r.rom)}</small>${Clinic.tag(r.hi)}</span>${right}</div>`;
    }).join("") + cta;
  },

  // The tutor's answer to "what's the Hindi for …?"
  lookupPanel() {
    if (Lookup.busy) return `<div class="panel lookup"><p class="muted">Asking the tutor about “${UI.esc(Lookup.query)}”…</p></div>`;
    if (Lookup.error) return `<div class="panel lookup"><p class="error" role="alert">${UI.esc(Lookup.error)}</p></div>`;
    if (!Lookup.entries) return "";
    const body = Lookup.entries.length ? Lookup.entries.map((e) => {
      const st = Store.status(e.hi);
      const right = st ? `<span class="pill ${st === "known" ? "pill--known" : "pill--learning"}">${st === "known" ? "Known" : "In My words"}</span>`
        : `<button type="button" class="btn btn--sm" data-act="lookup-save" data-hi="${UI.esc(e.hi)}" data-no-script>+ My words</button>`;
      return `<div class="lookup-entry">
        <div class="h-row">${UI.hi(e.hi, "lookup-hi")}${right}</div>
        <p><b>${UI.esc(e.en)}</b> · ${UI.esc(e.rom)}${e.note ? ` <small class="muted">(${UI.esc(e.note)})</small>` : ""}</p>
        ${e.example ? `<p class="example"><span lang="hi">${News.renderParagraph(e.example.hi, [])}</span><br><small class="muted">${UI.esc(e.example.rom)} · ${UI.esc(e.example.en)}</small></p>` : ""}
      </div>`;
    }).join("") : `<p>The tutor couldn’t find a Hindi word for “${UI.esc(Lookup.query)}”. Try another spelling, or the English word.</p>`;
    return `<div class="panel lookup"><div class="h-row"><h2>“${UI.esc(Lookup.query)}”</h2><button type="button" class="icon-btn" data-act="lookup-close" aria-label="Close">${UI.icon("close")}</button></div>${body}
      <p class="muted small">Mihir can see words you’ve looked up, so the good ones can go in the dictionary.</p></div>`;
  },

  topicSelect() {
    const W = this.words;
    const opt = (v, label) => `<option value="${UI.esc(v)}" ${W.topic === v ? "selected" : ""}>${UI.esc(label)}</option>`;
    return `<label class="topic">Topic<select data-act="words-topic">${opt("all", "All topics")}
      <optgroup label="Everyday words">${BANK_TOPICS.map((t) => opt(t, t)).join("")}</optgroup>
      <optgroup label="Sections">${SECTIONS.filter((x) => x.kind === "word").map((x) => opt(x.id, x.en)).join("")}</optgroup>
    </select></label>`;
  },

  wotdCard() {
    const w = Wotd.today();
    const it = Wotd.item(w);
    if (!w.example && !w.exampleTried && typeof AI !== "undefined" && AI.available()) {
      Wotd.loadExample().then((got) => { if (got && location.hash.replace(/^#/, "") in { "": 1, home: 1 }) App.render(true); });
    }
    const st = Store.status(w.hi);
    const open = this.wotdOpen || w.revealed;
    const save = st ? `<span class="pill ${st === "known" ? "pill--known" : "pill--learning"}">${st === "known" ? "Known" : "In My words"}</span>`
      : `<button type="button" class="btn btn--sm" data-act="wotd-save">+ My words</button>`;
    return `<section class="panel wotd" aria-label="Word of the day">
      <div class="h-row"><h2>Word of the day</h2><span class="muted small">${UI.esc(it.topic || (Views.section(it.section) || {}).en || "")}</span></div>
      <div class="wotd-main">${UI.hi(w.hi, "wotd-hi")}
        <button type="button" class="icon-btn" data-say="${UI.esc(w.hi)}" aria-label="Hear it">${UI.icon("speaker")}</button></div>
      ${open ? `<p class="wotd-en"><b>${UI.esc(it.en)}</b> · ${UI.esc(it.rom)}${it.note ? ` <small class="muted">(${UI.esc(it.note)})</small>` : ""}</p>
        ${w.example ? `<p class="example"><span lang="hi">${News.renderParagraph(w.example.hi, [w])}</span><br><small class="muted">${UI.esc(w.example.rom)} · ${UI.esc(w.example.en)}</small></p>` : ""}
        <div class="row">${save}</div>`
        : `<button type="button" class="btn btn--ghost btn--sm" data-act="wotd-reveal">What does it mean?</button>`}
    </section>`;
  },

  wordsPage(tab) {
    if (tab) this.words.tab = tab;
    const W = this.words;
    if (W.tab === "mine" && W.filter === "new") W.filter = "all";
    const all = Store.all();
    const tabBtn = (id, label) => `<a role="tab" href="#words/${id}" class="seg ${W.tab === id ? "is-on" : ""}" aria-selected="${W.tab === id}">${label}</a>`;
    const chip = (id, label) => `<button type="button" class="chip ${W.filter === id ? "is-on" : ""}" data-act="words-filter" data-f="${id}">${label}</button>`;
    return `<header class="hero hero--short"><h1><span lang="hi">शब्द</span> · Words</h1>
        <div class="segs" role="tablist">${tabBtn("mine", `My words ${all.length}`)}${tabBtn("dict", "Dictionary")}${tabBtn("phrases", "Phrases")}</div>
      </header>
      <section class="screen">
        <label class="search">${UI.icon("search")}<span class="sr">Search</span><input id="word-search" type="search" placeholder="Search in Hindi or English" value="${UI.esc(W.query)}" autocomplete="off"></label>
        <div class="chips">${chip("all", "All")}${chip("known", "Known")}${chip("learning", "Learning")}${W.tab === "mine" ? "" : chip("new", "Not yet")}</div>
        ${W.tab === "dict" ? this.topicSelect() : ""}
        ${this.lookupPanel()}
        ${W.tab === "mine" && all.length ? `<div class="panel panel--teal panel--row"><div><b>Quiz my words</b><br><span class="soft">10 questions, hardest words first</span></div><button type="button" class="btn btn--gold" data-act="quiz-mine">Start</button></div>` : ""}
        <div class="list" id="word-list">${this.wordsList()}</div>
      </section>`;
  },

  settings() {
    const S = Store.state.settings;
    let sync;
    if (!Sync.enabled()) sync = `<p class="muted">Sync isn’t set up yet, so progress is saved on this phone only. (Mihir: add the Supabase details to <code>js/config.js</code>.)</p>`;
    else if (Sync.user) sync = `<p>Signed in as <b>${UI.esc(Sync.user.email)}</b>. Progress is backed up. <span class="muted">(${UI.esc(Sync.status)})</span></p><button type="button" class="btn btn--ghost" data-act="sync-out">Sign out</button>`;
    else sync = `<p class="muted">Sign in to back up your progress and use it on another phone. We’ll email you a code.</p>
      <form id="sync-form" class="stack">
        <label>Email<input id="sync-email" type="email" autocomplete="email" required></label>
        <label id="sync-code-wrap" hidden>Code from the email<input id="sync-code" inputmode="numeric" autocomplete="one-time-code"></label>
        <button class="btn" type="submit" id="sync-submit">Email me a code</button>
      </form>`;
    const voice = !Speech.supported ? "This browser can’t speak, so audio buttons will be quiet."
      : Speech.hasHindiVoice() ? "A Hindi voice is installed."
      : "No Hindi voice found. On Android: Settings → System → Languages → Text-to-speech, then install Hindi (India) for Google Speech Services.";
    return `<section class="screen">
      <div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>
      <h1 class="page-title">Settings</h1>
      <form id="name-form" class="panel stack"><label>Your name<input id="name-input" maxlength="24" value="${UI.esc(Store.state.name)}"></label><button class="btn btn--ghost" type="submit">Save name</button></form>
      <div class="panel stack">
        <label class="switch"><input type="checkbox" data-act="set-roman" ${S.roman ? "checked" : ""}> Always show romanisation</label>
        <p class="muted small">Off by default, so you read the script. You can always tap a word to check it.</p>
        <label class="switch"><input type="checkbox" data-act="set-listen" ${Sound.listen() ? "checked" : ""}> Listen: play Hindi audio</label>
        <label class="switch"><input type="checkbox" data-act="set-speak" ${Sound.speak() ? "checked" : ""}> Speak: reply out loud in Talk</label>
        <p class="muted small">Turn these off to practise somewhere busy. They’re also the headphones and microphone buttons at the top of Home, cards, quizzes and Talk.</p>
        <label>Speaking speed<select data-act="set-rate"><option value="0.7" ${S.rate <= 0.7 ? "selected" : ""}>Slow</option><option value="0.85" ${S.rate > 0.7 && S.rate < 1 ? "selected" : ""}>Relaxed</option><option value="1" ${S.rate >= 1 ? "selected" : ""}>Normal</option></select></label>
        <p class="muted small">${voice}</p>
        <label>Theme<select data-act="set-theme"><option value="system" ${S.theme === "system" ? "selected" : ""}>Match my phone</option><option value="light" ${S.theme === "light" ? "selected" : ""}>Light</option><option value="dark" ${S.theme === "dark" ? "selected" : ""}>Dark</option></select></label>
      </div>
      <div class="panel stack">
        <a href="#ideas" class="link-row">Ideas for Mihir <span class="muted">request a feature or section</span></a>
        <a href="#welcome" class="link-row">The birthday welcome <span class="muted">see the quick tour again</span></a>
        ${Sync.isAdmin ? `<a href="#admin" class="link-row">Mihir’s admin <span class="muted">Rohan’s prizes, requests</span></a>` : ""}
      </div>
      <div class="panel stack"><h2>Backup &amp; sync</h2>${sync}
        <div class="row"><button type="button" class="btn btn--ghost btn--sm" data-act="export">Download a backup</button><label class="btn btn--ghost btn--sm">Restore a backup<input type="file" accept="application/json" id="import-file" hidden></label></div>
      </div>
      <p class="muted small center">No notifications, no streaks to lose. Learn when you feel like it.</p>
    </section>`;
  },


  // Signed-out screens that need the server point to Settings rather than failing.
  needsSignIn(what) {
    if (!Sync.enabled()) return `<div class="panel"><p>${what} needs sync, which isn’t set up yet.</p></div>`;
    return `<div class="panel stack"><p>${what} needs you to be signed in, so Mihir gets it.</p><a class="btn" href="#settings">Sign in</a></div>`;
  },

  // Loads remote data once per visit, then re-renders if still on that screen.
  fetchOnce(key, fn) {
    this.loading = this.loading || {};
    if (this.loading[key]) return;
    this.loading[key] = true;
    const route = location.hash;
    Promise.resolve(fn()).catch((e) => UI.toast(e.message || "Couldn’t load that"))
      .finally(() => { if (location.hash === route) App.render(true); });
  },

  // The tiffin: snacks in their biggest pieces, and how far to the next dosa.
  // `v` is whose balance to show: this phone's unless the admin screen says otherwise.
  tiffinRow(size, v = Rewards.balanceValue()) {
    const have = Rewards.breakdown(v);
    return `<div class="tiffin-grid">${SNACKS.map((sn) => `<div class="tiffin-item">${UI.snack(sn.id, size)}<b>${have[sn.id]}</b><span>${UI.esc(sn.name.replace("Alphonso ", ""))}</span></div>`).join("")}</div>`;
  },

  dosaBar() {
    const pct = Math.round(Rewards.nextDosa() * 100);
    return `<div class="bar bar--gold" role="img" aria-label="${pct}% of the way to the next dosa"><i style="width:${pct}%"></i></div>
      <p class="tiffin-next">${pct}% of the way to ${Rewards.balance("dosa") ? "another" : "your first"} dosa</p>`;
  },

  tiffinCard() {
    if (!Rewards.totalEarned()) {
      return `<a href="#treats" class="panel tiffin tiffin--empty"><span>${UI.snack("samosa", 28)}</span><span>Finish a quiz to earn your first samosa. Snacks add up to dosas, and dosas buy real treats from Mihir.</span></a>`;
    }
    const d = Rewards.balance("dosa");
    const ready = PRIZES.filter((p) => Rewards.canAfford(p)).pop();
    const line = ready ? `<p class="tiffin-next"><b>${d} ${d === 1 ? "dosa" : "dosas"}:</b> enough for ${UI.esc(ready.title.charAt(0).toLowerCase() + ready.title.slice(1))}${NewYear.phase() === "notice" ? "" : ", or save up"}</p>` : "";
    return `<a href="#treats" class="panel tiffin"><div class="h-row"><h2>Your tiffin</h2><span class="small-link">Prizes</span></div>${this.tiffinRow(32)}${line}${this.dosaBar()}</a>`;
  },

  treats() {
    if (Sync.user && !Rewards.redemptions) this.fetchOnce("redemptions", () => Rewards.loadRedemptions());
    const d = Rewards.balance("dosa");
    const saving = !["notice", "gone"].includes(NewYear.phase());
    const earn = SNACKS.map((sn) => `<div class="earn-row">${UI.snack(sn.id, 34)}<span class="earn-mid"><b>${UI.esc(sn.name)}</b><br><small class="muted">${UI.esc(sn.how)}</small></span></div>`).join("");
    const prizes = PRIZES.map((p) => {
      const ok = Rewards.canAfford(p);
      const btn = ok
        ? `<button type="button" class="btn" data-act="redeem-ask" data-id="${UI.esc(p.id)}">Use ${UI.esc(Rewards.costText(p.cost))}</button>`
        : `<span class="pill pill--learning">${UI.esc(Rewards.toGo(p))}</span>`;
      return `<div class="prize ${ok ? "prize--ready" : ""}"><div class="prize-mid"><b>${UI.esc(p.title)}</b><br><small class="muted">${UI.esc(Rewards.costText(p.cost))}</small></div>${btn}</div>`;
    }).join("");
    let history = "";
    if (!Sync.user) history = this.needsSignIn("Spending a dosa");
    else if (Rewards.redemptions && Rewards.redemptions.length) {
      history = `<h2 class="h-section">Your prizes</h2><div class="list">${Rewards.redemptions.map((r) => `
        <div class="list-row"><span class="list-mid"><b>${UI.esc(r.prize_title)}</b><br><small class="muted">${new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span>
        ${r.status === "fulfilled" ? `<span class="pill pill--known">${UI.icon("check")} Done</span>` : `<span class="pill pill--learning">On its way</span>`}</div>`).join("")}</div>`;
    }
    return `<header class="hero hero--rani"><h1>Tiffin &amp; prizes</h1><p class="hero-sub">Snacks add up to dosas. Dosas buy real treats, and once a dosa’s spent it’s gone, ${saving ? "so use it or save up" : "so choose wisely"}.</p></header>
      <section class="screen">
        ${NewYear.notice()}
        <div class="panel tiffin">${this.tiffinRow(36)}${this.dosaBar()}</div>
        <h2 class="h-section">Prizes</h2>
        <div class="prizes">${prizes}</div>
        <p class="muted small center">You have ${d} ${d === 1 ? "dosa" : "dosas"}.${saving ? " Saving up is always an option." : ""}</p>
        <h2 class="h-section">How snacks add up</h2>
        <div class="exchange" aria-label="5 samosas make a bhajiya, 5 bhajiyas make a mango, 4 mangoes make a dosa">
          <span>5 ${UI.snack("samosa", 22)}</span><span class="arrow">→</span><span>1 ${UI.snack("bhajiya", 22)}</span>
          <span>5 ${UI.snack("bhajiya", 22)}</span><span class="arrow">→</span><span>1 ${UI.snack("mango", 22)}</span>
          <span>4 ${UI.snack("mango", 22)}</span><span class="arrow">→</span><span>1 ${UI.snack("dosa", 22)}</span>
        </div>
        <div class="panel earn">${earn}</div>
        ${history}
      </section>`;
  },

  redeemAsk(id) {
    const p = PRIZES.find((x) => x.id === id);
    if (!p) return;
    const cost = p.cost.dosa || 0;
    const left = Rewards.balance("dosa") - cost;
    UI.openSheet(`<h2 class="sheet-title">${UI.esc(p.title)}?</h2>
      <p>This uses <b>${UI.esc(Rewards.costText(p.cost))}</b>. Once ${cost === 1 ? "it’s" : "they’re"} spent ${cost === 1 ? "it’s" : "they’re"} gone, and you’ll have ${left} ${left === 1 ? "dosa" : "dosas"} left.</p>
      <p class="muted">Mihir gets an email straight away.</p>
      <div class="row row--stack"><button type="button" class="btn" data-act="redeem" data-id="${UI.esc(p.id)}">Yes, spend ${UI.esc(Rewards.costText(p.cost))}</button><button type="button" class="btn btn--ghost" data-close-sheet>Keep saving</button></div>`, "Spend dosas on a prize");
  },

  ideas: { kind: "section", draft: "" },

  ideasPage(kind) {
    if (kind === "section" || kind === "feature") this.ideas.kind = kind;
    if (Sync.user && !Ideas.mine) this.fetchOnce("ideas", () => Ideas.load());
    const I = this.ideas;
    const radio = (k, label) => `<label class="seg-radio ${I.kind === k ? "is-on" : ""}"><input type="radio" name="idea-kind" value="${k}" ${I.kind === k ? "checked" : ""}>${label}</label>`;
    let list = "";
    if (Sync.user && Ideas.mine === null) list = `<p class="muted center">Loading…</p>`;
    else if (Ideas.mine && Ideas.mine.length) {
      list = `<h2 class="h-section">Your requests</h2><ul class="ideas">${Ideas.mine.map((r) => `
        <li class="idea">
          <div class="vote"><button type="button" class="icon-btn" data-act="idea-vote" data-id="${UI.esc(r.id)}" aria-label="I want this more" ${r.votes >= 5 ? "disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><b>${Number(r.votes) || 1}</b></div>
          <div class="idea-mid"><b>${UI.esc(r.body)}</b><br>
            <small class="status status--${UI.esc(r.status)}">${UI.esc(r.kind === "section" ? "Section" : "Feature")} · ${UI.esc(STATUS_LABELS[r.status] || r.status)}</small>
            ${r.reply ? `<p class="reply">Mihir: “${UI.esc(r.reply)}”</p>` : ""}</div>
        </li>`).join("")}</ul>
        <p class="muted small center">Tap the arrow to show Mihir how much you want something (up to 5).</p>`;
    }
    return `<section class="screen">
      <div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>
      <h1 class="page-title">Ideas for Mihir</h1>
      <p class="muted">Ask for a new section or a feature. Mihir gets an email and replies here.</p>
      ${Sync.user ? `<form id="idea-form" class="panel stack">
        <div class="segs segs--plain" role="radiogroup" aria-label="Type">${radio("section", "New section")}${radio("feature", "Feature")}</div>
        <label>${I.kind === "section" ? "What should the section be about?" : "What would help?"}
          <textarea id="idea-body" rows="3" maxlength="500" placeholder="${I.kind === "section" ? "e.g. cricket words, to follow the commentary" : "e.g. a way to practise typing in Hindi"}">${UI.esc(I.draft)}</textarea></label>
        <button class="btn" type="submit">Send to Mihir</button>
      </form>` : this.needsSignIn("Sending a request")}
      ${list}
    </section>`;
  },

  // Which list of requests Mihir is looking at on the admin screen.
  reqFilter: "ready",

  admin(draftId) {
    if (!Sync.isAdmin) return `<section class="screen"><div class="topbar"><a href="#settings" class="link-back">${UI.icon("back")} Settings</a></div><div class="panel"><p>This screen is for Mihir.</p></div></section>`;
    if (!Admin.requests) {
      this.fetchOnce("admin", async () => {
        await Promise.all([Admin.load(), Drafts.load()]);
        // Not awaited: drafts arrive one by one and the screen updates as each lands.
        Drafts.autoDraft(() => {
          const r = App.route();
          const typing = document.activeElement && document.activeElement.matches("input, textarea, select");
          if (r.name === "admin" && !r.arg && !typing) App.render(true);
        });
      });
    }
    if (draftId) return this.draftEditor(draftId);
    const owed = (Admin.redemptions || []).filter((r) => r.status !== "fulfilled");
    const owedHtml = owed.length ? owed.map((r) => `<div class="prize"><div class="prize-mid"><b>${UI.esc(r.prize_title)}</b><br><small class="muted">claimed ${new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></div><button type="button" class="btn btn--sm" data-act="admin-fulfil" data-id="${UI.esc(r.id)}">Mark done</button></div>`).join("")
      : `<p class="muted">Nothing owed right now.</p>`;
    const opts = (cur) => Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${UI.esc(v)}</option>`).join("");
    const all = Admin.requests || [];
    const bucket = (r) => (Admin.done(r) ? "done" : Admin.triage(r));
    const tabs = Object.assign({}, TRIAGE_LABELS, { done: "Done" });
    const count = (k) => all.filter((r) => bucket(r) === k).length;
    const f = this.reqFilter in tabs ? this.reqFilter : "ready";
    const chips = `<div class="chips">${Object.entries(tabs).map(([k, v]) =>
      `<button type="button" class="chip ${f === k ? "is-on" : ""}" data-act="req-filter" data-f="${k}">${UI.esc(v)} ${count(k)}</button>`).join("")}</div>`;
    const empty = { ready: "Nothing ready to build.", discuss: "Nothing waiting for a chat.", note: "No notes.", done: "Nothing finished yet." }[f];
    const moveTo = (r) => `<div class="chips req-move"><small class="muted">Move to</small>${Object.entries(TRIAGE_LABELS).map(([k, v]) =>
      `<button type="button" class="chip ${Admin.triage(r) === k ? "is-on" : ""}" data-act="req-triage" data-id="${UI.esc(r.id)}" data-t="${k}" aria-pressed="${Admin.triage(r) === k}">${UI.esc(v)}</button>`).join("")}</div>`;
    const reqHtml = chips + (all.filter((r) => bucket(r) === f).map((r) => `
      <form class="panel stack admin-req" data-id="${UI.esc(r.id)}">
        <p><b>${UI.esc(r.body)}</b><br><small class="muted">${r.kind === "section" ? "Section" : "Feature"} · wants it ${Number(r.votes) || 1}/5 · ${new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></p>
        ${f === "done" ? "" : moveTo(r)}
        ${r.kind === "section" && bucket(r) === "ready" ? this.draftLine(r) : ""}
        <label>Status<select name="status">${opts(r.status)}</select></label>
        <label>Reply to Rohan<input name="reply" maxlength="500" value="${UI.esc(r.reply || "")}"></label>
        <button class="btn btn--sm btn--ghost" type="submit">Save</button>
      </form>`).join("") || `<p class="muted">${empty}</p>`);
    return `<section class="screen">
      <div class="topbar"><a href="#settings" class="link-back">${UI.icon("back")} Settings</a></div>
      <h1 class="page-title">Mihir’s admin</h1>
      ${Admin.redemptions ? this.adminPrizes() : `<h2 class="h-section">Rohan’s prizes</h2><p class="muted">Loading…</p>`}
      <h2 class="h-section">Waiting for you</h2>
      ${Admin.redemptions ? `<div class="prizes">${owedHtml}</div>` : `<p class="muted">Loading…</p>`}
      ${this.adminHad()}
      <h2 class="h-section">Requests</h2>
      ${Admin.requests ? reqHtml : `<p class="muted">Loading…</p>`}
      <h2 class="h-section">Rohan’s answers</h2>
      ${!Admin.answers ? `<p class="muted">Loading…</p>` : Admin.answers.length ? `<div class="list">${Admin.answers.map((a) => `
        <div class="list-row"><span class="list-mid"><b>${UI.esc(a.body)}</b><br><small class="muted">${new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span></div>`).join("")}</div>` : `<p class="muted">He hasn’t answered yet. The podcast question shows on the Listen screen.</p>`}
      <h2 class="h-section">Hindi Rohan flagged</h2>
      ${this.adminFlags()}
      <h2 class="h-section">Words Rohan looked up</h2>
      ${!Admin.words ? `<p class="muted">Loading…</p>` : Admin.words.length ? `<div class="list">${Admin.words.map((w) => `
        <div class="list-row"><span class="list-mid"><b>${UI.esc(w.body)}</b><br><small class="muted">${new Date(w.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span>
        ${w.status === "shipped" ? `<span class="pill pill--known">Added</span>` : `<button type="button" class="btn btn--sm btn--ghost" data-act="admin-word-added" data-id="${UI.esc(w.id)}">Mark added</button>`}</div>`).join("")}</div>
        <p class="muted small">To add words to the dictionary, ask Claude to put them in <code>js/wordbank.js</code>.</p>` : `<p class="muted">None yet.</p>`}
      <p class="muted small">To change what’s in the prize shop, edit <code>js/prizes.js</code>.</p>
      <a class="btn btn--ghost" href="#gift/preview">Preview the Christmas present</a>
      <a class="btn btn--ghost" href="#newyear/gone">Preview the New Year message</a>
      <a class="btn btn--ghost" href="#newyear/back">Preview the one after it</a>
    </section>`;
  },

  // Rohan's "Doesn't look right?" flags: mark each fixed or fine, and copy the
  // open ones to paste into Claude.
  adminFlags() {
    if (!Admin.reports) return `<p class="muted">Loading…</p>`;
    if (!Admin.reports.length) return `<p class="muted">Nothing flagged yet. Rohan can tap “Doesn’t look right?” on any word, card or question.</p>`;
    const label = { new: "Waiting", shipped: "Fixed", not_now: "It’s fine" };
    const open = Admin.reports.filter((r) => !["shipped", "not_now"].includes(r.status)).length;
    const opts = (cur) => Object.entries(label).map(([k, v]) => `<option value="${k}" ${k === cur || (k === "new" && !label[cur]) ? "selected" : ""}>${v}</option>`).join("");
    return `${open ? `<button type="button" class="btn btn--ghost" data-act="flags-copy">Copy ${open} open ${open === 1 ? "flag" : "flags"} for Claude</button>
      <p class="muted small">Paste into Claude to check them, fix the app and add what’s learnt to <code>HINDI-NOTES.md</code>.</p>` : ""}
      ${Admin.reports.map((r) => `<form class="panel stack admin-req" data-id="${UI.esc(r.id)}">
        <p><b>${UI.esc(r.body)}</b><br><small class="muted">${new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></p>
        <label>Status<select name="status">${opts(r.status)}</select></label>
        <label>Reply to Rohan<input name="reply" maxlength="500" value="${UI.esc(r.reply || "")}"></label>
        <button class="btn btn--sm btn--ghost" type="submit">Save</button>
      </form>`).join("")}`;
  },

  // What Rohan has in his tiffin and which prizes that would buy him today.
  adminPrizes() {
    const head = `<h2 class="h-section">Rohan’s prizes</h2>`;
    if (Admin.tiffinError) return `${head}<p class="muted">Run the Christmas migration to see his tiffin (<code>supabase db push</code>).</p>`;
    if (!(Admin.tiffins || []).length) return `${head}<p class="muted">Nothing yet. His tiffin shows here once he’s signed in.</p>`;
    const day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    return Admin.tiffins.map((t) => {
      const v = Admin.balanceOf(t);
      const g = Admin.gifts.find((x) => x.user_id === t.user_id && x.gift_id === GIFT.id);
      const gift = !g ? "" : g.done
        ? `Christmas present: ended up with ${Number(g.dosas)} ${Number(g.dosas) === 1 ? "dosa" : "dosas"}${Number(g.spins) ? ` after ${Number(g.spins)} ${Number(g.spins) === 1 ? "spin" : "spins"}` : ", no spins"}.`
        : `Christmas present: ${Number(g.dosas)} dosas on the table, still deciding.`;
      return `<h2 class="h-section">${UI.esc(t.name || "Rohan")}’s prizes</h2>
      <div class="panel tiffin">${this.tiffinRow(32, v)}<p class="tiffin-next muted">As of ${day(t.updated_at)}, when his phone last synced.</p>${gift ? `<p class="tiffin-next">${gift}</p>` : ""}</div>
      <div class="prizes">${PRIZES.map((p) => { const ok = Rewards.canAfford(p, v); return `<div class="prize ${ok ? "prize--ready" : ""}"><div class="prize-mid"><b>${UI.esc(p.title)}</b><br><small class="muted">${UI.esc(Rewards.costText(p.cost))}</small></div><span class="pill ${ok ? "pill--known" : "pill--learning"}">${ok ? "Can claim now" : UI.esc(Rewards.toGo(p, v))}</span></div>`; }).join("")}</div>`;
    }).join("");
  },

  adminHad() {
    const had = (Admin.redemptions || []).filter((r) => r.status === "fulfilled");
    if (!had.length) return "";
    return `<h2 class="h-section">Already had</h2><div class="list">${had.map((r) => `<div class="list-row"><span class="list-mid"><b>${UI.esc(r.prize_title)}</b><br><small class="muted">claimed ${new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span><span class="pill pill--known">${UI.icon("check")} Done</span></div>`).join("")}</div>`;
  },

  // Under each section request on the admin screen: where its AI draft is up to.
  draftLine(r) {
    if (!Drafts.rows) return "";
    const d = Drafts.forRequest(r.id);
    const state = Drafts.drafting[r.id];
    if (state === "busy") return `<p class="draft-state muted">✍️ The tutor is drafting this section…</p>`;
    if (d) {
      const n = (d.items || []).length;
      return `<a class="btn btn--sm ${d.status === "published" ? "btn--ghost" : ""}" href="#admin/${UI.esc(d.id)}">${d.status === "published" ? "Live" : "Review draft"}: ${UI.esc(d.en)} · ${n} lines</a>`;
    }
    if (["shipped", "not_now"].includes(r.status)) return "";
    return `${state ? `<p class="error" role="alert">${UI.esc(state)}</p>` : ""}
      <button type="button" class="btn btn--sm btn--ghost" data-act="draft-make" data-id="${UI.esc(r.id)}">Draft it with the tutor</button>`;
  },

  // Mihir's editor for one drafted section. Edits are kept in draftEdit while
  // he works, so adding or removing a line doesn't lose what he's typed.
  draftEdit: null,

  draftEditor(id) {
    const back = `<div class="topbar"><a href="#admin" class="link-back">${UI.icon("back")} Admin</a></div>`;
    if (!Drafts.rows) return `<section class="screen">${back}<p class="muted">Loading…</p></section>`;
    const d = Drafts.get(id);
    if (!d) return `<section class="screen">${back}<div class="panel"><p>That draft has gone.</p></div></section>`;
    if (!this.draftEdit || this.draftEdit.id !== id) this.draftEdit = JSON.parse(JSON.stringify(d));
    const E = this.draftEdit;
    const req = (Admin.requests || []).find((r) => r.id === d.request_id);
    // Lines another section already teaches are skipped when it's published, so flag them now.
    const where = (hi) => { const it = ITEMS.find((i) => i.hi === hi && i.section !== d.id); return it ? (Views.section(it.section) || {}).en : ""; };
    const busy = Drafts.drafting[d.request_id] === "busy";
    const lines = E.items.map((it, k) => {
      const dup = where(String(it.hi).trim());
      return `<fieldset class="draft-line">
        <legend class="sr-only">Line ${k + 1}</legend>
        <input name="hi" data-k="${k}" value="${UI.esc(it.hi)}" lang="hi" aria-label="Hindi, line ${k + 1}" placeholder="हिंदी">
        <input name="rom" data-k="${k}" value="${UI.esc(it.rom)}" aria-label="Romanisation, line ${k + 1}" placeholder="romanisation">
        <input name="en" data-k="${k}" value="${UI.esc(it.en)}" aria-label="English, line ${k + 1}" placeholder="English">
        <input name="note" data-k="${k}" value="${UI.esc(it.note || "")}" aria-label="Note, line ${k + 1}" placeholder="note (optional)">
        ${dup ? `<small class="muted draft-wide">Already in “${UI.esc(dup)}”, so it’ll be left out.</small>` : ""}
        <button type="button" class="btn btn--sm btn--ghost draft-wide" data-act="draft-line-remove" data-k="${k}">Remove line ${k + 1}</button>
      </fieldset>`;
    }).join("");
    return `<section class="screen">
      ${back}
      <h1 class="page-title">${d.status === "published" ? "Live section" : "Draft section"}</h1>
      ${req ? `<p class="muted">Rohan asked: “${UI.esc(req.body)}”</p>` : ""}
      <p class="muted small">Level ${Number(d.level) || 1}${d.series !== d.id ? ` of the ${UI.esc((Views.section(d.series) || {}).en || d.series)} series` : ""} · check the Hindi before publishing: Rohan learns from it.</p>
      <form id="draft-form" class="stack">
        <div class="panel stack">
          <label>Title in Hindi<input name="title_hi" value="${UI.esc(E.hi)}" lang="hi" maxlength="80"></label>
          <label>Title in English<input name="title_en" value="${UI.esc(E.en)}" maxlength="80"></label>
          <label>Type<select name="kind"><option value="phrase" ${E.kind === "phrase" ? "selected" : ""}>Phrases (sentences to say)</option><option value="word" ${E.kind === "word" ? "selected" : ""}>Words</option></select></label>
        </div>
        ${lines}
        <button type="button" class="btn btn--ghost" data-act="draft-line-add">+ Add a line</button>
        <div class="row row--stack">
          <button type="submit" class="btn btn--ghost">Save changes</button>
          ${d.status === "published"
            ? `<button type="button" class="btn btn--ghost" data-act="draft-unpublish" data-id="${UI.esc(d.id)}">Take it down</button>`
            : `<button type="button" class="btn" data-act="draft-publish" data-id="${UI.esc(d.id)}">Publish to Rohan</button>`}
          ${req && d.status !== "published" ? `<button type="button" class="btn btn--ghost" data-act="draft-redo" data-id="${UI.esc(req.id)}" ${busy ? "disabled" : ""}>${busy ? "Redrafting…" : "Start again with a new draft"}</button>` : ""}
          ${d.status !== "published" ? `<button type="button" class="btn btn--ghost" data-act="draft-delete" data-id="${UI.esc(d.id)}">Delete draft</button>` : ""}
        </div>
      </form>
    </section>`;
  },

  // Copy what's in the editor's fields into draftEdit.
  readDraftForm() {
    const f = document.getElementById("draft-form");
    const E = this.draftEdit;
    if (!f || !E) return E;
    E.hi = f.elements.title_hi.value.trim();
    E.en = f.elements.title_en.value.trim();
    E.kind = f.elements.kind.value;
    f.querySelectorAll(".draft-line input").forEach((i) => { const it = E.items[Number(i.dataset.k)]; if (it) it[i.name] = i.value.trim(); });
    return E;
  },

  // ---------- Phase 3: News ----------
  news: { adding: false, busy: false, error: null, simple: false },

  newsPage(id) {
    if (id) return this.article(id);
    const N = this.news;
    const list = News.list();
    let add = "";
    if (!AI.available()) add = this.needsSignIn("Reading the news with the tutor");
    else if (N.adding) {
      add = `<form id="news-form" class="panel stack">
        <label>Link to an article<input id="news-url" type="url" inputmode="url" placeholder="https://www.bbc.com/hindi/…" autocomplete="off"></label>
        <p class="muted small center">or</p>
        <label>Paste the article text<textarea id="news-text" rows="5" placeholder="Paste Hindi or English text"></textarea></label>
        ${N.error ? `<p class="error" role="alert">${UI.esc(N.error)}</p>` : ""}
        <div class="row"><button class="btn" type="submit" ${N.busy ? "disabled" : ""}>${N.busy ? "Reading it… (about 20 seconds)" : "Make it a lesson"}</button>
        <button type="button" class="btn btn--ghost" data-act="news-cancel" ${N.busy ? "disabled" : ""}>Cancel</button></div>
        <p class="muted small">Good places to find Hindi news: <a href="https://www.bbc.com/hindi" target="_blank" rel="noopener">BBC Hindi</a>, <a href="https://navbharattimes.indiatimes.com/" target="_blank" rel="noopener">Navbharat Times</a>. English articles work too: the tutor translates them.</p>
      </form>`;
    }
    const rows = list.map((a) => {
      const p = News.progress(a);
      return `<a class="article-row" href="#news/${UI.esc(a.id)}">
        <span class="article-hi" lang="hi">${UI.esc(a.title_hi)}</span>
        <span class="article-en">${UI.esc(a.title_en)}</span>
        <span class="muted small">${p.known} of ${p.total} words known${a.done ? " · read" : ""}</span>
      </a>`;
    }).join("");
    return `<header class="hero hero--short"><div class="h-row"><h1><span lang="hi">समाचार</span> · News</h1>
        ${AI.available() && !N.adding ? `<button type="button" class="btn btn--dark btn--sm" data-act="news-add">+ Add article</button>` : ""}</div>
        ${this.mediaTabs("news")}</header>
      <section class="screen">
        ${add}
        ${list.length ? `<div class="list">${rows}</div>` : (N.adding || !AI.available() ? "" : `<div class="panel"><p>Save a Hindi news story and read it with help: new words are highlighted, tap any word to check it, and save the useful ones to your words.</p></div>`)}
      </section>`;
  },

  article(id) {
    const a = News.get(id);
    if (!a) return this.notFound();
    const N = this.news;
    const paras = (N.simple && a.simplified.length ? a.simplified : a.paragraphs);
    const p = News.progress(a);
    const rows = News.items(a).map((it) => {
      const st = Store.status(it.hi);
      const right = st === "known" ? `<span class="pill pill--known">${UI.icon("check")} Known</span>`
        : st ? `<span class="pill pill--learning">Saved</span>`
        : `<button type="button" class="btn btn--sm btn--ghost" data-act="news-save" data-hi="${UI.esc(it.hi)}" data-id="${UI.esc(a.id)}" data-no-script>Save</button>`;
      return `<div class="list-row">${UI.hi(it.hi, "list-hi")}<span class="list-mid">${UI.esc(it.en)}${it.note ? ` <small class="muted">(${UI.esc(it.note)})</small>` : ""}<br><small class="muted">${UI.esc(it.rom)}</small></span>${right}</div>`;
    }).join("");
    const unsaved = News.items(a).filter((it) => !Store.rec(it.hi)).length;
    return `<section class="screen">
      <div class="topbar"><a href="#news" class="link-back">${UI.icon("back")} News</a><span class="muted small">${p.known} of ${p.total} known</span></div>
      <h1 class="page-title" lang="hi">${UI.esc(a.title_hi)}</h1>
      <p class="muted">${UI.esc(a.title_en)}${a.url ? ` · <a href="${UI.esc(a.url)}" target="_blank" rel="noopener">original</a>` : ""}</p>
      ${a.simplified.length ? `<div class="segs segs--plain segs--two" role="tablist"><button type="button" role="tab" class="seg-radio ${N.simple ? "" : "is-on"}" data-act="news-simple" data-v="0" aria-selected="${!N.simple}">Original</button><button type="button" role="tab" class="seg-radio ${N.simple ? "is-on" : ""}" data-act="news-simple" data-v="1" aria-selected="${N.simple}">Easier Hindi</button></div>` : ""}
      <article class="panel reading">${paras.map((t) => `<p>${News.renderParagraph(t, a.vocab)}</p>`).join("")}</article>
      <p class="legend muted small"><span class="hl-new">New word</span> Tap any word to see how it’s written and what it means.</p>
      <div class="h-row"><h2 class="h-section">Words &amp; phrases</h2>${unsaved ? `<button type="button" class="btn btn--sm" data-act="news-save-all" data-id="${UI.esc(a.id)}">Save all ${unsaved}</button>` : ""}</div>
      <div class="list">${rows}</div>
      <div class="row row--stack">
        <button type="button" class="btn btn--ghost" data-act="news-done" data-id="${UI.esc(a.id)}">${a.done ? "Mark as not read" : "Mark as read"}</button>
        <button type="button" class="btn btn--ghost btn--quiet" data-act="news-delete" data-id="${UI.esc(a.id)}">Delete article</button>
      </div>
    </section>`;
  },

  // Read (news articles) and Listen (episodes) share the News tab.
  mediaTabs(on) {
    const tab = (id, href, label) => `<a role="tab" href="${href}" class="seg ${on === id ? "is-on" : ""}" aria-selected="${on === id}">${label}</a>`;
    return `<div class="segs" role="tablist" aria-label="Practise">${tab("talk", "#talk", "Talk")}${tab("news", "#news", "Read")}${tab("listen", "#listen", "Listen")}</div>`;
  },

  // ---------- Listen ----------
  listenPage(id) {
    if (id) return this.episode(id);
    const C = Listen.creating;
    const qKey = Sync.user ? Listen.pendingQuestion() : null;
    let question = "";
    if (qKey && !this.questionLater) {
      const q = QUESTIONS[qKey];
      const sel = this.questionPick && q.options.find((o) => o.id === this.questionPick);
      question = `<form id="question-form" class="panel stack question" data-key="${UI.esc(qKey)}">
        <p class="muted small">A quick question from Mihir</p>
        <h2>${UI.esc(q.ask)}</h2>
        <div class="chips">${q.options.map((o) => `<button type="button" class="chip ${this.questionPick === o.id ? "is-on" : ""}" data-act="question-pick" data-id="${UI.esc(o.id)}">${UI.esc(o.label)}</button>`).join("")}</div>
        ${sel && sel.follow ? `<label>${UI.esc(sel.follow)}<textarea id="question-text" rows="2" maxlength="400"></textarea></label>` : ""}
        <div class="row">${sel ? `<button class="btn" type="submit">Send to Mihir</button>` : ""}<button type="button" class="btn btn--quiet" data-act="question-later">Not now</button></div>
      </form>`;
    }
    let make = "";
    if (!AI.available()) make = this.needsSignIn("Making listening episodes");
    else make = `<form id="episode-form" class="panel stack">
        <h2>Make an episode</h2>
        <p class="muted small">A short chat between two people, read aloud, with the words you’re learning mixed in.</p>
        <div class="chips">${LISTEN_TOPICS.map((t) => `<button type="button" class="chip ${C.topic === t ? "is-on" : ""}" data-act="episode-topic" data-t="${UI.esc(t)}">${UI.esc(t)}</button>`).join("")}</div>
        <label>Or your own topic<input id="episode-topic" maxlength="120" placeholder="e.g. Rohan’s 30th birthday party" value="${UI.esc(LISTEN_TOPICS.includes(C.topic) ? "" : C.topic)}"></label>
        <div class="segs segs--plain segs--two" role="radiogroup" aria-label="Length">
          <button type="button" class="seg-radio ${C.length === "short" ? "is-on" : ""}" data-act="episode-length" data-v="short" aria-pressed="${C.length === "short"}">Short (2 min)</button>
          <button type="button" class="seg-radio ${C.length === "long" ? "is-on" : ""}" data-act="episode-length" data-v="long" aria-pressed="${C.length === "long"}">Longer (4 min)</button>
        </div>
        ${C.error ? `<p class="error" role="alert">${UI.esc(C.error)}</p>` : ""}
        <button class="btn" type="submit" ${C.busy ? "disabled" : ""}>${C.busy ? "Writing it… (about 20 seconds)" : "Make it"}</button>
      </form>`;
    const list = Listen.list();
    const rows = list.map((e) => {
      const p = Listen.progress(e);
      return `<a class="article-row" href="#listen/${UI.esc(e.id)}"><span class="article-hi" lang="hi">${UI.esc(e.title_hi)}</span><span class="article-en">${UI.esc(e.title_en)}</span><span class="muted small">${e.lines.length} lines · ${p.known} of ${p.total} words known${e.done ? " · listened" : ""}</span></a>`;
    }).join("");
    return `<header class="hero hero--short"><h1><span lang="hi">सुनो</span> · Listen</h1>${this.mediaTabs("listen")}</header>
      <section class="screen">
        ${question}
        ${make}
        ${list.length ? `<h2 class="h-section">Your episodes</h2><div class="list">${rows}</div>` : ""}
      </section>`;
  },

  episode(id) {
    const ep = Listen.get(id);
    if (!ep) return this.notFound();
    const P = Listen.player;
    const playingHere = P.playing && P.id === ep.id;
    const p = Listen.progress(ep);
    const unsaved = Listen.items(ep).filter((it) => !Store.rec(it.hi)).length;
    const lines = ep.lines.map((l, i) => {
      const second = ep.speakers[1] && l.speaker === ep.speakers[1].name;
      return `<div class="ep-line ${second ? "ep-line--b" : ""} ${playingHere && P.line === i ? "is-playing" : ""}" id="ep-line-${i}">
        <button type="button" class="ep-who" data-act="episode-from" data-i="${i}" aria-label="Play from here">${UI.esc(l.speaker)}</button>
        <div class="ep-text"><span lang="hi">${News.renderParagraph(l.hi, ep.vocab)}</span>
        ${P.english ? `<small class="muted">${UI.esc(l.rom)}<br>${UI.esc(l.en)}</small>` : ""}</div>
      </div>`;
    }).join("");
    const vocab = Listen.items(ep).map((it) => {
      const st = Store.status(it.hi);
      const right = st === "known" ? `<span class="pill pill--known">${UI.icon("check")} Known</span>` : st ? `<span class="pill pill--learning">Saved</span>`
        : `<button type="button" class="btn btn--sm btn--ghost" data-act="episode-save" data-hi="${UI.esc(it.hi)}" data-no-script>Save</button>`;
      return `<div class="list-row">${UI.hi(it.hi, "list-hi")}<span class="list-mid">${UI.esc(it.en)}${it.note ? ` <small class="muted">(${UI.esc(it.note)})</small>` : ""}<br><small class="muted">${UI.esc(it.rom)}</small></span>${right}</div>`;
    }).join("");
    return `<section class="screen">
      <div class="topbar"><a href="#listen" class="link-back">${UI.icon("back")} Listen</a><div class="topbar-end"><span class="muted small">${p.known}/${p.total} known</span>${Sound.switches()}</div></div>
      ${Sound.notes()}
      <h1 class="page-title" lang="hi">${UI.esc(ep.title_hi)}</h1>
      <p class="muted">${UI.esc(ep.title_en)}</p>
      ${!Sound.listen() ? `<div class="panel stack"><p>Listen is off, so this won’t play. You can still read it below, with English if you like.</p><button type="button" class="btn btn--ghost" data-act="sound-listen">Turn Listen on</button></div>
      <div class="player"><label class="switch"><input type="checkbox" data-act="episode-english" ${P.english ? "checked" : ""}> English</label></div>` : `<div class="player">
        <button type="button" class="btn btn--big" data-act="${playingHere ? "episode-stop" : "episode-play"}">${playingHere ? "Pause" : `${UI.icon("speaker")} Play`}</button>
        <label class="switch"><input type="checkbox" data-act="episode-slow" ${P.slow ? "checked" : ""}> Slow</label>
        <label class="switch"><input type="checkbox" data-act="episode-english" ${P.english ? "checked" : ""}> English</label>
      </div>`}
      ${!Sound.listen() || Speech.hasHindiVoice() ? "" : `<p class="muted small">No Hindi voice found on this phone, so it may sound odd. Settings explains how to add one.</p>`}
      <div class="ep">${lines}</div>
      <p class="muted small">Tap a name to play from that line. Tap any word to check it.</p>
      <div class="h-row"><h2 class="h-section">Words</h2>${unsaved ? `<button type="button" class="btn btn--sm" data-act="episode-save-all" data-id="${UI.esc(ep.id)}">Save all ${unsaved}</button>` : ""}</div>
      <div class="list">${vocab}</div>
      <div class="row row--stack"><button type="button" class="btn btn--ghost btn--quiet" data-act="episode-delete" data-id="${UI.esc(ep.id)}">Delete episode</button></div>
    </section>`;
  },

  // ---------- Phase 3: Talk ----------
  talk: { creating: false, draft: "" },

  talkPage(id) {
    if (id) return this.chat(id);
    const T = this.talk;
    const rows = Talk.all().map((sc) => {
      const st = Talk.stats(sc.id);
      const meta = st.practised ? `Practised ${st.practised} ${st.practised === 1 ? "time" : "times"}${st.best !== null ? ` · best: ${st.best} ${st.best === 1 ? "slip" : "slips"}` : ""}` : "Not tried yet";
      return `<div class="scenario">
        <a href="#talk/${UI.esc(sc.id)}" class="scenario-main"><b>${UI.esc(sc.title)}</b><span class="muted small">${UI.esc(sc.setup)}</span><span class="small">${meta}${st.mastered ? ` <span class="pill pill--known">${UI.snack("mango", 14)} Mastered</span>` : ""}</span></a>
        ${sc.custom ? `<button type="button" class="icon-btn" data-act="talk-delete" data-id="${UI.esc(sc.id)}" aria-label="Delete ${UI.esc(sc.title)}">${UI.icon("close")}</button>` : ""}
      </div>`;
    }).join("");
    const form = T.creating ? `<form id="talk-form" class="panel stack">
        <label>Call it<input id="talk-title" maxlength="60" placeholder="e.g. Ordering at a sweet shop" required></label>
        <label>Who are you talking to?<input id="talk-partner" maxlength="40" placeholder="e.g. the shopkeeper" required></label>
        <label>What’s the situation?<textarea id="talk-setup" rows="3" maxlength="400" placeholder="e.g. Buying mithai for Diwali. You want a mix, about a kilo." required></textarea></label>
        <div class="row"><button class="btn" type="submit">Save</button><button type="button" class="btn btn--ghost" data-act="talk-cancel">Cancel</button></div>
      </form>` : `<button type="button" class="btn btn--ghost" data-act="talk-new">+ A situation you want to practise</button>`;
    return `<header class="hero hero--teal"><h1><span lang="hi">बातचीत</span> · Talk</h1><p class="hero-sub">Practise real conversations. The tutor plays the other person and gently fixes your Hindi.</p>${this.mediaTabs("talk")}</header>
      <section class="screen">
        ${AI.available() ? "" : this.needsSignIn("Practising with the tutor")}
        <div class="scenarios">${rows}</div>
        ${form}
        <p class="muted small center">Typing in English letters is fine. You’ll be shown the Hindi script, and it doesn’t count as a mistake.</p>
      </section>`;
  },

  chat(id) {
    const sc = Talk.get(id);
    if (!sc) return this.notFound();
    if (!AI.available()) return `<section class="screen"><div class="topbar"><a href="#talk" class="link-back">${UI.icon("back")} Talk</a></div>${this.needsSignIn("Practising with the tutor")}</section>`;
    const S = Talk.session && Talk.session.id === id ? Talk.session : null;
    if (!S) {
      Talk.start(id).then(() => { if (location.hash === "#talk/" + id) App.render(true); });
      return this.chat(id);
    }
    const bubbles = S.messages.map((m, i) => {
      if (m.from === "them") {
        return `<div class="bubble bubble--them"><div class="bubble-hi">${News.renderParagraph(m.hi, [])}</div>
          <details class="bubble-more"><summary>English</summary><span>${UI.esc(m.rom)}<br>${UI.esc(m.en)}</span></details>
          <button type="button" class="icon-btn icon-btn--sm" data-say="${UI.esc(m.hi)}" aria-label="Hear it again">${UI.icon("speaker")}</button></div>`;
      }
      const c = m.correction;
      let fix = "";
      if (c) {
        const title = c.kind === "script" ? "In Hindi script:" : "Nearly! Try:";
        fix = `<div class="fix fix--${UI.esc(c.kind)}"><b>${title}</b>
          <div class="fix-hi" lang="hi">${News.renderParagraph(c.hi, [])}</div>
          <div class="muted small">${UI.esc(c.rom)}${c.en ? " · " + UI.esc(c.en) : ""}</div>
          ${c.why ? `<p>${UI.esc(c.why)}</p>` : ""}
          <button type="button" class="btn btn--sm btn--ghost" data-act="talk-save" data-i="${i}">+ Save phrase</button></div>`;
      }
      return `<div class="bubble bubble--me" lang="hi">${UI.esc(m.hi)}</div>${fix}`;
    }).join("");
    if (S.finished) {
      const f = S.finished;
      return `<section class="screen center">
        <div class="topbar"><a href="#talk" class="link-back">${UI.icon("back")} Talk</a></div>
        <h2>${UI.esc(sc.title)}</h2>
        <div class="score">${f.mine}</div><p>${f.mine === 1 ? "reply" : "replies"} in Hindi · ${f.mistakes} ${f.mistakes === 1 ? "slip" : "slips"}</p>
        ${f.mango ? `<a href="#treats" class="earned">${UI.snack("mango", 40)}<span>An Alphonso mango for mastering this one!</span></a>`
          : f.mastered ? `<p class="pill pill--known">Mastered again</p>`
          : `<p class="muted">Master it with ${Talk.MASTER_TURNS} replies and no more than one slip.</p>`}
        <div class="row row--stack"><button type="button" class="btn" data-act="talk-again" data-id="${UI.esc(id)}">Practise again</button><a class="btn btn--ghost" href="#talk">All conversations</a></div>
      </section>`;
    }
    return `<section class="screen screen--chat">
      <div class="topbar"><a href="#talk" class="link-back">${UI.icon("back")} Talk</a><div class="topbar-end">${Sound.switches()}<button type="button" class="btn btn--sm btn--ghost" data-act="talk-finish" ${S.mine ? "" : "disabled"}>Finish</button></div></div>
      ${Sound.notes()}
      <h1 class="page-title">${UI.esc(sc.title)}</h1>
      <p class="muted small">${UI.esc(sc.setup)}</p>
      <div class="chat">${bubbles}${S.busy ? `<div class="bubble bubble--them bubble--typing" aria-label="${UI.esc(sc.partner)} is replying"><span></span><span></span><span></span></div>` : ""}</div>
      ${S.error ? `<p class="error" role="alert">${UI.esc(S.error)} <button type="button" class="btn btn--sm btn--ghost" data-act="talk-retry">Try again</button></p>` : ""}
      ${S.hint ? `<button type="button" class="hint" data-act="talk-use-hint"><span class="muted small">You could say:</span><span lang="hi" class="hint-hi">${UI.esc(S.hint.hi)}</span><span class="small">${UI.esc(S.hint.rom)} · ${UI.esc(S.hint.en)}</span><span class="muted small">Tap to use it</span></button>` : ""}
      <form id="chat-form" class="chat-input">
        <label class="sr" for="chat-text">Your reply</label>
        <input id="chat-text" autocomplete="off" placeholder="${Sound.speak() ? "Reply in Hindi (or English letters)" : "Type in Hindi or English letters"}" value="${UI.esc(this.talk.draft)}" ${S.busy ? "disabled" : ""}>
        ${Voice.supported() && Sound.speak() ? `<button type="button" class="icon-btn icon-btn--box" data-act="talk-voice" aria-label="Say it instead" ${S.busy ? "disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>` : ""}
        <button type="submit" class="icon-btn icon-btn--send" aria-label="Send" ${S.busy ? "disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>
      </form>
      <button type="button" class="btn btn--quiet" data-act="talk-hint" ${S.busy ? "disabled" : ""}>Stuck? Get a hint</button>
    </section>`;
  },

  notFound() { return `<section class="screen center"><p>That page doesn’t exist.</p><a class="btn" href="#home">Home</a></section>`; }
};
