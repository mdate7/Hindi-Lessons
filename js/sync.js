// Optional cloud copy of Rohan's progress, so a new phone or a cleared browser
// doesn't lose his words. Sign-in is by email code (no password to forget).
// The phone stays the source of truth while he's using it: every save is
// local first, then pushed here a couple of seconds later.

const Sync = {
  client: null,
  user: null,
  isAdmin: false, // Mihir, once his user id is in the admins table
  status: "off", // off | signed-out | syncing | synced | error
  timer: null,

  enabled() { return !!(CONFIG.supabaseUrl && CONFIG.supabaseKey && window.supabase); },

  async init() {
    if (!this.enabled()) { this.status = "off"; return; }
    try {
      this.client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
      const { data } = await this.client.auth.getSession();
      this.user = data.session ? data.session.user : null;
      this.status = this.user ? "synced" : "signed-out";
      if (this.user) { await this.pull(); await this.checkAdmin(); }
      Store.onChange((fromSync) => { if (!fromSync) this.schedule(); });
    } catch (e) {
      console.error("Sync init failed", e);
      this.status = "error";
    }
  },

  async sendCode(email) {
    const { error } = await this.client.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
  },

  async verifyCode(email, token) {
    const { data, error } = await this.client.auth.verifyOtp({ email, token, type: "email" });
    if (error) throw error;
    this.user = data.user;
    await this.pull();
    await this.push();
    if (typeof Flags !== "undefined") Flags.sendPending().catch((e) => console.warn("flags", e));
    await this.checkAdmin();
  },

  async checkAdmin() {
    const { data, error } = await this.client.rpc("is_admin");
    // Before the Phase 2 migration runs, is_admin doesn't exist; treat that as "no".
    this.isAdmin = !error && data === true;
  },

  async signOut() {
    await this.client.auth.signOut();
    this.user = null;
    this.isAdmin = false;
    this.status = "signed-out";
  },

  schedule() {
    if (!this.user) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.push(), 2000);
  },

  async pull() {
    if (!this.user) return;
    this.status = "syncing";
    const { data, error } = await this.client.from("learner_state").select("state").eq("user_id", this.user.id).maybeSingle();
    if (error) { console.error("Pull failed", error); this.status = "error"; return; }
    if (data && data.state) {
      Store.state = Store.merge(Store.state, data.state);
      Store.save(true);
    }
    this.status = "synced";
  },

  async push() {
    if (!this.user) return;
    this.status = "syncing";
    const { error } = await this.client.from("learner_state")
      .upsert({ user_id: this.user.id, state: Store.state, updated_at: new Date().toISOString() });
    // A failed push is retried on the next save; the phone copy is safe meanwhile.
    this.status = error ? "error" : "synced";
    if (error) console.error("Push failed", error);
  }
};
