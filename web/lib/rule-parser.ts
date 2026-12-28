// Experiment: parse-without-ai. Reads an expense note with rules, with no language model (Specification 4.7, Architecture
// decision 74). The rules don't guess: what they can't tell is left blank, or filed under "Other". English only.
import { CURRENCIES, resolveCurrency } from "./currencies";
import { isRealDate, shiftDays } from "./dates";

// A merchant on the person's saved expenses, with the category used most for it. Lists of them are most used first
export type SavedMerchant = { name: string; category: string };

export type RuleExpense = {
  amount: number | null;
  currency: string;
  category: string;
  merchant: string | null;
  date: string;
  remarks: null;
};

// ---- Saved merchants ----

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The name as typed in any capitals, with or without its spaces and apostrophes, as whole words
function namePattern(name: string) {
  const chars = [...name.replace(/[\s'’]/g, "")].map(escape);
  return new RegExp(`(?<![\\p{L}\\p{N}])${chars.join("['’]?\\s*")}(?![\\p{L}\\p{N}])`, "iu");
}

// The saved merchant named in the note. The longest name wins, so "Ya Kun Family Cafe" beats "Ya Kun"
function findSaved(text: string, saved: SavedMerchant[]) {
  const longest = [...saved].sort((a, b) => b.name.length - a.name.length);
  for (const merchant of longest) {
    if (!merchant.name.replace(/[\s'’]/g, "")) continue;
    const found = text.match(namePattern(merchant.name));
    if (found) return { merchant, typed: found[0] };
  }
  return null;
}

// Words too ordinary to stand for a shop on their own: "coffee" doesn't mean The Coffee Bean
const ORDINARY = new Set(
  ("the and for with from at last this next new old ago day days week month today tonight yesterday night morning " +
    "paid cost bill fee shop store stall mart house home work office family express centre center corner " +
    "mum mom dad kids parents friends colleagues storage singapore").split(" "),
);

const wordsOf = (s: string) => s.toLowerCase().replace(/['’]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// A saved merchant named only in part, by whole words of its name ("ntuc" for "NTUC FairPrice"). The word has at least three
// letters and isn't an ordinary one. Of the merchants sharing the words, the one with most of them wins, then the one used
// most: `saved` comes in that order
function findByWord(text: string, saved: SavedMerchant[], categories: string[]) {
  const typed = [...new Set(wordsOf(text))].filter((w) => (w.match(/\p{L}/gu)?.length ?? 0) >= 3 && !ORDINARY.has(w) && !isEveryday(w, categories));
  let best: SavedMerchant | null = null;
  let most = 0;
  for (const merchant of saved) {
    const words = new Set(wordsOf(merchant.name));
    const shared = typed.filter((w) => words.has(w)).length;
    if (shared > most) [best, most] = [merchant, shared];
  }
  return best;
}

// ---- Dates ----

const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// With no year typed, a date that would be in the future is last year's
function dated(day: number, month: number, year: string | undefined, today: string) {
  const full = year && (year.length === 2 ? `20${year}` : year);
  const at = (y: string) => `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  let date = at(full ?? today.slice(0, 4));
  if (!full && date > today) date = at(String(Number(today.slice(0, 4)) - 1));
  return isRealDate(date) ? date : null;
}

// The date the note names, and the note without it, so its figures aren't taken for money
function readDate(text: string, today: string) {
  let date: string | null = null;
  let rest = text;
  const take = (pattern: RegExp, read: (m: string[]) => string | null) => {
    rest = rest.replace(pattern, (...args) => {
      const found = read(args as string[]);
      if (!found) return args[0] as string;
      date ??= found;
      return " | ";
    });
  };
  take(/\b(?:the )?day before yesterday\b/gi, () => shiftDays(today, -2));
  take(/\b(?:yesterday(?:'s)?|last night|ytd|ystd)\b/gi, () => shiftDays(today, -1));
  take(/\b(?:today(?:'s)?|tonight|this (?:morning|afternoon|evening))\b/gi, () => today);
  take(new RegExp(`\\b(\\d{1,2}|${NUMBER_WORDS.join("|")}) days? ago\\b`, "gi"), (m) =>
    shiftDays(today, -(Number(m[1]) || NUMBER_WORDS.indexOf(m[1].toLowerCase()) + 1)));
  take(/\b(?:last|on|this past)\s+(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?\b/gi, (m) => {
    const wanted = WEEKDAYS.findIndex((d) => d.startsWith(m[1].toLowerCase().slice(0, 3)));
    const now = new Date(`${today}T00:00:00Z`).getUTCDay();
    return shiftDays(today, -((now - wanted + 7) % 7 || 7));
  });
  take(new RegExp(`\\b(?:on )?(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTH}\\b(?:\\s+(20\\d{2}))?`, "gi"), (m) =>
    dated(Number(m[1]), MONTH_KEYS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, m[3], today));
  take(new RegExp(`\\b(?:on )?${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![.,]\\d)(?:,?\\s+(20\\d{2}))?`, "gi"), (m) =>
    dated(Number(m[2]), MONTH_KEYS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, m[3], today));
  // Day first. "1/2 chicken" is a fraction, not 1 February
  take(/(?<![\d/.])(?!(?:1\/2|1\/4|3\/4)(?![\d/]))(\d{1,2})\/(\d{1,2})(?:\/(20\d{2}|\d{2}))?(?![\d/])/g, (m) =>
    dated(Number(m[1]), Number(m[2]), m[3], today));
  return { date: date ?? today, rest };
}

// ---- Amount and currency ----

// Figures that aren't money
const NOT_MONEY = [
  /\b\d{1,2}(?:[:.]\d{2})?\s?(?:am|pm)\b/gi, // times
  /\b\d{1,2}:\d{2}\b/g,
  /(?:s\$|\$|rm)?\s?\d+(?:[.,]\d+)?\s?(?:%|percent\b)(?:\s?off\b)?/gi, // percentages
  /(?:s\$|\$|rm)\s?\d+(?:[.,]\d+)?\s?(?:off|discount|voucher|cashback)\b/gi, // discounts
  /\b\d+(?:[.,]\d+)?\s?(?:ml|l|litres?|kg|g|gb|tb|km|m|cm|mm|pax|pcs?|x)(?![\p{L}\p{N}])/giu, // sizes and counts
  /(?<![\p{L}\p{N}])x\s?\d+\b/giu,
  /\b(?:bus|route|room|gate|flight|block|blk|level|unit|no\.?|number|iphone|ipad|terminal)\s?#?\d+\b/gi, // labels
  /#\d+/g,
];

// Words and symbols that name a currency, when next to a figure
const NAMED: [string, string][] = [
  ["us\\$|us ?dollars?", "USD"], ["s\\$|sing(?:apore)? ?dollars?", "SGD"], ["a\\$", "AUD"], ["hk\\$", "HKD"], ["nt\\$", "TWD"],
  ["nz\\$", "NZD"], ["c\\$", "CAD"], ["ringgit|rm", "MYR"], ["rupiah|rp", "IDR"], ["baht|฿", "THB"], ["pesos?|₱", "PHP"],
  ["dong|₫", "VND"], ["yuan|rmb", "CNY"], ["yen", "JPY"], ["won|₩", "KRW"], ["rupees?|₹", "INR"], ["dirhams?", "AED"],
  ["euros?|€", "EUR"], ["pounds?|£", "GBP"], ["francs?", "CHF"], ...CURRENCIES.map((c): [string, string] => [c.code, c.code]),
];
const MARK = `(?:${NAMED.map(([p]) => p).join("|")}|\\$|¥)`;
const FIGURE = new RegExp(
  `(?<![\\p{L}\\p{N}.,-])(${MARK}\\s?)?(\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)(\\s?${MARK}(?![\\p{L}]))?(?![\\p{L}\\p{N}]|[.,]\\d|-\\p{L})`,
  "giu",
);

type Figure = { value: number; code: string | null; symbol: "$" | "¥" | null; whole: boolean; before: string; after: string };

const codeOf = (mark: string) => NAMED.find(([p]) => new RegExp(`^(?:${p})$`, "i").test(mark))?.[1] ?? null;

function readFigures(rest: string): Figure[] {
  let clean = rest;
  for (const pattern of NOT_MONEY) clean = clean.replace(pattern, " | ");
  return [...clean.matchAll(FIGURE)].map((m) => {
    const mark = (m[1] ?? m[3] ?? "").trim();
    const typed = m[2];
    // "12,50" is twelve and a half; "1,480" is one thousand four hundred and eighty
    const value = Number(/^\d+,\d{1,2}$/.test(typed) ? typed.replace(",", ".") : typed.replace(/,/g, ""));
    return {
      value,
      code: mark ? codeOf(mark) : null,
      symbol: mark === "$" || mark === "¥" ? mark : null,
      whole: /^\d+$/.test(typed),
      before: clean.slice(0, m.index).trimEnd(),
      after: clean.slice(m.index + m[0].length),
    };
  });
}

function readMoney(rest: string, defaultCurrency: string) {
  let figures = readFigures(rest).filter((f) => f.value > 0);
  const marked = (f: Figure) => f.code !== null || f.symbol !== null;
  // Among several figures, a small whole number is a count: beside a price with its currency, before a word ("2 coffees"),
  // or after "for" ("lunch for 4")
  if (figures.length > 1) {
    const someMarked = figures.some(marked);
    const prices = figures.filter((f) => {
      if (marked(f) || !f.whole || f.value > 12) return true;
      return !(someMarked || /^\s+(?!and\b|for\b|at\b|on\b)\p{L}/u.test(f.after) || /\bfor$/i.test(f.before));
    });
    if (prices.length) figures = prices;
  }
  // A currency named beside a figure stands; "$" and "¥" are read as for the model's answers
  const currencyOf = (f: Figure) => f.code ?? resolveCurrency(null, f.symbol ?? "", defaultCurrency);
  const named = [...new Set(figures.filter(marked).map(currencyOf))];
  const currency = named.length === 1 ? named[0] : resolveCurrency(null, "", defaultCurrency);
  // Prices in different currencies can't be added, so the amount is left to fill in. Whole cents, so 4.20 + 8.50 is 12.70
  const amount = !figures.length || named.length > 1 ? null : figures.reduce((sum, f) => sum + Math.round(f.value * 100), 0) / 100;
  return { amount, currency };
}

// ---- Merchant and category ----

const NOT_A_NAME = /^(?:the|a|an|my|our|his|her|their|home|work|office|night|noon|lunch|dinner|school)$/i;
const NAME_ENDS = /^(?:for|with|and|on|last|this|yesterday|today|tonight|ago|from|to|in|cost|costs|was|came|paid)$/i;

// The name after "at": its capitalised words, or else the word or two typed there, given capitals
function nameAfterAt(rest: string) {
  const after = rest.match(/(?:^|\s)(?:at|@)\s+([^|,.;:!?()$\d]+)/i)?.[1]?.split(/\s+/).filter(Boolean) ?? [];
  if (!after.length || NOT_A_NAME.test(after[0])) return null;
  const capitalised = /^\p{Lu}/u.test(after[0]);
  const words: string[] = [];
  for (const word of after) {
    if (NAME_ENDS.test(word) || codeOf(word) || (capitalised ? !/^[\p{Lu}&]/u.test(word) : words.length === 2)) break;
    words.push(word);
  }
  while (words.at(-1) === "&") words.pop();
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") || null;
}

// Everyday words for the starting categories (lib/users.ts). A renamed or added category is matched by its own name
const WORDS: Record<string, string> = {
  "Food & Dining": "lunch|dinner|breakfast|brunch|supper|coffee|kopi|teh|tea|meal|snacks?|food|noodles?|rice|toast|sushi|pizza|burger|drinks?|restaurant|cafe|hawker|bakery|dessert|ice cream",
  Transport: "taxi|cab|grab|gojek|bus|mrt|lrt|train|parking|petrol|fuel|toll|tuk ?tuk|ez-?link|ride",
  Groceries: "grocer(?:y|ies)|supermarket|ntuc|fairprice|cold storage|sheng siong|giant|market",
  Entertainment: "movies?|cinema|concert|netflix|spotify|disney\\+|karaoke|games?",
  Utilities: "electricity|water bill|gas bill|utilit(?:y|ies)|sp bill|internet|broadband|phone bill|mobile bill",
  "Health & Medical": "doctor|dentist|clinic|medicine|pharmacy|hospital|panadol|plasters?|vitamins?|physio|medical",
  Household: "detergent|tissues?|furniture|lamp|ikea|cleaning|light ?bulbs?|toiletries",
  Shopping: "shopping|shoes|bag|lazada|shopee|amazon|gift",
  Rent: "rent|rental",
  Clothes: "clothes|shirts?|t-?shirts?|pants|jeans|dress|jacket|socks",
  Education: "textbooks?|tuition|school fees|course fees?",
  "Professional Development": "conference|certification|workshop",
  Travel: "flights?|hotel|airbnb|hostel|visa fee|travel insurance",
};

// Plurals too: "2 coffees"
const hasWord = (text: string, words: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${words})(?:e?s)?(?![\\p{L}\\p{N}])`, "iu").test(text);

// Names among the everyday words: each can still stand for a saved merchant, as "ntuc" does for "NTUC FairPrice"
const BRANDS = new Set("ntuc fairprice sheng siong gojek netflix spotify ikea lazada shopee amazon".split(" "));

// An everyday word for a category, or a word of a category's name
const isEveryday = (word: string, categories: string[]) =>
  !BRANDS.has(word) && (Object.values(WORDS).some((words) => hasWord(word, words)) || categories.some((c) => wordsOf(c).includes(word)));

function categoryByWords(text: string, categories: string[]) {
  const found = categories.filter((category) => {
    if (category === "Other") return false;
    const words = [escape(category.toLowerCase()), ...(WORDS[category] ? [WORDS[category]] : [])].join("|");
    return hasWord(text, words);
  });
  // Words for two categories: it could be either, so neither
  return found.length === 1 ? found[0] : "Other";
}

// ---- The note ----

export function parseByRules(text: string, categories: string[], today: string, defaultCurrency: string, saved: SavedMerchant[]): RuleExpense {
  const known = findSaved(text, saved);
  // A saved name can hold figures ("7-Eleven"), so it is set aside before looking for dates and money
  const { date, rest } = readDate(known ? text.replace(known.typed, " | ") : text, today);
  const { amount, currency } = readMoney(rest, defaultCurrency);
  const afterAt = nameAfterAt(rest);
  // With no saved name in full, part of one will do. A note that says "at" somewhere is matched on that name alone
  const shop = known?.merchant ?? findByWord(afterAt ?? rest, saved, categories);
  const merchant = shop?.name ?? afterAt;
  const usual = shop && categories.includes(shop.category) ? shop.category : null;
  return { amount, currency, category: usual ?? categoryByWords(text, categories), merchant, date, remarks: null };
}
