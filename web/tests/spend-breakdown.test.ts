// Share of spend's grouping and Interactive Spending Breakdown's figures (Specification 4.16 and 4.22)
import assert from "node:assert/strict";
import { test } from "node:test";
import { paceRows } from "@/lib/pace";
import { breakdown, REST_KEY, ringPath, sliceStats } from "@/lib/spend-breakdown";
import { groupRows, sharePercent } from "@/lib/spend-share";
import { category, expense } from "./data";

const cats = ["Food", "Groceries", "Transport", "Fun", "Health", "Pets", "Gifts", "Other"].map((n, i) => category(i + 1, n, null));

test("share: six categories stay, a seventh groups the smallest beyond five", () => {
  assert.deepEqual(groupRows([1, 2, 3, 4, 5, 6]), { shown: [1, 2, 3, 4, 5, 6], rest: [] });
  assert.deepEqual(groupRows([1, 2, 3, 4, 5, 6, 7]), { shown: [1, 2, 3, 4, 5], rest: [6, 7] });
});

test("share: percentages are whole, with <1% and >99% at the ends", () => {
  assert.equal(sharePercent(1, 3), "33%");
  assert.equal(sharePercent(0.5, 100), "<1%");
  assert.equal(sharePercent(995, 1000), ">99%");
  assert.equal(sharePercent(5, 5), "100%");
});

test("breakdown: the group and the categories inside it add up to the month", () => {
  const expenses = cats.map((c, i) => expense(c, 80 - i * 10 + 0.1, "2026-12-01"));
  const b = breakdown(paceRows(expenses, [], 31));
  assert.deepEqual(b.slices.map((s) => s.name), ["Food", "Groceries", "Transport", "Fun", "Health", "Everything else"]);
  assert.deepEqual(b.inside.map((s) => s.name), ["Pets", "Gifts", "Other"]);
  assert.deepEqual(b.slices.at(-1)!.ids, [6, 7, 8]);
  assert.equal(b.slices.at(-1)!.key, REST_KEY);
  assert.equal(b.total, 36080);
  assert.equal(b.insideTotal, 6030);
  assert.equal(b.slices.at(-1)!.total, b.insideTotal);
});

test("breakdown: six categories or fewer have no group", () => {
  const b = breakdown(paceRows([expense(cats[0], 5, "2026-12-01")], [], 31));
  assert.equal(b.slices.length, 1);
  assert.deepEqual(b.inside, []);
});

test("stats: average to the cent, and days counted only up to the last day", () => {
  // Newest first, as the server lists them; the 25th is after today (the 22nd)
  const expenses = [
    expense(cats[0], 1, "2026-12-25"),
    expense(cats[0], 10, "2026-12-03"),
    expense(cats[0], 10, "2026-12-03"),
    expense(cats[1], 99, "2026-12-02"),
  ];
  const s = sliceStats(expenses, [1], 22);
  assert.equal(s.total, 2100);
  assert.equal(s.count, 3);
  assert.equal(s.average, 700);
  assert.equal(s.largest, 1000);
  assert.equal(s.days, 1);
});

test("stats: three largest; equal amounts take the later date, then the one listed first", () => {
  const list = [
    expense(cats[0], 5, "2026-12-09"),
    expense(cats[0], 8, "2026-12-04", { merchant: "logged later" }),
    expense(cats[0], 8, "2026-12-04", { merchant: "logged earlier" }),
    expense(cats[0], 8, "2026-12-01"),
  ];
  assert.deepEqual(sliceStats(list, [1], 31).top.map((e) => e.id), [list[1].id, list[2].id, list[3].id]);
  assert.equal(sliceStats(list.slice(0, 1), [1], 31).top.length, 1);
});

test("stats: nothing in the categories gives zeros", () => {
  assert.deepEqual(sliceStats([], [1], 22), { total: 0, count: 0, average: 0, largest: 0, days: 0, top: [] });
});

test("ring: a whole circle is drawn as two rings, a part as one segment", () => {
  assert.equal(ringPath(0, 1, 45, 31).match(/M/g)!.length, 2);
  assert.equal(ringPath(0, 0.25, 45, 31).match(/M/g)!.length, 1);
});
