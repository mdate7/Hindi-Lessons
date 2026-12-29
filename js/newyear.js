// Mihir's New Year joke. Until midnight on 31 December the app says dosas are
// about to expire; on 1 January the tiffin looks empty; two days later they're
// all "back".
//
// Nothing is ever deleted. `held` is how much to leave out of the balance while
// the joke runs (see Rewards.balanceValue), so if any of this breaks, or the
// file is removed, every snack is simply there. Mihir's admin screen always
// shows the real balance.

const NEW_YEAR = {
  from: "Mihir",
  cutoff: "2027-01-01", // the tiffin looks empty from this day…
  back: "2027-01-03",   // …until this one (dates on Rohan's phone)
  ends: "2027-02-01"    // stop offering the last screen after this
};

const NewYear = {
  ready: false, // set once sync has had its turn, so nothing shows twice on two phones

  WORDS: [
    { hi: "नया साल मुबारक", rom: "naya saal mubaarak", en: "Happy New Year", note: "नया साल is “new year”", kind: "phrase" },
    { hi: "मज़ाक था", rom: "mazaak tha", en: "it was a joke", note: "मज़ाक is “joke”, था is “was”", kind: "phrase" }
  ],
  lookup(hi) { return this.WORDS.find((w) => w.hi === hi) || null; },

  phase(now) {
    const d = Store.today(now);
    if (d < NEW_YEAR.cutoff) return "notice";
    if (d < NEW_YEAR.back) return "gone";
    return d < NEW_YEAR.ends ? "back" : "over";
  },

  s() { return Store.state.newYear || (Store.state.newYear = {}); },

  // The first look at the tiffin after midnight fixes what's hidden, so
  // anything he earns on the 1st or 2nd still shows.
  tick(now) {
    if (!this.ready || this.phase(now) !== "gone" || this.s().at) return;
    const held = Rewards.realBalance();
    Object.assign(this.s(), { at: Date.now(), held });
    Rewards.dosasSeen = null;
    Store.save();
  },

  // What to leave out of a balance of `v` samosas right now.
  hidden(v, now) {
    if (this.phase(now) !== "gone") return 0;
    const s = Store.state.newYear || {};
    return s.at ? Math.min(v, s.held) : v;
  },

  // Two phones: the earlier look wins, and a screen seen on one is seen on both.
  merge(a, b) {
    a = a || {}; b = b || {};
    const first = !a.at ? b : !b.at ? a : b.at < a.at ? b : a;
    const out = {};
    if (first.at) { out.at = first.at; out.held = Number(first.held) || 0; }
    for (const k of ["goneSeen", "backSeen"]) if (a[k] || b[k]) out[k] = true;
    return out;
  },

  // Whole dosas and all, for the "they're back" screen. He may have spent some since.
  returned() {
    const v = Rewards.realBalance();
    return this.s().at ? Math.min(v, this.s().held) : v;
  },

  // The full screen waiting for him, if any. Each shows once, on opening Home.
  due(now) {
    if (!this.ready) return null;
    const p = this.phase(now);
    if (p === "gone" && !this.s().goneSeen) return "gone";
    if (p === "back" && !this.s().backSeen && this.returned() > 0) return "back";
    return null;
  },

  // Shown on Home and Treats up to midnight on the 31st.
  notice(now) {
    if (this.phase(now) !== "notice" || !Rewards.realBalance()) return "";
    return `<div class="panel panel--teal"><h2>Dosas expire at midnight on 31 December</h2><p>New year, empty tiffin. Use them or lose them.</p><p><b>${UI.esc(NEW_YEAR.from)}</b></p></div>`;
  },

  amount(v) {
    const d = Math.floor(v / 100);
    return d ? `${d} ${d === 1 ? "dosa" : "dosas"}` : "snacks";
  },

  // #newyear, or #newyear/gone and #newyear/back for Mihir to look at early.
  render(arg) {
    const preview = Sync.isAdmin && (arg === "gone" || arg === "back") ? arg : null;
    const p = preview || this.phase();
    if (p !== "gone" && p !== "back") return `<section class="screen"><div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div><div class="panel"><p>Nothing here just now.</p></div></section>`;
    if (!preview && !this.s()[p + "Seen"]) { this.s()[p + "Seen"] = true; Store.save(); }
    const v = preview ? 200 : p === "gone" ? this.s().held || 0 : this.returned();
    const body = p === "gone" ? this.gone(v) : this.back(v);
    return `<section class="gift gift--${p === "gone" ? "wrapped" : "won"}">${preview ? `<p class="gift-preview">Preview with two dosas, nothing saved</p>` : ""}${body}</section>`;
  },

  title(hi, en) {
    return `<div class="gift-title"><h1>${UI.hi(hi)}</h1><p>${Store.state.settings.roman ? UI.esc(this.lookup(hi).rom) + " · " : ""}${en}</p></div>`;
  },

  gone(v) {
    const say = v
      ? `Unlucky Bob, 2026 is over so your prizes ${v >= 100 ? `<b>(${this.amount(v)})</b> ` : ""}are expired now as you didn’t use them before the end of the year.<br><br>On the bright side, you can start earning new ones straight away.`
      : "A new year and a fresh tiffin to fill.";
    return `${Gift.lanterns()}${this.title("नया साल मुबारक", "Happy New Year")}${this.plate()}
      <p class="gift-say">${say}</p><p class="gift-say"><b>${UI.esc(NEW_YEAR.from)}</b></p>
      <div class="gift-foot"><a href="#home" class="btn btn--gold btn--wide">Start 2027</a></div>`;
  },

  back(v) {
    const d = Math.floor(v / 100);
    const n = Math.min(d, 8); // eight is all that fits on the plate
    return `${this.title("मज़ाक था", "only joking")}${n ? Gift.plate(n) : ""}
      <p class="gift-say">Your <b>${this.amount(v)}</b> never went anywhere.<br>${d === 1 ? "It’s" : "They’re"} back in your tiffin, and ${d === 1 ? "it doesn’t" : "they don’t"} expire.</p>
      <p class="gift-say">Happy New Year. <b>${UI.esc(NEW_YEAR.from)}</b></p>
      <div class="gift-foot"><a href="#treats" class="btn btn--wide">See the prizes</a><a href="#home" class="gift-link">Back to home</a></div>`;
  },

  plate() {
    return `<svg class="gift-plate" viewBox="0 0 300 206" role="img" aria-label="An empty plate"><ellipse class="g-rim" cx="150" cy="134" rx="142" ry="68"/><ellipse class="g-plate" cx="150" cy="129" rx="126" ry="57"/><g class="g-gold"><circle cx="128" cy="126" r="4"/><circle cx="143" cy="138" r="2.5"/><circle cx="172" cy="121" r="3"/></g></svg>`;
  }
};
