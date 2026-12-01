// Every lesson's content. Rohan learns from this, so accuracy matters more
// than quantity: each line is [Hindi, romanisation, English, optional note].
// `kind` decides which store a line belongs to (word, phrase or letter).
// Letters carry an example word: [letter, sound, example, example roman, example English].

const SECTIONS = [
  {
    id: "greetings", hi: "नमस्ते", en: "Greetings", kind: "phrase",
    items: [
      ["नमस्ते", "namaste", "Hello"],
      ["धन्यवाद", "dhanyavaad", "Thank you"],
      ["शुक्रिया", "shukriya", "Thanks"],
      ["हाँ", "haan", "Yes"],
      ["नहीं", "nahin", "No"],
      ["कृपया", "kripya", "Please"],
      ["आप कैसे हैं?", "aap kaise hain?", "How are you?", "polite, to a man"],
      ["आप कैसी हैं?", "aap kaisi hain?", "How are you?", "polite, to a woman"],
      ["मैं ठीक हूँ", "main theek hoon", "I am fine"],
      ["आपका नाम क्या है?", "aapka naam kya hai?", "What is your name?"],
      ["मेरा नाम रोहन है", "mera naam Rohan hai", "My name is Rohan"],
      ["माफ़ कीजिए", "maaf kijiye", "Sorry / Excuse me"],
      ["फिर मिलेंगे", "phir milenge", "See you again"],
      ["शुभ रात्रि", "shubh raatri", "Good night"]
    ]
  },
  {
    id: "family", hi: "परिवार", en: "Family", kind: "word",
    items: [
      ["माँ", "maan", "Mother"],
      ["पिता", "pita", "Father"],
      ["भाई", "bhai", "Brother"],
      ["बहन", "behen", "Sister"],
      ["दादा", "dada", "Grandfather", "dad’s side"],
      ["दादी", "dadi", "Grandmother", "dad’s side"],
      ["नाना", "nana", "Grandfather", "mum’s side"],
      ["नानी", "nani", "Grandmother", "mum’s side"],
      ["चाचा", "chacha", "Uncle", "dad’s younger brother"],
      ["मामा", "mama", "Uncle", "mum’s brother"],
      ["मौसी", "mausi", "Aunt", "mum’s sister"],
      ["बुआ", "bua", "Aunt", "dad’s sister"],
      ["बेटा", "beta", "Son"],
      ["बेटी", "beti", "Daughter"]
    ]
  },
  {
    id: "aji", hi: "आजी से बात", en: "Talking to Aji", kind: "phrase",
    items: [
      ["आजी, आप कैसी हैं?", "Aji, aap kaisi hain?", "Aji, how are you?"],
      ["खाना खाया?", "khaana khaaya?", "Have you eaten?"],
      ["हाँ, मैंने खा लिया", "haan, maine kha liya", "Yes, I’ve eaten"],
      ["आपकी तबीयत कैसी है?", "aapki tabiyat kaisi hai?", "How is your health?"],
      ["सब ठीक है", "sab theek hai", "Everything is fine"],
      ["मुझे आपकी याद आती है", "mujhe aapki yaad aati hai", "I miss you"],
      ["मैं जल्दी आऊँगा", "main jaldi aaoonga", "I’ll come soon", "said by a man"],
      ["अपना ख़याल रखिए", "apna khayaal rakhiye", "Take care of yourself"],
      ["ज़रूर", "zaroor", "Of course"],
      ["आप क्या कर रही हैं?", "aap kya kar rahi hain?", "What are you doing?", "to a woman"],
      ["बाद में बात करते हैं", "baad mein baat karte hain", "Let’s talk later"]
    ]
  },
  {
    id: "numbers", hi: "गिनती", en: "Numbers 1–20", kind: "word",
    items: [
      ["एक", "ek", "One · १"], ["दो", "do", "Two · २"], ["तीन", "teen", "Three · ३"],
      ["चार", "chaar", "Four · ४"], ["पाँच", "paanch", "Five · ५"], ["छह", "chhah", "Six · ६"],
      ["सात", "saat", "Seven · ७"], ["आठ", "aath", "Eight · ८"], ["नौ", "nau", "Nine · ९"],
      ["दस", "das", "Ten · १०"], ["ग्यारह", "gyaarah", "Eleven · ११"], ["बारह", "baarah", "Twelve · १२"],
      ["तेरह", "terah", "Thirteen · १३"], ["चौदह", "chaudah", "Fourteen · १४"], ["पंद्रह", "pandrah", "Fifteen · १५"],
      ["सोलह", "solah", "Sixteen · १६"], ["सत्रह", "satrah", "Seventeen · १७"], ["अठारह", "athaarah", "Eighteen · १८"],
      ["उन्नीस", "unnees", "Nineteen · १९"], ["बीस", "bees", "Twenty · २०"]
    ]
  },
  {
    id: "food", hi: "खाना", en: "Food & drink", kind: "word",
    items: [
      ["पानी", "paani", "Water"], ["चाय", "chai", "Tea"], ["दूध", "doodh", "Milk"],
      ["रोटी", "roti", "Flatbread"], ["चावल", "chaaval", "Rice"], ["दाल", "daal", "Lentils"],
      ["सब्ज़ी", "sabzi", "Vegetables / veg curry"], ["फल", "phal", "Fruit"], ["आम", "aam", "Mango"],
      ["केला", "kela", "Banana"], ["नमक", "namak", "Salt"], ["मिर्च", "mirch", "Chilli"],
      ["मीठा", "meetha", "Sweet"], ["तीखा", "teekha", "Spicy"], ["खाना", "khaana", "Food / to eat"]
    ]
  },
  {
    // A family conversation with Uncle Uday, who backs the BJP. Rohan is quietly
    // Team Cockroach (the Cockroach Janta Party, the 2026 online parody of the
    // BJP). He's an uncle, so Rohan uses आप and keeps it polite; the digs stay
    // subtle. Lines are in the order the chat might go, and Uday's likely lines
    // are included so Rohan can understand them as well as reply.
    id: "uday", hi: "उदय से बात", en: "Chatting with Uday", kind: "phrase",
    items: [
      ["नमस्ते उदय, आप कैसे हैं?", "namaste Uday, aap kaise hain?", "Hello Uday, how are you?"],
      ["आजकल क्या चल रहा है?", "aajkal kya chal raha hai?", "What’s going on with you these days?", "Uday might say"],
      ["कुछ ख़ास नहीं, बस हिंदी सीख रहा हूँ", "kuch khaas nahin, bas Hindi seekh raha hoon", "Nothing much, just learning Hindi", "said by a man"],
      ["ख़बरें देखीं?", "khabrein dekhin?", "Have you seen the news?", "Uday might say"],
      ["हाँ, मैंने इंस्टाग्राम पर देखा", "haan, maine Instagram par dekha", "Yes, I saw it on Instagram"],
      ["आजकल कॉकरोच बहुत मशहूर हैं", "aajkal cockroach bahut mashhoor hain", "Cockroaches are very popular these days"],
      ["तुम भी उनमें से हो क्या?", "tum bhi unmein se ho kya?", "Are you one of them too?", "Uday might say"],
      ["मैं तो बस सवाल पूछ रहा हूँ", "main to bas sawaal poochh raha hoon", "I’m only asking questions", "said by a man"],
      ["आप सही कह रहे हैं, लेकिन…", "aap sahi keh rahe hain, lekin…", "You’re right, but…", "to a man"],
      ["यह बात तो सोचने वाली है", "yeh baat to sochne waali hai", "That’s something to think about"],
      ["चलिए, चाय पीते हैं", "chaliye, chai peete hain", "Come on, let’s have some chai"],
      ["उदय, कॉकरोच कभी हार नहीं मानता", "Uday, cockroach kabhi haar nahin maanta", "Uday, a cockroach never gives up", "with a smile, on the way out"]
    ]
  },
  {
    // Cricket banter about "Sandpaper-gate": Cape Town, March 2018, when
    // Australia's Cameron Bancroft was filmed roughening the ball with sandpaper
    // he then hid down his trousers. Captain Steve Smith and vice-captain David
    // Warner were banned for a year, Bancroft for nine months, and Smith wept at
    // his press conference. Hindi cricket talk borrows English words (match,
    // sandpaper, ball tampering), so the useful Hindi is the verbs and judgements
    // around them. It's a chat with Mihir; his likely lines are marked so Rohan can
    // understand them as well as reply.
    id: "sandpaper", hi: "सैंडपेपर कांड", en: "Sandpaper-gate", kind: "phrase",
    items: [
      ["मैच देखा?", "match dekha?", "Did you watch the match?", "Mihir might say"],
      ["याद है, ऑस्ट्रेलिया का सैंडपेपर वाला कांड?", "yaad hai, Australia ka sandpaper waala kaand?", "Remember Australia’s sandpaper scandal?"],
      ["उन्होंने गेंद से छेड़छाड़ की थी", "unhonne gend se chhedchhaad ki thi", "They tampered with the ball"],
      ["उसने सैंडपेपर पैंट में छुपाया था", "usne sandpaper pant mein chhupaaya tha", "He hid the sandpaper in his trousers"],
      ["कैमरे ने सब पकड़ लिया", "camere ne sab pakad liya", "The cameras caught everything"],
      ["कप्तान पर एक साल की पाबंदी लगी", "kaptaan par ek saal ki paabandi lagi", "The captain got a one-year ban"],
      ["स्मिथ रो पड़े थे", "Smith ro pade the", "Smith broke down in tears"],
      ["यह तो सरासर बेईमानी है", "yeh to saraasar beimaani hai", "That’s downright cheating"],
      ["खेल में ईमानदारी सबसे ज़रूरी है", "khel mein imaandaari sabse zaroori hai", "Honesty matters most in sport"],
      ["चलो, कम से कम उन्होंने माफ़ी माँगी", "chalo, kam se kam unhonne maafi maangi", "Well, at least they said sorry"],
      ["अगली बार उनकी जेबें चेक करना!", "agli baar unki jebein check karna!", "Check their pockets next time!", "teasing"]
    ]
  },
  {
    id: "time", hi: "समय और दिन", en: "Time & days", kind: "word",
    items: [
      ["आज", "aaj", "Today"], ["कल", "kal", "Yesterday / tomorrow"], ["अभी", "abhi", "Now / right now"],
      ["सुबह", "subah", "Morning"], ["दोपहर", "dopahar", "Afternoon"], ["शाम", "shaam", "Evening"],
      ["रात", "raat", "Night"], ["सोमवार", "somvaar", "Monday"], ["मंगलवार", "mangalvaar", "Tuesday"],
      ["बुधवार", "budhvaar", "Wednesday"], ["गुरुवार", "guruvaar", "Thursday"], ["शुक्रवार", "shukravaar", "Friday"],
      ["शनिवार", "shanivaar", "Saturday"], ["रविवार", "ravivaar", "Sunday"]
    ]
  },
  {
    id: "colours", hi: "रंग", en: "Colours", kind: "word",
    items: [
      ["लाल", "laal", "Red"], ["नीला", "neela", "Blue"], ["हरा", "hara", "Green"],
      ["पीला", "peela", "Yellow"], ["काला", "kaala", "Black"], ["सफ़ेद", "safed", "White"],
      ["नारंगी", "naarangi", "Orange"], ["गुलाबी", "gulaabi", "Pink"]
    ]
  },
  {
    id: "everyday", hi: "रोज़ की बातें", en: "Everyday phrases", kind: "phrase",
    items: [
      ["मुझे भूख लगी है", "mujhe bhookh lagi hai", "I’m hungry"],
      ["मुझे प्यास लगी है", "mujhe pyaas lagi hai", "I’m thirsty"],
      ["यह क्या है?", "yeh kya hai?", "What is this?"],
      ["कितने का है?", "kitne ka hai?", "How much is it?"],
      ["बाथरूम कहाँ है?", "bathroom kahaan hai?", "Where is the bathroom?"],
      ["मुझे समझ नहीं आया", "mujhe samajh nahin aaya", "I didn’t understand"],
      ["धीरे बोलिए", "dheere boliye", "Please speak slowly"],
      ["मैं हिंदी सीख रहा हूँ", "main Hindi seekh raha hoon", "I’m learning Hindi", "said by a man"],
      ["बहुत अच्छा", "bahut accha", "Very good"],
      ["चलो!", "chalo!", "Let’s go!"]
    ]
  },
  {
    id: "vowels", hi: "स्वर", en: "Script: vowels", kind: "letter", script: true,
    items: [
      ["अ", "a", "अनार", "anaar", "pomegranate"], ["आ", "aa", "आम", "aam", "mango"],
      ["इ", "i", "इमली", "imli", "tamarind"], ["ई", "ee", "ईख", "eekh", "sugarcane"],
      ["उ", "u", "उल्लू", "ullu", "owl"], ["ऊ", "oo", "ऊन", "oon", "wool"],
      ["ए", "e", "एक", "ek", "one"], ["ऐ", "ai", "ऐनक", "ainak", "glasses"],
      ["ओ", "o", "ओस", "os", "dew"], ["औ", "au", "औरत", "aurat", "woman"]
    ]
  },
  {
    id: "consonants", hi: "व्यंजन", en: "Script: consonants", kind: "letter", script: true,
    items: [
      ["क", "ka", "कमल", "kamal", "lotus"], ["ख", "kha", "खरगोश", "khargosh", "rabbit"],
      ["ग", "ga", "गाय", "gaay", "cow"], ["घ", "gha", "घर", "ghar", "house"],
      ["च", "cha", "चम्मच", "chammach", "spoon"], ["छ", "chha", "छाता", "chhaata", "umbrella"],
      ["ज", "ja", "जहाज़", "jahaaz", "ship"], ["झ", "jha", "झंडा", "jhanda", "flag"],
      ["ट", "ṭa", "टमाटर", "tamaatar", "tomato"], ["ठ", "ṭha", "ठंडा", "thanda", "cold"],
      ["ड", "ḍa", "डमरू", "damru", "small drum"], ["ढ", "ḍha", "ढोल", "dhol", "drum"],
      ["त", "ta", "तितली", "titli", "butterfly"], ["थ", "tha", "थाली", "thaali", "plate"],
      ["द", "da", "दरवाज़ा", "darwaaza", "door"], ["ध", "dha", "धनुष", "dhanush", "bow"],
      ["न", "na", "नल", "nal", "tap"], ["प", "pa", "पतंग", "patang", "kite"],
      ["फ", "pha", "फल", "phal", "fruit"], ["ब", "ba", "बतख़", "batakh", "duck"],
      ["भ", "bha", "भालू", "bhaalu", "bear"], ["म", "ma", "मछली", "machhli", "fish"],
      ["य", "ya", "योग", "yog", "yoga"], ["र", "ra", "रथ", "rath", "chariot"],
      ["ल", "la", "लड्डू", "laddoo", "laddoo (sweet)"], ["व", "va", "वन", "van", "forest"],
      ["श", "sha", "शेर", "sher", "lion"], ["स", "sa", "सेब", "seb", "apple"],
      ["ह", "ha", "हाथी", "haathi", "elephant"]
    ]
  }
];

// Flattened items with their section attached, built once. Letters are kept
// out of the dictionary: they live in the script sections only.
const ITEMS = SECTIONS.flatMap((s) => s.items.map((r) =>
  s.kind === "letter"
    ? { hi: r[0], rom: r[1], en: r[4], ex: r[2], exRom: r[3], kind: "letter", section: s.id }
    : { hi: r[0], rom: r[1], en: r[2], note: r[3] || "", kind: s.kind, section: s.id }
));
const DICTIONARY = ITEMS.filter((i) => i.kind !== "letter");
