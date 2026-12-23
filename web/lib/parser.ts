import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { matchCategory } from "./category-match";
import { resolveCurrency } from "./currencies";
import { isRealDate, shiftDays } from "./dates";
import { calendar, dateRules, itemPrices, PRICES_RULE, REMARKS_RULE, totalOf } from "./steadier-parsing";

export type ParsedExpense = {
  amount: number | null;
  currency: string;
  category: string;
  merchant: string | null;
  date: string;
  remarks: string | null;
};

export type ParseResult = {
  expense: ParsedExpense;
  model: string;
  usage: { input: number; output: number; thinking: number } | null; // thinking is part of output
};

const MODEL = process.env.HERCULES_MODEL ?? "claude-haiku-5-5";

// Experiment: known-merchants. Intelligent Merchant Selection (Architecture decision 40): only added when there are merchants to match
function merchantRule(knownMerchants: string[]) {
  if (!knownMerchants.length) return "";
  return `

Merchants the user has already used this month or last month (for matching spellings only; this is not a complete list, and the user often buys from merchants not on it):
${knownMerchants.map((m) => `- ${m}`).join("\n")}

- For "merchant": if the input refers to one of the merchants above, even shortened, in different capitals, run together without spaces or only in part (for example "ntuc" or "fairprice" for "NTUC FairPrice"), return that merchant exactly as listed. If the merchant is not on the list, give its name as you would without the list (see the merchant instruction below). The list only corrects spellings: never return null because a merchant is not on it.`;
}

// Experiment: steadier-parsing. With `steadier` off, the prompt has none of its additions (Architecture decision 70)
function buildPrompt(rawInput: string, categories: string[], today: string, knownMerchants: string[], steadier: boolean) {
  const yesterday = shiftDays(today, -1);
  return `You are an expense parser. Extract structured expense details from the user's natural language input.

The user's input is:
"${rawInput}"

${steadier ? calendar(today) : `Today's date is ${today}.`}

The user's available expense categories are:
${categories.map((c) => `- ${c}`).join("\n")}${merchantRule(knownMerchants)}

Instructions:
- Choose the single best-matching category from the list above. If nothing fits, use "Other".
- For "amount", return a number only (no currency symbols). Return null if no amount is given.${steadier ? PRICES_RULE : ""}
- For "currency", return the three-letter ISO 4217 code only if the input names a currency: by its code (e.g. "USD", "MYR"), its name (e.g. "baht", "ringgit", "yen", "US dollars"), or a symbol used by only one currency (e.g. "€", "£", "₩", "₹", "RM", "S$", "US$"). A plain "$" or "¥" on its own does not name a currency. If no currency is named, return null.
- For "date", return the date in YYYY-MM-DD format using these rules in order:
  (1) If the user states a specific date, always use it. If no year is given, assume the year from ${today}.${steadier ? dateRules(rawInput) : ""}
  (2) If the user states a relative date (e.g. "yesterday", "last Friday"), calculate the date by counting back from ${today}.
  (3) If no date is mentioned, use ${today}.
- For "merchant", return the name of the shop, restaurant, or vendor if mentioned, otherwise null.
- For "remarks", capture any extra context the user mentioned that doesn't fit the other fields, otherwise null.${steadier ? REMARKS_RULE : ""}

Examples:
Input: "Grab ride yesterday for $12"
Output: {"amount": 12.00, "currency": null, "category": "Transport", "merchant": null, "date": "${yesterday}", "remarks": null}

Input: "Coffee at Ya Kun for $4.50"
Output: {"amount": 4.50, "currency": null, "category": "Food & Dining", "merchant": "Ya Kun", "date": "${today}", "remarks": null}

Input: "Dinner in Bangkok 450 baht"
Output: {"amount": 450.00, "currency": "THB", "category": "Food & Dining", "merchant": null, "date": "${today}", "remarks": null}`;
}

export class ParseError extends Error {}

// The currency comes back already decided: the one named in the text, otherwise the person's default (Specification 4.6)
export async function parseExpense(
  rawInput: string,
  categories: string[],
  today: string,
  defaultCurrency: string,
  knownMerchants: string[] = [],
  steadier = false,
): Promise<ParseResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new ParseError("Parser is not configured");
    return { expense: standInParse(rawInput, categories, today, defaultCurrency, knownMerchants), model: "stand-in", usage: null };
  }

  const schema = z.object({
    amount: z.number().nullable(),
    currency: z.string().nullable(),
    category: z.enum(categories as [string, ...string[]]),
    merchant: z.string().nullable(),
    date: z.string(),
    remarks: z.string().nullable(),
    ...(steadier && { item_prices: itemPrices }), // Experiment: steadier-parsing
  });
  // The request asks for one of the category names (the SDK sends the list as a description, which isn't enforced). The reply
  // is read with any text allowed there, and matched to the person's own categories below (Architecture decision 5)
  const format = { ...zodOutputFormat(schema), parse: zodOutputFormat(schema.extend({ category: z.string(), item_prices: itemPrices.optional() })).parse };

  const client = new Anthropic();
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    // Experiment: steadier-parsing. Some other models refuse a request that turns thinking off, so only Haiku 5.5 is sent this
    ...(steadier && MODEL.startsWith("claude-haiku-5-5") && { thinking: { type: "disabled" as const } }),
    output_config: { effort: "low", format },
    messages: [{ role: "user", content: buildPrompt(rawInput, categories, today, knownMerchants, steadier) }],
  });

  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new ParseError("The model could not parse this expense");
  }
  const { item_prices, ...out } = response.parsed_output;
  return {
    expense: {
      ...out,
      amount: totalOf(item_prices ?? [], out.amount), // Experiment: steadier-parsing. Unchanged when no prices are listed
      category: matchCategory(out.category, categories),
      currency: resolveCurrency(out.currency, rawInput, defaultCurrency),
      date: isRealDate(out.date) ? out.date : today,
    },
    model: MODEL,
    usage: {
      input: response.usage.input_tokens,
      output: response.usage.output_tokens,
      thinking: response.usage.output_tokens_details?.thinking_tokens ?? 0,
    },
  };
}

// Keyword-based stand-in for local development without an API key.
function standInParse(raw: string, categories: string[], today: string, defaultCurrency: string, knownMerchants: string[]): ParsedExpense {
  const keywords: Record<string, RegExp> = {
    "Food & Dining": /lunch|dinner|breakfast|coffee|kopi|meal|food/i,
    Transport: /grab|taxi|bus|mrt|ride|petrol/i,
    Groceries: /grocer|fairprice|ntuc|cold storage/i,
    Utilities: /sp group|electric|water|internet|phone bill/i,
  };
  const amount = raw.match(/\$?\s?(\d+(?:\.\d{1,2})?)/);
  const merchant = raw.match(/\bat\s+([A-Z][\w'&]*(?:\s+[A-Z][\w'&]*)*)/);
  // Experiment: known-merchants. A rough stand-in for Intelligent Merchant Selection: a known merchant any of whose words is typed
  const words = raw.toLowerCase().split(/[^a-z0-9&']+/).filter((w) => w.length > 2);
  const known = knownMerchants.find((m) => m.toLowerCase().split(/[^a-z0-9&']+/).some((w) => w.length > 2 && words.includes(w)));
  const category =
    Object.entries(keywords).find(([c, re]) => categories.includes(c) && re.test(raw))?.[0] ?? "Other";
  return {
    amount: amount ? parseFloat(amount[1]) : null,
    currency: resolveCurrency(raw.match(/\b(USD|MYR|THB|JPY|EUR|GBP)\b/i)?.[1] ?? null, raw, defaultCurrency),
    category,
    merchant: known ?? (merchant ? merchant[1] : null),
    date: /yesterday/i.test(raw) ? shiftDays(today, -1) : today,
    remarks: null,
  };
}
