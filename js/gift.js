// A present from Mihir that Rohan can keep or gamble on: double or nothing,
// then once more if he wins. "Nothing" still leaves him one dosa.
//
// Spins are decided on the server (gift_play in supabase/migrations), so
// reopening the app can't buy another go. The chances are set in the database,
// not here, because this repo is public.

const GIFT = {
  id: "christmas-2026",
  from: "Mihir",
  opens: "2026-12-25", // the server checks this too
  dosas: 2
};

const Gift = {
  status: null,   // { available, dosas, spins, done } from the server
  screen: null,   // wrapped | open | wheel | won | result
  phase: "ready", // ready | busy | spinning | landed
  deg: 18,        // off-centre, so the pointer doesn't start on an answer
  preview: null,  // Mihir's practice run: a stand-in status, nothing saved
  timers: [],

  // The Hindi on these screens, so tapping it opens script help with a meaning.
  WORDS: [
    { hi: "बड़ा दिन मुबारक", rom: "badaa din mubaarak", en: "Merry Christmas", note: "बड़ा दिन, “the big day”, is Christmas", kind: "phrase" },
    { hi: "एक डोसा", rom: "ek dosa", en: "one dosa", kind: "phrase" },
    { hi: "दो डोसे", rom: "do dose", en: "two dosas", kind: "phrase" },
    { hi: "चार डोसे", rom: "chaar dose", en: "four dosas", kind: "phrase" },
    { hi: "आठ डोसे", rom: "aath dose", en: "eight dosas", kind: "phrase" },
    { hi: "दुगुना", rom: "duguna", en: "double", kind: "word" },
    { hi: "कुछ नहीं", rom: "kuchh nahin", en: "nothing", kind: "phrase" }
  ],
  lookup(hi) { return this.WORDS.find((w) => w.hi === hi) || null; },

  isOpenDay(now) { return Store.today(now) >= GIFT.opens; },
  isChristmas(now) { return Store.today(now).slice(5) === "12-25"; },
  now() { return this.preview || this.status; },

  async load() {
    if (!Sync.user) return;
    const { data, error } = await Sync.client.rpc("gift_status", { p_gift: GIFT.id });
    // Before the migration runs, or offline, there's simply no present to show.
    if (error || !data) { if (error) console.warn("gift", error.message); return; }
    this.status = data;
    this.pay();
  },

  // Puts the dosas in his tiffin once it's settled. Like the birthday present,
  // mangoPaid records it so a second phone can't pay it again.
  pay() {
    const s = Store.state.snacks;
    const key = "gift:" + GIFT.id;
    if (this.preview || !this.status || !this.status.done || s.mangoPaid[key]) return;
    s.mangoPaid[key] = Date.now();
    s.earned.dosa += Number(this.status.dosas) || 0;
    Rewards.dosasSeen = null; // this screen says it, so no "snacks add up" toast
    Store.save();
  },

  async move(move) {
    const before = this.now();
    if (this.preview) {
      // Even chances here; the server's are set in the database.
      const won = move === "spin" && Math.random() < 0.5;
      const spins = before.spins + (move === "spin" ? 1 : 0);
      this.preview = { available: true, spins, dosas: move === "keep" ? before.dosas : won ? before.dosas * 2 : 1, done: move === "keep" || !won || spins === 2 };
      return this.preview;
    }
    const { data, error } = await Sync.client.rpc("gift_play", { p_gift: GIFT.id, p_move: move, p_spins: before.spins });
    if (error || !data) throw new Error("Couldn’t reach the server. Try again when you’re online.");
    this.status = data;
    this.pay();
    return data;
  },

  // Which screen a status belongs on, so he comes back to where he left off.
  screenFor(st) { return st.done ? "result" : st.spins ? "won" : "wrapped"; },

  // Degrees that land segment `k` under the pointer. Even segments double.
  // `wobble` (-1 to 1) stops it landing dead centre every time.
  landing(won, pick, wobble) {
    const k = (pick % 3) * 2 + (won ? 0 : 1);
    return 360 * 6 - k * 60 + wobble * 20;
  },

  show(screen) { this.screen = screen; this.phase = "ready"; this.deg = 18; App.render(); },

  reset() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.screen = null; this.phase = "ready"; this.deg = 18; this.preview = null;
  },

  async keep() {
    if (this.phase !== "ready") return;
    this.phase = "busy"; App.render(true);
    try { await this.move("keep"); this.show("result"); }
    catch (e) { this.phase = "ready"; App.render(true); UI.toast(e.message); }
  },

  async spin() {
    if (this.phase !== "ready") return;
    const spins = this.now().spins;
    this.phase = "busy"; App.render(true);
    let st;
    try { st = await this.move("spin"); }
    catch (e) { this.phase = "ready"; App.render(true); UI.toast(e.message); return; }
    // He left while it was loading; the result is saved and waiting for him.
    if (App.route().name !== "gift") return;
    // Already settled on another phone: no spin to show, go to the result.
    if (st.spins !== spins + 1) { this.show(this.screenFor(st)); return; }
    const won = st.dosas > 1;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = calm ? 0 : 4000;
    this.phase = "spinning";
    this.deg = this.landing(won, Math.floor(Math.random() * 3), Math.random() * 2 - 1);
    const wheel = document.getElementById("gift-wheel");
    if (wheel) { wheel.style.transition = calm ? "none" : ""; wheel.style.transform = `rotate(${this.deg}deg)`; }
    const btn = document.querySelector('[data-act="gift-spin"]');
    if (btn) btn.textContent = "Spinning…";
    this.timers.push(setTimeout(() => { this.phase = "landed"; App.render(true); }, ms + 150));
    this.timers.push(setTimeout(() => this.show(this.screenFor(st)), ms + (won ? 1500 : 2400)));
  },

  // The card on Home: from the 25th until he's opened it, however long that takes.
  card() {
    if (!this.isOpenDay() || Store.state.snacks.mangoPaid["gift:" + GIFT.id] || !Sync.enabled()) return "";
    if (Sync.user && !this.status) Views.fetchOnce("gift", () => this.load());
    if (Sync.user && !(this.status && this.status.available && !this.status.done)) return "";
    const [href, line, cta] = Sync.user ? ["#gift", "Open it whenever you like. It’ll wait.", "Open"] : ["#settings", "Sign in first, so your dosas are saved.", "Sign in"];
    return `<a class="gift-card" href="${href}">${this.box(104)}<span class="gift-card-mid"><b>A present from ${UI.esc(GIFT.from)}</b><span>${line}</span><span class="btn btn--gold">${cta}</span></span></a>`;
  },

  render(arg) {
    if (arg === "preview" && Sync.isAdmin) {
      if (!this.preview) { this.reset(); this.preview = { available: true, dosas: GIFT.dosas, spins: 0, done: false }; }
    } else {
      if (this.preview) this.reset();
      const back = (body) => `<section class="screen"><div class="topbar"><a href="#home" class="link-back">${UI.icon("back")} Home</a></div>${body}</section>`;
      if (!Sync.user) return back(Views.needsSignIn("Your present"));
      if (!this.status) { Views.fetchOnce("gift", () => this.load()); return back(`<div class="panel"><p>Looking for your present. If it doesn’t turn up, check you’re online.</p></div>`); }
      if (!this.status.available) return back(`<div class="panel"><p>Nothing to open yet.</p></div>`);
    }
    const st = this.now();
    const screen = this.screen || this.screenFor(st);
    return `<section class="gift gift--${screen === "result" && st.dosas === 8 ? "won" : screen}">${this.preview ? `<p class="gift-preview">Preview: even chances, nothing saved</p>` : ""}${this[screen](st)}</section>`;
  },

  title(hi, en) {
    const w = this.lookup(hi);
    return `<div class="gift-title"><h1>${UI.hi(hi)}</h1><p>${Store.state.settings.roman ? UI.esc(w.rom) + " · " : ""}${en}</p></div>`;
  },

  later() { return `<a href="${this.preview ? "#admin" : "#home"}" class="gift-link">${this.preview ? "Back to admin" : "Save it for later"}</a>`; },

  wrapped() {
    return `${this.lanterns()}${this.title("बड़ा दिन मुबारक", "Merry Christmas")}
      <button type="button" class="gift-box" data-act="gift-open" aria-label="Open your present">${this.box(250)}</button>
      <p class="gift-say"><b>For ${UI.esc(Store.state.name)}, from ${UI.esc(GIFT.from)}</b></p>
      <div class="gift-foot"><button type="button" class="btn btn--gold btn--wide" data-act="gift-open">Open it</button>${this.later()}</div>`;
  },

  open(st) {
    return `${this.title("दो डोसे", "two dosas")}${this.plate(st.dosas)}
      <p class="gift-say">They’re yours. No quiz needed.</p>
      ${this.offer("Feeling lucky?", "One spin, double or nothing. Win and you get four.", "Spin for four", "Keep my two")}`;
  },

  won(st) {
    return `${this.title("दुगुना", "doubled")}${this.plate(st.dosas)}
      <p class="gift-say">You’ve got <b>four dosas</b>. Nicely spun.</p>
      ${this.offer("Still feeling lucky?", "One last spin, all four on the line. Win and you get eight.", "Spin for eight", "Keep my four")}`;
  },

  offer(title, line, spin, keep) {
    const off = this.phase === "busy" ? "disabled" : "";
    return `<div class="gift-foot"><div class="panel panel--teal"><h2>${title}</h2><p>${line}</p><button type="button" class="btn btn--gold" data-act="gift-wheel" ${off}>${spin}</button></div>
      <button type="button" class="btn btn--ghost btn--wide" data-act="gift-keep" ${off}>${keep}</button></div>`;
  },

  wheel(st) {
    const again = this.phase === "landed" ? st.spins > 1 : st.spins > 0;
    const landed = this.phase === "landed";
    const row = (hi, en) => `<p>${UI.hi(hi)} ${Store.state.settings.roman ? UI.esc(this.lookup(hi).rom) + " · " : ""}${en}</p>`;
    const say = landed
      ? (st.dosas > 1 ? `<p class="gift-landed" lang="hi">दुगुना!</p>` : `<p class="gift-landed" lang="hi">कुछ नहीं…</p><p>Oh dear.</p>`)
      : row("दुगुना", `double, ${again ? "eight" : "four"} dosas`) + row("कुछ नहीं", "nothing at all");
    const still = this.phase !== "ready";
    return `<div class="gift-title"><h1>Double or nothing${again ? ", again" : ""}</h1></div>
      <div class="gift-wheel-wrap"><div id="gift-wheel" style="transform:rotate(${this.deg}deg)">${this.wheelArt()}</div>
        <svg class="gift-pointer" width="44" height="46" viewBox="0 0 44 46" aria-hidden="true"><path d="M6 4H38L22 40Z"/></svg></div>
      <div class="gift-say" aria-live="polite">${say}</div>
      <div class="gift-foot">${landed ? "" : `<button type="button" class="btn btn--gold btn--wide" data-act="gift-spin" ${still ? "disabled" : ""}>${still ? "Spinning…" : "Spin"}</button>
        <button type="button" class="gift-link" data-act="gift-keep" ${still ? "disabled" : ""}>Keep my ${again ? "four" : "two"} instead</button>`}</div>`;
  },

  result(st) {
    const r = {
      1: ["एक डोसा", "one dosa", "The wheel said nothing.<br>But nobody gets nothing at Christmas, so <b>have one anyway</b>."],
      2: ["दो डोसे", "two dosas", "<b>Both safe</b> in your tiffin."],
      4: ["चार डोसे", "four dosas", "<b>All four safe</b> in your tiffin."],
      8: ["आठ डोसे", "eight dosas", `Doubled <b>twice</b>. ${UI.esc(GIFT.from)} did not see that coming.`]
    }[st.dosas];
    const d = Rewards.balance("dosa") + (this.preview ? st.dosas : 0);
    const best = PRIZES.filter((p) => Rewards.value(p.cost) <= d * 100).pop();
    return `${this.title(r[0], r[1])}<p class="gift-say">${r[2]}</p>${this.plate(st.dosas)}
      <div class="panel"><b>${d} ${d === 1 ? "dosa" : "dosas"} in your tiffin</b>${best ? `<br>Enough for ${UI.esc(best.title.charAt(0).toLowerCase() + best.title.slice(1))}, or save up.` : ""}</div>
      <div class="gift-foot">${this.preview ? `<a href="#admin" class="btn btn--wide">Back to admin</a>` : `<a href="#treats" class="btn btn--wide">See the prizes</a><a href="#home" class="gift-link">Back to home</a>`}</div>`;
  },

  // Drawings, matching the design canvas.
  box(size) {
    let dots = "";
    for (const y of [118, 146, 174, 202]) for (const x of [48, 74, 100, 160, 186, 212]) dots += `<circle cx="${x}" cy="${y}" r="4"/>`;
    return `<svg class="gift-art" width="${size}" height="${Math.round(size * 0.91)}" viewBox="0 0 260 236" aria-hidden="true"><rect class="g-gold" x="26" y="92" width="208" height="136" rx="8"/><g class="g-rani">${dots}</g><rect class="g-teal" x="112" y="92" width="36" height="136"/><rect class="g-lid" x="14" y="62" width="232" height="38" rx="8"/><rect class="g-teal" x="112" y="62" width="36" height="38"/><path class="g-teal" d="M130 62C104 6 52 8 60 38 66 58 104 62 130 62ZM130 62C156 6 208 8 200 38 194 58 156 62 130 62Z"/><rect class="g-teal2" x="116" y="46" width="28" height="24" rx="8"/></svg>`;
  },

  lanterns() {
    const star = (x, len, r, cls) => {
      const pts = Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * 0.45 : r; return `${(x + q * Math.sin(i * Math.PI / 5)).toFixed(1)},${(len + r - q * Math.cos(i * Math.PI / 5)).toFixed(1)}`; }).join(" ");
      return `<path class="g-string" d="M${x} 0V${len}"/><polygon class="${cls}" points="${pts}"/>`;
    };
    return `<svg class="gift-lanterns" viewBox="0 0 390 130" aria-hidden="true">${star(58, 46, 26, "g-gold")}${star(140, 10, 17, "g-cream")}${star(250, 24, 20, "g-cream")}${star(330, 54, 30, "g-gold")}</svg>`;
  },

  plate(n) {
    const spots = {
      1: [[150, 130, 7]],
      2: [[110, 88, 5], [190, 126, 5]],
      4: [[95, 92, 4.2], [200, 86, 4.2], [100, 140, 4.2], [208, 135, 4.2]],
      8: [[150, 66], [105, 90], [197, 88], [66, 120], [150, 116], [234, 118], [106, 150], [196, 148]].map(([x, y]) => [x, y, 3.3])
    };
    const at = spots[n] || spots[8].slice(0, n);
    const dosa = UI.snack("dosa", 32).replace(/<\/?svg[^>]*>/g, "").replace(/stroke-width="[^"]*"/g, 'stroke-width="0.9"');
    return `<svg class="gift-plate" viewBox="0 0 300 206" role="img" aria-label="${n} ${n === 1 ? "dosa" : "dosas"} on a plate"><ellipse class="g-rim" cx="150" cy="134" rx="142" ry="68"/><ellipse class="g-plate" cx="150" cy="129" rx="126" ry="57"/>${at.map(([x, y, s]) => `<g transform="translate(${x - 16 * s} ${y - 16 * s}) scale(${s})">${dosa}</g>`).join("")}</svg>`;
  },

  wheelArt() {
    const at = (r, a) => `${(160 + r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(160 - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
    const seg = (i) => `<path class="${i % 2 ? "g-cream" : "g-gold"} g-seg" d="M160 160L${at(144, i * 60 - 30)}A144 144 0 0 1 ${at(144, i * 60 + 30)}Z"/>
      <g transform="rotate(${i * 60} 160 160)" text-anchor="middle"><text class="g-num" x="160" y="54">${i % 2 ? "0" : "×2"}</text><text class="g-word" x="160" y="80">${i % 2 ? "कुछ नहीं" : "दुगुना"}</text></g>`;
    return `<svg viewBox="0 0 320 320" role="img" aria-label="Wheel marked double and nothing"><circle class="g-rani" cx="160" cy="160" r="157"/>${[0, 1, 2, 3, 4, 5].map(seg).join("")}<circle class="g-rani" cx="160" cy="160" r="24"/></svg>`;
  }
};

if (typeof module !== "undefined") module.exports = Gift;
