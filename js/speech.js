// Speech uses the phone's own text-to-speech Hindi voice. Most Android phones
// have one; if not, Settings explains how to add "Hindi (India)" in Google
// Speech Services. Nothing is downloaded or sent anywhere.

const Speech = {
  voice: null,
  supported: typeof window !== "undefined" && "speechSynthesis" in window,

  init() {
    if (!this.supported) return;
    const pick = () => {
      try {
        const voices = speechSynthesis.getVoices();
        this.voice = voices.find((v) => /^hi[-_]IN/i.test(v.lang)) || voices.find((v) => /^hi/i.test(v.lang)) || null;
      } catch (e) { this.voice = null; }
    };
    pick();
    try { speechSynthesis.addEventListener("voiceschanged", pick); } catch (e) { /* older browsers */ }
  },

  hasHindiVoice() { return !!this.voice; },

  say(text, slow) { this.speak(text, { slow }); },

  // opts: {slow, pitch, onend}. Pitch lets two speakers in a listening
  // episode sound different, since most phones only have one Hindi voice.
  speak(text, opts) {
    opts = opts || {};
    if (!this.supported || !text) { if (opts.onend) opts.onend(); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = "hi-IN";
      if (this.voice) u.voice = this.voice;
      const rate = (typeof Store !== "undefined" && Store.state.settings.rate) || 0.85;
      u.rate = opts.slow ? Math.max(0.5, rate - 0.3) : rate;
      if (opts.pitch) u.pitch = opts.pitch;
      if (opts.onend) { u.onend = opts.onend; u.onerror = opts.onend; }
      speechSynthesis.speak(u);
    } catch (e) { if (opts.onend) opts.onend(); }
  },

  stop() { try { speechSynthesis.cancel(); } catch (e) { /* nothing playing */ } }
};
