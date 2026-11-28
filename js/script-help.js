// Script help: break any Devanagari text into letter groups (aksharas) and the
// sound each piece makes. Rohan can read most script but not all of it, so
// this is the "query it and check" tool behind every tappable Hindi word.
//
// The per-group sounds are a reading aid, not a full transliteration. Hindi
// drops many final and middle "a" sounds (कमल is "kamal", not "kamala"), so the
// lesson's own romanisation is still shown as the way to actually say it.

const Script = {
  VOWELS: {
    "अ": ["a", "short a, as in ‘about’"], "आ": ["aa", "long a, as in ‘father’"],
    "इ": ["i", "short i, as in ‘sit’"], "ई": ["ee", "long ee, as in ‘see’"],
    "उ": ["u", "short u, as in ‘put’"], "ऊ": ["oo", "long oo, as in ‘moon’"],
    "ऋ": ["ri", "ri, as in ‘rich’"], "ए": ["e", "e, as in ‘they’"],
    "ऐ": ["ai", "ai, as in ‘bat’"], "ओ": ["o", "o, as in ‘go’"],
    "औ": ["au", "au, as in ‘saw’"], "ऑ": ["o", "o, as in ‘hot’ (English loanwords)"]
  },
  MATRAS: {
    "ा": ["aa", "long a sign"], "ि": ["i", "short i sign (written before the letter)"],
    "ी": ["ee", "long ee sign"], "ु": ["u", "short u sign"], "ू": ["oo", "long oo sign"],
    "ृ": ["ri", "ri sign"], "े": ["e", "e sign"], "ै": ["ai", "ai sign"],
    "ो": ["o", "o sign"], "ौ": ["au", "au sign"], "ॉ": ["o", "short o sign (loanwords)"]
  },
  CONSONANTS: {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng", "च": "ch", "छ": "chh", "ज": "j",
    "झ": "jh", "ञ": "ny", "ट": "ṭ", "ठ": "ṭh", "ड": "ḍ", "ढ": "ḍh", "ण": "ṇ", "त": "t",
    "थ": "th", "द": "d", "ध": "dh", "न": "n", "प": "p", "फ": "ph", "ब": "b", "भ": "bh",
    "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h"
  },
  // Letters with a dot underneath (nukta), mostly for Persian, Arabic and
  // English sounds. Unicode has precomposed forms and letter + ़ forms; both
  // are normalised to the base letter + ़ first.
  NUKTA: { "क": ["q", "q, from the back of the throat"], "ख": ["kh", "throaty kh, as in ‘loch’"],
    "ग": ["gh", "throaty g"], "ज": ["z", "z, as in ‘zoo’"], "ड": ["ṛ", "flapped r, tongue curled back"],
    "ढ": ["ṛh", "flapped r with breath"], "फ": ["f", "f, as in ‘fan’"] },
  ASPIRATED: "खघछझठढथधफभ",
  RETROFLEX: "टठडढण",
  DENTAL: "तथदधन",

  consonantInfo(ch, nukta) {
    if (nukta && this.NUKTA[ch]) return { sound: this.NUKTA[ch][0], what: this.NUKTA[ch][1] };
    const notes = [];
    if (this.RETROFLEX.includes(ch)) notes.push("tongue curled back");
    else if (this.DENTAL.includes(ch)) notes.push("tongue on the back of the teeth");
    if (this.ASPIRATED.includes(ch)) notes.push("with a puff of air");
    return { sound: this.CONSONANTS[ch], what: notes.join(", ") || "consonant" };
  },

  // Returns [{text, sound, parts:[{ch, sound, what}]}] for each letter group,
  // with {text, sep:true} for spaces and punctuation.
  breakdown(input) {
    const text = String(input || "").normalize("NFD");
    const chars = Array.from(text);
    const out = [];
    let i = 0;
    const isC = (c) => c in this.CONSONANTS;
    while (i < chars.length) {
      const c = chars[i];
      if (c in this.VOWELS) {
        const g = { text: c, parts: [{ ch: c, sound: this.VOWELS[c][0], what: this.VOWELS[c][1] }], sound: this.VOWELS[c][0] };
        i++;
        this.absorbMarks(chars, g, () => i, (n) => { i = n; });
        out.push(g);
      } else if (isC(c)) {
        const g = { text: "", parts: [], sound: "" };
        // A conjunct is consonant + ् + consonant…; keep it as one group.
        for (;;) {
          const base = chars[i];
          const nukta = chars[i + 1] === "़";
          const info = this.consonantInfo(base, nukta);
          g.text += base + (nukta ? "़" : "");
          g.parts.push({ ch: base + (nukta ? "़" : ""), sound: info.sound + "(a)", what: info.what });
          g.sound += info.sound;
          i += nukta ? 2 : 1;
          if (chars[i] === "्" && isC(chars[i + 1])) {
            g.text += "्";
            g.parts.push({ ch: "◌्", sound: "", what: "halant: joins this letter to the next, no vowel" });
            // The letter before the halant loses its inherent "a".
            g.parts[g.parts.length - 2].sound = info.sound;
            i++;
            continue;
          }
          break;
        }
        const last = g.parts.length - 1;
        if (chars[i] in this.MATRAS) {
          const m = chars[i];
          g.text += m;
          g.parts[last].sound = g.parts[last].sound.replace("(a)", "");
          g.parts.push({ ch: "◌" + m, sound: this.MATRAS[m][0], what: this.MATRAS[m][1] });
          g.sound += this.MATRAS[m][0];
          i++;
        } else if (chars[i] === "्") {
          // A final halant: the consonant is said with no vowel at all.
          g.text += "्";
          g.parts[last].sound = g.parts[last].sound.replace("(a)", "");
          g.parts.push({ ch: "◌्", sound: "", what: "halant: no vowel after this letter" });
          i++;
        } else {
          g.sound += "a";
        }
        this.absorbMarks(chars, g, () => i, (n) => { i = n; });
        out.push(g);
      } else {
        // Spaces, punctuation, numerals and anything else are kept as separators.
        const last = out[out.length - 1];
        if (last && last.sep) last.text += c; else out.push({ text: c, sep: true });
        i++;
      }
    }
    for (const g of out) {
      g.text = g.text.normalize("NFC");
      if (g.parts) g.parts.forEach((p) => { p.ch = p.ch.normalize("NFC"); });
    }
    return out;
  },

  // Nasal signs and visarga come after the vowel of a group.
  absorbMarks(chars, g, getI, setI) {
    let i = getI();
    const marks = { "ं": ["n", "bindu: a nasal n or m sound"], "ँ": ["~", "chandrabindu: say the vowel through the nose"], "ः": ["h", "visarga: a soft breath h"] };
    while (chars[i] in marks) {
      const m = chars[i];
      g.text += m;
      g.parts.push({ ch: "◌" + m, sound: marks[m][0], what: marks[m][1] });
      // Both nasal signs read as a light "n" in the simple romanisation.
      g.sound += marks[m][0] === "~" ? "n" : marks[m][0];
      i++;
    }
    setI(i);
  },

  // True when a string contains Devanagari, so the UI knows what to make tappable.
  isHindi(s) { return /[ऀ-ॿ]/.test(String(s || "")); }
};

if (typeof module !== "undefined") module.exports = Script;
