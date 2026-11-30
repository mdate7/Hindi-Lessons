// Rohan's requests for new sections and features, and Mihir's admin view of
// requests and prizes owed. Everything here needs sign-in: it's how the
// requests reach Mihir.

const STATUS_LABELS = { new: "Sent to Mihir", planned: "Planned", in_progress: "In progress", shipped: "Shipped", not_now: "Not for now" };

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

  async load() {
    if (!Sync.isAdmin) return;
    const [req, red] = await Promise.all([
      Sync.client.from("requests").select("*").order("created_at", { ascending: false }),
      Sync.client.from("redemptions").select("*").order("created_at", { ascending: false })
    ]);
    if (req.error || red.error) { console.error(req.error || red.error); return; }
    // Most wanted first, finished things last.
    const done = (s) => (s === "shipped" || s === "not_now" ? 1 : 0);
    // Word look-ups are listed separately from section and feature requests.
    this.words = req.data.filter((r) => r.kind === "word");
    this.answers = req.data.filter((r) => r.kind === "survey");
    this.requests = req.data.filter((r) => r.kind === "section" || r.kind === "feature").sort((a, b) => done(a.status) - done(b.status) || b.votes - a.votes);
    this.redemptions = red.data;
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

  async saveRequest(id, status, reply) {
    const patch = { status, reply: reply.trim() ? reply.trim().slice(0, 500) : null, updated_at: new Date().toISOString() };
    const { error } = await Sync.client.from("requests").update(patch).eq("id", id);
    if (error) throw new Error("Couldn’t save that.");
    Object.assign(this.requests.find((x) => x.id === id) || {}, patch);
  }
};
