// The birthday welcome: a short swipe-through Rohan sees the first time he
// opens the app (or from the #birthday link Mihir sends). It explains what
// the app does in his brother's voice and gets it installed and signed in.
// Replayable from Settings.
//
// Mihir: the words on each slide are in WELCOME below. Edit freely.

const WELCOME = {
  from: "Mihir",
  message: "Happy birthday, bhai! I built you something. It’s an app for learning Hindi at your own pace: no nagging, no streaks to lose, and real prizes from me for real learning. Swipe through for the quick tour.",
  // A birthday present in his tiffin: one dosa, enough for a pint straight away.
  // Set to 0 to start him from nothing.
  giftDosas: 1
};

const Welcome = {
  installEvent: null, // Chrome's "add to home screen" prompt, saved for the button

  slides() {
    const gift = WELCOME.giftDosas;
    return [
      {
        art: "cake",
        title: `<span lang="hi">जन्मदिन मुबारक</span>, ${UI.esc(Store.state.name)}!`,
        body: `<p>${UI.esc(WELCOME.message)}</p><p class="welcome-from">${UI.esc(WELCOME.from)}</p>`
      },
      {
        art: "cards",
        title: "Learn in small bites",
        body: `<p>Pick a <b>section</b> (family, chatting with Aji, chatting with Uday, numbers…), flip through the cards, then take the quiz.</p>
          <p>Get something wrong? It just comes back sooner. There are <b>no lives, no streaks and no guilt</b>. Skip a week and nothing is lost.</p>`
      },
      {
        art: "script",
        title: "Tap any Hindi word",
        body: `<p>Everything is in Hindi script, because you can read it. When you get stuck, <b>tap the word</b> to see it letter by letter, hear it, and ask the tutor about it.</p>
          <p class="welcome-try">Try it: ${UI.hi("नमस्ते")}</p>`
      },
      {
        art: "tiffin",
        title: "Earn snacks, win real treats",
        body: `<p>Quizzes earn samosas. Words you know earn bhajiyas. Finishing a section or mastering a conversation earns an Alphonso mango.</p>
          <p>They add up: <b>5 samosas → bhajiya, 5 bhajiyas → mango, 4 mangoes → dosa</b>. Dosas buy prizes from me: a pint (1), a meal out (5) or a many-dosa breakfast (10).</p>
          ${gift ? `<p class="welcome-gift">${UI.snack("dosa", 40)}<span><b>Birthday present:</b> ${gift === 1 ? "there’s already a dosa" : `there are already ${gift} dosas`} in your tiffin. Spend it on a pint now, or start saving.</span></p>` : ""}`
      },
      {
        art: "talk",
        title: "Real Hindi, not textbook Hindi",
        body: `<p><b>Talk</b>: practise conversations, like Aji ringing on a Sunday or Uday over chai (Team Cockroach, obviously). The tutor plays them and gently fixes your Hindi.</p>
          <p><b>News</b>: paste a Hindi article and read it with help, saving the new words as you go.</p>
          <p>There’s also a <b>word of the day</b>, and you can look up any word you want.</p>`
      },
      {
        art: "ideas",
        title: "You’re the boss of this app",
        body: `<p>Want a new section, a feature, or something fixed? Use <b>Ideas for Mihir</b> (on Home and in Settings). It comes straight to me, and you can vote on what matters most.</p>`
      },
      {
        art: "phone",
        title: "Two quick things",
        body: `<ol class="welcome-steps">
            <li><b>Put it on your home screen.</b> ${this.installEvent ? "Tap the button below." : "In Chrome, tap ⋮ then <b>Install app</b> or <b>Add to home screen</b>."}</li>
            <li><b>Sign in with your email</b> (Settings). It saves your progress and lets prizes and ideas reach me. You’ll get a code by email.</li>
          </ol>
          ${this.installEvent ? `<button type="button" class="btn btn--wide" data-act="welcome-install">Install the app</button>` : ""}`
      }
    ];
  },

  // Simple drawings for each slide, in the app's colours.
  art(kind) {
    const s = {
      cake: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="22" y="52" width="76" height="36" rx="8" fill="var(--rani)"/><rect x="30" y="34" width="60" height="22" rx="6" fill="var(--marigold)"/><path d="M22 66 q9 8 19 0 t19 0 t19 0 t19 0" fill="none" stroke="var(--marigold-soft)" stroke-width="4"/><rect x="57" y="18" width="6" height="16" rx="2" fill="var(--peacock)"/><path d="M60 6 q6 7 0 12 q-6 -5 0 -12z" fill="var(--marigold)"/></svg>`,
      cards: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="18" y="22" width="56" height="66" rx="10" fill="var(--peacock)" transform="rotate(-8 46 55)"/><rect x="44" y="14" width="56" height="70" rx="10" fill="var(--surface)" stroke="var(--rani)" stroke-width="4"/><text x="72" y="58" text-anchor="middle" font-size="30" font-weight="800" fill="var(--rani)" font-family="Baloo 2, sans-serif">भा</text></svg>`,
      script: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="10" y="20" width="30" height="40" rx="8" fill="var(--peacock)"/><rect x="45" y="20" width="30" height="40" rx="8" fill="var(--peacock)"/><rect x="80" y="20" width="30" height="40" rx="8" fill="var(--peacock)"/><text x="25" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="var(--marigold)">न</text><text x="60" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="var(--marigold)">म</text><text x="95" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="var(--marigold)">स्ते</text><circle cx="88" cy="80" r="9" fill="var(--rani)"/></svg>`,
      tiffin: `<svg viewBox="0 0 120 100" aria-hidden="true"><g transform="translate(6 30) scale(1.2)">${UI.snack("samosa", 32).replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(32 30) scale(1.2)">${UI.snack("bhajiya", 32).replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(58 30) scale(1.2)">${UI.snack("mango", 32).replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(82 30) scale(1.2)">${UI.snack("dosa", 32).replace(/<\/?svg[^>]*>/g, "")}</g></svg>`,
      talk: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="4" y="14" width="80" height="34" rx="14" fill="var(--surface)" stroke="var(--line)" stroke-width="3"/><text x="44" y="37" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text)">खाना खाया?</text><rect x="44" y="56" width="66" height="30" rx="14" fill="var(--rani)"/><text x="77" y="77" text-anchor="middle" font-size="15" font-weight="700" fill="var(--rani-ink)">हाँ, आजी!</text></svg>`,
      ideas: `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 14 a26 26 0 0 1 16 46 v10 h-32 v-10 a26 26 0 0 1 16 -46z" fill="var(--marigold)"/><rect x="46" y="74" width="28" height="8" rx="3" fill="var(--peacock)"/><rect x="50" y="85" width="20" height="6" rx="3" fill="var(--peacock)"/></svg>`,
      phone: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="38" y="6" width="44" height="88" rx="10" fill="var(--text)"/><rect x="42" y="14" width="36" height="70" rx="4" fill="var(--bg)"/><rect x="48" y="22" width="24" height="24" rx="6" fill="var(--peacock)"/><circle cx="60" cy="34" r="7" fill="var(--marigold)"/><circle cx="60" cy="34" r="3" fill="var(--rani)"/></svg>`
    }[kind];
    return `<div class="welcome-art">${s}</div>`;
  },

  render() {
    const slides = this.slides();
    const petals = Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 53) % 100}%;animation-delay:${(i % 6) * 0.45}s;animation-duration:${4 + (i % 4)}s"></i>`).join("");
    return `<section class="welcome" aria-label="Welcome">
      <div class="petals" aria-hidden="true">${petals}</div>
      <div class="welcome-track" id="welcome-track">
        ${slides.map((s, i) => `<article class="welcome-slide" aria-label="${i + 1} of ${slides.length}">
          ${this.art(s.art)}<h1>${s.title}</h1><div class="welcome-body">${s.body}</div>
        </article>`).join("")}
      </div>
      <div class="welcome-nav">
        <button type="button" class="btn btn--ghost" data-act="welcome-skip">Skip</button>
        <div class="dots" aria-hidden="true">${slides.map((_, i) => `<span data-dot="${i}"></span>`).join("")}</div>
        <button type="button" class="btn" data-act="welcome-next" id="welcome-next">Next</button>
      </div>
    </section>`;
  },

  // Keeps the dots and the Next button in step with swiping.
  wire() {
    const track = document.getElementById("welcome-track");
    if (!track) return;
    const update = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      const n = track.children.length;
      document.querySelectorAll("[data-dot]").forEach((d) => d.classList.toggle("is-on", Number(d.dataset.dot) === i));
      document.getElementById("welcome-next").textContent = i >= n - 1 ? "Let’s go!" : "Next";
    };
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
  },

  next() {
    const track = document.getElementById("welcome-track");
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i >= track.children.length - 1) return this.finish();
    track.children[i + 1].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  },

  // Marks the welcome as seen and gives the birthday dosa, once ever.
  finish() {
    const s = Store.state;
    if (!s.welcomed) {
      s.welcomed = Date.now();
      if (WELCOME.giftDosas && !s.snacks.mangoPaid["gift:birthday"]) {
        s.snacks.mangoPaid["gift:birthday"] = Date.now();
        s.snacks.earned.dosa += WELCOME.giftDosas;
      }
      Store.save();
    }
    location.hash = "#home";
  },

  async install() {
    if (!this.installEvent) return;
    this.installEvent.prompt();
    try { await this.installEvent.userChoice; } catch (e) { /* dismissed */ }
    this.installEvent = null;
  }
};
