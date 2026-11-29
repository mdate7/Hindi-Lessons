// The snacks Rohan earns and the prizes he can swap dosas for.
//
// Snacks are one currency in four sizes, smallest first. Lower snacks turn
// into higher ones automatically: 5 samosas = 1 bhajiya, 5 bhajiyas = 1 mango,
// 4 mangoes = 1 dosa. `value` is each snack's worth in samosas.
//
// Only dosas buy prizes, and a dosa is gone once it's spent, so Rohan chooses
// between a pint now and saving up for something bigger.
//
// Mihir: edit PRIZES to change what's on offer. Keep a prize's id once it has
// been redeemed (old redemptions refer to it); add a new id for a new prize.

const SNACKS = [
  { id: "samosa", name: "Samosa", one: "samosa", plural: "samosas", value: 1, how: "Finish any quiz or review" },
  { id: "bhajiya", name: "Bhajiya", one: "bhajiya", plural: "bhajiyas", value: 5, how: "Every 10 words or phrases you know, or 5 samosas" },
  { id: "mango", name: "Alphonso mango", one: "Alphonso mango", plural: "Alphonso mangoes", value: 25, how: "Know a whole section, master a conversation or an article, or 5 bhajiyas" },
  { id: "dosa", name: "Dosa", one: "dosa", plural: "dosas", value: 100, how: "4 mangoes. The only snack that buys prizes" }
];

const PRIZES = [
  { id: "pint", title: "A pint", cost: { dosa: 1 } },
  { id: "meal-out", title: "A meal out", cost: { dosa: 5 } },
  { id: "dosa-breakfast", title: "A many-dosa breakfast", cost: { dosa: 10 } }
];
