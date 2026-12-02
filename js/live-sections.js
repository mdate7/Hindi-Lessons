// Sections that live in Supabase (the `sections` table) instead of js/data.js.
// The tutor drafts one for each section request, Mihir edits and publishes it
// on his admin screen, and it appears here without a code change.
//
// Published sections are merged into SECTIONS, ITEMS and DICTIONARY, so every
// screen, quiz and reward treats them like the built-in ones. A copy is kept
// on the phone so they still show offline. Everything in a row is checked
// here, and still escaped wherever it's shown.

const LiveSections = {
  KEY: "hindi-live-sections",
  applied: [], // ids of the live sections currently merged in

  // Turn a database row into a section, or null if it isn't usable.
  clean(row) {
    if (!row || !/^[a-z0-9-]{1,40}$/.test(row.id || "") || !["word", "phrase"].includes(row.kind)) return null;
    const items = (Array.isArray(row.items) ? row.items : [])
      .map((i) => [String(i.hi || "").trim(), String(i.rom || "").trim(), String(i.en || "").trim(), String(i.note || "").trim()])
      .filter((r) => Script.isHindi(r[0]) && r[1] && r[2]);
    if (items.length < 4 || !String(row.hi || "").trim() || !String(row.en || "").trim()) return null;
    return {
      id: row.id, hi: String(row.hi).trim(), en: String(row.en).trim(), kind: row.kind, items,
      series: /^[a-z0-9-]{1,40}$/.test(row.series || "") ? row.series : row.id,
      level: Math.max(1, Math.min(20, Number(row.level) || 1)), live: true
    };
  },

  // Merge published rows into the lesson lists, replacing whatever was merged before.
  apply(rows) {
    this.remove();
    const added = [];
    for (const row of rows || []) {
      const s = this.clean(row);
      if (!s || SECTIONS.some((x) => x.id === s.id)) continue;
      // A line another section already teaches stays there; a word-bank word
      // moves into the section, like the built-in sections do.
      const taught = new Set(ITEMS.map((i) => i.hi));
      s.items = s.items.filter((r) => !taught.has(r[0]));
      if (s.items.length < 4) continue;
      const lines = new Set(s.items.map((r) => r[0]));
      for (let k = DICTIONARY.length - 1; k >= 0; k--) if (DICTIONARY[k].section === "bank" && lines.has(DICTIONARY[k].hi)) DICTIONARY.splice(k, 1);
      // Next levels go straight after their series; new series go before the script refresher.
      let at = -1;
      SECTIONS.forEach((x, k) => { if (Levels.series(x) === s.series) at = k + 1; });
      if (at < 0) at = SECTIONS.findIndex((x) => x.script);
      if (at < 0) at = SECTIONS.length;
      SECTIONS.splice(at, 0, s);
      for (const r of s.items) {
        const item = { hi: r[0], rom: r[1], en: r[2], note: r[3] || "", kind: s.kind, section: s.id };
        ITEMS.push(item);
        DICTIONARY.push(item);
      }
      added.push(s.id);
    }
    this.applied = added;
  },

  // Take merged sections back out (before re-applying a fresh list). Word-bank
  // words a live section had taken over come back on the next page load.
  remove() {
    const ids = new Set(this.applied);
    if (!ids.size) return;
    for (const list of [SECTIONS, ITEMS, DICTIONARY]) {
      for (let k = list.length - 1; k >= 0; k--) if ((list[k].live && ids.has(list[k].id)) || ids.has(list[k].section)) list.splice(k, 1);
    }
    this.applied = [];
  },

  loadCached() {
    try { this.apply(JSON.parse(localStorage.getItem(this.KEY) || "[]")); } catch (e) { /* no copy yet, or storage blocked */ }
  },

  // Fetch the published sections; true if anything changed.
  async refresh() {
    if (!Sync.user) return false;
    const { data, error } = await Sync.client.from("sections").select("*").eq("status", "published").order("published_at");
    // Before the migration runs the table doesn't exist; keep whatever we had.
    if (error) { console.warn("sections", error.message); return false; }
    const fresh = JSON.stringify(data);
    let cached = null;
    try { cached = localStorage.getItem(this.KEY); localStorage.setItem(this.KEY, fresh); } catch (e) { /* storage full or blocked */ }
    if (fresh === cached) return false;
    this.apply(data);
    return true;
  }
};
