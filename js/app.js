// Hash router, button actions and start-up.

const App = {
  route() {
    const [name, arg] = (location.hash.replace(/^#/, "") || "home").split("/");
    return { name, arg };
  },

  view(r) {
    switch (r.name) {
      case "home": return Views.home();
      case "welcome": case "birthday": return Welcome.render();
      case "gift": return Gift.render(r.arg);
      case "newyear": return NewYear.render(r.arg);
      case "clinic": return Clinic.render(r.arg);
      case "section": return Views.sectionPage(r.arg);
      case "group": return Views.groupPage(r.arg);
      case "family": return Family.render(r.arg);
      case "learn": return Views.learnCard(r.arg);
      case "quiz": return Quiz.render();
      case "words": return Views.wordsPage(r.arg);
      case "settings": return Views.settings();
      case "treats": return Views.treats();
      case "ideas": return Views.ideasPage(r.arg);
      case "admin": return Views.admin(r.arg);
      case "talk": return Views.talkPage(r.arg);
      case "news": return Views.newsPage(r.arg);
      case "listen": return Views.listenPage(r.arg);
      default: return Views.notFound();
    }
  },

  // keepScroll is for re-renders within the same screen (e.g. answering a quiz
  // question), so the page doesn't jump back to the top.
  render(keepScroll) {
    const r = this.route();
    const el = document.getElementById("view");
    const y = window.scrollY;
    // The birthday welcome shows once, the first time the app is opened.
    if (r.name === "home" && !Store.state.welcomed) { location.replace("#welcome"); return; }
    NewYear.tick();
    if (r.name === "home" && NewYear.due()) { location.replace("#newyear"); return; }
    const welcome = r.name === "welcome" || r.name === "birthday";
    document.body.classList.toggle("is-welcome", welcome);
    // The Practise tab opens on whichever of Talk, Read and Listen he used last.
    if (r.name === "practise") { location.replace("#" + (Views.practiseLast || "talk")); return; }
    if (r.name !== "gift" && Gift.screen) Gift.reset();
    // Remembered for "Carry on with" on Home.
    if (r.name === "section" && Views.section(r.arg) && Store.state.settings.lastSection !== r.arg) Store.setSetting("lastSection", r.arg);
    document.body.classList.toggle("listen-off", !Sound.listen());
    try { el.innerHTML = this.view(r); } catch (e) { console.error(e); el.innerHTML = Views.notFound(); }
    // Full screen for the present itself, not for its sign-in or loading notes.
    document.body.classList.toggle("is-gift", !!el.querySelector(".gift"));
    if (welcome) Welcome.wire();
    if (["talk", "news", "listen"].includes(r.name)) Views.practiseLast = r.name;
    document.querySelector('#tabs a[data-tab="practise"]').setAttribute("href", "#" + (Views.practiseLast || "talk"));
    // A section in the Grammar group, and its cards, belong to the Grammar tab.
    const sec = (r.name === "section" || r.name === "learn") && Views.section(r.arg);
    const grammar = sec && Groups.of(sec).id === "grammar";
    const tab = grammar ? "clinic" : { home: "home", group: "home", family: "home", section: "home", learn: "home", quiz: "home", settings: "home", ideas: "home", admin: "home", words: "words", clinic: "clinic", listen: "practise", talk: "practise", news: "practise", treats: "treats" }[r.name] || "home";
    document.querySelectorAll("#tabs a").forEach((a) => a.setAttribute("aria-current", a.dataset.tab === tab ? "page" : "false"));
    window.scrollTo(0, keepScroll ? y : 0);
    if (r.name === "quiz") Quiz.afterRender();
    this.wire();
  },

  // Inputs that need more than a click: search, forms and selects.
  wire() {
    Family.wire();
    const search = document.getElementById("word-search");
    if (search) {
      search.addEventListener("input", () => {
        Views.words.query = search.value;
        document.getElementById("word-list").innerHTML = Views.wordsList();
      });
      // Enter on the phone keyboard asks the tutor, as long as sync is on.
      search.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && search.value.trim() && AI.available()) { e.preventDefault(); this.act("lookup", search); }
      });
    }
    const nameForm = document.getElementById("name-form");
    if (nameForm) nameForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = document.getElementById("name-input").value.trim();
      if (v) { Store.setName(v); UI.toast("Saved"); }
    });
    const importFile = document.getElementById("import-file");
    if (importFile) importFile.addEventListener("change", () => this.importBackup(importFile.files[0]));
    const ideaForm = document.getElementById("idea-form");
    if (ideaForm) {
      ideaForm.addEventListener("submit", (e) => { e.preventDefault(); this.sendIdea(); });
      ideaForm.querySelectorAll('input[name="idea-kind"]').forEach((r) => r.addEventListener("change", () => {
        Views.ideas.kind = r.value;
        this.render(true);
      }));
      // Keep what he's typed if the screen re-renders (e.g. switching type).
      document.getElementById("idea-body").addEventListener("input", (e) => { Views.ideas.draft = e.target.value; });
    }
    document.querySelectorAll("form.admin-req").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault();
      Admin.saveRequest(f.dataset.id, f.elements.status.value, f.elements.reply.value)
        .then(() => UI.toast("Saved. Rohan will see it next time he looks."))
        .catch((err) => UI.toast(err.message));
    }));
    const draftForm = document.getElementById("draft-form");
    if (draftForm) draftForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.saveDraft().then(() => UI.toast("Saved")).catch((err) => UI.toast(err.message));
    });
    const newsForm = document.getElementById("news-form");
    if (newsForm) newsForm.addEventListener("submit", (e) => { e.preventDefault(); this.addArticle(); });
    const talkForm = document.getElementById("talk-form");
    if (talkForm) talkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = Talk.create({ title: document.getElementById("talk-title").value, partner: document.getElementById("talk-partner").value, setup: document.getElementById("talk-setup").value });
      Views.talk.creating = false;
      location.hash = "#talk/" + id;
    });
    const chatForm = document.getElementById("chat-form");
    if (chatForm) {
      const input = document.getElementById("chat-text");
      input.addEventListener("input", () => { Views.talk.draft = input.value; });
      chatForm.addEventListener("submit", (e) => { e.preventDefault(); this.sendChat(input.value); });
      if (!Talk.session.busy) input.focus({ preventScroll: true });
    }
    const episodeForm = document.getElementById("episode-form");
    if (episodeForm) episodeForm.addEventListener("submit", (e) => { e.preventDefault(); this.makeEpisode(); });
    const questionForm = document.getElementById("question-form");
    if (questionForm) questionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = document.getElementById("question-text");
      Listen.answer(questionForm.dataset.key, Views.questionPick, text ? text.value : "")
        .then(() => { UI.toast("Thanks! Sent to Mihir."); this.render(true); })
        .catch(() => UI.toast("Couldn’t send that. Try again later."));
    });
    const syncForm = document.getElementById("sync-form");
    if (syncForm) syncForm.addEventListener("submit", (e) => { e.preventDefault(); this.syncSubmit(); });
    document.querySelectorAll("select[data-act], input[type=checkbox][data-act]").forEach((el) => {
      el.addEventListener("change", () => this.act(el.dataset.act, el));
    });
  },

  act(name, el) {
    if (name.startsWith("family-")) { Family.act(name.slice(7), el); return; }
    switch (name) {
      case "review": {
        const due = Store.due().slice(0, 10);
        if (due.length) Quiz.start(due, { title: "Review", max: 10, ordered: true, back: "#home" });
        break;
      }
      case "quiz-mine": Quiz.start(Store.hardest(10), { title: "My words", max: 10, ordered: true, back: "#words/mine" }); break;
      case "quiz-section": {
        const s = Views.section(el.dataset.id);
        Quiz.start(Views.sectionItems(s), { title: s.en, max: 8, back: `#section/${s.id}` });
        break;
      }
      case "req-filter": Views.reqFilter = el.dataset.f; this.render(true); break;
      case "req-triage":
        Admin.setTriage(el.dataset.id, el.dataset.t)
          .then(() => { UI.toast(`Moved to “${TRIAGE_LABELS[el.dataset.t]}”`); this.render(true); })
          .catch((e) => UI.toast(e.message));
        break;
      case "draft-make": case "draft-redo": {
        const req = (Admin.requests || []).find((r) => r.id === el.dataset.id);
        if (!req) break;
        Views.draftEdit = null;
        const p = Drafts.draft(req);
        this.render(true);
        p.then(() => UI.toast("Draft ready")).catch((e) => UI.toast(e.message)).finally(() => this.render(true));
        break;
      }
      case "draft-line-add": Views.readDraftForm().items.push({ hi: "", rom: "", en: "", note: "" }); this.render(true); break;
      case "draft-line-remove": Views.readDraftForm().items.splice(Number(el.dataset.k), 1); this.render(true); break;
      case "draft-publish": {
        el.disabled = true;
        this.saveDraft()
          .then(() => Drafts.publish(el.dataset.id))
          .then(() => { Views.draftEdit = null; UI.toast("Published. Rohan gets it next time he opens the app."); location.hash = "#admin"; })
          .catch((e) => { el.disabled = false; UI.toast(e.message); });
        break;
      }
      case "draft-unpublish": Drafts.unpublish(el.dataset.id).then(() => { Views.draftEdit = null; UI.toast("Taken down. It’s a draft again."); this.render(true); }).catch((e) => UI.toast(e.message)); break;
      case "draft-delete":
        if (!confirm("Delete this draft? Rohan’s request stays, and you can draft it again.")) break;
        Drafts.remove(el.dataset.id).then(() => { Views.draftEdit = null; location.hash = "#admin"; }).catch((e) => UI.toast(e.message));
        break;
      case "ask-next-level": {
        const s = Views.section(el.dataset.id);
        Views.ideas.kind = "section";
        Views.ideas.draft = Levels.requestText(s);
        location.hash = "#ideas";
        break;
      }
      case "quiz-pick": Quiz.pick(Number(el.dataset.i)); break;
      case "quiz-next": Quiz.next(); break;
      case "learn-reveal": Views.learn.revealed = true; this.render(true); Speech.say(Views.sectionItems(Views.section(Views.learn.id))[Views.learn.idx].hi); break;
      case "learn-know": Views.learnAnswer(true); break;
      case "learn-still": Views.learnAnswer(false); break;
      case "learn-next": Views.learn.idx++; Views.learn.revealed = false; this.render(); break;
      case "learn-prev": Views.learn.idx = Math.max(0, Views.learn.idx - 1); Views.learn.revealed = false; this.render(); break;
      case "learn-restart": Views.learn.idx = 0; Views.learn.revealed = false; this.render(); break;
      case "words-filter": Views.words.filter = el.dataset.f; this.render(true); break;
      case "words-topic": Views.words.topic = el.value; this.render(true); break;
      case "lookup": {
        const q = Views.words.query;
        Lookup.run(q).then(() => { if (this.route().name === "words") this.render(true); });
        this.render(true);
        break;
      }
      case "lookup-save": Lookup.save(el.dataset.hi); UI.toast("Saved to My words. It’ll come up in reviews."); this.render(true); break;
      case "lookup-close": Lookup.entries = null; Lookup.error = null; this.render(true); break;
      case "wotd-reveal": Views.wotdOpen = true; Store.state.wotd.revealed = true; Store.save(); this.render(true); break;
      case "wotd-save": { const w = Store.state.wotd; Store.markLearning(Object.assign({ kind: "word", src: "wotd" }, Wotd.item(w))); UI.toast("Saved to My words"); this.render(true); break; }
      case "admin-word-added": Admin.markWordAdded(el.dataset.id).then(() => this.render(true)).catch((e) => UI.toast(e.message)); break;
      case "sound-listen": Sound.set("listen", !Sound.listen()); this.render(true); break;
      case "sound-speak": Sound.set("speak", !Sound.speak()); this.render(true); break;
      case "sound-on": Sound.set("listen", true); Sound.set("speak", true); UI.toast("Sound on"); this.render(true); break;
      case "sound-tip-ok": Store.setSetting("soundTip", true); this.render(true); break;
      case "set-listen": Sound.set("listen", el.checked); this.render(true); break;
      case "set-speak": Sound.set("speak", el.checked); this.render(true); break;
      case "set-roman": Store.setSetting("roman", el.checked); break;
      case "set-rate": Store.setSetting("rate", Number(el.value)); Speech.say("नमस्ते"); break;
      case "set-theme": Store.setSetting("theme", el.value); this.applyTheme(); break;
      case "export": this.exportBackup(); break;
      case "welcome-next": Welcome.next(); break;
      case "episode-topic": Listen.creating.topic = el.dataset.t; this.render(true); break;
      case "episode-length": Listen.creating.length = el.dataset.v; this.render(true); break;
      case "episode-play": { const ep = Listen.get(this.route().arg); Listen.play(ep, Listen.player.id === ep.id && Listen.player.line >= 0 ? Listen.player.line : 0, (i) => this.onEpisodeLine(i)); break; }
      case "episode-from": { const ep = Listen.get(this.route().arg); Listen.stop(); Listen.play(ep, Number(el.dataset.i), (i) => this.onEpisodeLine(i)); break; }
      case "episode-stop": Listen.stop(); this.render(true); break;
      case "episode-slow": Listen.player.slow = el.checked; break;
      case "episode-english": Listen.player.english = el.checked; this.render(true); break;
      case "episode-save": { const it = Listen.lookup(el.dataset.hi); if (it && !Store.rec(it.hi)) { Store.markLearning(it); this.render(true); } break; }
      case "episode-save-all": { const n = Listen.saveAll(Listen.get(el.dataset.id)); UI.toast(`${n} saved to your words. They’ll come up in reviews.`); this.render(true); break; }
      case "episode-delete": Listen.stop(); Listen.remove(el.dataset.id); location.hash = "#listen"; break;
      case "question-pick": Views.questionPick = el.dataset.id; this.render(true); break;
      case "question-later": Views.questionLater = true; this.render(true); break;
      case "welcome-skip": Welcome.finish(); break;
      case "welcome-install": Welcome.install().then(() => this.render(true)); break;
      case "news-add": Views.news.adding = true; Views.news.error = null; this.render(true); break;
      case "news-cancel": Views.news.adding = false; this.render(true); break;
      case "news-simple": Views.news.simple = el.dataset.v === "1"; this.render(true); break;
      case "news-save": { const it = News.lookup(el.dataset.hi); if (it) { News.save(it); this.render(true); } break; }
      case "news-save-all": { const n = News.saveAll(News.get(el.dataset.id)); UI.toast(`${n} saved to your words. They’ll come up in reviews.`); this.render(true); break; }
      case "news-done": { const a = News.get(el.dataset.id); News.setDone(a.id, !a.done); this.render(true); break; }
      case "news-delete": News.remove(el.dataset.id); location.hash = "#news"; break;
      case "talk-new": Views.talk.creating = true; this.render(true); break;
      case "talk-cancel": Views.talk.creating = false; this.render(true); break;
      case "talk-delete": Talk.remove(el.dataset.id); this.render(true); break;
      case "talk-finish": Talk.finish(); this.render(); break;
      case "talk-again": Talk.session = null; Views.talk.draft = ""; this.render(); break;
      case "talk-retry": this.chatStep(() => Talk.next()); break;
      case "talk-hint": this.chatStep(() => Talk.hint()); break;
      case "talk-use-hint": Views.talk.draft = Talk.session.hint.hi; Talk.session.hint = null; this.render(true); break;
      case "talk-save": {
        const m = Talk.session.messages[Number(el.dataset.i)];
        if (m && m.correction) { Talk.savePhrase({ hi: m.correction.hi, rom: m.correction.rom, en: m.correction.en, note: "" }); UI.toast("Saved to your phrases"); }
        break;
      }
      case "talk-voice": {
        const input = document.getElementById("chat-text");
        el.classList.add("is-listening");
        try { Voice.listen((t) => { input.value = t; Views.talk.draft = t; }, () => el.classList.remove("is-listening")); }
        catch (e) { el.classList.remove("is-listening"); UI.toast("Couldn’t start the microphone"); }
        break;
      }
      case "ask-send": this.ask(el); break;
      case "redeem-ask": Views.redeemAsk(el.dataset.id); break;
      case "redeem":
        el.disabled = true;
        Rewards.redeem(el.dataset.id)
          .then((r) => { UI.closeSheet(); UI.toast(`Claimed! Mihir’s been told about “${r.prize_title}”.`); this.render(true); })
          .catch((e) => { el.disabled = false; UI.toast(e.message); });
        break;
      case "gift-open": Gift.show("open"); break;
      case "gift-wheel": Gift.show("wheel"); break;
      case "gift-spin": Gift.spin(); break;
      case "gift-keep": Gift.keep(); break;
      case "flag-open": Flags.open(el.dataset.hi, el.dataset.en, el.dataset.where); break;
      case "flag-reason": Flags.draft.reason = el.dataset.v; Flags.show(); this.refocus(`[data-act="flag-reason"][data-v="${el.dataset.v}"]`); break;
      case "flag-send": {
        if (!Flags.save()) break;
        UI.closeSheet();
        UI.toast("Thanks. Mihir will take a look.");
        this.render(true);
        Flags.sendPending().catch((e) => console.warn("flags", e));
        break;
      }
      case "flags-copy": {
        const text = Flags.forClaude(Admin.reports || []);
        (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard")))
          .then(() => UI.toast("Copied. Paste it into Claude."))
          .catch(() => UI.openSheet(`<h2 class="sheet-title">Copy this for Claude</h2><textarea rows="12" readonly class="flag-copy">${UI.esc(text)}</textarea>`, "Flags for Claude"));
        break;
      }
      case "clinic-size": Clinic.size = Number(el.dataset.n); this.render(true); this.refocus(`[data-act="clinic-size"][data-n="${el.dataset.n}"]`); break;
      case "clinic-start": Clinic.start(Number(el.dataset.n), el.dataset.p || Clinic.POINT); break;
      case "clinic-pick": Clinic.pick(Number(el.dataset.i)); this.render(true); this.refocus(`[data-act="clinic-pick"][data-i="${el.dataset.i}"]`); break;
      case "clinic-next": Clinic.next(); this.render(); break;
      case "idea-vote": Ideas.vote(el.dataset.id).then(() => this.render(true)).catch((e) => UI.toast(e.message)); break;
      case "admin-fulfil": Admin.fulfil(el.dataset.id).then(() => { UI.toast("Marked as done"); this.render(true); }).catch((e) => UI.toast(e.message)); break;
      case "sync-out": Sync.signOut().then(() => this.render()); break;
    }
  },

  applyTheme() {
    const t = Store.state.settings.theme;
    const dark = t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("hindi-theme", t); } catch (e) { /* the pre-paint script falls back to system */ }
  },

  exportBackup() {
    const blob = new Blob([JSON.stringify(Store.state, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `hindi-backup-${Store.today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },

  importBackup(file) {
    if (!file) return;
    file.text().then((txt) => {
      const data = JSON.parse(txt);
      if (!data || data.v !== 1 || typeof data.words !== "object") throw new Error("not a backup");
      // Merge rather than replace, so restoring an old backup can't wipe newer progress.
      Store.state = Store.merge(Store.state, data);
      Store.save();
      UI.toast("Backup restored");
      this.render();
    }).catch(() => UI.toast("That file isn’t a Hindi Lessons backup"));
  },

  // Re-renders the episode with the current line lit up, and keeps it on screen.
  onEpisodeLine(i) {
    if (this.route().name !== "listen") return;
    this.render(true);
    const el = document.getElementById("ep-line-" + i);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
  },

  async makeEpisode() {
    const C = Listen.creating;
    const own = document.getElementById("episode-topic").value.trim();
    const topic = own || C.topic;
    if (!topic) { UI.toast("Pick a topic or type your own"); return; }
    C.topic = topic; C.busy = true; C.error = null;
    this.render(true);
    try {
      const ep = await Listen.create(topic, C.length);
      C.topic = "";
      location.hash = "#listen/" + ep.id;
    } catch (e) {
      C.error = e.message;
    } finally {
      C.busy = false;
      this.render(true);
    }
  },

  async addArticle() {
    const url = document.getElementById("news-url").value.trim();
    const text = document.getElementById("news-text").value.trim();
    if (!url && !text) { UI.toast("Add a link or paste some text"); return; }
    Views.news.busy = true; Views.news.error = null;
    this.render(true);
    try {
      const a = await News.add({ url: text ? "" : url, text });
      Views.news.adding = false;
      location.hash = "#news/" + a.id;
    } catch (e) {
      Views.news.error = e.message;
    } finally {
      Views.news.busy = false;
      this.render(true);
    }
  },

  // Runs one tutor step in a conversation, re-rendering before and after.
  async chatStep(fn) {
    const route = location.hash;
    const p = fn();
    this.render(true);
    await p;
    if (location.hash === route) { this.render(true); this.scrollChat(); }
  },

  sendChat(text) {
    if (!text.trim()) return;
    Views.talk.draft = "";
    this.chatStep(() => Talk.send(text));
    this.scrollChat();
  },

  scrollChat() { window.scrollTo(0, document.body.scrollHeight); },

  // Re-rendering drops keyboard focus; put it back on the button just used.
  refocus(selector) { const el = document.querySelector(selector); if (el) el.focus({ preventScroll: true }); },

  async ask(btn) {
    const q = document.getElementById("ask-q").value.trim();
    const out = document.getElementById("ask-answer");
    if (!q) return;
    const item = UI.lookup(btn.dataset.hi) || { hi: btn.dataset.hi, rom: "", en: "" };
    btn.disabled = true;
    out.textContent = "Thinking…";
    try {
      const res = await AI.call("ask", { about: { hi: item.hi, rom: item.rom, en: item.en }, question: q });
      out.innerHTML = `<p class="answer">${UI.esc(res.answer).replace(/\n/g, "<br>")}</p>`;
    } catch (e) {
      out.textContent = e.message;
    } finally {
      btn.disabled = false;
    }
  },

  async sendIdea() {
    const btn = document.querySelector('#idea-form button[type="submit"]');
    btn.disabled = true;
    try {
      await Ideas.add(Views.ideas.kind, document.getElementById("idea-body").value);
      Views.ideas.draft = "";
      UI.toast("Sent. Mihir’s been emailed.");
      this.render(true);
    } catch (e) {
      UI.toast(e.message);
      btn.disabled = false;
    }
  },

  async syncSubmit() {
    const email = document.getElementById("sync-email").value.trim();
    const codeWrap = document.getElementById("sync-code-wrap");
    const btn = document.getElementById("sync-submit");
    try {
      btn.disabled = true;
      if (codeWrap.hidden) {
        await Sync.sendCode(email);
        codeWrap.hidden = false;
        btn.textContent = "Sign in";
        UI.toast("Code sent. Check your email.");
        document.getElementById("sync-code").focus();
      } else {
        await Sync.verifyCode(email, document.getElementById("sync-code").value.trim());
        UI.toast("Signed in. Progress backed up.");
        this.render();
      }
    } catch (e) {
      UI.toast(e.message || "Something went wrong. Try again.");
    } finally {
      btn.disabled = false;
    }
  },

  // Save the open draft editor's fields, dropping empty lines.
  async saveDraft() {
    const E = Views.readDraftForm();
    E.items = E.items.filter((i) => i.hi || i.rom || i.en);
    await Drafts.save(E.id, { hi: E.hi, en: E.en, kind: E.kind, items: E.items });
  },

  async init() {
    Store.load();
    this.applyTheme();
    Speech.init();
    UI.bindGlobal();
    // Pay out any snacks a change has earned (not for changes that just
    // arrived from sync: those were paid out on the phone that made them).
    Store.onChange((fromSync) => { if (!fromSync) Rewards.announce(Rewards.check()); });
    // Document-wide so buttons inside the bottom sheet (e.g. "Yes, claim it") work too.
    document.addEventListener("click", (e) => {
      const el = e.target.closest("button[data-act]");
      if (el && !el.disabled) this.act(el.dataset.act, el);
    });
    window.addEventListener("hashchange", () => {
      UI.closeSheet();
      if (Listen.player.playing && location.hash !== "#listen/" + Listen.player.id) Listen.stop();
      this.render();
    });
    // Voices load late on Android; re-render so quizzes can include listening questions.
    if (Speech.supported) { try { speechSynthesis.addEventListener("voiceschanged", () => { if (this.route().name === "settings") this.render(true); }); } catch (e) { /* ignore */ } }
    // Sections Mihir has published, from the copy on the phone first, then fresh.
    LiveSections.loadCached();
    // Words Rohan already knows from his other lessons, added once (no snacks).
    Prior.apply();
    this.render();
    await Sync.init();
    NewYear.ready = true;
    this.render(true);
    // The app is often left open in the background, so midnight can pass unnoticed.
    document.addEventListener("visibilitychange", () => { if (!document.hidden && this.route().name === "home") this.render(true); });
    if (Sync.user) {
      await LiveSections.refresh().catch((e) => console.warn("sections", e));
      this.render(true);
    }
    // Snacks for anything learned before Phase 2 arrived.
    Rewards.announce(Rewards.check());
    // Flags saved while offline or signed out go now.
    Flags.sendPending().catch((e) => console.warn("flags", e));
    // Chrome offers "install" through this event; keep it for the welcome's button.
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      Welcome.installEvent = e;
      if (document.body.classList.contains("is-welcome")) this.render(true);
    });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e));
  }
};

App.init();
