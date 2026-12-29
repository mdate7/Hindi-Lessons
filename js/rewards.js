// Snacks and the prize shop. Snacks are only ever paid for real learning:
// finishing a quiz, words reaching "known", whole sections known, mastered
// conversations and articles, and words in long-term memory. Earnings are
// never taken away; only Rohan spending dosas on a prize lowers his balance.

const Rewards = {
  checking: false,
  redemptions: null, // this user's redemptions from Supabase, newest first

  s() { return Store.state.snacks; },

  // Worth of a {snack: count} bag, in samosas.
  value(bag) {
    return SNACKS.reduce((sum, sn) => sum + (Number((bag || {})[sn.id]) || 0) * sn.value, 0);
  },

  // Everything earned minus everything spent, in samosas. Rohan's snacks are
  // this one number shown in the biggest pieces possible.
  realBalance() { return Math.max(0, this.value(this.s().earned) - this.value(this.s().spent)); },

  // What the app shows and lets him spend: everything, except over New Year (newyear.js).
  balanceValue() {
    const v = this.realBalance();
    return typeof NewYear === "undefined" ? v : v - NewYear.hidden(v);
  },

  // e.g. 237 → {dosa: 2, mango: 1, bhajiya: 2, samosa: 2}
  breakdown(v) {
    const out = {};
    for (const sn of SNACKS.slice().reverse()) { out[sn.id] = Math.floor(v / sn.value); v -= out[sn.id] * sn.value; }
    return out;
  },

  balance(id) { return this.breakdown(this.balanceValue())[id] || 0; },

  totalEarned() { return this.value(this.s().earned); },

  // 0–1, how far through the current dosa he is.
  nextDosa(v = this.balanceValue()) { return (v % 100) / 100; },

  // These take another balance too, so Mihir's admin can ask about Rohan's.
  canAfford(prize, v = this.balanceValue()) { return v >= this.value(prize.cost); },

  progress(prize) { return Math.min(1, this.balanceValue() / this.value(prize.cost)); },

  // "3 more dosas": whole dosas still needed, counting the part-made one.
  toGo(prize, v = this.balanceValue()) {
    const rem = this.value(prize.cost) - v;
    if (rem <= 0) return "";
    const n = Math.ceil(rem / 100);
    return `${n} more ${n === 1 ? "dosa" : "dosas"}`;
  },

  costText(cost) {
    return Object.entries(cost).map(([k, n]) => {
      const sn = SNACKS.find((x) => x.id === k) || { one: k, plural: k };
      return `${n} ${n === 1 ? sn.one : sn.plural}`;
    }).join(" + ");
  },

  dosasSeen: null, // in memory only, so a new whole dosa gets its own message

  // Returns the messages for anything newly earned, and pays it out.
  check(items) {
    if (this.checking) return [];
    this.checking = true;
    const msgs = [];
    try {
      const s = this.s();
      const words = Store.all();
      const known = words.filter((r) => r.box >= Store.KNOWN_BOX).length;
      const b = Math.floor(known / 10);
      if (b > s.bhajiyaMilestone) {
        s.earned.bhajiya += b - s.bhajiyaMilestone;
        s.bhajiyaMilestone = b;
        msgs.push(`Bhajiya earned: you know ${b * 10} words and phrases`);
      }
      const longTerm = words.filter((r) => r.box >= 5).length;
      const m = Math.floor(longTerm / 25);
      if (m > s.mangoMilestone) {
        s.earned.mango += m - s.mangoMilestone;
        s.mangoMilestone = m;
        msgs.push(`An Alphonso mango! ${m * 25} words in long-term memory`);
      }
      // A mango for an article once every word and phrase picked out of it is known.
      if (typeof News !== "undefined") {
        for (const a of News.list()) {
          const key = "article:" + a.id;
          const p = News.progress(a);
          if (!s.mangoPaid[key] && p.total >= 5 && p.known === p.total) {
            s.mangoPaid[key] = Date.now();
            s.earned.mango += 1;
            msgs.push(`An Alphonso mango! You know every word from “${a.title_en || "that article"}”`);
          }
        }
      }
      // The same for a listening episode.
      if (typeof Listen !== "undefined") {
        for (const ep of Listen.list()) {
          const key = "episode:" + ep.id;
          const p = Listen.progress(ep);
          if (!s.mangoPaid[key] && p.total >= 5 && p.known === p.total) {
            s.mangoPaid[key] = Date.now();
            s.earned.mango += 1;
            msgs.push(`An Alphonso mango! You know every word from “${ep.title_en || "that episode"}”`);
          }
        }
      }
      for (const sec of (items || SECTIONS)) {
        if (sec.script || s.sections[sec.id]) continue;
        const lines = ITEMS.filter((i) => i.section === sec.id);
        if (lines.length && lines.every((i) => Store.status(i.hi) === "known")) {
          s.sections[sec.id] = Date.now();
          s.earned.mango += 1;
          msgs.push(`An Alphonso mango! You know all of ${sec.en}`);
        }
      }
      // Snacks roll up on their own; say so when they make a new whole dosa.
      const d = Math.floor(this.balanceValue() / 100);
      if (this.dosasSeen !== null && d > this.dosasSeen) msgs.push(d === 1 ? "Your snacks add up to a whole dosa!" : `Your snacks add up to ${d} dosas!`);
      this.dosasSeen = d;
      if (msgs.length) Store.save();
    } finally {
      this.checking = false;
    }
    return msgs;
  },

  quizFinished(questionCount) {
    if (questionCount < 4) return [];
    this.s().earned.samosa += 1;
    Store.save();
    return ["Samosa earned for finishing that quiz"];
  },

  announce(msgs) { if (msgs && msgs.length) UI.toast(msgs.join(" · ")); },

  async loadRedemptions() {
    if (!Sync.user) return;
    const { data, error } = await Sync.client.from("redemptions").select("*").eq("user_id", Sync.user.id).order("created_at", { ascending: false });
    if (error) { console.error(error); return; }
    this.redemptions = data;
    // Spent is whatever the redemptions add up to, so two phones can't disagree.
    const spent = { samosa: 0, bhajiya: 0, dosa: 0, mango: 0 };
    for (const r of data) for (const [k, n] of Object.entries(r.cost || {})) if (k in spent) spent[k] += Number(n) || 0;
    this.s().spent = spent;
    Store.save();
  },

  async redeem(prizeId) {
    const prize = PRIZES.find((p) => p.id === prizeId);
    if (!prize) throw new Error("That prize isn’t on offer any more.");
    if (!Sync.user) throw new Error("Sign in first (Settings), so Mihir hears about it.");
    if (!this.canAfford(prize)) throw new Error(`Not quite: ${this.toGo(prize)} to go.`);
    this.dosasSeen = null; // spending isn't a new dosa
    const { data, error } = await Sync.client.from("redemptions")
      .insert({ prize_id: prize.id, prize_title: prize.title, cost: prize.cost }).select().single();
    if (error) throw new Error("Couldn’t reach the server. Try again when you’re online.");
    for (const [k, n] of Object.entries(prize.cost)) this.s().spent[k] += n;
    Store.save();
    if (this.redemptions) this.redemptions.unshift(data);
    // The email is a nicety: if it fails, the redemption still shows in Mihir's admin screen.
    Sync.client.functions.invoke("notify", { body: { type: "redemption", id: data.id } }).catch((e) => console.warn("notify", e));
    return data;
  }
};

if (typeof module !== "undefined") module.exports = Rewards;
