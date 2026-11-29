// Calls the `tutor` Edge Function (Claude behind the scenes). Needs sign-in:
// the function checks who's asking and caps use per day, so the API key never
// reaches the phone.

const AI = {
  available() { return Sync.enabled() && !!Sync.user; },

  async call(action, payload) {
    if (!this.available()) throw new Error("Sign in first (Settings) to use the tutor.");
    const { data, error } = await Sync.client.functions.invoke("tutor", { body: Object.assign({ action }, payload) });
    if (error) {
      // The function's own message (e.g. "Couldn’t open that page") is more useful than the generic one.
      let msg = "";
      try { msg = (await error.context.json()).error; } catch (e) { /* not JSON: offline or blocked */ }
      throw new Error(msg || "Couldn’t reach the tutor. Check your connection and try again.");
    }
    if (!data || data.error) throw new Error((data && data.error) || "The tutor didn’t answer. Try again.");
    return data;
  }
};
