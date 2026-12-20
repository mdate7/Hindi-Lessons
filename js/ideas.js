// Rohan's requests for new sections and features, and Mihir's admin view of
// requests and prizes owed. Everything here needs sign-in: it's how the
// requests reach Mihir.

const STATUS_LABELS = { new: "Sent to Mihir", planned: "Planned", in_progress: "In progress", shipped: "Shipped", not_now: "Not for now" };

// How Mihir sorts Rohan's requests on the admin screen: ones he can act on
// straight away, ones that need a chat about the solution first, and messages
// that aren't asking for anything (a thank-you sent through the request form).
const TRIAGE_LABELS = { ready: "Ready to go", discuss: "Needs a chat", note: "Just a note" };

const Ideas = {
  mine: null,

  async load() {
    if (!Sync.user) return;
    const { data, error } = await Sync.client.from("requests").select("*").eq("user_id", Sync.user.id)
      .in("kind", ["section", "feature"]).order("created_at", { ascending: false });
    if (error) { console.error(error); return; }
    this.mine = data;
  },

  async add(kind, body) {
    if (!Sync.user) throw new Error("Sign in first (Settings), so Mihir gets it.");
    const text = body.trim();
    if (text.length < 3) throw new Error("Say a bit more about it.");
    const { data, error } = await Sync.client.from("requests").insert({ kind, body: text.slice(0, 500) }).select().single();
    if (error) throw new Error("Couldn’t send that. Try again when you’re online.");
    if (this.mine) this.mine.unshift(data);
    Sync.client.functions.invoke("notify", { body: { type: "request", id: data.id } }).catch((e) => console.warn("notify", e));
    return data;
  },

  // Votes are how much Rohan wants something, 1 to 5, so Mihir can see what matters most.
  async vote(id) {
    const r = (this.mine || []).find((x) => x.id === id);
    if (!r || r.votes >= 5) return;
    r.votes++;
    const { error } = await Sync.client.from("requests").update({ votes: r.votes, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { r.votes--; throw new Error("Couldn’t save that vote."); }
  },

  async remove(id) {
    const { error } = await Sync.client.from("requests").delete().eq("id", id);
    if (error) throw new Error("Couldn’t delete that.");
    this.mine = (this.mine || []).filter((x) => x.id !== id);
  }
};

const Admin = {
  requests: null,
  words: null,
  answers: null,
  redemptions: null,
  tiffins: null,      // each learner's snacks: [{ user_id, name, snacks, updated_at }]
  tiffinError: null,
  gifts: [],          // how the Christmas present turned out

  async load() {
    if (!Sync.isAdmin) return;
    const [req, red, tif, gif] = await Promise.all([
      Sync.client.from("requests").select("*").order("created_at", { ascending: false }),
      Sync.client.from("redemptions").select("*").order("created_at", { ascending: false }),
      Sync.client.rpc("admin_tiffins"),
      Sync.client.from("gift_plays").select("*")
    ]);
    this.tiffins = tif.error ? [] : tif.data;
    this.tiffinError = tif.error ? tif.error.message : null;
    this.gifts = gif.error ? [] : gif.data;
    if (req.error || red.error) { console.error(req.error || red.error); return; }
    // Most wanted first, finished things last.
    const done = (s) => (s === "shipped" || s === "not_now" ? 1 : 0);
    // Word look-ups are listed separately from section and feature requests.
    this.words = req.data.filter((r) => r.kind === "word");
    this.answers = req.data.filter((r) => r.kind === "survey");
    this.reports = req.data.filter((r) => r.kind === "report");
    this.requests = req.data.filter((r) => r.kind === "section" || r.kind === "feature").sort((a, b) => done(a.status) - done(b.status) || b.votes - a.votes);
    this.redemptions = red.data;
  },

  // What a learner has left to spend, in samosas. Spent comes from the
  // redemptions themselves, the same as on his phone.
  balanceOf(t) {
    const snacks = Store.mergeSnacks(Store.blankSnacks(), t.snacks);
    const spent = (this.redemptions || []).filter((r) => r.user_id === t.user_id).reduce((sum, r) => sum + Rewards.value(r.cost), 0);
    return Math.max(0, Rewards.value(snacks.earned) - spent);
  },

  async fulfil(id) {
    const { error } = await Sync.client.from("redemptions").update({ status: "fulfilled", fulfilled_at: new Date().toISOString() }).eq("id", id);
    if (error) throw new Error("Couldn’t update that.");
    const r = this.redemptions.find((x) => x.id === id);
    if (r) r.status = "fulfilled";
  },

  async markWordAdded(id) {
    const { error } = await Sync.client.from("requests").update({ status: "shipped", updated_at: new Date().toISOString() }).eq("id", id);
    if (error) throw new Error("Couldn’t update that.");
    const w = (this.words || []).find((x) => x.id === id);
    if (w) w.status = "shipped";
  },

  // Mihir's choice if he's made one, otherwise a guess: section requests are
  // content the tutor can draft, so ready; features need a design chat; a
  // message that thanks or comments without asking for anything is a note.
  triage(r) {
    if (TRIAGE_LABELS[r.triage]) return r.triage;
    return this.guess(r);
  },

  guess(r) {
    const body = String(r.body || "");
    const asks = /\b(please|can|could|would|want|wanna|add|more|next level|level \d|need|how about|make|let me|section on|words? for|teach|help me|like to)\b|\?/i.test(body);
    const chat = /\b(thanks?|thank you|cheers|great|love|nice|perfect|works( very)? well|didn['’]?t mean|sorry|ignore)\b/i.test(body);
    if (chat && !asks) return "note";
    return r.kind === "section" ? "ready" : "discuss";
  },

  // Finished requests (shipped or not for now) leave the three working lists.
  done(r) { return r.status === "shipped" || r.status === "not_now"; },

  async setTriage(id, triage) {
    const r = (this.requests || []).find((x) => x.id === id);
    if (!r || !TRIAGE_LABELS[triage]) return;
    const before = r.triage;
    r.triage = triage;
    const { error } = await Sync.client.from("requests").update({ triage }).eq("id", id);
    if (error) {
      r.triage = before;
      throw new Error(/triage/.test(error.message) ? "Run the request-triage migration first (supabase db push)." : "Couldn’t move that.");
    }
  },

  async saveRequest(id, status, reply) {
    const patch = { status, reply: reply.trim() ? reply.trim().slice(0, 500) : null, updated_at: new Date().toISOString() };
    const { error } = await Sync.client.from("requests").update(patch).eq("id", id);
    if (error) throw new Error("Couldn’t save that.");
    Object.assign(this.requests.find((x) => x.id === id) || {}, patch);
  }
};

// Section drafts: the tutor writes a draft section for each open section
// request, Mihir edits it, and publishing puts it in front of Rohan (see
// js/live-sections.js). Admin-only: the tutor and the table both check.
const Drafts = {
  rows: null,         // every row in `sections`, drafts and published
  drafting: {},       // request id → "busy" | error message
  tried: new Set(),   // requests already auto-drafted this session, so a failure doesn't loop

  async load() {
    const { data, error } = await Sync.client.from("sections").select("*").order("created_at", { ascending: false });
    // Before the migration runs, there's no table: show nothing rather than an error.
    this.rows = error ? [] : data;
  },

  forRequest(id) { return (this.rows || []).find((s) => s.request_id === id) || null; },
  get(id) { return (this.rows || []).find((s) => s.id === id) || null; },

  // What a request is asking for: the next level of an existing series, or a new one.
  target(req) {
    const all = SECTIONS.filter((s) => !s.script);
    const top = all.find((s) => Levels.isTop(s) && String(req.body).startsWith(Levels.requestKey(s)));
    if (!top) return { series: null, level: 1, name: "", earlier: [] };
    const series = Levels.series(top);
    const earlier = ITEMS.filter((i) => all.some((s) => s.id === i.section && Levels.series(s) === series)).map((i) => `${i.hi} (${i.en})`);
    return { series, level: Levels.of(top) + 1, name: Levels.name(top), earlier };
  },

  // A safe, unused id: "travel-2" for a next level, a slug of the title for a new series.
  newId(base) {
    const taken = new Set(SECTIONS.map((s) => s.id).concat((this.rows || []).map((s) => s.id)));
    const slug = String(base).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 34) || "section";
    let id = slug, n = 2;
    while (taken.has(id)) id = `${slug}-${n++}`;
    return id;
  },

  async draft(req) {
    this.drafting[req.id] = "busy";
    try {
      const t = this.target(req);
      const out = await AI.call("section", { request: req.body, level: t.level, series_name: t.name, earlier: t.earlier });
      const old = this.forRequest(req.id);
      const row = {
        id: old ? old.id : this.newId(t.series ? `${t.series}-${t.level}` : out.en),
        request_id: req.id, series: "", level: t.level,
        hi: String(out.hi).slice(0, 80), en: String(out.en).slice(0, 80), kind: out.kind === "word" ? "word" : "phrase",
        items: (out.items || []).slice(0, 40).map((i) => ({ hi: String(i.hi), rom: String(i.rom), en: String(i.en), note: String(i.note || "") })),
        status: "draft", updated_at: new Date().toISOString()
      };
      row.series = t.series || row.id;
      const { data, error } = await Sync.client.from("sections").upsert(row).select().single();
      if (error) throw new Error("Couldn’t save the draft: " + error.message);
      this.rows = [data].concat((this.rows || []).filter((s) => s.id !== data.id));
      delete this.drafting[req.id];
      return data;
    } catch (e) {
      this.drafting[req.id] = e.message || "Couldn’t draft it.";
      throw e;
    }
  },

  // Draft every open section request that hasn't got one yet, one at a time.
  async autoDraft(onChange) {
    // Only requests marked "Ready to go": a note or something that needs a
    // chat first would just get a draft nobody wants (and spend tutor calls).
    const open = (Admin.requests || []).filter((r) => r.kind === "section" && !Admin.done(r) && Admin.triage(r) === "ready"
      && !this.forRequest(r.id) && !this.tried.has(r.id));
    for (const r of open) {
      this.tried.add(r.id);
      try { await this.draft(r); } catch (e) { console.warn("draft", e); }
      onChange();
    }
  },

  async save(id, patch) {
    const p = Object.assign({}, patch, { updated_at: new Date().toISOString() });
    const { data, error } = await Sync.client.from("sections").update(p).eq("id", id).select().single();
    if (error) throw new Error("Couldn’t save that: " + error.message);
    this.rows = this.rows.map((s) => (s.id === id ? data : s));
    return data;
  },

  // Publishing also marks Rohan's request shipped with a reply, so he hears about it.
  async publish(id) {
    const s = this.get(id);
    if (!LiveSections.clean(s)) throw new Error("It needs a title and at least 4 complete lines.");
    await this.save(id, { status: "published", published_at: new Date().toISOString() });
    if (s.request_id) await Admin.saveRequest(s.request_id, "shipped", `It’s ready: “${s.en}”. You’ll find it on Home.`).catch(() => {});
    await LiveSections.refresh();
  },

  async unpublish(id) {
    await this.save(id, { status: "draft", published_at: null });
    await LiveSections.refresh();
  },

  async remove(id) {
    const { error } = await Sync.client.from("sections").delete().eq("id", id);
    if (error) throw new Error("Couldn’t delete that.");
    this.rows = this.rows.filter((s) => s.id !== id);
  }
};
