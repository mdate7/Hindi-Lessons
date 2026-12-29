// The whole family in one picture (#family/all): a circle with initials for
// everyone, one row per generation, scaled to fit the phone. Family (family.js)
// owns the people; this only works out where they go and draws them.
//
// Left to right: grandparents' brothers and sisters (dad's side), dad's brothers
// and sisters, Rohan's parents with Rohan and his siblings under them, mum's
// brothers and sisters, her parents' siblings, then his partner's family.
// Someone needed to join two people up but not added yet is an empty circle.

const FamilyMap = {
  R: 20,     // circle radius
  GAP: 10,   // between circles
  ROW: 86,   // between generations
  picked: null,
  big: false,

  // Initials, with a second letter when two people would look the same.
  initials(people) {
    const letters = (s) => {
      try { return Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(s), (x) => x.segment); } catch (e) { return Array.from(s); }
    };
    const short = (p) => p.name.split(" ").filter(Boolean).slice(0, 2).map((w) => letters(w)[0].toUpperCase()).join("");
    const n = {};
    people.forEach((p) => { n[short(p)] = (n[short(p)] || 0) + 1; });
    const out = {};
    people.forEach((p) => { const s = short(p); out[p.id] = n[s] > 1 && !p.name.includes(" ") ? s + (letters(p.name)[1] || "") : s; });
    return out;
  },

  // Everyone's place: {nodes: [{id, x, gen, p, key, ghost, you}], lines: [{from, to, kind}]}
  // in units of pixels before scaling. `gen` counts up from Rohan's own row.
  layout() {
    const F = Family;
    const all = F.everyone();
    const kin = {};
    const k = (p) => kin[p.id] || (kin[p.id] = F.kin(p));
    const done = new Set();
    const nodes = [], lines = [];
    const ghost = (key) => ({ id: "gap-" + key, rel: key, name: "", ghost: true });
    const step = this.R * 2 + this.GAP;

    // A unit is a couple with their children, and anyone joined to them only as
    // a brother, sister or cousin (`side`), who sit next to them.
    const unit = (p, extra = []) => {
      done.add(p.id);
      const u = { members: [p], kids: [], side: [] };
      const join = (q) => { if (!done.has(q.id)) { done.add(q.id); u.members.push(q); } };
      if (!p.ghost && !p.you) k(p).partners.forEach(join);
      extra.forEach(join);
      u.members.slice().forEach((m) => { if (!m.ghost && !m.you) k(m).kids.forEach((q) => { if (!done.has(q.id)) u.kids.push(unit(q)); }); });
      return u;
    };
    // Brothers, sisters and cousins with no spot of their own, once everyone
    // with a clearer place has one.
    const sides = (u) => {
      u.members.forEach((m) => {
        if (m.ghost || m.you) return;
        for (const [list, kind] of [[k(m).siblings, "sibling"], [k(m).cousins, "cousin"]]) {
          list.forEach((q) => { if (!done.has(q.id) && !q.rel) { const s = unit(q); s.to = m; s.kind = kind; u.side.push(s); } });
        }
      });
      [...u.kids, ...u.side].forEach(sides);
      return u;
    };
    const left = (keys) => all.filter((p) => keys.includes(p.rel) && !done.has(p.id));

    // Everyone in one kind of branch, e.g. dad's sisters: बुआ, her husband and
    // children, with an empty circle for बुआ if only the others have been added.
    // Placing one person can place others (a partner, a child), so check each again.
    const branch = (blood, spouse, kids) => {
      const us = [];
      left(blood).forEach((p) => { if (!done.has(p.id)) us.push(unit(p)); });
      left(spouse).forEach((p) => {
        if (done.has(p.id)) return;
        // Two brothers and one unattached wife: joined to the first without one.
        const free = us.find((u) => u.members.length === 1);
        if (free) { done.add(p.id); free.members.push(p); k(p).kids.forEach((q) => { if (!done.has(q.id)) free.kids.push(unit(q)); }); } else us.push(unit(ghost(blood[0] + us.length), [p]));
      });
      const rest = left(kids || []);
      if (rest.length) {
        if (!us.length) us.push(unit(ghost(blood[0])));
        rest.forEach((p) => { if (!done.has(p.id)) us[0].kids.push(unit(p)); });
      }
      return us;
    };

    const has = (keys) => all.some((p) => keys.includes(p.rel));
    const you = { id: "you", you: true, name: Store.state.name };
    const me = unit(you, left(["patni", "pati"]));
    me.kids = [...me.kids, ...branch(["beta"], ["bahu"], ["pota", "poti"]), ...branch(["beti"], ["damad"], ["nati", "natin"])];
    const mine = [...branch(["bhaiya", "bhai", "sbhai"], ["bhabhi"], ["bhateeja", "bhateeji"]), me, ...branch(["didi", "behen", "sbehen"], ["jija", "bahnoi"], ["bhaanja", "bhaanji"])];
    const dad = left(["pita"])[0] || ghost("pita");
    const mum = left(["maan"])[0] || ghost("maan");
    [dad, mum].forEach((p) => done.add(p.id));
    const home = { members: [...left(["smaan"]), dad, mum, ...left(["spita"])], kids: mine, side: [] };
    home.members.forEach((p) => done.add(p.id));
    [...left(["pita"]), ...left(["maan"])].forEach((p) => { done.add(p.id); home.members.push(p); });
    const dads = [...branch(["taau"], ["taai"], []), ...branch(["chacha"], ["chachi"], []), ...branch(["bua"], ["phupha"], ["phuphera", "phupheri"])];
    const stray = left(["chachera", "chacheri"]);
    if (stray.length) {
      let u = dads.find((x) => ["taau", "chacha"].includes(x.members[0].rel));
      if (!u) { u = unit(ghost("chacha")); dads.unshift(u); }
      stray.forEach((p) => { if (!done.has(p.id)) u.kids.push(unit(p)); });
    }
    const mums = [...branch(["mama"], ["mami"], ["mamera", "mameri"]), ...branch(["mausi"], ["mausa"], ["mausera", "mauseri"])];
    const law = [...branch(["saala"], ["salhaj"]), ...branch(["saali"], ["saadhu"]), ...branch(["jeth"], ["jethani"]), ...branch(["devar"], ["devrani"]), ...branch(["nanad"], ["nandoi"])];
    const couple = (m, f, need) => {
      const men = left(m), women = left(f);
      if (!men.length && !women.length && !need) return null;
      const u = { members: [...(men.length ? men : [ghost(m[0])]), ...(women.length ? women : [ghost(f[0])])], kids: [], side: [] };
      u.members.forEach((p) => done.add(p.id));
      return u;
    };
    const greatDad = couple(["pardada"], ["pardadi"], false);
    const greatMum = couple(["parnana"], ["parnani"], false);
    const grandDad = couple(["dada"], ["dadi"], dads.length || greatDad);
    const grandMum = couple(["nana"], ["nani"], mums.length || greatMum);
    const lawTop = couple(["sasur", "sasur2"], ["saas", "saas2"], law.length);
    const blocks = [...mine, ...dads, ...mums, ...law];
    blocks.forEach(sides);
    [home, grandDad, grandMum, greatDad, greatMum, lawTop].filter(Boolean).forEach((u) => sides(Object.assign({}, u, { kids: [], side: u.side })));
    // Anyone still left (say, their link hasn't synced yet) goes at the end, unjoined.
    const loose = [];
    all.forEach((p) => { if (!done.has(p.id)) { const u = unit(p); sides(u); loose.push({ u, gen: 0 }); } });

    // Widths, then positions, from the bottom of each unit up.
    const own = (u) => u.members.length * step;
    const sum = (list) => list.reduce((n, u) => n + width(u), 0);
    const width = (u) => Math.max(own(u), sum(u.kids)) + sum(u.side);
    const at = {};
    const put = (u, x0, gen) => { // returns the x just past it
      const core = Math.max(own(u), sum(u.kids));
      const c = x0 + core / 2;
      u.members.forEach((p, i) => node(p, c - own(u) / 2 + step * (i + 0.5), gen));
      let x = c - sum(u.kids) / 2;
      u.kids.forEach((q) => { x = put(q, x, gen - 1); });
      if (u.kids.length) lines.push({ kind: "kids", from: u.members.map((p) => p.id), to: u.kids.map((q) => q.members[0].id) });
      return after(u, x0 + core, gen);
    };
    const after = (u, x0, gen) => {
      let x = x0;
      u.side.forEach((s) => { x = put(s, x, gen); lines.push({ kind: s.kind, from: [s.to.id], to: [s.members[0].id] }); });
      return x;
    };
    const node = (p, x, gen) => { at[p.id] = { id: p.id, x, gen, p, ghost: !!p.ghost, you: !!p.you, married: F.MARRIED.includes(p.rel) || (!p.rel && !p.you && !p.ghost && F.linkInfo(p.link).kind === "partner") }; nodes.push(at[p.id]); };

    let x = 0;
    if (greatDad) x = after(greatDad, x, 3);
    if (grandDad) x = after(grandDad, x, 2);
    const row = (list, gen) => list.forEach((u) => { x = put(u, x, gen); });
    row(dads, 1);
    x = put(home, x, 1);
    row(mums, 1);
    if (grandMum) x = after(grandMum, x, 2);
    if (greatMum) x = after(greatMum, x, 3);

    // The older generations sit over the middle of their children.
    const mid = (ids) => { const xs = ids.map((id) => at[id].x); return (Math.min(...xs) + Math.max(...xs)) / 2; };
    const over = (u, c, gen, kids, kind) => {
      u.members.forEach((p, i) => node(p, c - own(u) / 2 + step * (i + 0.5), gen));
      lines.push({ kind, from: u.members.map((p) => p.id), to: kids });
    };
    const dadKids = [...dads.map((u) => u.members[0].id), dad.id];
    const mumKids = [mum.id, ...mums.map((u) => u.members[0].id)];
    let cd = grandDad ? mid(dadKids) : 0, cm = grandMum ? mid(mumKids) : 0;
    if (grandDad && grandMum) {
      const need = (own(grandDad) + own(grandMum)) / 2 + 8;
      if (cm - cd < need) { const push = (need - (cm - cd)) / 2; cd -= push; cm += push; }
    }
    if (grandDad) over(grandDad, cd, 2, dadKids, "kids");
    if (grandMum) over(grandMum, cm, 2, mumKids, "kids");
    if (greatDad) over(greatDad, at[grandDad.members[0].id].x, 3, [grandDad.members[0].id], "kids");
    if (greatMum) over(greatMum, Math.max(at[grandMum.members[0].id].x, greatDad ? at[greatDad.members[greatDad.members.length - 1].id].x + step * (greatMum.members.length + 1) / 2 : -1e9), 3, [grandMum.members[0].id], "kids");
    if (lawTop) {
      x += this.GAP;
      const partner = me.members[1];
      const start = x;
      row(law, 0);
      if (x - start < own(lawTop)) x = start + own(lawTop);
      over(lawTop, (start + x) / 2, 1, [...(partner ? [partner.id] : ["you"]), ...law.map((u) => u.members[0].id)], "law");
      x = after(lawTop, x, 1);
    }
    loose.forEach(({ u, gen }) => { x = put(u, x, gen); });

    // An older generation or a side branch can land on someone; nudge along each row.
    const rows = {};
    nodes.forEach((n) => (rows[n.gen] = rows[n.gen] || []).push(n));
    for (const list of Object.values(rows)) {
      list.sort((a, b) => a.x - b.x);
      for (let i = 1; i < list.length; i++) if (list[i].x - list[i - 1].x < step - 0.01) list[i].x = list[i - 1].x + step;
    }
    return { nodes, lines, at };
  },

  // Wide families are drawn sideways, oldest on the left, because a phone has
  // more room going down than across.
  svg() {
    const { nodes, lines, at } = this.layout();
    const { R, ROW } = this;
    const top = Math.max(...nodes.map((n) => n.gen));
    const low = Math.min(...nodes.map((n) => n.gen));
    const x0 = Math.min(...nodes.map((n) => n.x)) - R - 6;
    const x1 = Math.max(...nodes.map((n) => n.x)) + R + 6;
    const long = Math.max(x1 - x0, 220), deep = (top - low) * ROW + R * 2 + 28;
    const side = long > 560;
    const pad = (long - (x1 - x0)) / 2;
    // u runs along a generation, v down the generations.
    const U = (id) => at[id].x - x0 + pad;
    const V = (id) => (top - at[id].gen) * ROW + R + 18;
    const pt = (u, v) => (side ? `${v.toFixed(1)} ${u.toFixed(1)}` : `${u.toFixed(1)} ${v.toFixed(1)}`);
    const go = (...pts) => "M" + pts.map(([u, v]) => pt(u, v)).join("L");
    const paths = lines.map((l) => {
      const [a, b] = l.from;
      if (l.kind === "sibling" || l.kind === "cousin") {
        const v = V(a) - R - 9;
        return `<path class="fm-line ${l.kind === "cousin" ? "fm-line--dash" : ""}" d="${go([U(a), V(a) - R], [U(a), v], [U(l.to[0]), v], [U(l.to[0]), V(l.to[0]) - R])}"/>`;
      }
      // Down from the couple, across, and down to each child.
      const c = b ? (U(a) + U(b)) / 2 : U(a);
      const v = V(l.to[0]) - R - (l.kind === "law" ? 16 : 23);
      const us = l.to.map(U);
      return `<path class="fm-line" d="${go([c, b ? V(a) : V(a) + R], [c, v])}${go([Math.min(c, ...us), v], [Math.max(c, ...us), v])}${l.to.map((id) => go([U(id), v], [U(id), V(id) - R])).join("")}"/>`;
    }).join("");
    // Couples: a short line to whoever is next along, if they're together.
    const ties = nodes.map((n) => {
      const next = nodes.filter((m) => m.gen === n.gen && m.x > n.x).sort((a, b) => a.x - b.x)[0];
      if (!next || next.x - n.x > R * 2 + this.GAP + 1) return "";
      const together = next.married || lines.some((l) => l.from.length > 1 && l.from.includes(n.id) && l.from.includes(next.id));
      return together ? `<path class="fm-line" d="${go([U(n.id), V(n.id)], [U(next.id), V(next.id)])}"/>` : "";
    }).join("");
    const ini = this.initials(Family.everyone());
    const dots = nodes.map((n) => {
      const text = n.you ? "You" : n.ghost ? { "gap-pita": "Dad", "gap-maan": "Mum" }[n.id] || "" : ini[n.id];
      const cls = n.you ? "fm-you" : n.ghost ? "fm-gap" : n.married ? "fm-married" : "";
      const [x, y] = pt(U(n.id), V(n.id)).split(" ");
      return `<g class="fm-node ${cls} ${this.picked === n.id ? "is-picked" : ""}" ${n.ghost || n.you ? "" : `data-id="${UI.esc(n.id)}"`}><circle cx="${x}" cy="${y}" r="${R}"/>${text ? `<text x="${x}" y="${y}" class="${text.length > 2 ? "fm-small" : ""}">${UI.esc(text)}</text>` : ""}</g>`;
    }).join("");
    const w = Math.round(side ? deep : long), h = Math.round(side ? long : deep);
    return { w, h, side, html: `<svg class="fm" viewBox="0 0 ${w} ${h}" style="${this.big ? `width:${Math.round(w * 1.2)}px;max-width:none` : ""}" role="img" aria-label="The whole family tree. Everyone on it is listed below.">${paths}${ties}${dots}</svg>` };
  },

  render() {
    const people = Family.everyone();
    const back = `<div class="topbar">${Family.back("#family", "Family tree")}</div>`;
    if (!people.length) return `<section class="screen">${back}<div class="panel stack"><p>Nobody’s on the tree yet.</p><a class="btn" href="#family/add">Add someone</a></div></section>`;
    if (this.picked && !Family.get(this.picked)) this.picked = null;
    const { w, h, side, html } = this.svg();
    const ini = this.initials(people);
    const p = this.picked && Family.get(this.picked);
    const r = p && Family.rel(Family.key(p));
    return `<section class="screen">${back}
      <h1 class="page-title">The whole family</h1>
      <div class="fm-box ${this.big ? "is-big" : ""}">${html}</div>
      <div class="panel fm-who" aria-live="polite">${p ? `<span><b>${UI.esc(p.name)}</b><br>${r ? `<span lang="hi">${UI.esc(r.hi)}</span> · ` : ""}${UI.esc(Family.how(p))}</span><a class="btn btn--sm" href="#family/${UI.esc(p.id)}">Open</a>` : `<span class="muted">Tap a circle to see who it is.</span>`}</div>
      ${w > 420 || h > 640 ? `<button type="button" class="btn btn--ghost" data-act="family-zoom">${this.big ? "Fit it on one screen" : "Make it bigger"}</button>` : ""}
      <p class="muted small family-key"><span aria-hidden="true"></span>Married into the family${side ? ". Oldest on the left." : ""}</p>
      <div class="fm-names">${people.map((q) => `<a href="#family/${UI.esc(q.id)}"><b aria-hidden="true">${UI.esc(ini[q.id])}</b> ${UI.esc(q.name)}</a>`).join("")}</div></section>`;
  },

  // Zoomed in, start from Rohan.
  centre() {
    const box = document.querySelector(".fm-box"), you = document.querySelector(".fm-you");
    if (!this.big || !box || !you) return;
    const a = box.getBoundingClientRect(), b = you.getBoundingClientRect();
    box.scrollLeft += b.x - a.x - a.width / 2;
    box.scrollTop += b.y - a.y - a.height / 2;
  },

  // The nearest circle to the tap, because they can be small when it's all fitted in.
  wire() {
    const svg = document.querySelector(".fm");
    if (!svg) return;
    svg.addEventListener("click", (e) => {
      let best = null, d = 34;
      svg.querySelectorAll(".fm-node[data-id]").forEach((n) => {
        const b = n.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2);
        if (dist < d) { d = dist; best = n.dataset.id; }
      });
      if (!best) return;
      const box = document.querySelector(".fm-box");
      const x = box.scrollLeft, y = box.scrollTop;
      this.picked = best;
      App.render(true);
      const now = document.querySelector(".fm-box");
      now.scrollLeft = x; now.scrollTop = y;
    });
  }
};

if (typeof module !== "undefined") module.exports = FamilyMap;
