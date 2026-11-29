// The snacks Rohan earns and the prizes he can swap them for.
// Mihir: edit PRIZES to change what's on offer. A prize's id must stay the
// same once Rohan has redeemed it (old redemptions refer to it); add a new id
// for a new prize instead.

const SNACKS = [
  { id: "samosa", name: "Samosa", one: "samosa", plural: "samosas", how: "Finish any quiz or review" },
  { id: "bhajiya", name: "Bhajiya", one: "bhajiya", plural: "bhajiyas", how: "Every 10 words or phrases you know" },
  { id: "dosa", name: "Dosa", one: "dosa", plural: "dosas", how: "Know every line in a section" },
  { id: "mango", name: "Alphonso mango", one: "Alphonso mango", plural: "Alphonso mangoes", how: "Rare: master a conversation or an article, or 25 words in long-term memory" }
];

const PRIZES = [
  { id: "buy-dosa", title: "Mihir buys you a dosa", cost: { samosa: 10 } },
  { id: "takeaway", title: "You choose the next takeaway", cost: { bhajiya: 3 } },
  { id: "dosa-night", title: "Mihir cooks a dosa night", cost: { dosa: 3 } },
  { id: "day-out", title: "A day out, your pick", cost: { mango: 2 } }
];
