// Grammar clinic topics built from sentences already in the app's sections
// (js/data.js), which were checked when those sections were written.
//
// The rule from Rohan's brief: don't invent Hindi. So:
// - "What does this mean?" questions use the section sentences as they are,
//   with English from other sentences as the wrong options.
// - Gap-fill questions blank one word of a section sentence. The right answer
//   always rebuilds that exact sentence (a test checks this). The wrong options
//   are other forms of the same word, chosen so the English cue rules them out.
//   They're the only Hindi written for the clinic: worth a check by a fluent
//   speaker before adding more.
//
// Word order isn't drilled yet: Hindi allows more than one order, so each
// sentence would need its accepted orders listed first.

const GRAMMAR_POINTS = [
  {
    id: "past-ne", title: "Simple past and ने", roadmap: "A3", sections: ["past", "past-2"],
    intro: [
      "Most verbs in the past take ने on the person doing it: मैंने, तुमने. Then the verb matches the thing, not the person: मैंने खाना खाया, but मैंने चाय पी, because चाय is feminine.",
      "Verbs of going and coming never take ने, so they match the person: मैं घर गया, वह कल आई.",
      "था, थी and थे match whoever or whatever is being described: सीमा खुश थी."
    ],
    blanks: [
      { id: "p1", en: "I ate", s: "मैंने खाना ___", answer: "खाया", opts: ["खाई", "खाए"], why: "With ने, the verb matches खाना, which is masculine." },
      { id: "p2", en: "I drank tea", s: "मैंने चाय ___", answer: "पी", opts: ["पिया", "पिए"], why: "With ने, the verb matches चाय, which is feminine." },
      { id: "p3", en: "I ate", s: "___ खाना खाया", answer: "मैंने", opts: ["मैं", "मुझे"], why: "खाना (to eat) takes ने in the past." },
      { id: "p4", en: "I went home (said by a man)", s: "___ घर गया", answer: "मैं", opts: ["मैंने", "मुझे"], why: "जाना never takes ने." },
      { id: "p5", en: "I went home (said by a man)", s: "मैं घर ___", answer: "गया", opts: ["गई", "गए"], why: "No ने, so the verb matches the man speaking." },
      { id: "p6", en: "She came yesterday", s: "वह कल ___", answer: "आई", opts: ["आया", "आए"], why: "आना never takes ने, so the verb matches her." },
      { id: "p7", en: "I saw him / her", s: "मैंने उसे ___", answer: "देखा", opts: ["देखी", "देखे"], why: "When the thing seen has को (उसे), the verb stays masculine." },
      { id: "p8", en: "Seema was happy", s: "सीमा खुश ___", answer: "थी", opts: ["था", "थे"], why: "खुश never changes; थी shows Seema is a woman." },
      { id: "p9", en: "It was very crowded", s: "बहुत भीड़ ___", answer: "थी", opts: ["था", "थे"], why: "भीड़ is feminine." },
      { id: "p10", en: "The weather was good", s: "मौसम अच्छा ___", answer: "था", opts: ["थी", "थे"], why: "मौसम is masculine." },
      { id: "p11", en: "The children were at home", s: "बच्चे घर पर ___", answer: "थे", opts: ["था", "थी"], why: "थे for plurals." },
      { id: "p12", en: "I have seen this film", s: "मैंने यह फ़िल्म ___ है", answer: "देखी", opts: ["देखा", "देखे"], why: "With ने, the verb matches फ़िल्म, which is feminine." },
      { id: "p13", en: "They got home late", s: "___ देर से घर पहुँचे", answer: "वे", opts: ["उन्होंने", "उनसे"], why: "पहुँचना doesn’t take ने, so the subject is just वे." }
    ]
  },
  {
    id: "present", title: "Present: habits and right now", roadmap: "A1–A2", sections: ["present"],
    intro: [
      "-ता, -ती and -ते are for habits: मैं चाय पीती हूँ. रहा, रही and रहे are for right now: वह सो रही है.",
      "Both match the person: जाता for a man, पीती for a woman, and रहते for more than one person, and for आप."
    ],
    blanks: [
      { id: "r1", en: "He speaks Hindi", s: "वह हिंदी ___ है", answer: "बोलता", opts: ["बोलती", "बोलते"], why: "-ता for a man." },
      { id: "r2", en: "She speaks Hindi", s: "वह हिंदी ___ है", answer: "बोलती", opts: ["बोलता", "बोलते"], why: "-ती for a woman." },
      { id: "r3", en: "I drink tea (said by a woman)", s: "मैं चाय ___ हूँ", answer: "पीती", opts: ["पीता", "पीते"], why: "-ती because a woman is speaking." },
      { id: "r4", en: "I go to work every day (said by a man)", s: "मैं रोज़ काम पर ___ हूँ", answer: "जाता", opts: ["जाती", "जा रहा"], why: "-ता for a habit, said by a man. रोज़ (every day) makes it a habit, not right now." },
      { id: "r5", en: "I’m cooking (said by a man)", s: "मैं खाना बना ___ हूँ", answer: "रहा", opts: ["रही", "रहे"], why: "रहा for a man, right now." },
      { id: "r6", en: "She is sleeping", s: "वह सो ___ है", answer: "रही", opts: ["रहा", "रहे"], why: "रही for a woman." },
      { id: "r7", en: "The children are playing", s: "बच्चे खेल ___ हैं", answer: "रहे", opts: ["रहा", "रही"], why: "रहे for more than one." },
      { id: "r8", en: "It’s raining", s: "बारिश हो ___ है", answer: "रही", opts: ["रहा", "रहे"], why: "बारिश is feminine." },
      { id: "r9", en: "Where do you live? (polite, to a man)", s: "आप कहाँ ___ हैं?", answer: "रहते", opts: ["रहता", "रहती"], why: "आप always takes -ते for a man." },
      { id: "r10", en: "What do you do? (to a man, informal)", s: "तुम क्या ___ हो?", answer: "करते", opts: ["करता", "करती"], why: "तुम takes -ते for a man." }
    ]
  },
  {
    id: "future", title: "Future tense", roadmap: "A4", sections: ["future"],
    intro: [
      "The future ending matches the person: मैं कल आऊँगा said by a man, आऊँगी by a woman. वह कल आएगी is “she’ll come tomorrow”.",
      "हम and आप take -एँगे: हम दिल्ली जाएँगे."
    ],
    blanks: [
      { id: "f1", en: "I’ll come tomorrow (said by a man)", s: "मैं कल ___", answer: "आऊँगा", opts: ["आऊँगी", "आएगा"], why: "मैं takes -ऊँगा, and -ा for a man." },
      { id: "f2", en: "She’ll come tomorrow", s: "वह कल ___", answer: "आएगी", opts: ["आएगा", "आऊँगी"], why: "वह takes -एगी for a woman." },
      { id: "f3", en: "We’ll go to Delhi", s: "हम दिल्ली ___", answer: "जाएँगे", opts: ["जाएगा", "जाऊँगा"], why: "हम takes -एँगे." },
      { id: "f4", en: "What will you eat? (to a man)", s: "तुम क्या ___?", answer: "खाओगे", opts: ["खाओगी", "खाएगा"], why: "तुम takes -ओगे for a man." },
      { id: "f5", en: "When will you come? (polite)", s: "आप कब ___?", answer: "आएँगे", opts: ["आएगा", "आओगे"], why: "आप takes -एँगे." },
      { id: "f6", en: "It will rain", s: "बारिश ___", answer: "होगी", opts: ["होगा", "होंगे"], why: "बारिश is feminine." },
      { id: "f7", en: "I’ll call you (said by a man)", s: "मैं तुम्हें फ़ोन ___", answer: "करूँगा", opts: ["करूँगी", "करेगा"], why: "मैं takes -ऊँगा, and -ा for a man." }
    ]
  },
  {
    id: "connectors", title: "Linking words", roadmap: "D5", sections: ["connectors"],
    intro: [
      "और joins two things that happened. लेकिन is for a contrast. क्योंकि gives a reason (because), and इसलिए a result (so).",
      "फिर is then, या is or, अगर … तो is if … then, and जब is when."
    ],
    blanks: [
      { id: "c1", en: "She bought vegetables and went home", s: "उसने सब्ज़ी खरीदी ___ घर गई", answer: "और", opts: ["लेकिन", "क्योंकि"], why: "Two things that happened: और." },
      { id: "c2", en: "I like tea, but not coffee", s: "मुझे चाय पसंद है, ___ कॉफ़ी नहीं", answer: "लेकिन", opts: ["क्योंकि", "इसलिए"], why: "A contrast: लेकिन." },
      { id: "c3", en: "I was late because it was very crowded (said by a man)", s: "मैं देर से आया ___ बहुत भीड़ थी", answer: "क्योंकि", opts: ["इसलिए", "लेकिन"], why: "A reason: क्योंकि." },
      { id: "c4", en: "I was tired, so I went to sleep (said by a man)", s: "मैं थका था, ___ सो गया", answer: "इसलिए", opts: ["क्योंकि", "या"], why: "A result: इसलिए." },
      { id: "c5", en: "Eat first, then study", s: "पहले खाना खाओ, ___ पढ़ो", answer: "फिर", opts: ["या", "क्योंकि"], why: "फिर is then." },
      { id: "c6", en: "Tea or coffee?", s: "चाय ___ कॉफ़ी?", answer: "या", opts: ["क्योंकि", "इसलिए"], why: "या is or." },
      { id: "c7", en: "If it rains, we’ll stay at home", s: "___ बारिश होगी, तो हम घर पर रहेंगे", answer: "अगर", opts: ["क्योंकि", "लेकिन"], why: "अगर … तो is if … then." },
      { id: "c8", en: "When I was little, I played a lot (said by a man)", s: "___ मैं छोटा था, मैं बहुत खेलता था", answer: "जब", opts: ["लेकिन", "या"], why: "जब is when." }
    ]
  }
];

if (typeof module !== "undefined") module.exports = { GRAMMAR_POINTS };
