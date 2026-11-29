// News reader: Rohan saves a Hindi (or English) article by link or pasted
// text, and the tutor turns it into a reading lesson with its useful words
// and phrases picked out. Articles live in Store.state.articles so they sync.

const News = {
  MAX: 30, // keep the newest 30, so the saved state stays small

  list() {
    return Object.values(Store.state.articles).filter((a) => !a.deleted).sort((a, b) => b.added - a.added);
  },

  get(id) { const a = Store.state.articles[id]; return a && !a.deleted ? a : null; },

  async add({ url, text }) {
    const data = await AI.call("article", { url: url || "", text: text || "" });
    const now = Date.now();
    const id = "a" + now.toString(36);
    const clean = (arr) => (Array.isArray(arr) ? arr : []).map((x) => String(x)).filter(Boolean);
    const items = (arr) => (Array.isArray(arr) ? arr : []).filter((x) => x && x.hi).map((x) => ({
      hi: String(x.hi).trim(), rom: String(x.rom || ""), en: String(x.en || ""), note: String(x.note || "")
    }));
    Store.state.articles[id] = {
      id, added: now, t: now, url: url || "", done: false,
      title_hi: String(data.title_hi || ""), title_en: String(data.title_en || ""),
      paragraphs: clean(data.paragraphs), simplified: clean(data.simplified),
      vocab: items(data.vocab), phrases: items(data.phrases)
    };
    const live = this.list();
    live.slice(this.MAX).forEach((a) => { Store.state.articles[a.id] = { id: a.id, deleted: true, t: now }; });
    Store.save();
    return Store.state.articles[id];
  },

  remove(id) {
    Store.state.articles[id] = { id, deleted: true, t: Date.now() };
    Store.save();
  },

  setDone(id, done) {
    const a = this.get(id);
    if (!a) return;
    a.done = done;
    a.t = Date.now();
    Store.save();
  },

  // The article's words and phrases as items the stores understand.
  items(a) {
    return a.vocab.map((v) => Object.assign({ kind: "word", src: "news" }, v))
      .concat(a.phrases.map((p) => Object.assign({ kind: "phrase", src: "news" }, p)));
  },

  progress(a) {
    const items = this.items(a);
    return { known: items.filter((i) => Store.status(i.hi) === "known").length, total: items.length };
  },

  // Saved words start as "learning" (box 1), because they're new to Rohan.
  save(item) {
    if (!Store.rec(item.hi)) Store.markLearning(item);
  },

  saveAll(a) {
    const now = Date.now();
    let n = 0;
    for (const it of this.items(a)) {
      if (!Store.rec(it.hi)) { const r = Store.ensure(it, now); Store.setBox(r, 1, now); n++; }
    }
    Store.practised(now);
    Store.save();
    return n;
  },

  // Used by script help, so tapping a word in an article shows its meaning.
  lookup(hi) {
    for (const a of this.list()) {
      const hit = this.items(a).find((i) => i.hi === hi);
      if (hit) return hit;
    }
    return null;
  },

  // Splits a paragraph into tappable words, highlighting the article's vocab:
  // marigold if it's new to Rohan, plain if he already knows it.
  PUNCT: /^[\s"“”‘’'()\[\]{}.,!?;:।॥–—-]+|[\s"“”‘’'()\[\]{}.,!?;:।॥–—-]+$/g,

  renderParagraph(text, vocab) {
    const vocabSet = new Set(vocab.map((v) => v.hi));
    return String(text).split(/(\s+)/).map((tok) => {
      if (!tok.trim() || !Script.isHindi(tok)) return UI.esc(tok);
      const core = tok.replace(this.PUNCT, "");
      const lead = tok.slice(0, tok.indexOf(core));
      const trail = tok.slice(tok.indexOf(core) + core.length);
      let cls = "";
      if (vocabSet.has(core)) cls = Store.status(core) === "known" ? "hl-known" : "hl-new";
      return `${UI.esc(lead)}<button type="button" class="hi-tap word ${cls}" lang="hi" data-hi="${UI.esc(core)}">${UI.esc(core)}</button>${UI.esc(trail)}`;
    }).join("");
  }
};

if (typeof module !== "undefined") module.exports = News;
