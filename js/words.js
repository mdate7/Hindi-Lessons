// Two word features:
//  - Lookup: Rohan asks the tutor for any word he wants (English or Hindi).
//    Each look-up is also logged as a 'word' request, so Mihir can see what
//    Rohan wanted and add the good ones to the word bank.
//  - Wotd: a word of the day on Home, picked from words Rohan doesn't know
//    yet, with no repeats within a month.

const Lookup = {
  query: "",
  busy: false,
  error: null,
  entries: null, // the tutor's answer for `query`

  async run(q) {
    const query = String(q || "").trim().slice(0, 80);
    if (!query) return;
    this.query = query; this.busy = true; this.error = null; this.entries = null;
    try {
      const out = await AI.call("word", { query });
      this.entries = (Array.isArray(out.entries) ? out.entries : []).filter((e) => e && e.hi).slice(0, 3).map((e) => ({
        hi: String(e.hi).trim(), rom: String(e.rom || ""), en: String(e.en || ""), note: String(e.note || ""),
        example: e.example_hi ? { hi: String(e.example_hi), rom: String(e.example_rom || ""), en: String(e.example_en || "") } : null
      }));
      // Logged quietly: no email for words, Mihir sees them in his admin screen.
      Sync.client.from("requests").insert({ kind: "word", body: query }).then(({ error }) => { if (error) console.warn("word request", error); });
    } catch (e) {
      this.error = e.message;
    } finally {
      this.busy = false;
    }
  },

  // New words start as "learning", so they come up in reviews.
  save(hi) {
    const e = (this.entries || []).find((x) => x.hi === hi);
    if (e && !Store.rec(e.hi)) Store.markLearning({ hi: e.hi, rom: e.rom, en: e.en, note: e.note, kind: "word", src: "lookup" });
  },

  find(hi) {
    const e = (this.entries || []).find((x) => x.hi === hi);
    return e ? Object.assign({ kind: "word" }, e) : null;
  }
};

const Wotd = {
  NO_REPEAT_DAYS: 30,

  // A small stable hash, so the same day always gives the same word.
  hash(s) {
    let h = 5381;
    for (const ch of String(s)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
    return h;
  },

  // Words Rohan hasn't met yet come first; recent words of the day never repeat.
  // Family words are left to the family tree, where they come with a person.
  candidates() {
    const recent = new Set((Store.state.wotdHistory || []).slice(-this.NO_REPEAT_DAYS).map((x) => x.hi));
    const words = DICTIONARY.filter((d) => d.kind === "word" && d.topic !== "More family" && !recent.has(d.hi));
    const fresh = words.filter((d) => !Store.rec(d.hi));
    return fresh.length ? fresh : words.length ? words : DICTIONARY;
  },

  today(now) {
    now = now || Date.now();
    const date = Store.today(now);
    let w = Store.state.wotd;
    if (!w || w.date !== date) {
      const list = this.candidates();
      const pick = list[this.hash(date + Store.state.name) % list.length];
      w = { date, hi: pick.hi, t: now, example: null, revealed: false };
      Store.state.wotd = w;
      Store.state.wotdHistory = (Store.state.wotdHistory || []).concat([{ date, hi: pick.hi }]).slice(-90);
      Store.save();
    }
    return w;
  },

  item(w) {
    return DICTIONARY.find((d) => d.hi === w.hi) || Store.rec(w.hi) || { hi: w.hi, rom: "", en: "", note: "" };
  },

  // An example sentence from the tutor, fetched once a day and kept with the word.
  async loadExample() {
    const w = Store.state.wotd;
    if (!w || w.example || w.exampleTried || !AI.available()) return false;
    w.exampleTried = true;
    try {
      const out = await AI.call("word", { query: w.hi });
      const e = (out.entries || []).find((x) => x.hi === w.hi) || (out.entries || [])[0];
      if (e && e.example_hi) {
        w.example = { hi: String(e.example_hi), rom: String(e.example_rom || ""), en: String(e.example_en || "") };
        w.t = Date.now();
        Store.save();
        return true;
      }
    } catch (e) { /* the card works without an example */ }
    return false;
  },

  // Two phones on the same day keep whichever picked first, so the word
  // doesn't flip; a newer day always wins. History is combined by date.
  merge(a, b) {
    if (!a) return b || null;
    if (!b) return a;
    if (a.date !== b.date) return a.date > b.date ? a : b;
    const first = (a.t || 0) <= (b.t || 0) ? a : b;
    const other = first === a ? b : a;
    return Object.assign({}, first, { example: first.example || other.example, revealed: first.revealed || other.revealed });
  },

  mergeHistory(a, b) {
    const byDate = {};
    for (const x of [...(a || []), ...(b || [])]) if (!byDate[x.date]) byDate[x.date] = x;
    return Object.values(byDate).sort((x, y) => (x.date < y.date ? -1 : 1)).slice(-90);
  }
};

if (typeof module !== "undefined") module.exports = { Lookup, Wotd };
