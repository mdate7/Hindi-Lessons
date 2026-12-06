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
    // Level 2 fills the gap in his lesson notes: the in-laws of each uncle and aunt.
    id: "family-2", series: "family", level: 2, hi: "परिवार २", en: "Family 2", kind: "word",
    items: [
      ["चाची", "chaachi", "Aunt", "चाचा’s wife"],
      ["ताऊ", "taau", "Uncle", "dad’s older brother"],
      ["ताई", "taai", "Aunt", "ताऊ’s wife"],
      ["मामी", "maami", "Aunt", "मामा’s wife"],
      ["मौसा", "mausa", "Uncle", "मौसी’s husband"],
      ["फूफा", "phoopha", "Uncle", "बुआ’s husband"],
      ["भतीजा", "bhateeja", "Nephew", "your brother’s son"],
      ["भतीजी", "bhateeji", "Niece", "your brother’s daughter"],
      ["भांजा", "bhaanja", "Nephew", "your sister’s son"],
      ["भांजी", "bhaanji", "Niece", "your sister’s daughter"],
      ["चचेरा भाई", "chachera bhai", "Cousin", "चाचा’s son"],
      ["ममेरा भाई", "mamera bhai", "Cousin", "मामा’s son"]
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
    id: "numbers-2", series: "numbers", level: 2, hi: "गिनती २", en: "Numbers 2", kind: "word",
    items: [
      ["इक्कीस", "ikkees", "Twenty-one · २१"], ["पच्चीस", "pachchees", "Twenty-five · २५"],
      ["तीस", "tees", "Thirty · ३०"], ["चालीस", "chaalees", "Forty · ४०"],
      ["पचास", "pachaas", "Fifty · ५०"], ["साठ", "saath", "Sixty · ६०"],
      ["सत्तर", "sattar", "Seventy · ७०"], ["अस्सी", "assi", "Eighty · ८०"],
      ["नब्बे", "nabbe", "Ninety · ९०"], ["सौ", "sau", "Hundred · १००"],
      ["हज़ार", "hazaar", "Thousand · १०००"], ["लाख", "laakh", "Hundred thousand · १,००,०००", "written 1,00,000 in India"]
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
    id: "travel", hi: "सफ़र", en: "Travel", kind: "phrase",
    items: [
      ["टिकट कहाँ मिलेगा?", "ticket kahaan milega?", "Where can I get a ticket?"],
      ["स्टेशन कितनी दूर है?", "station kitni door hai?", "How far is the station?"],
      ["यह ट्रेन दिल्ली जाती है?", "yeh train Dilli jaati hai?", "Does this train go to Delhi?"],
      ["मुझे होटल जाना है", "mujhe hotel jaana hai", "I need to go to the hotel"],
      ["सीधे जाइए", "seedhe jaaiye", "Go straight on", "polite"],
      ["बाएँ मुड़िए", "baayen mudiye", "Turn left", "polite"],
      ["दाएँ मुड़िए", "daayen mudiye", "Turn right", "polite"],
      ["भैया, मीटर से चलेंगे?", "bhaiya, meter se chalenge?", "Will you go by the meter?", "to an auto or taxi driver"],
      ["यहीं रोक दीजिए", "yahin rok deejiye", "Stop right here, please"],
      ["कितना समय लगेगा?", "kitna samay lagega?", "How long will it take?"],
      ["क्या यह सीट ख़ाली है?", "kya yeh seat khaali hai?", "Is this seat free?"],
      ["मेरा सामान खो गया है", "mera saamaan kho gaya hai", "My luggage is lost"]
    ]
  },
  {
    id: "politics", hi: "ख़बरें और राजनीति", en: "News & politics", kind: "word",
    items: [
      ["ख़बर", "khabar", "News / a news story"],
      ["राजनीति", "raajneeti", "Politics"],
      ["सरकार", "sarkaar", "Government"],
      ["चुनाव", "chunaav", "Election"],
      ["मतदान", "matdaan", "Voting"],
      ["प्रधानमंत्री", "pradhaanmantri", "Prime minister"],
      ["मंत्री", "mantri", "Minister"],
      ["संसद", "sansad", "Parliament"],
      ["दल", "dal", "Political party", "people also just say पार्टी"],
      ["नेता", "neta", "Leader / politician"],
      ["विपक्ष", "vipaksh", "The opposition"],
      ["जनता", "janta", "The public, the people", "as in Janta Party"],
      ["क़ानून", "kaanoon", "Law"],
      ["बहस", "bahas", "Debate / argument"],
      ["विरोध", "virodh", "Protest / opposition to something"],
      ["अर्थव्यवस्था", "arthvyavastha", "The economy"]
    ]
  },
  {
    // The three tense sections teach patterns, not just phrases: the verb ending
    // changes with who's speaking, so the notes flag the gendered forms.
    id: "present", hi: "वर्तमान काल", en: "Present tense", kind: "phrase",
    items: [
      ["मैं रोज़ काम पर जाता हूँ", "main roz kaam par jaata hoon", "I go to work every day", "said by a man; -ता for habits"],
      ["मैं चाय पीती हूँ", "main chai peeti hoon", "I drink tea", "said by a woman; a man says पीता"],
      ["वह हिंदी बोलता है", "voh Hindi bolta hai", "He speaks Hindi"],
      ["वह हिंदी बोलती है", "voh Hindi bolti hai", "She speaks Hindi"],
      ["आप कहाँ रहते हैं?", "aap kahaan rehte hain?", "Where do you live?", "polite"],
      ["तुम क्या करते हो?", "tum kya karte ho?", "What do you do?", "to a man, informal"],
      ["मैं नहीं जानता", "main nahin jaanta", "I don’t know", "said by a man"],
      ["मैं खाना बना रहा हूँ", "main khaana bana raha hoon", "I’m cooking", "said by a man; रहा = right now"],
      ["वह सो रही है", "voh so rahi hai", "She is sleeping"],
      ["बच्चे खेल रहे हैं", "bachche khel rahe hain", "The children are playing"],
      ["क्या तुम सुन रहे हो?", "kya tum sun rahe ho?", "Are you listening?", "to a man"],
      ["बारिश हो रही है", "baarish ho rahi hai", "It’s raining"]
    ]
  },
  {
    id: "past", hi: "भूतकाल", en: "Past tense", kind: "phrase",
    items: [
      ["मैंने खाना खाया", "maine khaana khaaya", "I ate", "with ने, the verb matches the thing (खाना), not you"],
      ["मैंने चाय पी", "maine chai pee", "I drank tea", "पी because चाय is feminine"],
      ["मैं घर गया", "main ghar gaya", "I went home", "said by a man; जाना never takes ने"],
      ["वह कल आई", "voh kal aayi", "She came yesterday"],
      ["हम बाज़ार गए", "hum baazaar gaye", "We went to the market"],
      ["तुमने क्या कहा?", "tumne kya kaha?", "What did you say?"],
      ["मैंने उसे देखा", "maine use dekha", "I saw him / her"],
      ["तुमने फ़ोन क्यों नहीं उठाया?", "tumne phone kyon nahin uthaaya?", "Why didn’t you pick up the phone?"],
      ["मैं सो रहा था", "main so raha tha", "I was sleeping", "said by a man"],
      ["मैं भारत में था", "main Bhaarat mein tha", "I was in India", "said by a man"],
      ["वह बहुत अच्छा था", "voh bahut accha tha", "It was really good"],
      ["मैं थक गया था", "main thak gaya tha", "I was tired", "said by a man"]
    ]
  },
  {
    // Level 2 follows his grammar notes: था/थी for how things were (where he
    // slipped when typing), then "was doing", "used to" and "has done".
    id: "past-2", series: "past", level: 2, hi: "भूतकाल २", en: "Past tense 2", kind: "phrase",
    items: [
      ["बहुत भीड़ थी", "bahut bheed thi", "It was very crowded", "थी because भीड़ is feminine"],
      ["सीमा खुश थी", "Seema khush thi", "Seema was happy", "खुश never changes; थी shows Seema is a woman"],
      ["मौसम अच्छा था", "mausam accha tha", "The weather was good", "मौसम is masculine"],
      ["बच्चे घर पर थे", "bachche ghar par the", "The children were at home", "थे for plurals"],
      ["बुआ आईं", "bua aayin", "Bua came", "आईं, plural for respect"],
      ["वे देर से घर पहुँचे", "ve der se ghar pahunche", "They got home late", "the subject is वे, never उनसे"],
      ["वह खाना खा रहा था", "voh khaana kha raha tha", "He was eating", "रहा था = was …ing"],
      ["मैं फ़ोन पर बात कर रही थी", "main phone par baat kar rahi thi", "I was on the phone", "said by a woman; a man says रहा था"],
      ["मैं रोज़ क्रिकेट खेलता था", "main roz cricket khelta tha", "I used to play cricket every day", "said by a man; -ता था = used to"],
      ["वह दिल्ली गई है", "voh Dilli gayi hai", "She has gone to Delhi", "गई है = has gone"],
      ["मैंने यह फ़िल्म देखी है", "maine yeh film dekhi hai", "I have seen this film", "देखी because फ़िल्म is feminine"]
    ]
  },
  {
    id: "future", hi: "भविष्य काल", en: "Future tense", kind: "phrase",
    items: [
      ["मैं कल आऊँगा", "main kal aaoonga", "I’ll come tomorrow", "said by a man; a woman says आऊँगी"],
      ["वह कल आएगी", "voh kal aayegi", "She’ll come tomorrow"],
      ["हम दिल्ली जाएँगे", "hum Dilli jaayenge", "We’ll go to Delhi"],
      ["मैं तुम्हें फ़ोन करूँगा", "main tumhein phone karoonga", "I’ll call you", "said by a man"],
      ["तुम क्या खाओगे?", "tum kya khaaoge?", "What will you eat?", "to a man"],
      ["आप कब आएँगे?", "aap kab aayenge?", "When will you come?", "polite"],
      ["बारिश होगी", "baarish hogi", "It will rain"],
      ["वह ठीक हो जाएगा", "voh theek ho jaayega", "He’ll be fine"],
      ["मैं कोशिश करूँगा", "main koshish karoonga", "I’ll try", "said by a man"],
      ["शायद मैं देर से पहुँचूँगा", "shaayad main der se pahunchoonga", "I’ll probably be late", "said by a man"],
      ["कल मिलेंगे", "kal milenge", "See you tomorrow"],
      ["मैं निकलने वाला हूँ", "main nikalne waala hoon", "I’m about to leave", "said by a man; वाला = about to"]
    ]
  },
  {
    // His notes flag लेकिन used where there's no contrast, so each line shows
    // what its linking word is for.
    id: "connectors", hi: "जोड़ने वाले शब्द", en: "Linking words", kind: "phrase",
    items: [
      ["उसने सब्ज़ी खरीदी और घर गई", "usne sabzi khareedi aur ghar gayi", "She bought vegetables and went home", "two things that happened: और"],
      ["मुझे चाय पसंद है, लेकिन कॉफ़ी नहीं", "mujhe chai pasand hai, lekin coffee nahin", "I like tea, but not coffee", "लेकिन only for a contrast"],
      ["मैं देर से आया क्योंकि बहुत भीड़ थी", "main der se aaya kyonki bahut bheed thi", "I was late because it was very crowded", "said by a man; क्योंकि = because"],
      ["मैं थका था, इसलिए सो गया", "main thaka tha, isliye so gaya", "I was tired, so I went to sleep", "said by a man; इसलिए = so"],
      ["पहले खाना खाओ, फिर पढ़ो", "pehle khaana khaao, phir padho", "Eat first, then study", "फिर = then"],
      ["चाय या कॉफ़ी?", "chai ya coffee?", "Tea or coffee?"],
      ["अगर बारिश होगी, तो हम घर पर रहेंगे", "agar baarish hogi, to hum ghar par rahenge", "If it rains, we’ll stay at home", "अगर … तो = if … then"],
      ["जब मैं छोटा था, मैं बहुत खेलता था", "jab main chhota tha, main bahut khelta tha", "When I was little, I played a lot", "said by a man; जब = when"]
    ]
  },
  {
    id: "history", hi: "भारत का इतिहास", en: "Indian history", kind: "word",
    items: [
      ["इतिहास", "itihaas", "History"],
      ["राजा", "raaja", "King"],
      ["रानी", "raani", "Queen"],
      ["सम्राट", "samraat", "Emperor", "e.g. सम्राट अशोक"],
      ["साम्राज्य", "saamraajya", "Empire"],
      ["छत्रपति", "chhatrapati", "Chhatrapati", "the title of Shivaji, the Maratha king"],
      ["युद्ध", "yuddh", "War / battle"],
      ["क़िला", "kila", "Fort"],
      ["महल", "mahal", "Palace"],
      ["मुग़ल", "Mughal", "The Mughals", "ruled much of India from 1526"],
      ["अंग्रेज़", "angrez", "The British / English people"],
      ["स्वतंत्रता संग्राम", "svatantrata sangraam", "The freedom struggle"],
      ["आज़ादी", "aazaadi", "Freedom / independence", "India’s: 15 August 1947"],
      ["बँटवारा", "bantvaara", "Partition", "of India and Pakistan, 1947"],
      ["संविधान", "samvidhaan", "Constitution", "India’s came into force on 26 January 1950"],
      ["गणतंत्र दिवस", "gantantra divas", "Republic Day", "26 January"]
    ]
  },
  {
    id: "hinduism", hi: "हिंदू धर्म", en: "Hinduism", kind: "word",
    items: [
      ["धर्म", "dharm", "Religion / duty"],
      ["भगवान", "bhagvaan", "God"],
      ["देवी", "devi", "Goddess"],
      ["मंदिर", "mandir", "Temple"],
      ["पूजा", "pooja", "Worship, a prayer ritual"],
      ["आरती", "aarti", "Aarti", "prayer sung while waving lamps"],
      ["प्रसाद", "prasaad", "Prasad", "food offered to God, then shared"],
      ["दीया", "diya", "Clay lamp"],
      ["मंत्र", "mantra", "Mantra"],
      ["आशीर्वाद", "aashirvaad", "Blessing"],
      ["व्रत", "vrat", "A religious fast"],
      ["कर्म", "karm", "Karma, actions"],
      ["पुनर्जन्म", "punarjanm", "Rebirth"],
      ["त्योहार", "tyohaar", "Festival"],
      ["दिवाली", "Diwali", "Diwali", "the festival of lights"],
      ["होली", "Holi", "Holi", "the festival of colours"],
      ["गणपति", "Ganpati", "Ganesh", "Ganeshotsav is huge in Maharashtra"]
    ]
  },
  {
    id: "cooking", hi: "खाना बनाना", en: "Cooking", kind: "word",
    items: [
      ["पकाना", "pakaana", "To cook"],
      ["काटना", "kaatna", "To cut / chop"],
      ["तलना", "talna", "To fry"],
      ["उबालना", "ubaalna", "To boil"],
      ["भूनना", "bhoonna", "To roast / brown"],
      ["मिलाना", "milaana", "To mix"],
      ["तड़का", "tadka", "Tadka", "spices sizzled in hot oil or ghee"],
      ["हल्दी", "haldi", "Turmeric"],
      ["जीरा", "jeera", "Cumin"],
      ["प्याज़", "pyaaz", "Onion"],
      ["लहसुन", "lahsun", "Garlic"],
      ["अदरक", "adrak", "Ginger"],
      ["तेल", "tel", "Oil"],
      ["घी", "ghee", "Ghee", "clarified butter"],
      ["आटा", "aata", "Wheat flour"],
      ["कड़ाही", "kadaahi", "Kadai", "deep, rounded pan"]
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

// Levels. Every section is level 1 of its own series unless it says otherwise.
// A harder follow-up is a new section placed after it, sharing the series:
//   { id: "travel-2", series: "travel", level: 2, hi: "सफ़र २", en: "Travel 2", … }
// Only the highest level in a series offers "Ask for the next level", so
// Rohan always asks for the one that doesn't exist yet.
const Levels = {
  of(s) { return s.level || 1; },
  series(s) { return s.series || s.id; },
  // The level-1 section names the series, so requests read the same at every level.
  name(s) {
    const first = SECTIONS.find((x) => this.series(x) === this.series(s) && this.of(x) === 1);
    return (first || s).en;
  },
  isTop(s) { return !SECTIONS.some((x) => this.series(x) === this.series(s) && this.of(x) > this.of(s)); },
  // The request's opening words, also used to spot one he's already sent.
  requestKey(s) { return `Next level of “${this.name(s)}” (level ${this.of(s) + 1})`; },
  requestText(s) { return `${this.requestKey(s)}: more words and harder sentences, please. `; }
};
