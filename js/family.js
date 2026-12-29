// The family tree (Rohan's idea, Dec 2026): he adds his own family by name,
// works out the Hindi word for each of them, sees them on a tree, then plays
// "who's who". Opens from the Family sections at #family.
//
// Names live in Store.state.family, so they sync to his own account and are
// never in this public repo. A person is {id, name, rel, say, added, t}; `rel`
// is a key below and `say` is what he calls them at home ("Aji").
//
// Anyone can have their own family too, as far out as he likes: someone added
// from a person's page also has `of` (that person's id) and `link` (wife, son,
// brother…). If that makes them a relation with its own spot (बुआ's son), they
// get a `rel` as usual. If not (a cousin's wife), `rel` is empty, `sex` is kept,
// and `as` is the key of the word Hindi borrows for them, if we've checked one.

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

  // ---- how people's families join up ----

  // Couples, husband first.
  COUPLES: [["pardada", "pardadi"], ["parnana", "parnani"], ["dada", "dadi"], ["nana", "nani"], ["pita", "maan"], ["taau", "taai"], ["chacha", "chachi"], ["phupha", "bua"],
    ["mama", "mami"], ["mausa", "mausi"], ["bhaiya", "bhabhi"], ["bhai", "bhabhi"], ["jija", "didi"], ["jija", "behen"], ["bahnoi", "behen"], ["beta", "bahu"], ["damad", "beti"],
    ["sasur", "saas"], ["sasur2", "saas2"], ["saala", "salhaj"], ["saadhu", "saali"], ["jeth", "jethani"], ["devar", "devrani"], ["nandoi", "nanad"], ["samdhi", "samdhin"]],
  // [parents, sons, daughters]
  CHILDREN: [
    [["dada", "dadi"], ["pita", "taau", "chacha"], ["bua"]], [["nana", "nani"], ["mama"], ["maan", "mausi"]],
    [["pita", "maan"], ["bhaiya", "bhai"], ["didi", "behen"]],
    [["taau", "taai", "chacha", "chachi"], ["chachera"], ["chacheri"]], [["bua", "phupha"], ["phuphera"], ["phupheri"]],
    [["mama", "mami"], ["mamera"], ["mameri"]], [["mausi", "mausa"], ["mausera"], ["mauseri"]],
    [["bhaiya", "bhai", "bhabhi"], ["bhateeja"], ["bhateeji"]], [["didi", "behen", "jija", "bahnoi"], ["bhaanja"], ["bhaanji"]],
    [["patni", "pati"], ["beta"], ["beti"]], [["beta", "bahu"], ["pota"], ["poti"]], [["beti", "damad"], ["nati"], ["natin"]],
    [["sasur", "saas"], ["saala"], ["patni", "saali"]], [["sasur2", "saas2"], ["pati", "jeth", "devar"], ["nanad"]]
  ],
  // [who, their brothers, their sisters]
  SIBLINGS: [
    [["pita", "taau", "chacha", "bua"], ["taau", "chacha"], ["bua"]], [["maan", "mama", "mausi"], ["mama"], ["mausi"]],
    [["bhaiya", "bhai", "didi", "behen"], ["bhaiya", "bhai"], ["didi", "behen"]],
    [["chachera", "chacheri"], ["chachera"], ["chacheri"]], [["phuphera", "phupheri"], ["phuphera"], ["phupheri"]],
    [["mamera", "mameri"], ["mamera"], ["mameri"]], [["mausera", "mauseri"], ["mausera"], ["mauseri"]],
    [["bhateeja", "bhateeji"], ["bhateeja"], ["bhateeji"]], [["bhaanja", "bhaanji"], ["bhaanja"], ["bhaanji"]],
    [["beta", "beti"], ["beta"], ["beti"]], [["pota", "poti"], ["pota"], ["poti"]], [["nati", "natin"], ["nati"], ["natin"]],
    [["patni", "saala", "saali"], ["saala"], ["saali"]], [["pati", "jeth", "devar", "nanad"], ["jeth", "devar"], ["nanad"]]
  ],
  // Words borrowed for people further out, and why. Only ones with a source
  // (family-words.md): cousins count as brothers and sisters, and great-aunts
  // and great-uncles get the grandparents' words.
  COUSIN_WHY: "Cousins count as brothers and sisters, so their families get the same words.",
  GRAND_WHY: "Great-aunts and great-uncles get the same words as grandparents.",
  BOYS: ["chachera", "phuphera", "mamera", "mausera"],
  GIRLS: ["chacheri", "phupheri", "mameri", "mauseri"],

  LINKS: {
    partner: [["wife", "f", "wife"], ["husband", "m", "husband"]],
    child: [["son", "m", "son"], ["daughter", "f", "daughter"]],
    sibling: [["brother", "m", "brother"], ["sister", "f", "sister"]],
    cousin: [["cousin-m", "m", "cousin (him)"], ["cousin-f", "f", "cousin (her)"]]
  },
  linkInfo(link) {
    for (const [kind, list] of Object.entries(this.LINKS)) { const l = list.find((x) => x[0] === link); if (l) return { kind, sex: l[1], label: l[2].replace(/ \(.*/, "") }; }
    return { kind: "", sex: "m", label: "relative" };
  },

  // Who a new `link` of person p would be to Rohan: [{rel}] for a relation with
  // its own spot (two when it depends on age), [{as, why}] for a borrowed word,
  // or [] when there's no word we've checked.
  derive(p, link) {
    const { kind, sex } = this.linkInfo(link);
    const boy = sex === "m";
    const rels = (list) => (list || []).map((rel) => ({ rel }));
    const k = p.rel;
    const from = p.of && this.get(p.of);
    if (!k) {
      // Further out, go through whoever they were added from: a cousin's wife's
      // son is the cousin's son.
      const l = this.linkInfo(p.link).kind;
      if (from && kind === "child" && l === "partner") return this.derive(from, link);
      if (from && kind === "sibling" && l === "child") return this.derive(from, link);
      if (from && kind === "sibling" && l === "sibling") return this.derive(from, link);
      if (kind === "partner" && l === "sibling" && ["dada", "dadi", "nana", "nani"].includes(p.as)) {
        return [{ as: p.as[0] === "d" ? (boy ? "dada" : "dadi") : (boy ? "nana" : "nani"), why: this.GRAND_WHY }];
      }
      return [];
    }
    if (kind === "partner") {
      if (this.sexOf(p) === sex) return [];
      if (this.BOYS.includes(k)) return [{ as: "bhabhi", why: this.COUSIN_WHY }];
      if (this.GIRLS.includes(k)) return [{ as: "jija", why: this.COUSIN_WHY }];
      return rels(this.COUPLES.filter((c) => c[boy ? 1 : 0] === k).map((c) => c[boy ? 0 : 1]));
    }
    if (kind === "child") {
      if (this.BOYS.includes(k)) return [{ as: boy ? "bhateeja" : "bhateeji", why: this.COUSIN_WHY }];
      if (this.GIRLS.includes(k)) return [{ as: boy ? "bhaanja" : "bhaanji", why: this.COUSIN_WHY }];
      const c = this.CHILDREN.find((x) => x[0].includes(k));
      // There's only one Dad to offer.
      return rels(c && c[boy ? 1 : 2].filter((x) => !(["pita", "maan", "patni", "pati"].includes(x) && this.has(x))));
    }
    if (kind === "sibling") {
      if (["dada", "dadi"].includes(k)) return [{ as: boy ? "dada" : "dadi", why: this.GRAND_WHY }];
      if (["nana", "nani"].includes(k)) return [{ as: boy ? "nana" : "nani", why: this.GRAND_WHY }];
      const c = this.SIBLINGS.find((x) => x[0].includes(k));
      return rels(c && c[boy ? 1 : 2]);
    }
    // A brother's or sister's cousins are his own cousins.
    return ["bhaiya", "bhai", "didi", "behen"].includes(k) ? rels(boy ? this.BOYS : this.GIRLS) : [];
  },

  get(id) { const p = this.all()[id]; return p && !p.deleted ? p : null; },
  sexOf(p) { const r = this.rel(p.rel); return r ? r.sex : p.sex || "m"; },
  key(p) { return p.rel || p.as || ""; }, // whose word they get, if any
  // "dad’s sister’s husband", or "Nikhil’s wife" for people further out.
  how(p) {
    const r = this.rel(p.rel);
    if (r) return r.how;
    const from = this.get(p.of);
    return `${from ? from.name : "someone"}’s ${this.linkInfo(p.link).label}`;
  },
  // Everyone, including people with no spot of their own on the main trees.
  everyone() {
    return Object.values(this.all()).filter((p) => p && !p.deleted && (p.rel ? this.rel(p.rel) : p.of)).sort((a, b) => a.added - b.added);
  },
  // How many people branch off this one with no spot of their own.
  beyond(id) {
    const near = this.everyone().filter((p) => !p.rel && p.of === id);
    return near.reduce((n, p) => n + 1 + this.beyond(p.id), 0);
  },

  // Someone's own family: from links, and from what the relations already say
  // (बुआ and फूफा are a couple) when that can only mean one person. `you` marks
  // where Rohan himself belongs.
  kin(p) {
    const all = this.everyone();
    const isLink = (q, kind) => q.of && this.linkInfo(q.link).kind === kind;
    const add = (list, q) => { if (q && q.id !== p.id && !list.includes(q)) list.push(q); };
    const partnersOf = (x) => {
      const out = [];
      all.forEach((q) => { if (q.of === x.id && isLink(q, "partner")) out.push(q); });
      if (isLink(x, "partner") && this.get(x.of)) out.push(this.get(x.of));
      if (!out.length && x.rel) {
        const keys = this.COUPLES.flatMap((c) => (c[0] === x.rel ? [c[1]] : c[1] === x.rel ? [c[0]] : []));
        const free = (q) => !all.some((z) => isLink(z, "partner") && (z.of === q.id || z.id === q.id));
        const them = all.filter((q) => keys.includes(q.rel) && free(q));
        const rivals = them.length ? all.filter((q) => q.id !== x.id && free(q) && this.COUPLES.some((c) => c.includes(q.rel) && c.includes(them[0].rel) && q.rel !== them[0].rel)) : [];
        if (them.length === 1 && !rivals.length) out.push(them[0]);
      }
      return out;
    };
    const parentsOf = (x, seen = []) => {
      if (seen.includes(x.id)) return [];
      if (isLink(x, "child") && this.get(x.of)) { const a = this.get(x.of); return [a, ...partnersOf(a).filter((q) => q.id !== x.id)]; }
      if (isLink(x, "sibling") && this.get(x.of)) return parentsOf(this.get(x.of), seen.concat(x.id));
      if (!x.rel) return [];
      const could = all.filter((q) => this.CHILDREN.some((c) => c[0].includes(q.rel) && (c[1].includes(x.rel) || c[2].includes(x.rel))));
      if (!could.length) return [];
      const couple = [could[0], ...partnersOf(could[0])];
      return could.every((q) => couple.includes(q)) ? couple : [];
    };
    const partners = partnersOf(p).filter((q) => q.id !== p.id);
    const parents = parentsOf(p);
    const unit = [p, ...partners].map((q) => q.id);
    const kids = [], siblings = [], cousins = [];
    all.forEach((q) => { if (q.id !== p.id && parentsOf(q).some((x) => unit.includes(x.id))) add(kids, q); });
    const up = parents.map((q) => q.id);
    const own = this.SIBLINGS.filter((c) => ["pita", "maan", "bhaiya", "patni", "pati"].includes(c[0][0])).find((c) => c[0].includes(p.rel));
    all.forEach((q) => {
      if (q.id === p.id) return;
      if ((q.of === p.id && isLink(q, "sibling")) || (p.of === q.id && isLink(p, "sibling"))
        || (up.length && parentsOf(q).some((x) => up.includes(x.id))) || (own && own[0].includes(q.rel))) add(siblings, q);
      if ((q.of === p.id && isLink(q, "cousin")) || (p.of === q.id && isLink(p, "cousin"))) add(cousins, q);
    });
    // Brothers and sisters of the same person are each other's too.
    for (let i = 0; i < siblings.length; i++) {
      const b = siblings[i];
      all.forEach((q) => { if ((q.of === b.id && isLink(q, "sibling")) || (b.of === q.id && isLink(b, "sibling"))) add(siblings, q); });
    }
    const you = ["pita", "maan"].includes(p.rel) ? "kids" : ["patni", "pati"].includes(p.rel) ? "partners" : ["beta", "beti"].includes(p.rel) ? "parents" : ["bhaiya", "bhai", "didi", "behen", "sbhai", "sbehen"].includes(p.rel) ? "siblings" : "";
    return { parents, partners, kids, siblings, cousins, you };
  },

  // ---- sentences about someone, in Hindi ----

  FACTS: 10, // each; the whole state uploads on every save
  // Prompts, not Hindi: writing it is the point.
  IDEAS: ["Where do they live?", "What do they do?", "What do they like?", "What are they like?"],
  fact: null, // the one being written: {pid, id, text, busy, res, error}

  facts(p) { return Array.isArray(p.facts) ? p.facts : []; },

  // f: {id?, hi, en?}. An id changes that one.
  saveFact(pid, f) {
    const p = this.get(pid);
    const hi = this.clean(f.hi, 200);
    if (!p || !hi) return false;
    const list = this.facts(p).slice();
    const at = list.findIndex((x) => x.id === f.id);
    const row = { id: at >= 0 ? f.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 5), hi, en: this.clean(f.en, 200) };
    if (at >= 0) list[at] = row; else if (list.length < this.FACTS) list.push(row); else return false;
    Store.practised(Date.now());
    this.save(Object.assign({}, p, { facts: list }));
    return true;
  },
  removeFact(pid, id) {
    const p = this.get(pid);
    if (p) this.save(Object.assign({}, p, { facts: this.facts(p).filter((x) => x.id !== id) }));
  },

  // The tutor's `chat` action already checks a sentence and turns English
  // letters into Devanagari, so this borrows it and leaves its reply unused.
  // It's told how they're related (for he/she endings), not their name.
  async checkFact() {
    const F = this.fact;
    const p = this.get(F.pid);
    F.busy = true; F.res = null; F.error = "";
    this.openFact();
    try {
      const sex = this.sexOf(p) === "f" ? "a woman" : "a man";
      const how = p.rel ? this.rel(p.rel).how : `${this.linkInfo(p.link).label} of a relative`;
      const out = await AI.call("chat", {
        scenario: { title: "Talking about family", partner: "a friend", persona: "", setup: `Rohan is telling a friend one thing about a relative (${sex}: ${how}). He may write in Hindi, in Hindi with English letters, or in English. Keep his meaning, and don't add anything to it.` },
        messages: [{ from: "me", hi: F.text }]
      });
      const c = out.correction || {};
      const better = this.clean(c.better_hi, 200);
      F.res = c.kind && c.kind !== "none" && better ? { kind: c.kind, hi: better, rom: String(c.better_rom || ""), en: this.clean(c.better_en, 200), why: String(c.explanation || "") } : { kind: "none" };
    } catch (e) { F.error = e.message; }
    F.busy = false;
    // He may have closed the sheet, or started another, while it was thinking.
    if (this.fact === F && !document.getElementById("sheet").hidden && document.getElementById("fact-text")) this.openFact();
  },

  openFact() {
    const F = this.fact;
    const p = this.get(F.pid);
    const r = F.res;
    const can = AI.available();
    const btn = (act, label, cls) => `<button type="button" class="btn ${cls || ""}" data-act="family-fact-${act}">${label}</button>`;
    let foot = `<div class="row row--stack">${can ? btn("check", "Check it with the tutor") : ""}${btn("save", can ? "Save without checking" : "Save", can ? "btn--ghost" : "")}</div>${can ? "" : `<p class="muted small">Sign in (Settings) and the tutor can check it for you.</p>`}`;
    if (F.busy) foot = `<p class="muted" role="status">The tutor’s having a look…</p>`;
    else if (r && r.kind === "none") foot = `<div class="panel" role="status"><p><b>That reads fine.</b></p></div>${btn("save", "Save")}`;
    else if (r) {
      foot = `<div class="panel stack" role="status"><p><b>${r.kind === "script" ? "In Devanagari" : "Nearly. Try this"}</b></p><p class="fact-hi" lang="hi">${UI.esc(r.hi)}</p>
        ${r.rom && (Store.state.settings.roman || r.kind === "script") ? `<p class="muted">${UI.esc(r.rom)}</p>` : ""}${r.en ? `<p class="muted">${UI.esc(r.en)}</p>` : ""}${r.why ? `<p>${UI.esc(r.why)}</p>` : ""}</div>
        <div class="row row--stack">${btn("use", "Use this one")}${btn("save", "Keep mine", "btn--ghost")}</div>`;
    }
    UI.openSheet(`<div class="stack family-form"><h2 class="sheet-title">About ${UI.esc(p.name)}</h2>
      <label>One thing about them, in Hindi<textarea id="fact-text" rows="2" maxlength="200" lang="hi" ${F.busy ? "disabled" : ""}>${UI.esc(F.text)}</textarea></label>
      ${r || F.busy ? "" : `<p class="muted small">${can ? "English letters are fine too. " : ""}Some ideas: ${this.IDEAS.join(" ")}</p>`}
      ${F.error ? `<p class="error" role="alert">${UI.esc(F.error)}</p>` : ""}${foot}</div>`, `About ${p.name}`);
    const box = document.getElementById("fact-text");
    // Changing it means the tutor's answer is about something else.
    box.addEventListener("input", () => { F.text = box.value; if (F.res) { F.res = null; const at = box.selectionStart; this.openFact(); const b = document.getElementById("fact-text"); b.focus(); b.setSelectionRange(at, at); } });
  },

  factsHtml(p) {
    const rows = this.facts(p).map((f) => `<div class="list-row"><span class="list-mid">${/[\u0900-\u097F]/.test(f.hi) ? UI.hi(f.hi, "fact-hi") : `<span class="fact-hi">${UI.esc(f.hi)}</span>`}${f.en ? `<br><small class="muted">${UI.esc(f.en)}</small>` : ""}</span>
      <button type="button" class="btn btn--sm btn--quiet" data-act="family-fact-edit" data-id="${UI.esc(p.id)}" data-v="${UI.esc(f.id)}">Change</button></div>`).join("");
    const full = this.facts(p).length >= this.FACTS;
    return `<h2 class="h-section">About ${UI.esc(p.name)}</h2>${rows ? `<div class="list family-people">${rows}</div>` : ""}
      ${full ? "" : `<button type="button" class="btn btn--ghost" data-act="family-fact-new" data-id="${UI.esc(p.id)}">${rows ? "Add another sentence" : "Write a sentence in Hindi"}</button>`}`;
  },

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
    const now2 = { id, name: this.clean(p.name), rel: p.rel || "", say: this.clean(p.say), added: old.added, t: now };
    for (const k of ["of", "link", "sex", "as", "facts"]) { const v = k in p ? p[k] : old[k]; if (v) now2[k] = v; }
    this.all()[id] = now2;
    Store.save();
    return id;
  },
  // Kept as a marker without the name, so the removal reaches his other phone.
  // People who were only on the tree through them go too; anyone with their own
  // spot stays, just no longer joined to them.
  remove(id) {
    const now = Date.now();
    this.all()[id] = { id, deleted: true, t: now };
    for (const q of Object.values(this.all())) {
      if (q.deleted || q.of !== id) continue;
      if (!q.rel) this.remove(q.id);
      else { const { of, link, ...rest } = q; this.all()[q.id] = Object.assign(rest, { t: now }); }
    }
    Store.save();
  },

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

  // Relations with someone in them, plus each person further out with a borrowed word.
  playable() {
    const seen = new Set();
    const spots = this.keys().filter((k) => { const hi = this.rel(k).hi; if (seen.has(hi) || !this.has(k)) return false; seen.add(hi); return true; });
    return [...spots.map((key) => ({ key })), ...this.everyone().filter((p) => !p.rel && this.rel(p.as)).map((p) => ({ key: p.as, pid: p.id }))];
  },

  // Tap them on the tree where it has enough people to choose from; otherwise pick the word.
  start() {
    const qs = Quiz.shuffle(this.playable()).slice(0, 5).map(({ key, pid }) => {
      if (pid) return { key, pid, opts: this.options(key) };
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
    if (right) g.score++; else g.missed.push(q);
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
      case "rel": A.rel = el.dataset.v; A.key = A.rel; A.opts = this.options(A.key); A.picked = null; A.step = "word"; App.render(); break;
      case "kin": this.openLink(el.dataset.id, el.dataset.v); break;
      case "link": {
        const nameEl = document.getElementById("link-name");
        const name = this.clean(nameEl.value);
        if (!name) { UI.toast("Type their name first"); nameEl.focus(); break; }
        this.addLink(this.get(el.dataset.id), el.dataset.v, name);
        break;
      }
      case "home": { const of = A.of; this.keepSay(); this.adding = null; location.hash = "#family/" + of; break; }
      case "word":
        if (A.picked) break;
        A.picked = el.dataset.v;
        A.id = this.save(Object.assign({ name: A.name, rel: A.rel }, A.of ? { of: A.of, link: A.link, sex: A.sex, as: A.as } : {}));
        Speech.say(this.rel(A.key).hi);
        App.render(true); App.refocus(`[data-act="family-${A.of ? "home" : "done"}"]`); // not the text box: its keyboard would cover the answer
        break;
      case "done": this.keepSay(); if (A.rel) this.show(A.rel); this.adding = null; location.hash = "#family"; break;
      case "again": this.keepSay(); this.adding = null; App.render(); break;
      case "zoom": FamilyMap.big = !FamilyMap.big; App.render(true); FamilyMap.centre(); App.refocus('[data-act="family-zoom"]'); break;
      case "fact-new":
        // Closed by accident? His half-written sentence is still there.
        if (!(this.fact && this.fact.pid === el.dataset.id && !this.fact.id)) this.fact = { pid: el.dataset.id, id: "", text: "", busy: false, res: null, error: "" };
        this.openFact(); break;
      case "fact-edit": {
        const f = this.facts(this.get(el.dataset.id)).find((x) => x.id === el.dataset.v);
        UI.openSheet(`<div class="stack family-form"><h2 class="sheet-title">Change this sentence</h2><p class="fact-hi">${UI.esc(f.hi)}</p><div class="row row--stack"><button type="button" class="btn" data-act="family-fact-rewrite" data-id="${UI.esc(el.dataset.id)}" data-v="${UI.esc(f.id)}">Rewrite it</button><button type="button" class="btn btn--quiet" data-act="family-fact-remove" data-id="${UI.esc(el.dataset.id)}" data-v="${UI.esc(f.id)}">Remove it</button></div></div>`, "Change this sentence");
        break;
      }
      case "fact-rewrite": {
        const f = this.facts(this.get(el.dataset.id)).find((x) => x.id === el.dataset.v);
        this.fact = { pid: el.dataset.id, id: f.id, text: f.hi, busy: false, res: null, error: "" }; this.openFact(); break;
      }
      case "fact-remove": this.removeFact(el.dataset.id, el.dataset.v); UI.closeSheet(); UI.toast("Removed"); App.render(true); break;
      case "fact-check": case "fact-save": case "fact-use": {
        const F = this.fact;
        F.text = this.clean(document.getElementById("fact-text").value, 200);
        if (!F.text) { UI.toast("Write something first"); document.getElementById("fact-text").focus(); break; }
        if (name === "fact-check") { this.checkFact(); break; }
        const old = this.facts(this.get(F.pid)).find((x) => x.id === F.id);
        const use = name === "fact-use" && F.res;
        this.saveFact(F.pid, use ? { id: F.id, hi: F.res.hi, en: F.res.en } : { id: F.id, hi: F.text, en: old && old.hi === F.text ? old.en : "" });
        this.fact = null; UI.closeSheet(); UI.toast("Saved");
        // Written from the tree: show it where it now lives.
        if (location.hash === "#family/" + F.pid) App.render(true); else location.hash = "#family/" + F.pid;
        break;
      }
      case "spot": this.openSpot(el.dataset.v); break;
      case "edit": this.openEdit(el.dataset.v); break;
      case "remove": {
        const p = this.all()[el.dataset.v];
        const more = this.beyond(p.id);
        if (!confirm(`Take ${p.name} off the tree?${more ? ` The ${more === 1 ? "person" : `${more} people`} added through them will go too.` : ""}`)) break;
        this.remove(p.id); UI.closeSheet(); UI.toast(`${p.name} taken off`);
        if (p.of && this.get(p.of)) location.hash = "#family/" + p.of; else location.hash = "#family";
        break;
      }
      case "save": {
        const nameEl = document.getElementById("spot-name");
        const old = this.get(el.dataset.id);
        const p = { id: old ? old.id : undefined, rel: old ? old.rel : el.dataset.v, name: this.clean(nameEl.value), say: document.getElementById("spot-say").value };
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

  // Someone new, joined to person `from`. Straight on if there's no Hindi word
  // for them; otherwise he works the word out first.
  addLink(from, link, name) {
    const { sex } = this.linkInfo(link);
    const could = this.derive(from, link);
    const base = { of: from.id, link, sex };
    UI.closeSheet();
    if (!could.length) {
      this.save(Object.assign({ name, rel: "" }, base));
      UI.toast(`${name} is on the tree`); App.render(true); return;
    }
    const one = could.length === 1 ? could[0] : null;
    const key = one ? one.rel || one.as : "";
    this.adding = Object.assign({ name, choices: one ? null : could.map((c) => c.rel), step: one ? "word" : "rel", rel: (one && one.rel) || "", as: (one && one.as) || "", key, opts: one ? this.options(key) : null, picked: null }, base);
    location.hash = "#family/add";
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
    FamilyMap.wire();
    const el = document.getElementById("family-name");
    if (el) el.addEventListener("input", () => { this.adding.name = el.value; });
  },

  // ---- screens ----

  back(href, label) { return `<a href="${href}" class="link-back">${UI.icon("back")} ${label}</a>`; },
  rom(key) { return Store.state.settings.roman ? (UI.lookup(this.rel(key).hi) || {}).rom || "" : ""; },

  // On both Family sections.
  card() {
    const n = this.everyone().length;
    return `<div class="panel panel--teal family-card">${this.art()}<h2>${n ? "Your family tree" : "Build your family tree"}</h2>
      <p>${n ? `${n} ${n === 1 ? "person" : "people"} so far.` : "Add your own family by name, and work out the Hindi word for each of them."}</p>
      ${n ? `<a class="btn btn--gold" href="#family">Open it</a>` : `<a class="btn btn--gold" href="#family/add">Start with one person</a><a class="small-link" href="#family">Look at the whole tree first</a>`}</div>`;
  },

  // On Home: one line, so it doesn't add to the clutter.
  homeCard() {
    const n = this.everyone().length;
    return `<a class="panel carry-on family-home" href="#family"><svg viewBox="0 0 48 40" aria-hidden="true"><path class="fa-tie" d="M14 9H34M24 9V20M10 31V20H38V31"/><circle class="g-gold" cx="14" cy="9" r="7"/><circle class="g-gold" cx="34" cy="9" r="7"/><circle class="g-rani" cx="10" cy="31" r="7"/><circle class="fa-spare" cx="38" cy="31" r="6"/></svg>
      <span class="family-home-mid"><b>Your family tree</b><span class="muted small">${n ? `${n} ${n === 1 ? "person" : "people"} so far` : "Add your family and learn what to call them"}</span></span><span class="btn btn--sm btn--ghost">${n ? "Open" : "Start"}</span></a>`;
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
    if (arg === "all") return FamilyMap.render();
    if (arg === "everyone") return this.renderEveryone();
    if (arg && this.get(arg)) return this.renderPerson(this.get(arg));
    return this.renderTree();
  },

  renderTree() {
    if (!this.tab) { const first = this.people()[0]; if (first) this.show(first.rel); else this.tab = "dad"; }
    if (!this.law) this.law = this.has("pati") ? "husb" : "wife";
    const tab = (v, label, cur, act) => `<button type="button" class="seg-radio ${cur === v ? "is-on" : ""}" aria-pressed="${cur === v}" data-act="family-${act}" data-v="${v}">${label}</button>`;
    const n = this.playable().length;
    return `<section class="screen">
      <div class="topbar">${this.back("#home", "Home")}</div>
      <h1 class="page-title">${UI.esc(Store.state.name)}’s family</h1>
      <div class="segs segs--two segs--plain family-tabs">${tab("dad", "Dad’s", this.tab, "tab")}${tab("mum", "Mum’s", this.tab, "tab")}${tab("mine", "Mine", this.tab, "tab")}${tab("law", "In-laws", this.tab, "tab")}</div>
      ${this.tab === "law" ? `<div class="segs segs--two segs--plain">${tab("wife", "Wife’s family", this.law, "law")}${tab("husb", "Husband’s family", this.law, "law")}</div>` : ""}
      ${this.tree(this.tab === "law" ? this.law : this.tab)}
      <p class="muted small family-key"><span aria-hidden="true"></span>Married into the family</p>
      <div class="row"><a class="btn" href="#family/add">Add someone</a>${n >= this.MIN ? `<button type="button" class="btn btn--ghost" data-act="family-play">Play who’s who</button>` : ""}</div>
      ${this.everyone().length ? `<a class="btn btn--ghost" href="#family/all">See the whole family at once</a>` : ""}
      ${n >= this.MIN ? "" : `<p class="muted small">Add ${this.MIN - n} more ${this.MIN - n === 1 ? "relation" : "relations"} to play who’s who.</p>`}
      ${this.people().length ? `<p class="muted small">Tap anyone to write about them in Hindi, or to add their partner, children, brothers, sisters and cousins.</p>` : ""}
      <div class="row family-links">${this.everyone().length ? `<a class="small-link" href="#family/everyone">Everyone so far (${this.everyone().length})</a>` : ""}<a class="small-link" href="#family/words">See every family word</a></div>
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
    const more = this.people(key).reduce((n, p) => n + this.beyond(p.id), 0);
    if (!play) return `<button type="button" class="${cls}" data-act="family-spot" data-v="${key}"><b lang="hi">${UI.esc(r.hi)}</b><small>${names || "+ Add"}</small>${more ? `<span class="ft-more" aria-label="and ${more} more in their family">+${more}</span>` : ""}</button>`;
    // Spots nobody's in keep the tree's shape without giving a word away.
    if (!names) return `<div class="${cls}" ${key === "pita" || key === "maan" ? "" : `aria-hidden="true"`}>${key === "pita" ? "Dad" : key === "maan" ? "Mum" : ""}</div>`;
    const g = this.game;
    const mark = !g.picked ? "" : this.accepts(g.qs[g.n].key, key) ? "is-right" : key === g.picked ? "is-wrong" : "";
    return `<button type="button" class="${cls} ${mark}" data-act="family-pick" data-v="${key}" ${g.picked ? "disabled" : ""}><span>${names}</span></button>`;
  },

  // Tapping a spot: the word, who's there, and a short form to add someone.
  openSpot(key) {
    const r = this.rel(key);
    const rom = this.rom(key);
    const list = this.people(key).map((p) => `<div class="spot-person"><p><b>${UI.esc(p.name)}</b>${p.say ? ` <small class="muted">You say “${UI.esc(p.say)}”</small>` : ""}</p>${this.facts(p).slice(-1).map((f) => `<p class="fact-hi">${UI.esc(f.hi)}</p>`).join("")}
      <div class="row">${this.facts(p).length < this.FACTS ? `<button type="button" class="btn btn--sm" data-act="family-fact-new" data-id="${UI.esc(p.id)}">Write a sentence</button>` : ""}<a class="btn btn--sm btn--ghost" href="#family/${UI.esc(p.id)}">${UI.esc(p.name)}’s page</a></div></div>`).join("");
    UI.openSheet(`<div class="sheet-word">${UI.hi(r.hi)}</div>
      <p class="sheet-say">${rom ? `<b>${UI.esc(rom)}</b> · ` : ""}Your ${UI.esc(r.how)}${this.note(key)}</p>
      ${list ? `<div class="list family-people">${list}</div>` : ""}
      ${this.form(list ? "Add another" : "Who’s this?", null, key)}`, r.how);
  },
  openEdit(id) {
    const p = this.get(id);
    UI.openSheet(this.form(`Change ${UI.esc(p.name)}`, p, p.rel), "Change");
  },
  form(title, p, key) {
    return `<div class="stack family-form"><h2 class="sheet-title">${title}</h2>
      <label>Name<input id="spot-name" maxlength="24" autocomplete="off" value="${p ? UI.esc(p.name) : ""}"></label>
      <label>What do you call them at home? (optional)<input id="spot-say" maxlength="24" autocomplete="off" value="${p ? UI.esc(p.say) : ""}"></label>
      <button type="button" class="btn" data-act="family-save" data-v="${UI.esc(key)}" data-id="${p ? UI.esc(p.id) : ""}">${p ? "Save" : "Add to the tree"}</button></div>`;
  },
  // The lesson words' notes only repeat `how`, so just the newer words'.
  note(key) {
    const item = UI.lookup(this.rel(key).hi) || {};
    return item.topic === "More family" && item.note && !item.note.includes(this.rel(key).how) ? ` <small>(${UI.esc(item.note)})</small>` : "";
  },

  // "+ Child" and so on: one tap says which, so there's nothing else to set.
  openLink(id, kind) {
    const p = this.get(id);
    const what = { partner: "partner", child: "child", sibling: "brother or sister", cousin: "cousin" }[kind];
    UI.openSheet(`<div class="stack family-form"><h2 class="sheet-title">${UI.esc(p.name)}’s ${what}</h2>
      <label>Their name<input id="link-name" maxlength="24" autocomplete="off"></label>
      <div class="opts">${this.LINKS[kind].map(([link, , label]) => `<button type="button" class="btn" data-act="family-link" data-id="${UI.esc(id)}" data-v="${link}">Add ${label}</button>`).join("")}</div></div>`, `Add ${p.name}’s ${what}`);
  },

  // One person and the family around them. Tapping anyone moves on to theirs, so
  // it goes out as far as he likes without the main tree getting crowded.
  renderPerson(p) {
    const k = this.kin(p);
    const key = this.key(p);
    const r = this.rel(key);
    const rom = r ? this.rom(key) : "";
    const you = (where) => (k.you === where ? `<div class="ft-card ft-card--you">You</div>` : "");
    const cards = (where) => k[where].map((q) => this.personCard(q)).join("") + you(where);
    const add = (kind, label) => `<button type="button" class="ft-card is-empty" data-act="family-kin" data-id="${UI.esc(p.id)}" data-v="${kind}">+ ${label}</button>`;
    const parents = cards("parents");
    return `<section class="screen">
      <div class="topbar">${this.back("#family", "Family tree")}</div>
      <h1 class="page-title">${UI.esc(p.name)}</h1>
      <div class="panel stack"><p>${r ? `<span class="family-word">${UI.hi(r.hi)}</span> ` : ""}${rom ? `<b>${UI.esc(rom)}</b> · ` : ""}${p.rel ? `Your ${UI.esc(r.how)}` : this.howLink(p)}${p.rel ? this.note(key) : ""}</p>
        ${p.rel ? "" : `<p class="muted small">${r ? this.whyFor(p) : "There’s no Hindi word for this one that we’ve checked yet. You can add what you call them."}</p>`}
        ${p.say ? `<p>You say “${UI.esc(p.say)}”</p>` : ""}
        <div class="row"><button type="button" class="btn btn--sm btn--ghost" data-act="family-edit" data-v="${UI.esc(p.id)}">Change</button><button type="button" class="btn btn--sm btn--quiet" data-act="family-remove" data-v="${UI.esc(p.id)}">Remove</button></div></div>
      <div class="ft">${parents ? `<div class="ft-pair">${parents}</div>` : ""}
        <div class="ft-pair ft-pair--wrap"><div class="ft-card is-me" aria-current="true">${UI.esc(p.name)}</div>${cards("partners")}${k.partners.length || k.you === "partners" ? "" : add("partner", "Partner")}</div>
        <div class="ft-row">${cards("kids")}${add("child", "Child")}</div></div>
      ${this.factsHtml(p)}
      <h2 class="h-section">Brothers and sisters</h2><div class="ft-row">${cards("siblings")}${add("sibling", "Add")}</div>
      <h2 class="h-section">Cousins</h2><div class="ft-row">${k.cousins.map((q) => this.personCard(q)).join("")}${add("cousin", "Add")}</div>
    </section>`;
  },
  howLink(p) {
    const from = this.get(p.of);
    return from ? `<a href="#family/${UI.esc(from.id)}">${UI.esc(from.name)}</a>’s ${this.linkInfo(p.link).label}` : UI.esc(this.how(p));
  },
  personCard(p) {
    const r = this.rel(this.key(p));
    return `<a class="ft-card" href="#family/${UI.esc(p.id)}"><span>${UI.esc(p.name)}</span><small ${r ? `lang="hi"` : ""}>${r ? UI.esc(r.hi) : UI.esc(p.say || this.linkInfo(p.link).label)}</small></a>`;
  },

  renderEveryone() {
    const rows = this.everyone().map((p) => {
      const r = this.rel(this.key(p));
      return `<a class="group-row" href="#family/${UI.esc(p.id)}"><span class="group-row-mid"><b>${UI.esc(p.name)}</b><span class="muted small">${r ? `<span lang="hi">${UI.esc(r.hi)}</span> · ` : ""}${UI.esc(this.how(p))}</span></span><span class="group-go" aria-hidden="true">›</span></a>`;
    }).join("");
    return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}</div><h1 class="page-title">Everyone so far</h1>
      ${rows ? `<div class="list">${rows}</div>` : `<p class="muted">Nobody yet.</p>`}<a class="btn" href="#family/add">Add someone</a></section>`;
  },

  renderAdd() {
    if (!this.adding) this.adding = { step: "who", name: "" };
    const A = this.adding;
    const top = `<div class="topbar">${this.back("#family", "Family tree")}${A.step === "who" || A.picked || (A.of && (A.step === "rel" || !A.choices)) ? "" : `<button type="button" class="btn btn--sm btn--quiet" data-act="family-back">Go back a step</button>`}</div>`;
    if (A.step === "who") {
      const names = this.everyone().map((p) => p.name.toLowerCase());
      const ideas = this.SUGGEST.filter((n) => !names.includes(n.toLowerCase()) && n !== Store.state.name);
      return `<section class="screen">${top}<h1 class="page-title">Who’s next?</h1>
        <label>Their name<input id="family-name" maxlength="24" autocomplete="off" value="${UI.esc(A.name)}"></label>
        ${ideas.length ? `<div class="chips">${ideas.map((n) => `<button type="button" class="chip" data-act="family-suggest" data-v="${UI.esc(n)}">${UI.esc(n)}</button>`).join("")}</div>` : ""}
        <h2 class="h-section">Where do they fit in?</h2>
        <div class="opts">${FAMILY_WORDS.map((g) => `<button type="button" class="opt family-opt" data-act="family-group" data-v="${g.id}">${g.title}</button>`).join("")}</div></section>`;
    }
    if (A.step === "rel") {
      const g = A.choices ? { title: `${UI.esc(this.get(A.of).name)}’s ${this.linkInfo(A.link).label}`, rels: A.choices.map((k) => [k, "", "", this.rel(k).how]) } : FAMILY_WORDS.find((x) => x.id === A.group);
      return `<section class="screen">${top}<h1 class="page-title">${UI.esc(A.name)} is my…</h1><p class="muted">${g.title}</p>
        <div class="opts">${g.rels.map((r) => `<button type="button" class="opt family-opt" data-act="family-rel" data-v="${r[0]}">${UI.esc(r[3])}</button>`).join("")}</div></section>`;
    }
    const how = A.rel ? `your <b>${UI.esc(this.rel(A.rel).how)}</b>` : `<b>${UI.esc(this.how(A))}</b>`;
    return `<section class="screen">${top}<h1 class="page-title">So what’s the word?</h1>
      <div class="panel"><p>${UI.esc(A.name)} is ${how}.</p></div>
      ${this.optionsHtml(A.opts, A.key, A.picked, "word")}
      ${A.picked ? `${this.feedback(A.key, A.picked, A)}
        <label>What do you call them at home? (optional)<input id="family-say" maxlength="24" autocomplete="off"></label>
        <div class="row row--stack">${A.of ? `<button type="button" class="btn" data-act="family-home">Back to ${UI.esc(this.get(A.of).name)}’s family</button><button type="button" class="btn btn--ghost" data-act="family-done">See the whole tree</button>`
          : `<button type="button" class="btn" data-act="family-done">See ${UI.esc(A.name)} on the tree</button><button type="button" class="btn btn--ghost" data-act="family-again">Add someone else</button>`}</div>` : ""}</section>`;
  },

  optionsHtml(opts, want, picked, act) {
    return `<div class="opts">${opts.map((k) => {
      const mark = !picked ? "" : k === want ? "is-right" : k === picked ? "is-wrong" : "";
      const rom = this.rom(k);
      return `<button type="button" class="opt ${mark}" data-act="family-${act}" data-v="${k}" ${picked ? "disabled" : ""}><span class="opt-hi" lang="hi">${UI.esc(this.rel(k).hi)}</span>${rom ? `<small>${UI.esc(rom)}</small>` : ""}</button>`;
    }).join("")}</div>`;
  },

  // Says what the wrong one means too: that's usually the useful bit.
  feedback(want, got, p) {
    const w = this.rel(want), g = this.rel(got);
    const right = this.accepts(want, got);
    return `<div class="panel" role="status"><p><b>${right ? "That’s it." : `Not that one. ${UI.hi(g.hi)} is ${UI.esc(g.how)}.`}</b></p>
      <p>${UI.hi(w.hi)} is ${UI.esc(w.how)}${p && !p.rel ? `, and the usual word for ${UI.esc(this.how(p))} too. ${this.whyFor(p)}` : "."}</p></div>`;
  },
  whyFor(p) { return ["dada", "dadi", "nana", "nani"].includes(p.as) ? this.GRAND_WHY : this.COUSIN_WHY;
  },

  qPeople(q) { return q.pid ? [this.get(q.pid)].filter(Boolean) : this.people(q.key); },

  renderGame() {
    if (!this.game && !this.start()) {
      return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}</div><div class="panel stack"><p>Add at least ${this.MIN} different relations first, then come back and play.</p><a class="btn" href="#family/add">Add someone</a></div></section>`;
    }
    const g = this.game;
    if (g.done) {
      return `<section class="screen center"><p class="muted">Who’s who</p><div class="score">${g.score}/${g.qs.length}</div>
        ${g.earned.length ? `<a href="#treats" class="earned">${UI.snack("samosa", 40)}<span>+1 samosa for your tiffin</span></a>` : ""}
        ${g.missed.length ? `<div class="list">${g.missed.map((q) => `<div class="list-row">${UI.hi(this.rel(q.key).hi, "list-hi")}<span class="list-mid">${UI.esc(this.qPeople(q).map((p) => p.name).join(", "))}<br><small class="muted">${UI.esc(this.qPeople(q)[0] ? this.how(this.qPeople(q)[0]) : this.rel(q.key).how)}</small></span></div>`).join("")}</div>` : ""}
        <div class="row row--stack"><button type="button" class="btn" data-act="family-play">Play again</button><a class="btn btn--ghost" href="#family">Back to the tree</a></div></section>`;
    }
    const q = g.qs[g.n];
    const r = this.rel(q.key);
    const them = this.qPeople(q)[0];
    const who = UI.esc(them ? them.name : "");
    const rom = this.rom(q.key);
    const after = !g.picked ? "" : `${this.feedback(q.key, g.picked, them)}<button type="button" class="btn btn--wide" data-act="family-next">${g.n < g.qs.length - 1 ? "Next" : "See how it went"}</button>`;
    return `<section class="screen"><div class="topbar">${this.back("#family", "Family tree")}<span class="muted">${g.n + 1} of ${g.qs.length}</span></div>
      ${q.opts ? `<h1 class="page-title">${who} is your…</h1>${q.pid ? `<p class="muted">${UI.esc(this.how(them))}</p>` : ""}${this.optionsHtml(q.opts, q.key, g.picked, "pick")}`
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
