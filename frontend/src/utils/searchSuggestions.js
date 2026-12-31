// The "brain" of the search suggestions. It has no React code in it: give it the list of
// products and what the user typed, and it returns the products worth recommending.

// lower-case, trim and collapse extra spaces: "  Wireless   MOUSE " -> "wireless mouse"
export const normalize = (text) => (text || "").toLowerCase().replace(/\s+/g, " ").trim();

// How different are two words? (the number of letters you must add, remove or change)
// "wirelss" -> "wireless" is 1 (one missing letter).
export function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(
        row[j] + 1, // remove a letter
        row[j - 1] + 1, // add a letter
        previous + (a[i - 1] === b[j - 1] ? 0 : 1) // change a letter
      );
      previous = temp;
    }
  }
  return row[b.length];
}

// How well does ONE typed word match ONE product? Higher is better, 0 means no match.
function exactScore(word, product) {
  const name = normalize(product.name);
  if (name.startsWith(word)) return 100; //  "wire"  ->  "Wireless Mouse"
  if (name.split(" ").some((w) => w.startsWith(word))) return 80; //  "mouse" ->  "Wireless Mouse"
  if (name.includes(word)) return 60; //  "less"  ->  "Wireless Mouse"
  if (normalize(product.category).includes(word)) return 40; //  "fitness" -> a Fitness product
  if (normalize(product.description).includes(word)) return 20; //  found in the description
  return 0;
}

// Same idea, but forgiving of typing mistakes: "wirelss" still matches "wireless".
function fuzzyScore(word, product) {
  if (word.length < 3) return 0;
  const allowed = word.length >= 7 ? 2 : 1; // longer words may have more mistakes
  const words = `${normalize(product.name)} ${normalize(product.category)}`.split(" ");
  return words.some((w) => Math.abs(w.length - word.length) <= allowed && editDistance(word, w) <= allowed)
    ? 10
    : 0;
}

// Every typed word must match the product, and the scores are added up.
function totalScore(words, product, scoreWord) {
  let total = 0;
  for (const word of words) {
    const score = scoreWord(word, product);
    if (score === 0) return 0;
    total += score;
  }
  return total;
}

export const MIN_LETTERS = 2;

// Returns { items, fuzzy }.
//   items - up to `limit` products, best match first
//   fuzzy - true when nothing matched exactly and these are "did you mean" guesses
export function findSuggestions(products, query, limit = 6) {
  const words = normalize(query).split(" ").filter(Boolean);
  // wait for at least 2 letters: a single letter matches almost everything
  if (normalize(query).length < MIN_LETTERS) return { items: [], fuzzy: false };

  const rank = (scoreWord) =>
    products
      .map((product) => ({ product, score: totalScore(words, product, scoreWord) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
      .slice(0, limit)
      .map((entry) => entry.product);

  const exact = rank(exactScore);
  if (exact.length > 0) return { items: exact, fuzzy: false };

  // nothing matched exactly: try again allowing small typing mistakes
  return { items: rank((word, product) => exactScore(word, product) || fuzzyScore(word, product)), fuzzy: true };
}

// Splits a name into pieces so the matching letters can be shown in bold:
//   highlightParts("Wireless Mouse", "mou") -> [{ text: "Wireless ", match: false }, { text: "Mou", match: true }, ...]
export function highlightParts(text, query) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return [{ text, match: false }];

  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); // make symbols safe
  // splitting with a "capture group" gives: [text, MATCH, text, MATCH, text ...]
  // so every second piece (odd position) is a match
  return text
    .split(new RegExp(`(${escaped.join("|")})`, "i"))
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter((part) => part.text !== "");
}
