// Screens. Each returns an HTML string; App puts it in #view and wires the
// data-act buttons. Anything typed or synced goes through UI.esc().

const Views = {
  learn: { id: null, idx: 0, revealed: false },
  words: { tab: "mine", filter: "all", query: "" },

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
    const tile = (s) => {
      const k = this.knownIn(s);
      const n = this.sectionItems(s).length;
      const sub = k === null ? `${n} letters` : k === n ? "All known" : k ? `${k} of ${n} known` : `${n} to learn`;
      return `<a class="tile" href="#section/${s.id}"><span class="tile-hi" lang="hi">${UI.esc(s.hi)}</span><span class="tile-en">${UI.esc(s.en)}</span><span class="tile-sub">${sub}</span></a>`;
    };
    return `<header class="hero">
        <div class="hero-top"><p class="hero-day">${day} · no rush, pick anything</p><a href="#settings" class="icon-btn" aria-label="Settings">${UI.icon("cog")}</a></div>
        <h1><span lang="hi">नमस्ते</span>, ${UI.esc(Store.state.name)}</h1>
        ${this.kolam()}
      </header>
      <section class="screen">
        <div class="panel panel--teal">${review}</div>
        <p class="progress-line"><b>${c.words}</b> ${c.words === 1 ? "word" : "words"} · <b>${c.phrases}</b> ${c.phrases === 1 ? "phrase" : "phrases"} known · practised <b>${Store.daysThisMonth()}</b> ${Store.daysThisMonth() === 1 ? "day" : "days"} this month</p>
        <h2 class="h-section">Sections</h2>
        <div class="tiles">${SECTIONS.filter((s) => !s.script).map(tile).join("")}</div>
        <h2 class="h-section">Script refresher</h2>
        <div class="tiles">${SECTIONS.filter((s) => s.script).map(tile).join("")}</div>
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
      <div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>
      <h1 class="page-title"><span lang="hi">${UI.esc(s.hi)}</span> · ${UI.esc(s.en)}</h1>
      <div class="row"><a class="btn" href="#learn/${s.id}">Learn the cards</a><button type="button" class="btn btn--ghost" data-act="quiz-section" data-id="${s.id}">Quiz me</button></div>
      <div class="list">${rows}</div>
    </section>`;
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
        <p class="soft">Try the quiz, or come back any time. Words you marked “still learning” will turn up in reviews.</p>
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
      <div class="topbar"><a href="#section/${s.id}" class="link-back">${UI.icon("back")} ${UI.esc(s.en)}</a><span class="muted">Card ${L.idx + 1} of ${items.length}</span></div>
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
    } else rows = DICTIONARY.filter((d) => d.kind === "word");
    const q = W.query.trim().toLowerCase();
    if (q) rows = rows.filter((r) => r.hi.includes(W.query.trim()) || (r.rom || "").toLowerCase().includes(q) || (r.en || "").toLowerCase().includes(q));
    if (W.filter !== "all") rows = rows.filter((r) => (Store.status(r.hi) || "new") === W.filter);
    if (!rows.length) {
      return `<p class="empty">${W.tab === "mine" && !Store.all().length ? "Nothing here yet. Words you mark “I know this” or meet in quizzes land here." : "No matches."}</p>`;
    }
    return rows.map((r) => {
      const st = Store.status(r.hi);
      const right = st === "known" ? `<span class="pill pill--known">${UI.icon("check")} Known</span>`
        : st ? `<span class="pill pill--learning">Learning</span>`
        : `<button type="button" class="btn btn--sm btn--ghost" data-add="${UI.esc(r.hi)}">+ Add</button>`;
      return `<div class="list-row">${UI.hi(r.hi, "list-hi")}<span class="list-mid">${UI.esc(r.en)}<br><small class="muted">${UI.esc(r.rom)}</small></span>${right}</div>`;
    }).join("");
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
        <label>Speaking speed<select data-act="set-rate"><option value="0.7" ${S.rate <= 0.7 ? "selected" : ""}>Slow</option><option value="0.85" ${S.rate > 0.7 && S.rate < 1 ? "selected" : ""}>Relaxed</option><option value="1" ${S.rate >= 1 ? "selected" : ""}>Normal</option></select></label>
        <p class="muted small">${voice}</p>
        <label>Theme<select data-act="set-theme"><option value="system" ${S.theme === "system" ? "selected" : ""}>Match my phone</option><option value="light" ${S.theme === "light" ? "selected" : ""}>Light</option><option value="dark" ${S.theme === "dark" ? "selected" : ""}>Dark</option></select></label>
      </div>
      <div class="panel stack"><h2>Backup &amp; sync</h2>${sync}
        <div class="row"><button type="button" class="btn btn--ghost btn--sm" data-act="export">Download a backup</button><label class="btn btn--ghost btn--sm">Restore a backup<input type="file" accept="application/json" id="import-file" hidden></label></div>
      </div>
      <p class="muted small center">No notifications, no streaks to lose. Learn when you feel like it.</p>
    </section>`;
  },

  soon(kind) {
    const info = {
      talk: ["बातचीत · Talk", "Practise real conversations, like calling Aji or chatting with Uday Kaka, with gentle corrections. Useful lines get saved to your phrases.", "Phase 3"],
      news: ["समाचार · News", "Save a Hindi news article and read it with help. New words are highlighted, and you can save them to your words in one tap.", "Phase 3"],
      treats: ["Tiffin & prizes", "Earn samosas, bhajiyas, dosas and the odd Alphonso mango for real learning, then swap them for real treats from Mihir.", "Phase 2"]
    }[kind];
    return `<header class="hero hero--short"><h1>${info[0].replace(/^(\S+)/, '<span lang="hi">$1</span>')}</h1></header>
      <section class="screen center"><div class="panel"><p class="pill pill--learning">Coming in ${info[2]}</p><p>${info[1]}</p></div></section>`;
  },

  notFound() { return `<section class="screen center"><p>That page doesn’t exist.</p><a class="btn" href="#home">Home</a></section>`; }
};
