// Home's sections, grouped so the screen doesn't become one long list
// (Mihir, 20 Dec 2026). A group holds whole series: every level of a series
// goes wherever its level 1 is.
//
// Sections Mihir publishes from his admin screen join their series' group.
// A brand-new series has no group yet, so it goes in "New from Mihir" until
// it's added to one here.

const SECTION_GROUPS = [
  { id: "people", title: "People and chat", series: ["greetings", "family", "aji", "uday", "everyday"] },
  { id: "everyday", title: "Everyday words", series: ["numbers", "time", "colours"] },
  { id: "food", title: "Food and travel", series: ["food", "cooking", "travel"] },
  { id: "india", title: "India and the news", series: ["politics", "history", "hinduism", "sandpaper"] },
  // Shown in the Grammar tab, not on Home.
  { id: "grammar", title: "Grammar", series: ["present", "past", "future", "connectors"], tab: true },
  { id: "script", title: "Script refresher", series: ["vowels", "consonants"] }
];

const Groups = {
  NEW: { id: "new", title: "New from Mihir", series: [] },

  // The group a section belongs to, by its series.
  of(s) {
    const series = Levels.series(s);
    return SECTION_GROUPS.find((g) => g.series.includes(series)) || this.NEW;
  },

  get(id) { return id === "new" ? this.NEW : SECTION_GROUPS.find((g) => g.id === id) || null; },

  // Groups with at least one section, "New from Mihir" first so it's noticed.
  list() {
    const all = [this.NEW, ...SECTION_GROUPS];
    return all.filter((g) => !g.tab && this.series(g).length);
  },

  // A group's sections, one entry per series, levels in order:
  // [{key, levels: [section, ...]}], in the group's own order.
  series(g) {
    const out = [];
    for (const s of SECTIONS) {
      if (this.of(s) !== g) continue;
      const key = Levels.series(s);
      let row = out.find((r) => r.key === key);
      if (!row) { row = { key, levels: [] }; out.push(row); }
      row.levels.push(s);
    }
    out.forEach((r) => r.levels.sort((a, b) => Levels.of(a) - Levels.of(b)));
    if (g !== this.NEW) out.sort((a, b) => g.series.indexOf(a.key) - g.series.indexOf(b.key));
    return out;
  },

  sections(g) { return this.series(g).flatMap((r) => r.levels); },

  // The section he opened last, if it's still there and not finished.
  carryOn() {
    const s = SECTIONS.find((x) => x.id === Store.state.settings.lastSection);
    if (!s || s.script) return null;
    const items = ITEMS.filter((i) => i.section === s.id);
    const known = items.filter((i) => Store.status(i.hi) === "known").length;
    return known < items.length ? { s, known, total: items.length } : null;
  }
};

if (typeof module !== "undefined") module.exports = { Groups, SECTION_GROUPS };
