// What Rohan already knows from his other Hindi lessons, taken from his
// Vocabulary Audit (1 Dec 2026). It's added once, so the app doesn't re-teach
// words he's confirmed, Word of the day skips them, and the words he's still
// settling come up for review.
//
// Rewards follow real learning, so nothing here pays a snack: the bhajiya
// milestones and section mangoes it would trigger are marked as already paid.
// Words he has already met in the app are left exactly as they are.
//
// Mihir: to add a later audit, add another entry to PRIOR_LEARNING with a new
// id. Lines are [Hindi, romanisation, English, optional note]. If the Hindi is
// already in the dictionary, the dictionary's romanisation and English are used.

const PRIOR_LEARNING = [
  {
    id: "audit-2026-12-01",
    // Confirmed in his lessons: start as "known" (box 3).
    known: [
      // Verbs
      ["करना", "karna", "to do"],
      ["खाना", "khaana", "to eat; food"],
      ["पीना", "peena", "to drink"],
      ["जाना", "jaana", "to go"],
      ["पढ़ना", "padhna", "to read; to study"],
      ["सोना", "sona", "to sleep"],
      ["खेलना", "khelna", "to play"],
      ["लिखना", "likhna", "to write"],
      ["सुनना", "sunna", "to listen"],
      ["देखना", "dekhna", "to see; to watch"],
      ["बोलना", "bolna", "to speak"],
      ["समझना", "samajhna", "to understand"],
      ["सीखना", "seekhna", "to learn", "not सिखाना, to teach"],
      ["सिखाना", "sikhaana", "to teach", "not सीखना, to learn"],
      ["आना", "aana", "to come", "towards the speaker; से only says where from"],
      ["रहना", "rehna", "to live; to stay"],
      ["मिलना", "milna", "to meet; to get"],
      ["लाना", "laana", "to bring"],
      ["रुकना", "rukna", "to stop; to wait"],
      ["निकलना", "nikalna", "to leave; to come out"],
      ["भेजना", "bhejna", "to send"],
      ["पूछना", "poochhna", "to ask", "the person asked takes से: मैंने उससे पूछा"],
      ["बनाना", "banaana", "to make", "not बताना, to tell"],
      ["बताना", "bataana", "to tell", "not बनाना, to make"],
      // Everyday nouns (gender noted where it's worth remembering)
      ["चाय", "chai", "tea", "feminine"],
      ["टीवी", "TV", "TV"],
      ["किताब", "kitaab", "book", "feminine"],
      ["स्कूल", "school", "school", "masculine"],
      ["बच्चे", "bachche", "children"],
      ["बाज़ार", "baazaar", "market", "masculine"],
      ["मंडी", "mandi", "wholesale market", "feminine"],
      ["घर", "ghar", "house; home", "masculine"],
      ["दोस्त", "dost", "friend"],
      ["विद्यार्थी", "vidyaarthi", "student"],
      ["गणित", "ganit", "maths"],
      ["दोपहर", "dopahar", "afternoon", "feminine"],
      ["शाम", "shaam", "evening", "feminine"],
      ["गाना", "gaana", "song; to sing"],
      ["कहानी", "kahaani", "story", "feminine"],
      ["शोर", "shor", "noise", "masculine"],
      ["भीड़", "bheed", "crowd", "feminine: बड़ी भीड़, बहुत भीड़ थी"],
      ["कुत्ता", "kutta", "dog"],
      ["समय", "samay", "time", "masculine"],
      ["थैला", "thaila", "bag", "masculine"],
      ["दुकान", "dukaan", "shop", "feminine"],
      ["चीज़", "cheez", "thing", "feminine"],
      ["बात", "baat", "matter; something said", "feminine"],
      ["मौसम", "mausam", "weather", "masculine"],
      ["दवा", "dava", "medicine", "feminine, though it ends in -आ"],
      ["रास्ता", "raasta", "way; road", "masculine"],
      ["हवा", "hava", "air; breeze", "feminine, though it ends in -आ"],
      ["पैसा", "paisa", "money", "masculine; पैसे is the plural"],
      ["बारिश", "baarish", "rain", "feminine: बारिश हुई"],
      ["आवाज़", "aavaaz", "voice; sound", "feminine"],
      ["ख़बर", "khabar", "news", "feminine"],
      ["फ़िल्म", "film", "film", "feminine: फ़िल्म चल रही है"],
      ["सेब", "seb", "apple", "masculine"],
      ["चिट्ठी", "chitthi", "letter (post)", "feminine"],
      ["खिलौना", "khilauna", "toy", "masculine"],
      ["लड़की", "ladki", "girl", "feminine"],
      // Household, body, clothes, weather
      ["दरवाज़ा", "darvaaza", "door", "masculine"],
      ["खिड़की", "khidki", "window", "feminine"],
      ["मेज़", "mez", "table", "feminine"],
      ["कुर्सी", "kursi", "chair", "feminine"],
      ["कमरा", "kamra", "room", "masculine"],
      ["फ़ोन", "phone", "phone", "masculine: फ़ोन चल रहा है"],
      ["बिस्तर", "bistar", "bed", "masculine"],
      ["बिछौना", "bichhauna", "bedding"],
      ["हाथ", "haath", "hand", "masculine"],
      ["सिर", "sir", "head", "masculine"],
      ["आँख", "aankh", "eye", "feminine"],
      ["उँगली", "ungli", "finger", "feminine"],
      ["पैर", "pair", "foot; leg", "masculine"],
      ["कमीज़", "kameez", "shirt", "feminine"],
      ["जूता", "joota", "shoe", "masculine"],
      ["कपड़े", "kapde", "clothes", "masculine plural"],
      ["बादल", "baadal", "cloud", "masculine"],
      ["गर्मी", "garmi", "heat; summer", "feminine"],
      ["सर्दी", "sardi", "cold; winter", "feminine"],
      ["ठंडा", "thanda", "cold", "ठंडी with feminine nouns: ठंडी हवा"],
      // Time and frequency
      ["सुबह", "subah", "morning", "feminine"],
      ["रोज़", "roz", "every day"],
      ["हर दिन", "har din", "every day"],
      ["अभी", "abhi", "now; right now"],
      ["आज", "aaj", "today"],
      ["कल", "kal", "yesterday; tomorrow", "the tense tells you which"],
      ["दिन", "din", "day", "masculine"],
      ["रात", "raat", "night", "feminine"],
      ["कल रात", "kal raat", "last night"],
      ["हफ़्ता", "hafta", "week"],
      ["सप्ताह", "saptaah", "week", "more formal than हफ़्ता"],
      ["महीना", "maheena", "month"],
      ["साल", "saal", "year"],
      ["मिनट", "minat", "minute"],
      ["घंटा", "ghanta", "hour"],
      ["पिछले हफ़्ते", "pichhle hafte", "last week"],
      ["पिछले साल", "pichhle saal", "last year"],
      ["परसों", "parson", "the day after tomorrow; the day before yesterday", "the tense tells you which"],
      ["जल्दी", "jaldi", "early; quickly"],
      ["देर से", "der se", "late", "not दूर, far"],
      ["वहाँ", "vahaan", "there"],
      ["फिर", "phir", "then; again"],
      // Colours and question words
      ["लाल", "laal", "red"],
      ["नीला", "neela", "blue"],
      ["हरा", "hara", "green"],
      ["क्या", "kya", "what"],
      ["कौन", "kaun", "who"],
      ["किसने", "kisne", "who (did it)", "कौन + ने, in the past tense"],
      ["कहाँ", "kahaan", "where"],
      ["कब", "kab", "when"],
      ["कैसे", "kaise", "how"],
      ["क्यों", "kyon", "why"],
      ["कितना", "kitna", "how much"],
      ["कौन सा", "kaun sa", "which"],
      // Adjectives
      ["अच्छा", "accha", "good"],
      ["बड़ा", "bada", "big", "not बुरा, bad"],
      ["छोटा", "chhota", "small"],
      ["नया", "naya", "new"],
      ["पुराना", "puraana", "old (things)"],
      ["सुंदर", "sundar", "beautiful"],
      ["गंदा", "ganda", "dirty"],
      ["लंबा", "lamba", "tall; long"],
      ["दूसरा", "doosra", "other; second"],
      ["बातूनी", "baatooni", "talkative"],
      ["भारी", "bhaari", "heavy", "never changes"],
      ["गर्म", "garm", "hot", "never changes"],
      ["पसंद", "pasand", "liked", "मुझे चाय पसंद है: पसंद agrees with what's liked"],
      // Family
      ["भाई", "bhai", "brother"],
      ["बहन", "behen", "sister"],
      ["माँ", "maan", "mother"],
      ["पिता", "pita", "father"],
      ["बेटा", "beta", "son"],
      ["बेटी", "beti", "daughter"],
      ["बेटियाँ", "betiyaan", "daughters"],
      ["दादा", "dada", "grandfather", "dad’s side"],
      ["दादी", "dadi", "grandmother", "dad’s side"],
      ["नाना", "nana", "grandfather", "mum’s side"],
      ["नानी", "nani", "grandmother", "mum’s side"],
      ["पति", "pati", "husband", "not पत्नी, wife"],
      ["पत्नी", "patni", "wife", "not पति, husband"],
      ["चाचा", "chacha", "uncle", "dad’s younger brother"],
      ["मामा", "mama", "uncle", "mum’s brother"],
      ["मौसी", "mausi", "aunt", "mum’s sister"],
      // Connectors
      ["और", "aur", "and"]
    ],
    // Still settling, or new on 1 Dec: start as "learning", spread over a few
    // days so they don't all land on him at once.
    learning: [
      // Gender still settling: learn each with an adjective
      ["बाग़", "baagh", "garden", "masculine: बड़ा बाग़"],
      ["जगह", "jagah", "place", "feminine: अच्छी जगह"],
      ["दही", "dahi", "yoghurt", "masculine, though it ends in -ई: अच्छा दही"],
      ["शहर", "shahar", "city", "masculine: बड़ा शहर"],
      ["सड़क", "sadak", "road", "feminine: लंबी सड़क"],
      ["परीक्षा", "pareeksha", "exam", "feminine, though it ends in -आ: कठिन परीक्षा"],
      ["पानी", "paani", "water", "masculine, though it ends in -ई: ठंडा पानी"],
      ["आदमी", "aadmi", "man", "masculine, though it ends in -ई: अच्छा आदमी"],
      ["सवाल", "savaal", "question", "masculine: अच्छा सवाल"],
      ["अखबार", "akhbaar", "newspaper", "masculine: पुराना अखबार"],
      // Mixed up, or spelled wrong, when typing
      ["बुरा", "bura", "bad", "not बड़ा, big: a big crowd is बड़ी भीड़"],
      ["बुआ", "bua", "aunt", "dad’s sister: पापा की बहन"],
      ["सब्ज़ी", "sabzi", "vegetable", "feminine; spelled with ज़ (dot underneath)"],
      ["खरीदना", "khareedna", "to buy", "spelled with ख, not क़"],
      ["क्योंकि", "kyonki", "because", "spelled with the ं: क्योंकि"],
      ["लेकिन", "lekin", "but", "only when there’s a contrast; otherwise और"],
      // New on 1 Dec, or met but not yet drilled
      ["उठना", "uthna", "to get up"],
      ["पहुँचना", "pahunchna", "to arrive; to reach", "no ने: वह देर से पहुँची"],
      ["देना", "dena", "to give", "बुआ ने सीमा को एक किताब दी"],
      ["चलना", "chalna", "to move; to walk; to work; to go on", "happens by itself: फ़ोन चल रहा है"],
      ["चलाना", "chalaana", "to drive; to run; to operate", "takes an object: गाड़ी चलाना"],
      ["खुश", "khush", "happy", "never changes; the verb shows gender: सीमा खुश थी"],
      ["इतना", "itna", "this much; so much", "agrees with the noun: इतनी देर"],
      ["रविवार", "ravivaar", "Sunday", "रविवार को = on Sunday"],
      ["इसलिए", "isliye", "so; therefore"],
      ["होना", "hona", "to be; to happen", "बारिश हुई = it rained"],
      ["लेना", "lena", "to take"],
      ["फ़ोन करना", "phone karna", "to phone"],
      ["पापा", "papa", "dad"],
      ["दादाजी", "dadaji", "grandfather", "respectful form of दादा"],
      ["मतलब", "matlab", "meaning"],
      // Numbers: recognised, not yet used
      ["तीन", "teen", "three"],
      ["पाँच", "paanch", "five"],
      ["दस", "das", "ten"],
      ["पंद्रह", "pandrah", "fifteen"],
      ["बीस", "bees", "twenty"],
      ["चालीस", "chaalees", "forty"],
      ["सत्तर", "sattar", "seventy"],
      // Sentences from his suggested cards
      ["ठंडी हवा चल रही है", "thandi hava chal rahi hai", "A cool breeze is blowing", "रही because हवा is feminine"],
      ["फ़िल्म चल रही है", "film chal rahi hai", "The film is on"],
      ["बहुत भीड़ थी", "bahut bheed thi", "It was very crowded", "थी because भीड़ is feminine"],
      ["वह बाज़ार से आई", "voh baazaar se aayi", "She came from the market", "से says where from; आना is still 'come'"]
    ]
  }
];

const Prior = {
  // Adds every audit not yet applied. Returns how many words were added.
  apply(now) {
    now = now || Date.now();
    const st = Store.state;
    st.imports = st.imports || {};
    let added = 0, changed = false;
    for (const batch of PRIOR_LEARNING) {
      if (st.imports[batch.id]) continue;
      added += this.applyBatch(batch, now);
      st.imports[batch.id] = { t: now };
      changed = true;
    }
    // Save once, after the snack bookkeeping, so the save's reward check sees
    // the milestones already marked as paid.
    if (changed) Store.save();
    return added;
  },

  applyBatch(batch, now) {
    const s = Store.state.snacks;
    const knownBefore = Store.counts().words + Store.counts().phrases;
    const sectionsBefore = this.completeSections();
    let added = 0;
    const add = (line, i, known) => {
      const [hi, rom, en, note] = line;
      if (Store.rec(hi)) return; // he's already met it in the app: leave it be
      const dict = (typeof DICTIONARY !== "undefined" ? DICTIONARY : []).find((d) => d.hi === hi);
      const item = { hi, rom: dict?.rom || rom, en: dict?.en || en.charAt(0).toUpperCase() + en.slice(1), note: note || dict?.note || "",
        // Sentences (3+ words) are phrases; "कल रात", "फ़ोन करना" are words.
        kind: dict?.kind || (hi.split(" ").length >= 3 ? "phrase" : "word"),
        src: "lessons" };
      const r = Store.ensure(item, now);
      if (known) {
        // Box 3, due back over the next one to three weeks rather than all on one day.
        r.box = Store.KNOWN_BOX;
        r.due = now + (3 + (i % 19)) * DAY;
      } else {
        r.box = 1;
        r.due = now + (i % 4) * DAY; // a few new reviews a day, not forty at once
      }
      added++;
    };
    batch.known.forEach((l, i) => add(l, i, true));
    batch.learning.forEach((l, i) => add(l, i, false));

    // No snacks for words learned elsewhere: count their bhajiyas as paid,
    // and any section they complete as already rewarded.
    const knownAfter = Store.counts().words + Store.counts().phrases;
    s.bhajiyaMilestone += Math.floor(knownAfter / 10) - Math.floor(knownBefore / 10);
    for (const id of this.completeSections()) if (!sectionsBefore.includes(id) && !s.sections[id]) s.sections[id] = now;
    return added;
  },

  // Ids of non-script sections whose every line is known.
  completeSections() {
    if (typeof SECTIONS === "undefined") return [];
    return SECTIONS.filter((sec) => !sec.script).filter((sec) => {
      const lines = ITEMS.filter((i) => i.section === sec.id);
      return lines.length && lines.every((i) => Store.status(i.hi) === "known");
    }).map((sec) => sec.id);
  }
};

if (typeof module !== "undefined") module.exports = { PRIOR_LEARNING, Prior };
