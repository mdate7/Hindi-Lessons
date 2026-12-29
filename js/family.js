// The family tree (Rohan's idea, Dec 2026): he adds his own family by name,
// works out the Hindi word for each of them, sees them on a tree, then plays
// "who's who". Opens from the Family sections at #family.
//
// Names live in Store.state.family, so they sync to his own account and are
// never in this public repo. A person is {id, name, rel, say, added, t}; `rel`
// is a key below and `say` is what he calls them at home ("Aji").

// Every relation, by where they fit in: [key, Hindi, m/f, how they're related].
// Meanings and romanisation come from the dictionary (data.js, wordbank.js).
// Sources for the Hindi: family-words.md in the claude.ai project.
const FAMILY_WORDS = [
  { id: "close", title: "Close family", rels: [
    ["pati", "पति", "m", "husband"],
    ["patni", "पत्नी", "f", "wife"],
    ["maan", "माँ", "f", "mother"],
    ["pita", "पिता", "m", "father"],
    ["bhaiya", "भैया", "m", "older brother"],
    ["bhai", "भाई", "m", "brother"],
    ["didi", "दीदी", "f", "older sister"],
    ["behen", "बहन", "f", "sister"],
    ["beta", "बेटा", "m", "son"],
    ["beti", "बेटी", "f", "daughter"]
  ] },
  { id: "dad", title: "Dad’s side", rels: [
    ["dada", "दादा", "m", "dad’s father"],
    ["dadi", "दादी", "f", "dad’s mother"],
    ["taau", "ताऊ", "m", "dad’s older brother"],
    ["taai", "ताई", "f", "dad’s older brother’s wife"],
    ["chacha", "चाचा", "m", "dad’s younger brother"],
    ["chachi", "चाची", "f", "dad’s younger brother’s wife"],
    ["bua", "बुआ", "f", "dad’s sister"],
    ["phupha", "फूफा", "m", "dad’s sister’s husband"],
    ["pardada", "परदादा", "m", "great-grandfather, dad’s side"],
    ["pardadi", "परदादी", "f", "great-grandmother, dad’s side"]
  ] },
  { id: "mum", title: "Mum’s side", rels: [
    ["nana", "नाना", "m", "mum’s father"],
    ["nani", "नानी", "f", "mum’s mother"],
    ["mama", "मामा", "m", "mum’s brother"],
    ["mami", "मामी", "f", "mum’s brother’s wife"],
    ["mausi", "मौसी", "f", "mum’s sister"],
    ["mausa", "मौसा", "m", "mum’s sister’s husband"],
    ["parnana", "परनाना", "m", "great-grandfather, mum’s side"],
    ["parnani", "परनानी", "f", "great-grandmother, mum’s side"]
  ] },
  { id: "cousins", title: "Cousins", rels: [
    ["chachera", "चचेरा भाई", "m", "dad’s brother’s son"],
    ["chacheri", "चचेरी बहन", "f", "dad’s brother’s daughter"],
    ["phuphera", "फुफेरा भाई", "m", "dad’s sister’s son"],
    ["phupheri", "फुफेरी बहन", "f", "dad’s sister’s daughter"],
    ["mamera", "ममेरा भाई", "m", "mum’s brother’s son"],
    ["mameri", "ममेरी बहन", "f", "mum’s brother’s daughter"],
    ["mausera", "मौसेरा भाई", "m", "mum’s sister’s son"],
    ["mauseri", "मौसेरी बहन", "f", "mum’s sister’s daughter"]
  ] },
  { id: "sibs", title: "Brothers’ and sisters’ families", rels: [
    ["bhabhi", "भाभी", "f", "brother’s wife"],
    ["jija", "जीजा", "m", "older sister’s husband"],
    ["bhateeja", "भतीजा", "m", "brother’s son"],
    ["bhateeji", "भतीजी", "f", "brother’s daughter"],
    ["bhaanja", "भांजा", "m", "sister’s son"],
    ["bhaanji", "भांजी", "f", "sister’s daughter"],
    ["bahnoi", "बहनोई", "m", "younger sister’s husband"]
  ] },
  { id: "kids", title: "Children’s families", rels: [
    ["bahu", "बहू", "f", "son’s wife"],
    ["damad", "दामाद", "m", "daughter’s husband"],
    ["pota", "पोता", "m", "son’s son"],
    ["poti", "पोती", "f", "son’s daughter"],
    ["nati", "नाती", "m", "daughter’s son"],
    ["natin", "नातिन", "f", "daughter’s daughter"],
    ["samdhi", "समधी", "m", "child’s father-in-law"],
    ["samdhin", "समधिन", "f", "child’s mother-in-law"]
  ] },
  { id: "wife", title: "Wife’s side", rels: [
    ["sasur", "ससुर", "m", "wife’s father"],
    ["saas", "सास", "f", "wife’s mother"],
    ["saala", "साला", "m", "wife’s brother"],
    ["salhaj", "सलहज", "f", "wife’s brother’s wife"],
    ["saali", "साली", "f", "wife’s sister"],
    ["saadhu", "साढ़ू", "m", "wife’s sister’s husband"]
  ] },
  { id: "husb", title: "Husband’s side", rels: [
    ["sasur2", "ससुर", "m", "husband’s father"],
    ["saas2", "सास", "f", "husband’s mother"],
    ["jeth", "जेठ", "m", "husband’s older brother"],
    ["jethani", "जेठानी", "f", "husband’s older brother’s wife"],
    ["devar", "देवर", "m", "husband’s younger brother"],
    ["devrani", "देवरानी", "f", "husband’s younger brother’s wife"],
    ["nanad", "ननद", "f", "husband’s sister"],
    ["nandoi", "नंदोई", "m", "husband’s sister’s husband"]
  ] },
  { id: "step", title: "Step-family", rels: [
    ["smaan", "सौतेली माँ", "f", "stepmother"],
    ["spita", "सौतेले पिता", "m", "stepfather"],
    ["sbhai", "सौतेला भाई", "m", "stepbrother or half-brother"],
    ["sbehen", "सौतेली बहन", "f", "stepsister or half-sister"]
  ] }
];

const Family = {
  // Names to offer first. Only names the app already uses, and no relation:
  // working that out is the game.
  SUGGEST: ["Aji", "Uday", "Mihir"],

  // Married in, so shaded on the tree.
  MARRIED: ["taai", "chachi", "phupha", "mami", "mausa", "bhabhi", "jija", "bahnoi", "patni", "pati", "bahu", "damad", "salhaj", "saadhu", "jethani", "devrani", "nandoi"],

  // The trees. A slot is a list of keys: it shows whoever has been added, or an
  // empty spot for the first key. "?key" only shows once someone's there.
  // Each column is a couple (a, b) with their children under them.
  TREES: {
    dad: { title: "Dad’s side", great: ["?pardada", "?pardadi"], top: ["dada", "dadi"], cols: [
      { a: ["taau"], b: ["taai"], kids: [] },
      { a: ["pita", "?spita"], b: ["maan", "?smaan"], kids: ["you", "?bhaiya", "?bhai", "?didi", "?behen", "?sbhai", "?sbehen"] },
      { a: ["chacha"], b: ["chachi"], kids: ["chachera", "chacheri"] },
      { a: ["bua"], b: ["phupha"], kids: ["phuphera", "phupheri"] }] },
    mum: { title: "Mum’s side", great: ["?parnana", "?parnani"], top: ["nana", "nani"], cols: [
      { a: ["mama"], b: ["mami"], kids: ["mamera", "mameri"] },
      { a: ["maan", "?smaan"], b: ["pita", "?spita"], kids: ["you", "?bhaiya", "?bhai", "?didi", "?behen", "?sbhai", "?sbehen"] },
      { a: ["mausi"], b: ["mausa"], kids: ["mausera", "mauseri"] }] },
    mine: { title: "Mine", great: ["?spita", "?smaan"], top: ["maan", "pita"], cols: [
      { a: ["bhai|bhaiya", "?sbhai"], b: ["bhabhi"], kids: ["bhateeja", "bhateeji"] },
      { a: ["you"], b: ["patni|pati"], kids: ["beta", "?bahu", "?pota", "?poti", "beti", "?damad", "?nati", "?natin", "?samdhi", "?samdhin"] },
      { a: ["behen|didi", "?sbehen"], b: ["jija|bahnoi"], kids: ["bhaanja", "bhaanji"] }] },
    wife: { title: "Wife’s family", great: [], top: ["sasur", "saas"], cols: [
      { a: ["saala"], b: ["salhaj"], kids: [] }, { a: ["patni"], b: ["you"], kids: [] }, { a: ["saali"], b: ["saadhu"], kids: [] }] },
    husb: { title: "Husband’s family", great: [], top: ["sasur2", "saas2"], cols: [
      { a: ["pati"], b: ["you"], kids: [] }, { a: ["jeth"], b: ["jethani"], kids: [] }, { a: ["devar"], b: ["devrani"], kids: [] }, { a: ["nanad"], b: ["nandoi"], kids: [] }] }
  },

  // Both could be right, so they're never offered against each other.
  CLASH: [
    ["bhaiya", "bhai", "sbhai", "chachera", "phuphera", "mamera", "mausera"],
    ["didi", "behen", "sbehen", "chacheri", "phupheri", "mameri", "mauseri"],
    ["jija", "bahnoi"], ["bhabhi", "jethani"], ["maan", "smaan"], ["pita", "spita"],
    ["dada", "pardada"], ["dadi", "pardadi"], ["nana", "parnana"], ["nani", "parnani"]
  ],

  tab: null,    // which tree is showing
  law: null,    // wife | husb, inside In-laws
  adding: null, // {step: who | rel | word, name, group, rel, opts, picked, id}
  game: null,   // {qs, n, picked, score, missed, done, earned}

  rel(key) {
    for (const g of FAMILY_WORDS) for (const r of g.rels) if (r[0] === key) return { key, hi: r[1], sex: r[2], how: r[3], group: g.id };
    return null;
  },
  keys() { return FAMILY_WORDS.flatMap((g) => g.rels.map((r) => r[0])); },

  all() { return Store.state.family || (Store.state.family = {}); },
  // An unknown key (a newer version on another phone) is left alone, not shown.
  people(key) {
    return Object.values(this.all()).filter((p) => p && !p.deleted && this.rel(p.rel) && (!key || p.rel === key)).sort((a, b) => a.added - b.added);
  },
  has(key) { return this.people(key).length > 0; },
  clean(s, max) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, max || 24); },

  save(p) {
    const now = Date.now();
    const id = p.id || `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const old = this.all()[id] || { added: now };
    this.all()[id] = { id, name: this.clean(p.name), rel: p.rel, say: this.clean(p.say), added: old.added, t: now };
    Store.save();
    return id;
  },
  // Kept as a marker without the name, so the removal reaches his other phone.
  remove(id) { this.all()[id] = { id, deleted: true, t: Date.now() }; Store.save(); },

  // The keys a slot shows now.
  slot(s) {
    if (s[0] === "?") return this.has(s.slice(1)) ? [s.slice(1)] : [];
    const alts = s.split("|");
    const here = alts.filter((k) => k !== "you" && this.has(k));
    return here.length ? here : [alts[0]];
  },
  slots(list) { return list.flatMap((s) => this.slot(s)); },
  treeKeys(id) {
    const t = this.TREES[id];
    return [...t.great, ...t.top, ...t.cols.flatMap((c) => [...c.a, ...c.b, ...c.kids])].flatMap((s) => s.replace("?", "").split("|")).filter((k) => k !== "you");
  },
  treeOf(key) { return Object.keys(this.TREES).find((id) => this.treeKeys(id).includes(key)); },

  // Four words to choose from: same sex, his own group's words first, and
  // nothing that could also be right.
  options(key) {
    const a = this.rel(key);
    const cousins = FAMILY_WORDS.find((g) => g.id === "cousins").rels.map((r) => r[0]);
    const both = (k) => k === key || this.rel(k).hi === a.hi
      || (!(cousins.includes(k) && cousins.includes(key)) && this.CLASH.some((c) => c.includes(k) && c.includes(key)));
    const mine = this.keys().filter((k) => this.rel(k).group === a.group);
    const common = ["dad", "mum", "close"].flatMap((id) => FAMILY_WORDS.find((g) => g.id === id).rels.map((r) => r[0]));
    const out = [key];
    for (const k of [...Quiz.shuffle(mine), ...Quiz.shuffle(common)]) {
      if (out.length < 4 && this.rel(k).sex === a.sex && !both(k) && !out.some((o) => this.rel(o).hi === this.rel(k).hi)) out.push(k);
    }
    return Quiz.shuffle(out);
  },

  // ---- who's who ----

  MIN: 4, // fewer than this and there's no quiz (or samosa) in it

  playable() {
    const seen = new Set();
    return this.keys().filter((k) => { const hi = this.rel(k).hi; if (seen.has(hi) || !this.has(k)) return false; seen.add(hi); return true; });
  },

  // Tap them on the tree where it has enough people to choose from; otherwise pick the word.
  start() {
    const qs = Quiz.shuffle(this.playable()).slice(0, 5).map((key) => {
      const tree = this.treeOf(key);
      const people = new Set(this.treeKeys(tree).filter((k) => this.has(k)));
      return people.size >= 3 ? { key, tree } : { key, opts: this.options(key) };
    });
    if (qs.length < this.MIN) return false;
    this.game = { qs, n: 0, picked: null, score: 0, missed: [], done: false, earned: [] };
    return true;
  },

  // भाई is right for an older brother too, and people mix जीजा and बहनोई.
  accepts(want, got) {
    const wide = { bhai: ["bhaiya", "sbhai"], behen: ["didi", "sbehen"], jija: ["bahnoi"], bahnoi: ["jija"] };
    return this.rel(want).hi === this.rel(got).hi || (wide[want] || []).includes(got);
  },

  answer(key) {
    const g = this.game;
    if (!g || g.done || g.picked) return;
    const q = g.qs[g.n];
    g.picked = key;
    const right = this.accepts(q.key, key);
    const item = UI.lookup(this.rel(q.key).hi);
    if (right) g.score++; else g.missed.push(q.key);
    if (item) Store.answer(item, right);
  },

  next() {
    const g = this.game;
    g.picked = null;
    if (g.n < g.qs.length - 1) { g.n++; return; }
    g.done = true;
    g.earned = Rewards.quizFinished(g.qs.length);
  },

  // ---- buttons (data-act="family-…") ----

  act(name, el) {
    const A = this.adding;
    switch (name) {
      case "tab": this.tab = el.dataset.v; App.render(true); App.refocus(`[data-act="family-tab"][data-v="${this.tab}"]`); break;
      case "law": this.law = el.dataset.v; App.render(true); App.refocus(`[data-act="family-law"][data-v="${this.law}"]`); break;
      case "suggest": A.name = el.dataset.v; App.render(true); App.refocus("#family-name"); break;
      case "group":
        A.name = this.clean(A.name);
        if (!A.name) { UI.toast("Type their name first"); document.getElementById("family-name").focus(); break; }
        A.group = el.dataset.v; A.step = "rel"; App.render(); break;
      case "back": A.step = A.step === "word" ? "rel" : "who"; App.render(); break;
      case "rel": A.rel = el.dataset.v; A.opts = this.options(A.rel); A.picked = null; A.step = "word"; App.render(); break;
      case "word":
        if (A.picked) break;
        A.picked = el.dataset.v;
        A.id = this.save({ name: A.name, rel: A.rel });
        Speech.say(this.rel(A.rel).hi);
        App.render(true); App.refocus('[data-act="family-done"]'); // not the text box: its keyboard would cover the answer
        break;
      case "done": this.keepSay(); this.show(A.rel); this.adding = null; location.hash = "#family"; break;
      case "again": this.keepSay(); this.adding = null; App.render(); break;
      case "spot": this.openSpot(el.dataset.v); break;
      case "edit": this.openSpot(this.all()[el.dataset.v].rel, el.dataset.v); break;
      case "remove": {
        const p = this.all()[el.dataset.v];
        if (!confirm(`Take ${p.name} off the tree?`)) break;
        this.remove(p.id); UI.closeSheet(); UI.toast(`${p.name} taken off`); App.render(true); break;
      }
      case "save": {
        const nameEl = document.getElementById("spot-name");
        const p = { id: el.dataset.id || undefined, rel: el.dataset.v, name: this.clean(nameEl.value), say: document.getElementById("spot-say").value };
        if (!p.name) { UI.toast("Type their name first"); nameEl.focus(); break; }
        this.save(p); UI.closeSheet(); UI.toast(el.dataset.id ? "Saved" : `${p.name} is on the tree`); App.render(true); break;
      }
      case "play":
        if (this.start()) { if (location.hash === "#family/play") App.render(); else location.hash = "#family/play"; }
        break;
      case "pick": {
        this.answer(el.dataset.v);
        Speech.say(this.rel(this.game.qs[this.game.n].key).hi);
        App.render(true); App.refocus('[data-act="family-next"]'); break;
      }
      case "next": this.next(); App.render(); break;
    }
  },

  keepSay() {
    const el = document.getElementById("family-say");
    const p = this.adding && this.all()[this.adding.id];
    if (el && p && this.clean(el.value)) this.save(Object.assign({}, p, { say: el.value }));
  },

  // Open the tree that has this relation on it.
  show(key) {
    const id = this.treeOf(key);
    if (id === "wife" || id === "husb") { this.tab = "law"; this.law = id; } else this.tab = id;
  },

  wire() {
    const el = document.getElementById("family-name");
    if (el) el.addEventListener("input", () => { this.adding.name = el.value; });
  },

  // ---- screens ----

  back(href, label) { return `<a href="${href}" class="link-back">${UI.icon("back")} ${label}</a>`; },
  rom(key) { return Store.state.settings.roman ? (UI.lookup(this.rel(key).hi) || {}).rom || "" : ""; },

  // On both Family sections.
  card() {
    const n = this.people().length;
    return `<div class="panel panel--teal family-card">${this.art()}<h2>${n ? "Your family tree" : "Build your family tree"}</h2>
      <p>${n ? `${n} ${n === 1 ? "person" : "people"} so far.` : "Add your own family by name, and work out the Hindi word for each of them."}</p>
      ${n ? `<a class="btn btn--gold" href="#family">Open it</a>` : `<a class="btn btn--gold" href="#family/add">Start with one person</a><a class="small-link" href="#family">Look at the whole tree first</a>`}</div>`;
  },

  art() {
    return `<svg class="family-art" viewBox="0 0 320 104" aria-hidden="true"><path class="fa-line" d="M156 18H164M160 18V70M50 70V52H270V70"/><rect class="g-gold" x="104" y="4" width="52" height="28" rx="8"/><rect class="g-gold" x="164" y="4" width="52" height="28" rx="8"/><rect class="fa-gap" x="20" y="70" width="60" height="30" rx="8"/><rect class="g-rani" x="130" y="70" width="60" height="30" rx="8"/><rect class="fa-gap" x="240" y="70" width="60" height="30" rx="8"/></svg>`;
  },

  render(arg) {
    if (arg !== "add") this.adding = null;
    if (arg !== "play") this.game = null;
    if (arg === "add") return this.renderAdd();
    if (arg === "words") return this.renderWords();
    if (arg === "play") return this.renderGame();
    return this.renderTree();
  },

  renderTree() {
    if (!this.tab) { const first = this.people()[0]; if (first) this.show(first.rel); else this.tab = "dad"; }
    if (!this.law) this.law = this.has("pati") ? "husb" : "wife";
    const tab = (v, label, cur, act) => `<button type="button" class="seg-radio ${cur === v ? "is-on" : ""}" aria-pressed="${cur === v}" data-act="family-${act}" data-v="${v}">${label}</button>`;
    const n = this.playable().length;
    return `<section class="screen">
      <div class="topbar">${this.back("#section/family", "Family")}</div>
      <h1 class="page-title">${UI.esc(Store.state.name)}’s family</h1>
      <div class="segs segs--two segs--plain family-tabs">${tab("dad", "Dad’s", this.tab, "tab")}${tab("mum", "Mum’s", this.tab, "tab")}${tab("mine", "Mine", this.tab, "tab")}${tab("law", "In-laws", this.tab, "tab")}</div>
      ${this.tab === "law" ? `<div class="segs segs--two segs--plain">${tab("wife", "Wife’s family", this.law, "law")}${tab("husb", "Husband’s family", this.law, "law")}</div>` : ""}
      ${this.tree(this.tab === "law" ? this.law : this.tab)}
      <p class="muted small family-key"><span aria-hidden="true"></span>Married into the family</p>
      <div class="row"><a class="btn" href="#family/add">Add someone</a>${n >= this.MIN ? `<button type="button" class="btn btn--ghost" data-act="family-play">Play who’s who</button>` : ""}</div>
      ${n >= this.MIN ? "" : `<p class="muted small">Add ${this.MIN - n} more ${this.MIN - n === 1 ? "relation" : "relations"} to play who’s who.</p>`}
      <a class="small-link" href="#family/words">See every family word</a>
    </section>`;
  },

  // `play` shows names only, each one an answer.
  tree(id, play) {
    const t = this.TREES[id];
    const cards = (list) => this.slots(list).map((k) => this.spot(k, play)).join("");
    const pair = (list) => { const h = cards(list); return h ? `<div class="ft-pair">${h}</div>` : ""; };
    return `<div class="ft ft--${t.cols.length}">${pair(t.great)}${pair(t.top)}
      <div class="ft-cols">${t.cols.map((c) => {
        const kids = cards(c.kids);
        return `<div class="ft-col">${cards(c.a)}${cards(c.b)}${kids ? `<div class="ft-kids">${kids}</div>` : ""}</div>`;
      }).join("")}</div></div>`;
  },

  spot(key, play) {
    if (key === "you") return `<div class="ft-card ft-card--you">You</div>`;
    const r = this.rel(key);
    const names = this.people(key).map((p) => UI.esc(p.name)).join(", ");
    const cls = `ft-card ${names ? "" : "is-empty"} ${this.MARRIED.includes(key) ? "is-married" : ""}`;
    if (!play) return `<button type="button" class="${cls}" data-act="family-spot" data-v="${key}"><b lang="hi">${UI.esc(r.hi)}</b><small>${names || "+ Add"}</small></button>`;
    // Spots nobody's in keep the tree's shape without giving a word away.
    if (!names) return `<div class="${cls}" ${key === "pita" || key === "maan" ? "" : `aria-hidden="true"`}>${key === "pita" ? "Dad" : key === "maan" ? "Mum" : ""}</div>`;
    const g = this.game;
    const mark = !g.picked ? "" : this.accepts(g.qs[g.n].key, key) ? "is-right" : key === g.picked ? "is-wrong" : "";
    return `<button type="button" class="${cls} ${mark}" data-act="family-pick" data-v="${key}" ${g.picked ? "disabled" : ""}><span>${names}</span></button>`;
  },

  // Tapping a spot: the word, who's there, and a short form to add or change someone.
  openSpot(key, editId) {
    const r = this.rel(key);
    const edit = editId ? this.all()[editId] : null;
    const rom = this.rom(key);
    const item = UI.lookup(r.hi) || {};
    const note = item.topic === "More family" ? item.note : ""; // the lesson words' notes only repeat `how`
    const list = this.people(key).map((p) => `<div class="list-row"><span class="list-mid"><b>${UI.esc(p.name)}</b>${p.say ? `<br><small class="muted">You say “${UI.esc(p.say)}”</small>` : ""}</span>
      <button type="button" class="btn btn--sm btn--ghost" data-act="family-edit" data-v="${UI.esc(p.id)}">Change</button><button type="button" class="btn btn--sm btn--quiet" data-act="family-remove" data-v="${UI.esc(p.id)}">Remove</button></div>`).join("");
    UI.openSheet(`<div class="sheet-word">${UI.hi(r.hi)}</div>
      <p class="sheet-say">${rom ? `<b>${UI.esc(rom)}</b> · ` : ""}Your ${UI.esc(r.how)}${note && !note.includes(r.how) ? ` <small>(${UI.esc(note)})</small>` : ""}</p>
      ${list && !edit ? `<div class="list family-people">${list}</div>` : ""}
      <div class="stack family-form"><h3>${edit ? `Change ${UI.esc(edit.name)}` : list ? "Add another" : "Who’s this?"}</h3>
        <label>Name<input id="spot-name" maxlength="24" autocomplete="off" value="${edit ? UI.esc(edit.name) : ""}"></label>
        <label>What do you call them at home? (optional)<input id="spot-say" maxlength="24" autocomplete="off" value="${edit ? UI.esc(edit.say) : ""}"></label>
        <button type="button" class="btn" data-act="family-save" data-v="${key}" data-id="${edit ? UI.esc(edit.id) : ""}">${edit ? "Save" : "Add to the tree"}</button></div>`, r.how);
  },

  renderAdd() {
    if (!this.adding) this.adding = { step: "who", name: "" };
    const A = this.adding;
    const top = `<div class="topbar">${this.back("#family", "Family tree")}${A.step === "who" || A.picked ? "" : `<button type="button" class="btn btn--sm btn--quiet" data-act="family-back">Go back a step</button>`}</div>`;
    if (A.step === "who") {
      const names = this.people().map((p) => p.name.toLowerCase());
      const ideas = this.SUGGEST.filter((n) => !names.includes(n.toLowerCase()) && n !== Store.state.name);
      return `<section class="screen">${top}<h1 class="page-title">Who’s next?</h1>
        <label>Their name<input id="family-name" maxlength="24" autocomplete="off" value="${UI.esc(A.name)}"></label>
        ${ideas.length ? `<div class="chips">${ideas.map((n) => `<button type="button" class="chip" data-act="family-suggest" data-v="${UI.esc(n)}">${UI.esc(n)}</button>`).join("")}</div>` : ""}
        <h2 class="h-section">Where do they fit in?</h2>
        <div class="opts">${FAMILY_WORDS.map((g) => `<button type="button" class="opt family-opt" data-act="family-group" data-v="${g.id}">${g.title}</button>`).join("")}</div></section>`;
    }
    if (A.step === "rel") {
      const g = FAMILY_WORDS.find((x) => x.id === A.group);
      return `<section class="screen">${top}<h1 class="page-title">${UI.esc(A.name)} is my…</h1><p class="muted">${g.title}</p>
        <div class="opts">${g.rels.map((r) => `<button type="button" class="opt family-opt" data-act="family-rel" data-v="${r[0]}">${UI.esc(r[3])}</button>`).join("")}</div></section>`;
    }
    const r = this.rel(A.rel);
    return `<section class="screen">${top}<h1 class="page-title">So what’s the word?</h1>
      <div class="panel"><p>${UI.esc(A.name)} is your <b>${UI.esc(r.how)}</b>.</p></div>
      ${this.optionsHtml(A.opts, A.rel, A.picked, "word")}
      ${A.picked ? `${this.feedback(A.rel, A.picked)}
        <label>What do you call them at home? (optional)<input id="family-say" maxlength="24" autocomplete="off"></label>
        <div class="row row--stack"><button type="button" class="btn" data-act="family-done">See ${UI.esc(A.name)} on the tree</button><button type="button" class="btn btn--ghost" data-act="family-again">Add someone else</button></div>` : ""}</section>`;
  },

  optionsHtml(opts, want, picked, act) {
    return `<div class="opts">${opts.map((k) => {
      const mark = !picked ? "" : k === want ? "is-right" : k === picked ? "is-wrong" : "";
      const rom = this.rom(k);
      return `<button type="button" class="opt ${mark}" data-act="family-${act}" data-v="${k}" ${picked ? "disabled" : ""}><span class="opt-hi" lang="hi">${UI.esc(this.rel(k).hi)}</span>${rom ? `<small>${UI.esc(rom)}</small>` : ""}</button>`;
    }).join("")}</div>`;
  },

  // Says what the wrong one means too: that's usually the useful bit.
  feedback(want, got) {
    const w = this.rel(want), g = this.rel(got);
    const right = this.accepts(want, got);
    return `<div class="panel" role="status"><p><b>${right ? "That’s it." : `Not that one. ${UI.hi(g.hi)} is ${UI.esc(g.how)}.`}</b></p>
      <p>${UI.hi(w.hi)} is ${UI.esc(w.how)}.</p></div>`;
  },

  renderGame() {
    if (!this.game && !this.start()) {
      return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}</div><div class="panel stack"><p>Add at least ${this.MIN} different relations first, then come back and play.</p><a class="btn" href="#family/add">Add someone</a></div></section>`;
    }
    const g = this.game;
    if (g.done) {
      return `<section class="screen center"><p class="muted">Who’s who</p><div class="score">${g.score}/${g.qs.length}</div>
        ${g.earned.length ? `<a href="#treats" class="earned">${UI.snack("samosa", 40)}<span>+1 samosa for your tiffin</span></a>` : ""}
        ${g.missed.length ? `<div class="list">${g.missed.map((k) => `<div class="list-row">${UI.hi(this.rel(k).hi, "list-hi")}<span class="list-mid">${UI.esc(this.people(k).map((p) => p.name).join(", "))}<br><small class="muted">${UI.esc(this.rel(k).how)}</small></span></div>`).join("")}</div>` : ""}
        <div class="row row--stack"><button type="button" class="btn" data-act="family-play">Play again</button><a class="btn btn--ghost" href="#family">Back to the tree</a></div></section>`;
    }
    const q = g.qs[g.n];
    const r = this.rel(q.key);
    const who = UI.esc(this.people(q.key)[0] ? this.people(q.key)[0].name : "");
    const rom = this.rom(q.key);
    const after = !g.picked ? "" : `${this.feedback(q.key, g.picked)}<button type="button" class="btn btn--wide" data-act="family-next">${g.n < g.qs.length - 1 ? "Next" : "See how it went"}</button>`;
    return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}<span class="muted">${g.n + 1} of ${g.qs.length}</span></div>
      ${q.opts ? `<h1 class="page-title">${who} is your…</h1>${this.optionsHtml(q.opts, q.key, g.picked, "pick")}`
        : `<h1 class="page-title">Tap your <span class="family-ask" lang="hi">${UI.esc(r.hi)}</span></h1>${rom ? `<p class="muted">${UI.esc(rom)}</p>` : ""}${this.tree(q.tree, true)}${g.picked ? "" : `<p class="muted center">Only names this time. Yellow means married in.</p>`}`}
      ${after}</section>`;
  },

  renderWords() {
    const total = new Set(this.keys().map((k) => this.rel(k).hi)).size;
    return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}</div>
      <h1 class="page-title">All ${total} family words</h1>
      ${FAMILY_WORDS.map((g) => `<h2 class="h-section">${g.title}</h2><div class="list">${g.rels.map(([k, hi, , how]) => {
        const names = this.people(k).map((p) => UI.esc(p.name)).join(", ");
        const st = Store.status(hi);
        const rom = this.rom(k);
        return `<div class="list-row">${UI.hi(hi, "list-hi")}<span class="list-mid">${UI.esc(how)}${rom ? `<br><small class="muted">${UI.esc(rom)}</small>` : ""}${names ? `<br><small class="muted">${names}</small>` : ""}</span>${st ? `<span class="pill pill--${st}">${st === "known" ? "Known" : "Learning"}</span>` : ""}</div>`;
      }).join("")}</div>`).join("")}</section>`;
  }
};

if (typeof module !== "undefined") module.exports = { Family, FAMILY_WORDS };
