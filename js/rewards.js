// Snacks and the prize shop. Snacks are only ever paid for real learning:
// finishing a quiz, words reaching "known", whole sections known, and words
// staying in long-term memory. Nothing is ever taken away.

const Rewards = {
  checking: false,
  redemptions: null, // this user's redemptions from Supabase, newest first

  s() { return Store.state.snacks; },

  balance(id) { return Math.max(0, (this.s().earned[id] || 0) - (this.s().spent[id] || 0)); },

  totalEarned() { return Object.values(this.s().earned).reduce((a, b) => a + b, 0); },

  canAfford(prize) { return Object.entries(prize.cost).every(([k, n]) => this.balance(k) >= n); },

  // How close a prize is, 0–1, judged by its scarcest ingredient.
  progress(prize) { return Math.min(...Object.entries(prize.cost).map(([k, n]) => Math.min(1, this.balance(k) / n))); },

  // "3 more samosas" for the ingredient still missing the most.
  toGo(prize) {
    const missing = Object.entries(prize.cost).map(([k, n]) => [k, n - this.balance(k)]).filter(([, m]) => m > 0);
    if (!missing.length) return "";
    missing.sort((a, b) => b[1] - a[1]);
    const [k, m] = missing[0];
    const sn = SNACKS.find((x) => x.id === k);
    return `${m} more ${m === 1 ? sn.one : sn.plural}`;
  },

  costText(cost) {
    return Object.entries(cost).map(([k, n]) => {
      const sn = SNACKS.find((x) => x.id === k);
      return `${n} ${n === 1 ? sn.one : sn.plural}`;
    }).join(" + ");
  },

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
      for (const sec of (items || SECTIONS)) {
        if (sec.script || s.sections[sec.id]) continue;
        const lines = ITEMS.filter((i) => i.section === sec.id);
        if (lines.length && lines.every((i) => Store.status(i.hi) === "known")) {
          s.sections[sec.id] = Date.now();
          s.earned.dosa += 1;
          msgs.push(`Dosa earned: you know all of ${sec.en}`);
        }
      }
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
