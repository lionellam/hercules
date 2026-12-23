// Steadier Parsing's own rules (Specification 4.7): the calendar of the last two weeks, dates with slashes, and adding up prices
import assert from "node:assert/strict";
import { test } from "node:test";
import { calendar, slashDates, totalOf } from "@/lib/steadier-parsing";

const lines = (today: string) => calendar(today).split("\n");

test("names today, then the 14 days before it, newest first", () => {
  const [heading, ...days] = lines("2026-12-24");
  assert.match(heading, /^Today is Thursday, 2026-12-24\./);
  assert.equal(days.length, 14);
  assert.equal(days[0], "- Wednesday 2026-12-23 (yesterday, last night)");
  assert.equal(days[4], "- Saturday 2026-12-19");
  assert.equal(days[13], "- Thursday 2026-12-10");
});

test("crosses the end of a month, a year and a leap February", () => {
  assert.equal(lines("2026-12-01")[1], "- Monday 2026-11-30 (yesterday, last night)");
  assert.equal(lines("2027-01-02")[2], "- Thursday 2026-12-31");
  assert.equal(lines("2028-03-01")[1], "- Tuesday 2028-02-29 (yesterday, last night)");
  assert.equal(lines("2027-03-01")[1], "- Sunday 2027-02-28 (yesterday, last night)");
});

test("never lists today or a later day", () => {
  for (const line of lines("2026-12-24").slice(1)) assert.ok(line.match(/\d{4}-\d\d-\d\d/)![0] < "2026-12-24", line);
});

test("dates with slashes are day first", () => {
  assert.deepEqual(slashDates("petrol 70 05/12"), ["05/12 is 5 December"]);
  assert.deepEqual(slashDates("parking 5 on 9/12/2026"), ["9/12/2026 is 9 December 2026"]);
  assert.deepEqual(slashDates("taxi 1/12/26 and lunch 3/11"), ["1/12/26 is 1 December 2026", "3/11 is 3 November"]);
  assert.deepEqual(slashDates("lunch 29/2"), ["29/2 is 29 February"]);
});

test("leaves alone what can't be a day and month", () => {
  for (const t of ["gift 12/25", "lunch 31/2", "tea 29/2/2027", "2026/12/05 bus 2", "coffee 4.50", "ratio 1/2/3/4"]) assert.deepEqual(slashDates(t), [], t);
});

const prices = (...list: (number | [number, string])[]) =>
  list.map((p) => (typeof p === "number" ? { price: p, currency: null } : { price: p[0], currency: p[1] }));

test("adds up several prices exactly, and leaves a single amount alone", () => {
  assert.equal(totalOf(prices(4.2, 8.5), null), 12.7);
  assert.equal(totalOf(prices(3.2, 4.1, 2.7), 10.2), 10);
  assert.equal(totalOf(prices(45.2, 8.9), 53.1), 54.1);
  assert.equal(totalOf(prices([80, "THB"], [120, "thb"]), 200), 200);
  assert.equal(totalOf([], 18), 18);
  assert.equal(totalOf(prices(18), 18), 18);
  assert.equal(totalOf([], null), null);
});

test("prices in different currencies leave the amount blank", () => {
  assert.equal(totalOf(prices(4.5, [100, "THB"]), 104.5), null);
  assert.equal(totalOf(prices([5, "USD"], [100, "THB"]), 105), null);
});
