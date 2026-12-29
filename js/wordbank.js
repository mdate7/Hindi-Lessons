// The word bank: common everyday Hindi words that aren't tied to a lesson.
// They appear in the Dictionary (with a topic filter), can be added to My
// words, and are where the word of the day comes from.
//
// Same line format as data.js: [Hindi, romanisation, English, optional note].
// Words already taught in a section are skipped automatically, so a section
// can later take over a bank word without creating a duplicate.

const WORD_BANK = {
  "Basics": [
    ["मैं", "main", "I"], ["तुम", "tum", "you", "informal"], ["आप", "aap", "you", "polite"],
    ["वह", "voh", "he / she / that"], ["यह", "yeh", "this / he / she"], ["हम", "hum", "we"],
    ["वे", "ve", "they"], ["मेरा", "mera", "my", "मेरी before feminine words"],
    ["तुम्हारा", "tumhaara", "your", "informal"], ["आपका", "aapka", "your", "polite"],
    ["उसका", "uska", "his / her"], ["हमारा", "hamaara", "our"], ["उनका", "unka", "their; his / her (polite)"],
    ["कोई", "koi", "someone / any"], ["कुछ", "kuch", "something / some"], ["सब", "sab", "all / everyone"],
    ["और", "aur", "and / more"], ["लेकिन", "lekin", "but"], ["या", "ya", "or"],
    ["क्योंकि", "kyonki", "because"], ["अगर", "agar", "if"], ["भी", "bhi", "also / too"],
    ["सिर्फ़", "sirf", "only"], ["बहुत", "bahut", "very / a lot"], ["थोड़ा", "thoda", "a little"],
    ["फिर", "phir", "then / again"], ["शायद", "shaayad", "maybe"], ["हर", "har", "every"]
  ],
  "Questions": [
    ["क्या", "kya", "what"], ["कौन", "kaun", "who"], ["कहाँ", "kahaan", "where"],
    ["कब", "kab", "when"], ["क्यों", "kyon", "why"], ["कैसे", "kaise", "how"],
    ["कितना", "kitna", "how much / how many"], ["कौन सा", "kaun sa", "which"]
  ],
  "Doing words": [
    ["होना", "hona", "to be"], ["करना", "karna", "to do"], ["जाना", "jaana", "to go"],
    ["आना", "aana", "to come"], ["पीना", "peena", "to drink"], ["देखना", "dekhna", "to see / to watch"],
    ["सुनना", "sunna", "to listen / to hear"], ["बोलना", "bolna", "to speak"], ["कहना", "kehna", "to say"],
    ["पढ़ना", "padhna", "to read / to study"], ["लिखना", "likhna", "to write"], ["सोना", "sona", "to sleep", "also means gold"],
    ["उठना", "uthna", "to get up"], ["बैठना", "baithna", "to sit"], ["चलना", "chalna", "to walk / to move"],
    ["दौड़ना", "daudna", "to run"], ["देना", "dena", "to give"], ["लेना", "lena", "to take"],
    ["रखना", "rakhna", "to keep / to put"], ["मिलना", "milna", "to meet / to get"], ["सोचना", "sochna", "to think"],
    ["समझना", "samajhna", "to understand"], ["जानना", "jaanna", "to know"], ["सीखना", "seekhna", "to learn"],
    ["सिखाना", "sikhaana", "to teach"], ["पूछना", "poochhna", "to ask"], ["बताना", "bataana", "to tell"],
    ["खेलना", "khelna", "to play"], ["खरीदना", "khareedna", "to buy"], ["बेचना", "bechna", "to sell"],
    ["खोलना", "kholna", "to open"], ["बंद करना", "band karna", "to close / to turn off"], ["शुरू करना", "shuru karna", "to start"],
    ["ख़त्म करना", "khatm karna", "to finish"], ["इंतज़ार करना", "intezaar karna", "to wait"], ["मदद करना", "madad karna", "to help"],
    ["पसंद करना", "pasand karna", "to like"], ["प्यार करना", "pyaar karna", "to love"], ["रहना", "rehna", "to live / to stay"],
    ["लौटना", "lautna", "to come back"], ["भेजना", "bhejna", "to send"], ["पकाना", "pakaana", "to cook"],
    ["धोना", "dhona", "to wash"], ["नहाना", "nahaana", "to have a bath / shower"], ["हँसना", "hansna", "to laugh"],
    ["रोना", "rona", "to cry"], ["भूलना", "bhoolna", "to forget"], ["याद करना", "yaad karna", "to remember / to memorise"],
    ["ढूँढना", "dhoondhna", "to look for"], ["बनाना", "banaana", "to make"], ["चाहना", "chaahna", "to want"],
    ["सकना", "sakna", "to be able to", "used after a verb: मैं जा सकता हूँ"], ["खोना", "khona", "to lose (something)"], ["जीतना", "jeetna", "to win"],
    ["हारना", "haarna", "to lose (a game)"], ["बदलना", "badalna", "to change"], ["पहनना", "pahanna", "to wear"],
    ["गाना", "gaana", "to sing; a song"], ["नाचना", "naachna", "to dance"]
  ],
  "Describing words": [
    ["अच्छा", "accha", "good"], ["बुरा", "bura", "bad"], ["बड़ा", "bada", "big"],
    ["छोटा", "chhota", "small"], ["नया", "naya", "new"], ["पुराना", "puraana", "old (things)"],
    ["बूढ़ा", "boodha", "old (people)"], ["जवान", "jawaan", "young"], ["लंबा", "lamba", "tall / long"],
    ["गरम", "garam", "hot"], ["ठंडा", "thanda", "cold"], ["सुंदर", "sundar", "beautiful"],
    ["ख़ुश", "khush", "happy"], ["उदास", "udaas", "sad"], ["थका", "thaka", "tired"],
    ["आसान", "aasaan", "easy"], ["मुश्किल", "mushkil", "difficult"], ["सस्ता", "sasta", "cheap"],
    ["महँगा", "mehenga", "expensive"], ["तेज़", "tez", "fast / sharp / strong"], ["धीमा", "dheema", "slow"],
    ["साफ़", "saaf", "clean / clear"], ["गंदा", "ganda", "dirty"], ["भरा", "bhara", "full"],
    ["ख़ाली", "khaali", "empty / free"], ["सही", "sahi", "right / correct"], ["ग़लत", "galat", "wrong"],
    ["ज़रूरी", "zaroori", "important / necessary"], ["बीमार", "beemaar", "ill"], ["व्यस्त", "vyast", "busy"],
    ["ज़्यादा", "zyaada", "more / too much"], ["कम", "kam", "less / few"], ["पूरा", "poora", "whole / complete"],
    ["आधा", "aadha", "half"], ["पहला", "pehla", "first"], ["आख़िरी", "aakhri", "last"],
    ["अगला", "agla", "next"], ["पिछला", "pichhla", "previous / last"], ["अमीर", "ameer", "rich"],
    ["ग़रीब", "gareeb", "poor"], ["मज़ेदार", "mazedaar", "fun / tasty"], ["अजीब", "ajeeb", "strange"]
  ],
  "Time & place": [
    ["हमेशा", "hamesha", "always"], ["कभी", "kabhi", "sometimes / ever"], ["कभी नहीं", "kabhi nahin", "never"],
    ["अक्सर", "aksar", "often"], ["जल्दी", "jaldi", "quickly / early"], ["देर", "der", "late / a delay"],
    ["अब", "ab", "now"], ["पहले", "pehle", "before / first"], ["बाद में", "baad mein", "later / afterwards"],
    ["यहाँ", "yahaan", "here"], ["वहाँ", "wahaan", "there"], ["ऊपर", "oopar", "up / above / upstairs"],
    ["नीचे", "neeche", "down / below / downstairs"], ["अंदर", "andar", "inside"], ["बाहर", "baahar", "outside"],
    ["आगे", "aage", "ahead / in front"], ["पीछे", "peechhe", "behind"], ["पास", "paas", "near"],
    ["दूर", "door", "far"], ["साथ", "saath", "with / together"], ["दिन", "din", "day"],
    ["हफ़्ता", "hafta", "week"], ["महीना", "maheena", "month"], ["साल", "saal", "year"],
    ["घंटा", "ghanta", "hour"], ["मिनट", "minat", "minute"], ["समय", "samay", "time"],
    ["वक़्त", "waqt", "time"], ["परसों", "parson", "the day after tomorrow / before yesterday"]
  ],
  "Places": [
    ["घर", "ghar", "home / house"], ["शहर", "shehar", "city"], ["गाँव", "gaon", "village"],
    ["देश", "desh", "country"], ["दुकान", "dukaan", "shop"], ["बाज़ार", "baazaar", "market"],
    ["स्कूल", "school", "school"], ["दफ़्तर", "daftar", "office"], ["अस्पताल", "aspataal", "hospital"],
    ["स्टेशन", "station", "station"], ["हवाई अड्डा", "havaai adda", "airport"], ["सड़क", "sadak", "road"],
    ["रास्ता", "raasta", "way / route"], ["मंदिर", "mandir", "temple"], ["रसोई", "rasoi", "kitchen"],
    ["कमरा", "kamra", "room"], ["बग़ीचा", "bageecha", "garden"], ["जगह", "jagah", "place"]
  ],
  "Things": [
    ["दरवाज़ा", "darwaaza", "door"], ["खिड़की", "khidki", "window"], ["मेज़", "mez", "table"],
    ["कुर्सी", "kursi", "chair"], ["बिस्तर", "bistar", "bed"], ["किताब", "kitaab", "book"],
    ["कलम", "kalam", "pen"], ["फ़ोन", "phone", "phone"], ["चाबी", "chaabi", "key"],
    ["गाड़ी", "gaadi", "car / vehicle"], ["पैसा", "paisa", "money"], ["रुपया", "rupaya", "rupee"],
    ["कपड़े", "kapde", "clothes"], ["जूते", "joote", "shoes"], ["घड़ी", "ghadi", "watch / clock"],
    ["छाता", "chhaata", "umbrella"], ["थाली", "thaali", "plate"], ["गिलास", "gilaas", "glass"],
    ["चम्मच", "chammach", "spoon"], ["बर्तन", "bartan", "pots and pans / dishes"], ["चीज़", "cheez", "thing"],
    ["कुर्ता", "kurta", "kurta"], ["साड़ी", "saadi", "sari"], ["टोपी", "topi", "cap / hat"]
  ],
  "Body": [
    ["सिर", "sir", "head"], ["आँख", "aankh", "eye"], ["कान", "kaan", "ear"],
    ["नाक", "naak", "nose"], ["मुँह", "munh", "mouth"], ["दाँत", "daant", "tooth"],
    ["बाल", "baal", "hair"], ["हाथ", "haath", "hand / arm"], ["पैर", "pair", "foot / leg"],
    ["पेट", "pet", "stomach"], ["दिल", "dil", "heart"], ["गला", "gala", "throat"],
    ["उँगली", "ungli", "finger"], ["कंधा", "kandha", "shoulder"], ["पीठ", "peeth", "back"]
  ],
  "Nature & weather": [
    ["मौसम", "mausam", "weather / season"], ["बारिश", "baarish", "rain"], ["धूप", "dhoop", "sunshine"],
    ["हवा", "hava", "air / wind"], ["आसमान", "aasmaan", "sky"], ["सूरज", "sooraj", "sun"],
    ["चाँद", "chaand", "moon"], ["तारा", "taara", "star"], ["पेड़", "ped", "tree"],
    ["फूल", "phool", "flower"], ["पहाड़", "pahaad", "mountain"], ["नदी", "nadi", "river"],
    ["समुद्र", "samudra", "sea"], ["बर्फ़", "barf", "ice / snow"], ["ठंड", "thand", "cold (weather)"],
    ["गर्मी", "garmi", "heat / summer"], ["सर्दी", "sardi", "winter / a cold"]
  ],
  "People": [
    ["आदमी", "aadmi", "man"], ["औरत", "aurat", "woman"], ["लड़का", "ladka", "boy"],
    ["लड़की", "ladki", "girl"], ["बच्चा", "bachcha", "child"], ["दोस्त", "dost", "friend"],
    ["पड़ोसी", "padosi", "neighbour"], ["मेहमान", "mehmaan", "guest"], ["डॉक्टर", "doctor", "doctor"],
    ["अध्यापक", "adhyaapak", "teacher"], ["पति", "pati", "husband"], ["पत्नी", "patni", "wife"],
    ["रिश्तेदार", "rishtedaar", "relative"], ["लोग", "log", "people"]
  ],
  // For the family tree (family.js). The commoner ones are in the Family sections.
  "More family": [
    ["भैया", "bhaiya", "older brother", "भाई works for any brother"],
    ["दीदी", "didi", "older sister", "बहन works for any sister"],
    ["परदादा", "pardada", "great-grandfather (dad’s side)"],
    ["परदादी", "pardadi", "great-grandmother (dad’s side)"],
    ["परनाना", "parnana", "great-grandfather (mum’s side)"],
    ["परनानी", "parnani", "great-grandmother (mum’s side)"],
    ["चचेरी बहन", "chacheri behen", "dad’s brother’s daughter"],
    ["फुफेरा भाई", "phuphera bhai", "dad’s sister’s son"],
    ["फुफेरी बहन", "phupheri behen", "dad’s sister’s daughter"],
    ["ममेरी बहन", "mameri behen", "mum’s brother’s daughter"],
    ["मौसेरा भाई", "mausera bhai", "mum’s sister’s son"],
    ["मौसेरी बहन", "mauseri behen", "mum’s sister’s daughter"],
    ["भाभी", "bhaabhi", "brother’s wife", "mostly an older brother’s wife"],
    ["जीजा", "jeeja", "sister’s husband", "older sister’s husband"],
    ["बहनोई", "behnoi", "brother-in-law", "younger sister’s husband"],
    ["बहू", "bahu", "son’s wife"],
    ["दामाद", "daamaad", "daughter’s husband"],
    ["पोता", "pota", "son’s son"],
    ["पोती", "poti", "son’s daughter"],
    ["नाती", "naati", "daughter’s son"],
    ["नातिन", "naatin", "daughter’s daughter"],
    ["समधी", "samdhi", "child’s father-in-law", "your son or daughter’s father-in-law"],
    ["समधिन", "samdhin", "child’s mother-in-law", "your son or daughter’s mother-in-law"],
    ["ससुर", "sasur", "father-in-law", "your wife’s or husband’s father"],
    ["सास", "saas", "mother-in-law", "your wife’s or husband’s mother"],
    ["साला", "saala", "wife’s brother", "also a common insult, so take care"],
    ["सलहज", "salhaj", "wife’s brother’s wife"],
    ["साली", "saali", "wife’s sister"],
    ["साढ़ू", "saadhoo", "wife’s sister’s husband"],
    ["जेठ", "jeth", "husband’s older brother"],
    ["जेठानी", "jethaani", "husband’s older brother’s wife"],
    ["देवर", "devar", "husband’s younger brother"],
    ["देवरानी", "devraani", "husband’s younger brother’s wife"],
    ["ननद", "nanad", "husband’s sister"],
    ["नंदोई", "nandoi", "husband’s sister’s husband"],
    ["सौतेली माँ", "sauteli maan", "stepmother"],
    ["सौतेले पिता", "sautele pita", "stepfather"],
    ["सौतेला भाई", "sautela bhai", "stepbrother", "half-brother too"],
    ["सौतेली बहन", "sauteli behen", "stepsister", "half-sister too"]
  ],
  "Feelings & ideas": [
    ["प्यार", "pyaar", "love"], ["ग़ुस्सा", "gussa", "anger"], ["डर", "dar", "fear"],
    ["ख़ुशी", "khushi", "happiness"], ["दुख", "dukh", "sadness / sorrow"], ["मज़ा", "maza", "fun"],
    ["काम", "kaam", "work / a task"], ["छुट्टी", "chhutti", "holiday / day off"], ["नौकरी", "naukri", "job"],
    ["पढ़ाई", "padhaai", "studies"], ["सवाल", "sawaal", "question"], ["जवाब", "jawaab", "answer"],
    ["बात", "baat", "talk / matter / thing said"], ["नाम", "naam", "name"], ["ख़बर", "khabar", "news"],
    ["कहानी", "kahaani", "story"], ["फ़िल्म", "film", "film"], ["खेल", "khel", "game / sport"],
    ["मदद", "madad", "help"], ["ज़िंदगी", "zindagi", "life"], ["दुनिया", "duniya", "world"],
    ["भाषा", "bhaasha", "language"], ["शब्द", "shabd", "word"], ["मतलब", "matlab", "meaning"],
    ["तरीक़ा", "tareeka", "way / method"], ["परेशानी", "pareshaani", "trouble / worry"], ["सपना", "sapna", "dream"],
    ["शादी", "shaadi", "wedding / marriage"], ["त्योहार", "tyohaar", "festival"]
  ],
  "More food": [
    ["अंडा", "anda", "egg"], ["चीनी", "cheeni", "sugar"], ["तेल", "tel", "oil"],
    ["प्याज़", "pyaaz", "onion"], ["आलू", "aaloo", "potato"], ["टमाटर", "tamaatar", "tomato"],
    ["सेब", "seb", "apple"], ["नाश्ता", "naashta", "breakfast / snack"], ["मिठाई", "mithaai", "sweets"],
    ["दही", "dahi", "yoghurt"], ["घी", "ghee", "ghee"], ["पनीर", "paneer", "paneer"],
    ["अचार", "achaar", "pickle"], ["भूख", "bhookh", "hunger"], ["प्यास", "pyaas", "thirst"]
  ],
  "Animals": [
    ["कुत्ता", "kutta", "dog"], ["बिल्ली", "billi", "cat"], ["गाय", "gaay", "cow"],
    ["घोड़ा", "ghoda", "horse"], ["हाथी", "haathi", "elephant"], ["बंदर", "bandar", "monkey"],
    ["शेर", "sher", "lion"], ["चिड़िया", "chidiya", "bird"], ["मोर", "mor", "peacock"],
    ["साँप", "saanp", "snake"], ["मच्छर", "machchhar", "mosquito"], ["कॉकरोच", "cockroach", "cockroach", "Team Cockroach"]
  ],
  "Big numbers": [
    ["तीस", "tees", "thirty"], ["चालीस", "chaalees", "forty"], ["पचास", "pachaas", "fifty"],
    ["सौ", "sau", "a hundred"], ["हज़ार", "hazaar", "a thousand"], ["लाख", "laakh", "a hundred thousand"],
    ["करोड़", "karod", "ten million"]
  ]
};

// Add the bank to the dictionary, skipping anything a section already teaches.
// Two-word entries like बंद करना are still single vocabulary items, so they
// all count as words (the Phrases tab is for sentences).
const BANK_TOPICS = Object.keys(WORD_BANK);
(function () {
  const have = new Set(DICTIONARY.map((d) => d.hi));
  for (const topic of BANK_TOPICS) {
    for (const r of WORD_BANK[topic]) {
      if (have.has(r[0])) continue;
      have.add(r[0]);
      DICTIONARY.push({ hi: r[0], rom: r[1], en: r[2], note: r[3] || "", kind: "word", section: "bank", topic });
    }
  }
})();
