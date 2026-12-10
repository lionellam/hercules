// Daily Budget Alerts (Specification 4.14, Architecture decision 54): which alert, if any, a change to this month's
// expenses calls for. Measured as Today by category measures it (lib/pace.ts, todayRows), so the two always agree.
import { cents, todayRows, type TodayRow } from "./pace";
import type { Category, Expense } from "./types";

// How far a category has gone today: 0 nothing to say, 1 nearing today's budget (75% or more), 2 over today's budget,
// 3 over the monthly budget. "Monthly budget used" (exactly the budget) and categories without a budget say nothing.
export type AlertLevel = 0 | 1 | 2 | 3;
export const NEAR_SHARE = 0.75;

export function levelOf(r: TodayRow | undefined): AlertLevel {
  if (!r) return 0;
  if (r.state === "over") return 3;
  if (r.state === "warn") return 2;
  if (r.state === "ok" && r.allowance && cents(r.total) >= cents(r.allowance) * NEAR_SHARE) return 1;
  return 0;
}

export type Alert = { level: 1 | 2 | 3; row: TodayRow; monthSpent: number; budget: number };

// An expense counts as changed when it's new, or its amount, currency, category or date differ
const same = (a: Expense, b: Expense) => a.amount === b.amount && a.currency === b.currency && a.category_id === b.category_id && a.date === b.date;

// Compares the month's expenses before and after a change made in the app. Only today's expenses in the default currency
// that are new or changed can raise an alert, and only to a level not already shown today (`shown`, by category id).
// If more than one category rises, the one that went furthest is chosen.
export function alertFor(
  before: Expense[],
  after: Expense[],
  categories: Category[],
  today: string,
  days: number,
  shown: Record<string, number>,
): Alert | null {
  const old = new Map(before.map((e) => [e.id, e]));
  const touched = new Set(
    after.filter((e) => e.date === today && (!old.has(e.id) || !same(old.get(e.id)!, e))).map((e) => e.category_id),
  );
  if (!touched.size) return null;
  const rowsBefore = todayRows(before, categories, today, days);
  const rowsAfter = todayRows(after, categories, today, days);
  let best: Alert | null = null;
  for (const id of touched) {
    const row = rowsAfter.find((r) => r.id === id);
    const level = levelOf(row);
    if (!row || level === 0) continue;
    if (level <= levelOf(rowsBefore.find((r) => r.id === id)) || level <= (shown[id] ?? 0)) continue;
    if (best && best.level >= level) continue;
    const category = categories.find((c) => c.id === id)!;
    const monthSpent = after.filter((e) => e.category_id === id && e.date <= today).reduce((sum, e) => sum + cents(e.amount), 0) / 100;
    best = { level, row, monthSpent, budget: category.monthly_budget ?? 0 };
  }
  return best;
}
