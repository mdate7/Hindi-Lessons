// Talk: practice conversations with the tutor playing the other person.
// Rohan saves the situations he wants to get better at; each practice is one
// session. Stats for every scenario (presets too) live in
// Store.state.scenarios so they sync.

const PRESET_SCENARIOS = [
  {
    id: "aji", title: "Calling Aji", partner: "Aji",
    setup: "Aji rings on a Sunday to catch up. She wants to know if you’ve eaten, how work is going and when you’re visiting.",
    persona: "Aji is Rohan’s grandmother. The family speaks Marathi at home, but she chats with Rohan in simple, warm Hindi, calls him बेटा and uses तुम with him. She worries he isn’t eating enough."
  },
  {
    id: "uday", title: "Chatting with Uday", partner: "Uday",
    setup: "Over chai at a family get-together, Uday brings up the news and starts on politics.",
    persona: "Uday is Rohan’s uncle: cheerful, a proud BJP supporter, loves a debate over chai. Rohan is quietly Team Cockroach (the Cockroach Janta Party, the 2026 online parody of the BJP). Keep it affectionate family banter: Uday teases, Rohan can tease back, nobody gets insulted. Rohan uses आप with him."
  },
  {
    id: "sandpaper", title: "Sandpaper-gate", partner: "Mihir",
    setup: "Watching cricket together, Mihir brings up Australia’s 2018 sandpaper scandal and won’t stop laughing about it.",
    persona: "Mihir is Rohan’s brother. He follows the cricket and loves teasing Australia about Sandpaper-gate (Cape Town, March 2018: Cameron Bancroft roughened the ball with sandpaper and hid it down his trousers; captain Steve Smith and David Warner were banned for a year, Bancroft for nine months; Smith cried at his press conference). Keep the facts right and the tone light: brotherly banter about cheating and fair play, nothing nasty. As his brother he uses तुम with Rohan and simple Hindi; English cricket words like match, ball and sandpaper are fine, as Hindi speakers use them."
  },
  {
    id: "wedding", title: "Small talk at a wedding", partner: "A family friend",
    setup: "At a cousin’s wedding, a friendly older relative you’ve never met starts chatting to you.",
    persona: "A chatty, kind family friend in their fifties who asks the usual questions: what you do, where you live, when you’re getting married."
  }
];

const Talk = {
  session: null,
  // A practice counts as mastered with this many replies from Rohan and at most
  // one real mistake. Writing in English letters isn't a mistake.
  MASTER_TURNS: 6,

  all() {
    const custom = Object.values(Store.state.scenarios).filter((s) => s.custom && !s.deleted);
    return PRESET_SCENARIOS.concat(custom);
  },

  get(id) { return this.all().find((s) => s.id === id) || null; },

  stats(id) {
    const r = Store.state.scenarios[id];
    return (r && r.stats) || { practised: 0, best: null, mastered: false };
  },

  create({ title, partner, setup }) {
    const now = Date.now();
    const id = "s" + now.toString(36);
    Store.state.scenarios[id] = { id, custom: true, title: title.trim().slice(0, 60), partner: partner.trim().slice(0, 40) || "A friend",
      setup: setup.trim().slice(0, 400), persona: "", t: now };
    Store.save();
    return id;
  },

  remove(id) {
    Store.state.scenarios[id] = Object.assign({}, Store.state.scenarios[id], { deleted: true, t: Date.now() });
    Store.save();
  },

  start(id) {
    this.session = { id, messages: [], mistakes: 0, mine: 0, busy: false, hint: null, finished: null, error: null };
    return this.next();
  },

  scenarioPayload() {
    const s = this.get(this.session.id);
    return { title: s.title, partner: s.partner, setup: s.setup, persona: s.persona || "" };
  },

  history() { return this.session.messages.map((m) => ({ from: m.from, hi: m.hi })); },

  // Ask the tutor for the other person's next line (and a check of Rohan's last one).
  async next() {
    const S = this.session;
    S.busy = true; S.error = null;
    try {
      const out = await AI.call("chat", { scenario: this.scenarioPayload(), messages: this.history() });
      const last = S.messages[S.messages.length - 1];
      const c = out.correction || {};
      if (last && last.from === "me" && c.kind && c.kind !== "none") {
        last.correction = { kind: c.kind, hi: String(c.better_hi || ""), rom: String(c.better_rom || ""), en: String(c.better_en || ""), why: String(c.explanation || "") };
        if (c.kind === "grammar" || c.kind === "word") S.mistakes++;
      }
      const r = out.reply || {};
      S.messages.push({ from: "them", hi: String(r.hi || ""), rom: String(r.rom || ""), en: String(r.en || "") });
      Speech.say(r.hi);
    } catch (e) {
      S.error = e.message;
    } finally {
      S.busy = false;
    }
  },

  async send(text) {
    const S = this.session;
    const t = String(text || "").trim().slice(0, 300);
    if (!t || S.busy) return;
    S.messages.push({ from: "me", hi: t });
    S.mine++;
    S.hint = null;
    await this.next();
  },

  async hint() {
    const S = this.session;
    S.busy = true; S.error = null;
    try {
      const out = await AI.call("hint", { scenario: this.scenarioPayload(), messages: this.history() });
      const h = out.suggestion || {};
      S.hint = { hi: String(h.hi || ""), rom: String(h.rom || ""), en: String(h.en || "") };
    } catch (e) {
      S.error = e.message;
    } finally {
      S.busy = false;
    }
  },

  // Wraps up: records the practice and, the first time it goes well, pays a mango.
  finish() {
    const S = this.session;
    const now = Date.now();
    const rec = Object.assign({ id: S.id }, Store.state.scenarios[S.id] || {});
    const st = Object.assign({ practised: 0, best: null, mastered: false }, rec.stats);
    const mastered = S.mine >= this.MASTER_TURNS && S.mistakes <= 1;
    if (S.mine > 0) {
      st.practised++;
      if (S.mine >= 3 && (st.best === null || S.mistakes < st.best)) st.best = S.mistakes;
      if (mastered) st.mastered = true;
    }
    rec.stats = st;
    rec.t = now;
    Store.state.scenarios[S.id] = rec;
    let mango = false;
    if (mastered && !Store.state.snacks.mangoPaid["scenario:" + S.id]) {
      Store.state.snacks.mangoPaid["scenario:" + S.id] = now;
      Store.state.snacks.earned.mango++;
      mango = true;
    }
    if (S.mine > 0) Store.practised(now);
    Store.save();
    S.finished = { mine: S.mine, mistakes: S.mistakes, mastered, mango };
  },

  // Turns a line Rohan liked into a saved phrase.
  savePhrase(item) {
    if (!Store.rec(item.hi)) Store.markLearning(Object.assign({ kind: "phrase", src: "talk" }, item));
  }
};

// Speaking a reply instead of typing it, where the phone supports it (Chrome on Android does).
const Voice = {
  Rec: typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null,
  supported() { return !!this.Rec; },
  listen(onText, onEnd) {
    const r = new this.Rec();
    r.lang = "hi-IN";
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => onText(e.results[0][0].transcript);
    r.onerror = () => onEnd && onEnd();
    r.onend = () => onEnd && onEnd();
    r.start();
    return r;
  }
};

if (typeof module !== "undefined") module.exports = Talk;
