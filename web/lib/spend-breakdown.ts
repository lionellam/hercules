// Experiment: spend-breakdown. The figures behind Interactive Spending Breakdown (Specification 4.22), all in whole cents,
// from one month's expenses, so the chart, list and details agree
import { cents, type PaceRow } from "./pace";
import { groupRows } from "./spend-share";
import type { Expense } from "./types";

export const REST_KEY = "rest"; // category keys are their ids, so this can't clash

export type BreakdownSlice = {
  key: string;
  name: string;
  total: number; // cents
  ids: number[]; // the categories it covers
  group: boolean; // "Everything else"
};

// The month's slices, and those inside "Everything else" (empty when there is no such group).
// `rows` are paceRows' rows: sorted largest first
export function breakdown(rows: PaceRow[]) {
  const spent = rows.filter((r) => r.total > 0);
  const one = (r: PaceRow): BreakdownSlice => ({ key: String(r.id), name: r.category, total: cents(r.total), ids: [r.id], group: false });
  const sum = (slices: BreakdownSlice[]) => slices.reduce((s, x) => s + x.total, 0);
  const { shown, rest } = groupRows(spent);
  const slices = shown.map(one);
  const inside = rest.map(one);
  if (inside.length) {
    slices.push({ key: REST_KEY, name: "Everything else", total: sum(inside), ids: rest.map((r) => r.id), group: true });
  }
  return { slices, inside, total: sum(slices), insideTotal: sum(inside) };
}

// The details of one slice. `expenses` are the month's, newest first as the server lists them; `lastDay` is the last
// day counted in "Days with spending": today for this month, the month's last day for a past one
export function sliceStats(expenses: Expense[], ids: number[], lastDay: number) {
  const list = expenses.filter((e) => ids.includes(e.category_id));
  const total = list.reduce((s, e) => s + cents(e.amount), 0);
  // Equal amounts: the later date first, then the one logged later (the list's own order, which the sort keeps)
  const byAmount = [...list].sort((a, b) => cents(b.amount) - cents(a.amount) || b.date.localeCompare(a.date));
  return {
    total,
    count: list.length,
    average: list.length ? Math.round(total / list.length) : 0,
    largest: byAmount.length ? cents(byAmount[0].amount) : 0,
    days: new Set(list.filter((e) => Number(e.date.slice(8)) <= lastDay).map((e) => e.date)).size,
    top: byAmount.slice(0, 3),
  };
}

// A ring segment from fraction `a` to fraction `b` of the circle, clockwise from the top, between radii `inner` and
// `outer`, in a 100 × 100 drawing
export function ringPath(a: number, b: number, outer: number, inner: number) {
  const at = (f: number, r: number) => `${50 + r * Math.sin(2 * Math.PI * f)} ${50 - r * Math.cos(2 * Math.PI * f)}`;
  // An arc can't start and end at the same point, so a whole ring is two half circles each way
  if (b - a > 0.9999) {
    const circle = (r: number, sweep: 0 | 1) => `M${at(0, r)} A${r} ${r} 0 1 ${sweep} ${at(0.5, r)} A${r} ${r} 0 1 ${sweep} ${at(1, r)} Z`;
    return `${circle(outer, 1)} ${circle(inner, 0)}`;
  }
  const large = b - a > 0.5 ? 1 : 0;
  return `M${at(a, outer)} A${outer} ${outer} 0 ${large} 1 ${at(b, outer)} L${at(b, inner)} A${inner} ${inner} 0 ${large} 0 ${at(a, inner)} Z`;
}
