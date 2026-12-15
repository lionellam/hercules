// Daily Budget Alerts (Specification 4.14). Each category has a $300 budget with $200 spent before 25 November, so today's
// budget is $100 ÷ 6 days = $16.67, as in the Specification
import assert from "node:assert/strict";
import { test } from "node:test";
import { alertFor } from "@/lib/budget-alerts";
import type { Expense } from "@/lib/types";
import { category, expense } from "./data";

const today = "2026-11-25";
const shop = category(1, "Shopping", 300);
const food = category(2, "Food & Dining", 300);
const free = category(3, "Household", null);
const categories = [shop, food, free];
const base = [expense(shop, 200, "2026-11-01"), expense(food, 200, "2026-11-01")];
const alert = (before: Expense[], after: Expense[]) => alertFor(before, after, categories, today, 30);
const afterSaving = (...added: Expense[]) => alert(base, [...base, ...added]);

test("nearing from 75% of today's budget, over past it, then over the month", () => {
  assert.equal(afterSaving(expense(shop, 12.5, today)), null); // 75% of 16.67 is 12.5025
  assert.equal(afterSaving(expense(shop, 12.51, today))?.level, 1);
  assert.equal(afterSaving(expense(shop, 16.67, today))?.level, 1);
  assert.equal(afterSaving(expense(shop, 16.68, today))?.level, 2);
  assert.equal(afterSaving(expense(shop, 100.01, today))?.level, 3);
});

test("exactly the month's budget, and a category without a budget, say nothing", () => {
  assert.equal(afterSaving(expense(shop, 100, today)), null);
  assert.equal(afterSaving(expense(free, 500, today)), null);
});

test("shows again after every save, and after an edit that's still nearing", () => {
  const first = expense(shop, 13, today);
  const before = [...base, first];
  assert.equal(alert(before, [...before, expense(shop, 1, today)])?.level, 1);
  assert.equal(alert(before, [...base, { ...first, amount: 12.6 }])?.level, 1);
});

test("nothing when no expense dated today changed", () => {
  const before = [...base, expense(shop, 20, today)];
  assert.equal(alert(before, before), null);
  assert.equal(alert(before, [...before, expense(shop, 1, "2026-11-24")]), null);
  assert.equal(alert(before, before.slice(0, -1)), null); // a delete
  assert.equal(alert(before, before.map((e) => ({ ...e, remarks: "new" }))), null);
});

test("with two categories, the one that has gone furthest; its figures are the month's", () => {
  const found = afterSaving(expense(shop, 13, today), expense(food, 102.1, today));
  assert.equal(found?.row.category, "Food & Dining");
  assert.deepEqual([found?.level, found?.monthSpent, found?.budget], [3, 302.1, 300]);
});

test("carries the row from before the save, or none for the day's first expense", () => {
  assert.equal(afterSaving(expense(shop, 13, today))?.before, undefined);
  const before = [...base, expense(shop, 5, today)];
  assert.equal(alert(before, [...before, expense(shop, 9, today)])?.before?.total, 5);
});
