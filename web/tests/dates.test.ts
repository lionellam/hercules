// Dates shared by the server and the screens
import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { daysInMonth, isRealDate, localToday, MONTH, monthKey, monthRange, shiftDays } from "@/lib/dates";

afterEach(() => mock.timers.reset());

test("real dates only", () => {
  for (const d of ["2026-12-16", "2028-02-29"]) assert.equal(isRealDate(d), true, d);
  for (const d of ["2026-02-29", "2026-02-31", "2026-13-01", "1999-12-31", "2026-1-5", "", "yesterday"]) assert.equal(isRealDate(d), false, d);
});

test("months are 01 to 12", () => {
  for (const m of ["2026-01", "2026-12"]) assert.equal(MONTH.test(m), true, m);
  for (const m of ["2026-00", "2026-13", "2026-1", "2026-011"]) assert.equal(MONTH.test(m), false, m);
});

test("counting days crosses months and years", () => {
  assert.equal(shiftDays("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDays("2028-03-01", -1), "2028-02-29");
});

test("a month runs to the first of the next, December into January", () => {
  assert.deepEqual(monthRange("2026-11"), ["2026-11-01", "2026-12-01"]);
  assert.deepEqual(monthRange("2026-12"), ["2026-12-01", "2027-01-01"]);
});

test("days in a month, leap years included", () => {
  assert.deepEqual(["2026-02", "2028-02", "2026-11", "2026-12"].map(daysInMonth), [28, 29, 30, 31]);
});

test("last month is right on the 31st and in January", () => {
  mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 31, 23, 59) });
  assert.deepEqual([localToday(), monthKey(0), monthKey(-1)], ["2026-12-31", "2026-12", "2026-11"]);
  mock.timers.setTime(new Date(2027, 0, 1, 0, 1).getTime());
  assert.deepEqual([localToday(), monthKey(0), monthKey(-1)], ["2027-01-01", "2027-01", "2026-12"]);
});
