// Experiment: steadier-parsing. What Parse tells the language model when Steadier Parsing is on (Specification 4.7, Architecture
// decision 70). lib/parser.ts adds these to its prompt only then, and turns the model's thinking off.
import { z } from "zod";
import { isRealDate, shiftDays } from "./dates";

const DAYS_BACK = 14;

const weekday = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });

// Today and the days before it, so the model looks a day up instead of working it out. It still decides which day is meant
export function calendar(today: string) {
  const days = Array.from({ length: DAYS_BACK }, (_, i) => shiftDays(today, -i - 1));
  return `Today is ${weekday(today)}, ${today}. The days before it, for working out relative dates:
${days.map((d, i) => `- ${weekday(d)} ${d}${i === 0 ? " (yesterday, last night)" : ""}`).join("\n")}`;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Dates typed with slashes, spelled out day first: "05/12 is 5 December". The model often read them month first when only told
// the rule. A year is given only if typed, and "1/2 chicken" may not be a date at all, so the model still decides that
export function slashDates(text: string) {
  const found = [...text.matchAll(/(?<![\d/.])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/g)].flatMap(([typed, d, m, y]) => {
    const year = y && (y.length === 2 ? `20${y}` : y);
    // With no year typed, 29 February is allowed, so it's checked in a leap year
    if (!isRealDate(`${year ?? "2028"}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`)) return [];
    return [`${typed} is ${Number(d)} ${MONTHS[Number(m) - 1]}${year ? ` ${year}` : ""}`];
  });
  return [...new Set(found)];
}

export function dateRules(text: string) {
  const dates = slashDates(text);
  return `
      A date written with slashes is day/month, never month/day.${dates.length ? ` In this input, if a date is meant: ${dates.join("; ")}.` : ""}
      A day of the week on its own (e.g. "on Saturday") is the most recent one before today, never a future date.`;
}

export const REMARKS_RULE = " If the input gives separate prices for several items, list each item with its price here.";

// The model lists the prices and the app adds them up: without its thinking step, the model often got the total wrong
export const PRICES_RULE = ` A price after a quantity ("2 shirts 39.80") is for all of them, unless the input says "each".
- For "item_prices", if the input gives separate prices for two or more different items, list the price of each, once, without adding them up, with its currency code if the input names one for it and null otherwise. Otherwise return an empty list.`;

export const itemPrices = z.array(z.object({ price: z.number(), currency: z.string().nullable() }));

// The total of several prices, in whole cents so 4.20 + 8.50 is exactly 12.70. Prices in different currencies can't be added,
// so the amount is left blank for the person to fill in. With fewer than two prices, the model's own amount stands
export function totalOf(items: z.infer<typeof itemPrices>, amount: number | null) {
  if (items.length < 2) return amount;
  if (new Set(items.map((i) => i.currency?.trim().toUpperCase() ?? "")).size > 1) return null;
  return items.reduce((sum, i) => sum + Math.round(i.price * 100), 0) / 100;
}
