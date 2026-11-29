// Hash router, button actions and start-up.

const App = {
  route() {
    const [name, arg] = (location.hash.replace(/^#/, "") || "home").split("/");
    return { name, arg };
  },

  view(r) {
    switch (r.name) {
      case "home": return Views.home();
      case "section": return Views.sectionPage(r.arg);
      case "learn": return Views.learnCard(r.arg);
      case "quiz": return Quiz.render();
      case "words": return Views.wordsPage(r.arg);
      case "settings": return Views.settings();
      case "treats": return Views.treats();
      case "ideas": return Views.ideasPage(r.arg);
      case "admin": return Views.admin();
      case "talk": case "news": return Views.soon(r.name);
      default: return Views.notFound();
    }
  },

  // keepScroll is for re-renders within the same screen (e.g. answering a quiz
  // question), so the page doesn't jump back to the top.
  render(keepScroll) {
    const r = this.route();
    const el = document.getElementById("view");
    const y = window.scrollY;
    try { el.innerHTML = this.view(r); } catch (e) { console.error(e); el.innerHTML = Views.notFound(); }
    const tab = { home: "home", section: "home", learn: "home", quiz: "home", settings: "home", ideas: "home", admin: "home", words: "words", talk: "talk", news: "news", treats: "treats" }[r.name] || "home";
    document.querySelectorAll("#tabs a").forEach((a) => a.setAttribute("aria-current", a.dataset.tab === tab ? "page" : "false"));
    window.scrollTo(0, keepScroll ? y : 0);
    if (r.name === "quiz") Quiz.afterRender();
    this.wire();
  },

  // Inputs that need more than a click: search, forms and selects.
  wire() {
    const search = document.getElementById("word-search");
    if (search) search.addEventListener("input", () => {
      Views.words.query = search.value;
      document.getElementById("word-list").innerHTML = Views.wordsList();
    });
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
    const syncForm = document.getElementById("sync-form");
    if (syncForm) syncForm.addEventListener("submit", (e) => { e.preventDefault(); this.syncSubmit(); });
    document.querySelectorAll("select[data-act], input[type=checkbox][data-act]").forEach((el) => {
      el.addEventListener("change", () => this.act(el.dataset.act, el));
    });
  },

  act(name, el) {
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
      case "quiz-pick": Quiz.pick(Number(el.dataset.i)); break;
      case "quiz-next": Quiz.next(); break;
      case "learn-reveal": Views.learn.revealed = true; this.render(true); Speech.say(Views.sectionItems(Views.section(Views.learn.id))[Views.learn.idx].hi); break;
      case "learn-know": Views.learnAnswer(true); break;
      case "learn-still": Views.learnAnswer(false); break;
      case "learn-next": Views.learn.idx++; Views.learn.revealed = false; this.render(); break;
      case "learn-prev": Views.learn.idx = Math.max(0, Views.learn.idx - 1); Views.learn.revealed = false; this.render(); break;
      case "learn-restart": Views.learn.idx = 0; Views.learn.revealed = false; this.render(); break;
      case "words-filter": Views.words.filter = el.dataset.f; this.render(true); break;
      case "set-roman": Store.setSetting("roman", el.checked); break;
      case "set-rate": Store.setSetting("rate", Number(el.value)); Speech.say("नमस्ते"); break;
      case "set-theme": Store.setSetting("theme", el.value); this.applyTheme(); break;
      case "export": this.exportBackup(); break;
      case "redeem-ask": Views.redeemAsk(el.dataset.id); break;
      case "redeem":
        el.disabled = true;
        Rewards.redeem(el.dataset.id)
          .then((r) => { UI.closeSheet(); UI.toast(`Claimed! Mihir’s been told about “${r.prize_title}”.`); this.render(true); })
          .catch((e) => { el.disabled = false; UI.toast(e.message); });
        break;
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
    window.addEventListener("hashchange", () => { UI.closeSheet(); this.render(); });
    // Voices load late on Android; re-render so quizzes can include listening questions.
    if (Speech.supported) { try { speechSynthesis.addEventListener("voiceschanged", () => { if (this.route().name === "settings") this.render(true); }); } catch (e) { /* ignore */ } }
    this.render();
    await Sync.init();
    if (Sync.user) this.render(true);
    // Snacks for anything learned before Phase 2 arrived.
    Rewards.announce(Rewards.check());
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e));
  }
};

App.init();
