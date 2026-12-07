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

  // Rohan's Listen switch. When it's off nothing plays anywhere, so the one
  // check lives here rather than at every "Hear it" button.
  muted() { return typeof Store !== "undefined" && !!Store.state && Store.state.settings.listen === false; },

  say(text, slow) { this.speak(text, { slow }); },

  // opts: {slow, pitch, onend}. Pitch lets two speakers in a listening
  // episode sound different, since most phones only have one Hindi voice.
  speak(text, opts) {
    opts = opts || {};
    // Muted: say nothing and don't call onend, so a caller that chains lines
    // (a listening episode) stops instead of racing through them silently.
    if (this.muted()) return;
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

// Rohan's two sound switches (from his feedback: "practise without listening
// or talking when I'm on the tube"). They're separate because with headphones
// in he can still listen but can't talk out loud.
const Sound = {
  listen() { return Store.state.settings.listen !== false; },
  speak() { return Store.state.settings.speak !== false; },

  set(key, on) {
    Store.setSetting(key, on);
    // Changing either switch means he's found them, so the tip can go.
    if (!Store.state.settings.soundTip) Store.setSetting("soundTip", true);
    if (key === "listen" && !on) {
      Speech.stop();
      if (typeof Listen !== "undefined") Listen.stop();
      if (typeof Quiz !== "undefined") Quiz.readingOnly();
    }
    UI.toast({
      "listen:true": "Listen on", "listen:false": "Listen off. Quizzes use reading questions.",
      "speak:true": "Speak on", "speak:false": "Speak off. Type your replies in Talk."
    }[key + ":" + on]);
  },

  icon(name, off) {
    const p = {
      listen: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
      speak: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'
    }[name] + (off ? '<path d="M3 3l18 18"/>' : "");
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  },

  // The pair of round switches that sits in a screen's top bar. aria-pressed
  // carries the state for screen readers; the slash and dashed edge show it.
  switches() {
    const btn = (key, label, on) => `<button type="button" class="sound-btn ${on ? "is-on" : ""}" data-act="sound-${key}" aria-pressed="${on}" aria-label="${label}" title="${label} ${on ? "on" : "off"}">${this.icon(key, !on)}</button>`;
    return `<div class="sound" role="group" aria-label="Sound">${btn("listen", "Listen", this.listen())}${btn("speak", "Speak", this.speak())}</div>`;
  },

  // Under the top bar: the one-off tip, and a reminder when both are off so
  // he never wonders why the app has gone quiet at home.
  notes() {
    let out = "";
    if (!Store.state.settings.soundTip) {
      out += `<div class="sound-tip" role="note"><p><b>Practising somewhere busy?</b> The headphones switch turns sound on and off, and the microphone turns speaking on and off. On the tube with headphones in, keep Listen on and turn Speak off.</p><button type="button" class="btn btn--sm btn--gold" data-act="sound-tip-ok">Got it</button></div>`;
    }
    if (!this.listen() && !this.speak()) {
      out += `<div class="quiet-note" role="status"><span><b>Quiet practice</b> · reading and typing only</span><button type="button" class="btn btn--sm btn--gold" data-act="sound-on">Sound on</button></div>`;
    }
    return out;
  }
};
