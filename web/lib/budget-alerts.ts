// Experiment: budget-alerts. Daily Budget Alerts (Specification 4.14, Architecture decision 54): which alert, if any, a change to this month's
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

// `before`: the category's row before the change, so the toast's bar can fill or shrink from there (Architecture decision 56)
export type Alert = { level: 1 | 2 | 3; row: TodayRow; before?: TodayRow; monthSpent: number; budget: number };

// An expense counts as changed when it's new, or its amount, currency, category or date differ
const same = (a: Expense, b: Expense) => a.amount === b.amount && a.currency === b.currency && a.category_id === b.category_id && a.date === b.date;

// Compares the month's expenses before and after a change made in the app. Each category with a new or changed expense
// dated today in the default currency raises an alert if it's nearing or over after the change, every time (1.17.1; 1.17.0
// showed each level once a day). If more than one category qualifies, the one that's gone furthest is chosen.
export function alertFor(before: Expense[], after: Expense[], categories: Category[], today: string, days: number): Alert | null {
  const old = new Map(before.map((e) => [e.id, e]));
  const touched = new Set(
    after.filter((e) => e.date === today && (!old.has(e.id) || !same(old.get(e.id)!, e))).map((e) => e.category_id),
  );
  if (!touched.size) return null;
  const rowsAfter = todayRows(after, categories, today, days);
  const rowsBefore = todayRows(before, categories, today, days);
  let best: Alert | null = null;
  for (const id of touched) {
    const row = rowsAfter.find((r) => r.id === id);
    const level = levelOf(row);
    if (!row || level === 0) continue;
    if (best && best.level >= level) continue;
    const category = categories.find((c) => c.id === id)!;
    const monthSpent = after.filter((e) => e.category_id === id && e.date <= today).reduce((sum, e) => sum + cents(e.amount), 0) / 100;
    best = { level, row, before: rowsBefore.find((r) => r.id === id), monthSpent, budget: category.monthly_budget ?? 0 };
  }
  return best;
}
