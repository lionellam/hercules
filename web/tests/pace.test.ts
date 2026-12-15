// Summary's pace rules and Log's budget for today (Specification 4.1 and 4.9), from the Specification's worked examples
import assert from "node:assert/strict";
import { test } from "node:test";
import { expectedBy, isOverPace, paceOf, paceRows, todayRows } from "@/lib/pace";
import { category, expense } from "./data";

test("pace: the worked example, 7 November, day 7 of 30", () => {
  assert.equal(expectedBy(500, 7, 30).toFixed(2), "116.67");
  assert.equal(paceOf(210, 500, 7, 30), "over"); // Food & Dining
  assert.equal(paceOf(30, 150, 7, 30), "on"); // Transport
  assert.equal(paceOf(45, 400, 7, 30), "under"); // Groceries
  assert.equal(paceOf(128, 100, 7, 30), "over-budget"); // Entertainment
  assert.equal(paceOf(2000, 2000, 7, 30), "used"); // Rent
});

test("pace: the on-pace band is 5% of the full budget either side, its ends included", () => {
  // $400 on day 15 of 30: $200 expected, so $180 to $220 is on pace
  assert.equal(paceOf(180, 400, 15, 30), "on");
  assert.equal(paceOf(220, 400, 15, 30), "on");
  assert.equal(paceOf(179.99, 400, 15, 30), "under");
  assert.equal(paceOf(220.01, 400, 15, 30), "over");
});

test("pace: the whole budget spent on day 1 is used, not over pace; one cent more is over budget", () => {
  assert.equal(paceOf(2000, 2000, 1, 30), "used");
  assert.equal(paceOf(2000.01, 2000, 1, 30), "over-budget");
});

test("pace: the last day expects the whole budget", () => {
  assert.equal(expectedBy(300, 30, 30), 300);
  assert.equal(paceOf(290, 300, 30, 30), "on");
  assert.equal(paceOf(200, 300, 30, 30), "under");
});

test("pace: amber only for over pace, never for over budget or used", () => {
  assert.equal(isOverPace(210, 500, 7, 30), true);
  for (const total of [45, 116, 500, 501]) assert.equal(isOverPace(total, 500, 7, 30), false);
});

test("Summary's rows add up in whole cents, largest first, with each day's spending", () => {
  const food = category(1, "Food & Dining", 500);
  const fun = category(2, "Entertainment", null);
  const gone = category(3, "Old", 50);
  const rows = paceRows([expense(food, 0.1, "2026-11-02"), expense(food, 0.2, "2026-11-02"), expense(fun, 9, "2026-11-30"), expense(gone, 1, "2026-11-01")], [food, fun], 30);
  assert.deepEqual(rows.map((r) => [r.category, r.total, r.count, r.budget]), [
    ["Entertainment", 9, 1, null],
    ["Old", 1, 1, null], // retired: no longer in the list, so no budget
    ["Food & Dining", 0.3, 2, 500],
  ]);
  assert.equal(rows[2].daily[2], 30);
  assert.equal(rows[0].daily[30], 900);
});

test("today's budget: the worked example, 25 November, 6 days left", () => {
  const shopping = category(1, "Shopping", 300);
  const fun = category(2, "Entertainment", 100);
  const household = category(3, "Household", null);
  const transport = category(4, "Transport", 200);
  const food = category(5, "Food & Dining", 500);
  const before = "2026-11-10", today = "2026-11-25";
  const rows = todayRows(
    [
      expense(shopping, 200, before), expense(shopping, 45.9, today),
      expense(fun, 90, before), expense(fun, 38, today),
      expense(household, 12.5, today),
      expense(transport, 140, before), expense(transport, 10, today),
      expense(food, 400, before), expense(food, 5, today),
    ],
    [shopping, fun, household, transport, food], today, 30,
  );
  assert.deepEqual(rows.map((r) => [r.category, r.total, r.allowance, r.state]), [
    ["Shopping", 45.9, 16.67, "warn"],
    ["Entertainment", 38, 1.67, "over"],
    ["Household", 12.5, null, "none"],
    ["Transport", 10, 10, "ok"],
    ["Food & Dining", 5, 16.67, "ok"],
  ]);
});

// One category's row after spending `spent` today, with `earlier` spent on the 1st
function rowFor(budget: number, earlier: number, spent: number[], today: string, days: number) {
  const c = category(1, "Test", budget);
  return todayRows([...(earlier ? [expense(c, earlier, `${today.slice(0, 8)}01`)] : []), ...spent.map((s) => expense(c, s, today))], [c], today, days)[0];
}

test("today's budget: exactly the month's budget is used, one cent more is over", () => {
  assert.equal(rowFor(600, 0, [600], "2026-12-05", 31).state, "used");
  assert.equal(rowFor(600, 0, [600.01], "2026-12-05", 31).state, "over");
});

test("today's budget stays the same however much is logged today", () => {
  const one = rowFor(300, 200, [5], "2026-11-25", 30);
  const many = rowFor(300, 200, [5, 5, 5], "2026-11-25", 30);
  assert.equal(one.allowance, many.allowance);
  assert.deepEqual([many.count, many.total, many.state], [3, 15, "ok"]);
});

test("today's budget: the last day has all that's left, and nothing left is $0.00", () => {
  assert.equal(rowFor(300, 250, [10], "2026-11-30", 30).allowance, 50);
  const spentOut = rowFor(300, 320, [10], "2026-11-25", 30);
  assert.deepEqual([spentOut.allowance, spentOut.state], [0, "over"]);
});

test("today's rows leave out later dates and categories with nothing today, and mark retired ones", () => {
  const a = category(1, "A", 100);
  const b = category(2, "B", 100);
  const retired = category(3, "Retired", 100);
  const rows = todayRows([expense(a, 5, "2026-11-24"), expense(b, 5, "2026-11-25"), expense(b, 99, "2026-11-26"), expense(retired, 2, "2026-11-25")], [a, b], "2026-11-25", 30);
  assert.deepEqual(rows.map((r) => [r.category, r.total, r.state]), [["B", 5, "ok"], ["Retired", 2, "retired"]]);
});
