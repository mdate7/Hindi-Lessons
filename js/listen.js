// Listen: short episodes the tutor writes for Rohan (a two-person chat on a
// topic he picks), read aloud by the phone's Hindi voice with the transcript
// alongside. Episodes live in Store.state.episodes so they sync, like articles.
//
// Also holds Mihir's one-time questions to Rohan (QUESTIONS); the first asks
// whether he listens to any Hindi podcasts, to decide what to build next.

const LISTEN_TOPICS = [
  "Cricket on a Sunday", "A family get-together", "Diwali at Aji’s", "Planning a trip to India",
  "Bollywood films", "A day at work", "Cooking dal with Aji", "Football in the park"
];

const QUESTIONS = {
  podcasts: {
    ask: "Do you ever listen to podcasts in Hindi?",
    options: [
      { id: "yes", label: "Yes", follow: "Which ones? (Names, or what they’re about)" },
      { id: "keen", label: "Not yet, but I’d like to", follow: "Anything you’d want them to be about? (optional)" },
      { id: "no", label: "Not really my thing", follow: "" }
    ]
  }
};

const Listen = {
  MAX: 30,
  creating: { topic: "", length: "short", busy: false, error: null },
  player: { id: null, line: -1, playing: false, slow: false, english: false },

  list() { return Object.values(Store.state.episodes || {}).filter((e) => !e.deleted).sort((a, b) => b.added - a.added); },

  get(id) { const e = (Store.state.episodes || {})[id]; return e && !e.deleted ? e : null; },

  // Words Rohan is learning, so the tutor can weave them in.
  learningWords() {
    return Store.all().filter((r) => r.kind === "word" && r.box < Store.KNOWN_BOX).sort(Store.hardestFirst).slice(0, 40).map((r) => r.hi);
  },

  async create(topic, length) {
    const data = await AI.call("episode", { topic, length, known: this.learningWords() });
    const now = Date.now();
    const id = "e" + now.toString(36);
    const speakers = (Array.isArray(data.speakers) ? data.speakers : []).slice(0, 2).map((s) => ({ name: String(s.name || ""), gender: s.gender === "female" ? "female" : "male" }));
    const names = speakers.map((s) => s.name);
    const items = (arr, extra) => (Array.isArray(arr) ? arr : []).filter((x) => x && x.hi).map((x) => Object.assign({ hi: String(x.hi).trim(), rom: String(x.rom || ""), en: String(x.en || "") }, extra(x)));
    Store.state.episodes = Store.state.episodes || {};
    Store.state.episodes[id] = {
      id, added: now, t: now, topic: String(topic).slice(0, 200), done: false,
      title_hi: String(data.title_hi || ""), title_en: String(data.title_en || ""), speakers,
      lines: items(data.lines, (x) => ({ speaker: names.includes(x.speaker) ? x.speaker : names[0] || "" })),
      vocab: items(data.vocab, (x) => ({ note: String(x.note || "") }))
    };
    this.list().slice(this.MAX).forEach((e) => { Store.state.episodes[e.id] = { id: e.id, deleted: true, t: now }; });
    Store.save();
    return Store.state.episodes[id];
  },

  remove(id) {
    Store.state.episodes[id] = { id, deleted: true, t: Date.now() };
    Store.save();
  },

  items(ep) { return ep.vocab.map((v) => Object.assign({ kind: "word", src: "listen" }, v)); },

  progress(ep) {
    const items = this.items(ep);
    return { known: items.filter((i) => Store.status(i.hi) === "known").length, total: items.length };
  },

  saveAll(ep) {
    const now = Date.now();
    let n = 0;
    for (const it of this.items(ep)) if (!Store.rec(it.hi)) { const r = Store.ensure(it, now); Store.setBox(r, 1, now); n++; }
    Store.practised(now);
    Store.save();
    return n;
  },

  lookup(hi) {
    for (const ep of this.list()) { const hit = this.items(ep).find((i) => i.hi === hi); if (hit) return hit; }
    return null;
  },

  // One voice, two people: the second speaker gets a different pitch, higher
  // for a woman and lower for a man, so it's clear who is talking.
  pitchFor(ep, name) {
    const sp = ep.speakers.find((s) => s.name === name);
    const first = ep.speakers[0] && ep.speakers[0].name === name;
    if (!sp) return 1;
    return sp.gender === "female" ? (first ? 1.15 : 1.3) : (first ? 0.95 : 0.8);
  },

  // Plays from line i to the end, calling onLine as each line starts.
  play(ep, i, onLine) {
    // Listen switched off: don't start a player that would sit silently on "Pause".
    if (Speech.muted()) { UI.toast("Listen is off. Turn it on to play this."); return; }
    const P = this.player;
    P.id = ep.id; P.playing = true;
    const step = (k) => {
      if (!P.playing || P.id !== ep.id || k >= ep.lines.length) {
        P.playing = false; P.line = -1; onLine(-1);
        if (k >= ep.lines.length) { Store.practised(); Store.save(); }
        return;
      }
      P.line = k; onLine(k);
      const line = ep.lines[k];
      Speech.speak(line.hi, { slow: P.slow, pitch: this.pitchFor(ep, line.speaker), onend: () => setTimeout(() => step(k + 1), 350) });
    };
    step(i);
  },

  stop() { this.player.playing = false; Speech.stop(); },

  // Mihir's questions: answered once, then never asked again (synced).
  pendingQuestion() {
    const answered = Store.state.answers || {};
    return Object.keys(QUESTIONS).find((k) => !answered[k]) || null;
  },

  async answer(key, optionId, text) {
    const q = QUESTIONS[key];
    const opt = q.options.find((o) => o.id === optionId);
    const body = `${q.ask} ${opt.label}${text && text.trim() ? ` — ${text.trim().slice(0, 400)}` : ""}`;
    Store.state.answers = Object.assign({}, Store.state.answers, { [key]: { option: optionId, text: (text || "").trim(), t: Date.now() } });
    Store.save();
    if (!Sync.user) return;
    const { data, error } = await Sync.client.from("requests").insert({ kind: "survey", body }).select().single();
    if (!error && data) Sync.client.functions.invoke("notify", { body: { type: "request", id: data.id } }).catch((e) => console.warn("notify", e));
  }
};

if (typeof module !== "undefined") module.exports = Listen;
