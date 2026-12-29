// "Doesn't look right?": Rohan flags Hindi that seems wrong or unnatural, so
// it can be fixed and the lesson kept for next time (Mihir, 20 Dec 2026).
//
// A flag is saved on the phone first (Store.state.flags, synced with the rest
// of his progress), then sent to Mihir as a request of kind 'report', which
// emails him and lists it in the admin screen. If that fails (offline, signed
// out, migration not run yet) it stays queued and is sent next time.
//
// What gets learnt goes in HINDI-NOTES.md in the repo, which Claude reads
// before writing any Hindi for the app.

const FLAG_REASONS = {
  meaning: "Wrong meaning or word",
  grammar: "Wrong gender or grammar",
  spelling: "Spelling",
  natural: "Doesn’t sound natural",
  other: "Something else"
};

const Flags = {
  MAX_NOTE: 250,
  draft: null, // {hi, en, where, reason, note}

  all() { return Object.values(Store.state.flags || {}).filter((f) => !f.deleted).sort((a, b) => b.t - a.t); },

  flagged(hi) { return this.all().some((f) => f.hi === hi); },

  // A small link to put next to any Hindi.
  button(hi, en, where) {
    if (!hi) return "";
    const done = this.flagged(hi);
    return `<button type="button" class="flag-btn" data-act="flag-open" data-hi="${UI.esc(hi)}" data-en="${UI.esc(en || "")}" data-where="${UI.esc(where || "")}" data-no-script>${done ? "Flagged · thanks" : "Doesn’t look right?"}</button>`;
  },

  open(hi, en, where) {
    this.draft = { hi, en, where, reason: null, note: "" };
    this.show();
  },

  show() {
    const d = this.draft;
    UI.openSheet(`
      <h2 class="sheet-title">Doesn’t look right?</h2>
      <p class="flag-item"><span lang="hi">${UI.esc(d.hi)}</span>${d.en ? ` <span class="muted">${UI.esc(d.en)}</span>` : ""}</p>
      <p class="muted small">Tell Mihir what seems off. It helps fix this and get the Hindi right in future.</p>
      <div class="flag-reasons" role="group" aria-label="What seems wrong?">${Object.entries(FLAG_REASONS).map(([k, v]) =>
        `<button type="button" class="chip ${d.reason === k ? "is-on" : ""}" aria-pressed="${d.reason === k}" data-act="flag-reason" data-v="${k}">${v}</button>`).join("")}</div>
      <label class="flag-note"><span>What would you expect? <span class="muted">(optional)</span></span><textarea id="flag-note" rows="2" maxlength="${this.MAX_NOTE}">${UI.esc(d.note)}</textarea></label>
      <button type="button" class="btn" data-act="flag-send" ${d.reason ? "" : "disabled"}>Send to Mihir</button>`, "Flag this Hindi");
    const note = typeof document !== "undefined" && document.getElementById("flag-note");
    if (note) note.addEventListener("input", () => { d.note = note.value; });
  },

  // One line for Mihir's email and admin screen; the requests table allows 500.
  summary(f) {
    const note = (f.note || "").trim().slice(0, this.MAX_NOTE);
    return `${f.hi}${f.en ? ` (${f.en})` : ""} · ${FLAG_REASONS[f.reason] || f.reason}${f.where ? ` · in ${f.where}` : ""}${note ? ` · “${note}”` : ""}`.slice(0, 500);
  },

  // Saved straight away; sending happens in the background.
  save(now = Date.now()) {
    const d = this.draft;
    if (!d || !d.reason) return null;
    const id = `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const f = { id, hi: d.hi, en: d.en, where: d.where, reason: d.reason, note: d.note.trim().slice(0, this.MAX_NOTE), sent: false, t: now };
    Store.state.flags = Object.assign({}, Store.state.flags, { [id]: f });
    Store.save();
    this.draft = null;
    return f;
  },

  async sendPending() {
    if (!Sync.user || !Sync.client || this.sending) return 0;
    this.sending = true;
    let n = 0;
    try {
      for (const f of this.all().filter((x) => !x.sent)) {
        const { data, error } = await Sync.client.from("requests").insert({ kind: "report", body: this.summary(f) }).select().single();
        if (error || !data) { console.warn("flag not sent yet", error && error.message); break; }
        Store.state.flags[f.id] = Object.assign({}, f, { sent: true, requestId: data.id, t: Date.now() });
        Store.save();
        n++;
        Sync.client.functions.invoke("notify", { body: { type: "request", id: data.id } }).catch((e) => console.warn("notify", e));
      }
    } finally { this.sending = false; }
    return n;
  },

  // Open flags as plain text, to paste into Claude when fixing them.
  forClaude(reports) {
    const open = reports.filter((r) => !["shipped", "not_now"].includes(r.status));
    return `Rohan flagged ${open.length} bit${open.length === 1 ? "" : "s"} of Hindi in the app. For each, check it against a dictionary and the grammar rules, fix it in the repo if it's wrong, and add what we learnt to HINDI-NOTES.md:\n\n`
      + open.map((r, i) => `${i + 1}. ${r.body} (${new Date(r.created_at).toLocaleDateString("en-GB")})`).join("\n");
  }
};

if (typeof module !== "undefined") module.exports = { Flags, FLAG_REASONS };
