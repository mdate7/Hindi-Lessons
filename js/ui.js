// Shared UI helpers and the script-help sheet that opens when any Hindi on
// screen is tapped.

const UI = {
  esc(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  // Hindi text that opens script help when tapped. Rendered as a <button> so it
  // is reachable by keyboard and screen readers, styled to look like text.
  hi(text, cls) {
    return `<button type="button" class="hi-tap ${cls || ""}" lang="hi" data-hi="${this.esc(text)}">${this.esc(text)}</button>`;
  },

  icon(name) {
    const p = {
      speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
      back: '<path d="M15 5l-7 7 7 7"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
      cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>',
      check: '<path d="M5 12l5 5 9-10"/>'
    }[name];
    return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  },

  toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
  },

  lookup(hi) {
    return DICTIONARY.find((i) => i.hi === hi) || ITEMS.find((i) => i.hi === hi) || Store.rec(hi)
      || (typeof News !== "undefined" && News.lookup(hi))
      || (typeof Lookup !== "undefined" && Lookup.find(hi))
      || (typeof Listen !== "undefined" && Listen.lookup(hi))
      || (typeof Gift !== "undefined" && Gift.lookup(hi))
      || (typeof NewYear !== "undefined" && NewYear.lookup(hi)) || null;
  },

  // The script-help sheet: letter-by-letter breakdown, meaning, audio, and
  // a button to put the word in My words.
  openScript(text) {
    const item = this.lookup(text);
    const groups = Script.breakdown(text);
    const status = item && item.kind !== "letter" ? Store.status(text) : null;
    const sheet = document.getElementById("sheet");
    const body = groups.filter((g) => !g.sep).map((g) => `
      <div class="akshara">
        <div class="akshara-text" lang="hi">${this.esc(g.text)}</div>
        <ul>${g.parts.map((p) => `<li><span lang="hi">${this.esc(p.ch)}</span> <b>${this.esc((p.sound || "—").replace("(a)", "a"))}</b> <small>${this.esc(p.what)}</small></li>`).join("")}</ul>
      </div>`).join("");
    sheet.querySelector(".sheet-body").innerHTML = `
      <div class="sheet-word" lang="hi">${this.esc(text)}</div>
      ${item ? `<p class="sheet-say"><b>${this.esc(item.rom)}</b>${item.en ? " · " + this.esc(item.en) : ""}${item.note ? ` <small>(${this.esc(item.note)})</small>` : ""}</p>` : `<p class="sheet-say muted">Not in the dictionary yet. Here’s how it’s written.</p>`}
      ${typeof Clinic !== "undefined" ? Clinic.tag(text) : ""}
      ${typeof Flags !== "undefined" ? Flags.button(text, item && item.en, "the word sheet") : ""}
      <div class="row">
        <button type="button" class="btn btn--ghost" data-say="${this.esc(text)}">${this.icon("speaker")} Hear it</button>
        <button type="button" class="btn btn--ghost" data-say-slow="${this.esc(text)}">Slowly</button>
        ${item && item.kind !== "letter" ? (status === "known"
          ? `<span class="pill pill--known">${this.icon("check")} In My words</span>`
          : `<button type="button" class="btn" data-add="${this.esc(text)}">${status ? "I know this now" : "+ My words"}</button>`) : ""}
      </div>
      <h3>Letter by letter</h3>
      <div class="aksharas">${body || '<p class="muted">No Hindi letters found.</p>'}</div>
      <p class="muted small">These are the letters’ own sounds. Spoken Hindi often drops a short “a”, so go by the line in bold above.</p>
      ${typeof AI !== "undefined" && AI.available() ? `<div class="ask" id="ask-box">
        <h3>Ask the tutor</h3>
        <label class="sr" for="ask-q">Your question</label>
        <textarea id="ask-q" rows="2" maxlength="300" placeholder="${item ? "e.g. When would I use this?" : "e.g. What does this mean?"}">${item ? "" : "What does this mean?"}</textarea>
        <button type="button" class="btn btn--ghost" data-act="ask-send" data-hi="${this.esc(text)}" data-no-script>Ask</button>
        <div id="ask-answer" aria-live="polite"></div>
      </div>` : ""}`;
    this.showSheet("How it’s written");
    Speech.say(text);
  },

  // Any other bottom sheet (e.g. confirming a prize). Content is built by the
  // caller, already escaped.
  openSheet(html, label) {
    document.querySelector("#sheet .sheet-body").innerHTML = html;
    this.showSheet(label);
  },

  showSheet(label) {
    const sheet = document.getElementById("sheet");
    sheet.querySelector(".sheet-panel").setAttribute("aria-label", label);
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    sheet.querySelector(".sheet-close").focus();
  },

  // Little drawings of each snack, matching the design canvas.
  snack(id, size) {
    const s = size || 32;
    const art = {
      samosa: '<path d="M16 4 L29 27 H3 Z" fill="#E0A03A" stroke="#8A5A12" stroke-width="2" stroke-linejoin="round"/><path d="M10 21l3-2M17 23l3-2" stroke="#8A5A12" stroke-width="1.6" stroke-linecap="round"/>',
      bhajiya: '<circle cx="16" cy="17" r="10" fill="#C9862B" stroke="#7A4A10" stroke-width="2"/><circle cx="11" cy="14" r="2" fill="#E9B45A"/><circle cx="19" cy="20" r="2.4" fill="#E9B45A"/><circle cx="20" cy="12" r="1.6" fill="#E9B45A"/>',
      dosa: '<path d="M2 20 Q16 6 30 11 L30 20 Q16 27 2 20Z" fill="#E8B34A" stroke="#9A6516" stroke-width="2" stroke-linejoin="round"/><path d="M8 18 Q16 12 26 14" stroke="#9A6516" stroke-width="1.4" fill="none"/>',
      mango: '<path d="M17 9 C26 9 29 18 24 25 C19 31 8 29 6 21 C4 13 10 9 17 9Z" fill="#F7A51C" stroke="#B0650A" stroke-width="2"/><path d="M17 9 C18 5 22 3 26 4 C24 7 20 9 17 9Z" fill="#3E8E41"/>'
    }[id];
    return `<svg class="snack-ic" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">${art}</svg>`;
  },

  closeSheet() {
    document.getElementById("sheet").hidden = true;
    document.body.classList.remove("sheet-open");
  },

  bindGlobal() {
    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-hi],[data-say],[data-say-slow],[data-add],[data-close-sheet],.sheet-close,.sheet-backdrop");
      if (!el) return;
      if (el.matches("[data-close-sheet],.sheet-close,.sheet-backdrop")) return this.closeSheet();
      if (el.dataset.say) return Speech.say(el.dataset.say);
      if (el.dataset.saySlow) return Speech.say(el.dataset.saySlow, true);
      if (el.dataset.add) {
        const item = this.lookup(el.dataset.add);
        if (item) { Store.markKnown(item); this.toast("Added to My words"); this.openScript(el.dataset.add); App.render(); }
        return;
      }
      if (el.dataset.hi && !("noScript" in el.dataset)) { e.preventDefault(); this.openScript(el.dataset.hi); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.closeSheet(); });
  }
};
