// Hiding the two headline totals (Specification 4.23)
import assert from "node:assert/strict";
import { test } from "node:test";
import { BUDGET_KEY, isHidden, maskedAmount, NOT_READ, SPENDING_KEY, UNREADABLE, zeroed } from "@/lib/amount-visibility";

test("visibility: shown when nothing is saved, or \"shown\" is", () => {
  assert.equal(isHidden(null), false);
  assert.equal(isHidden("shown"), false);
});

test("visibility: hidden when saved so, when not yet read or unreadable, and for anything else", () => {
  for (const saved of ["hidden", NOT_READ, UNREADABLE, "", "true", "Shown", "{}"]) assert.equal(isHidden(saved), true, saved);
});

test("visibility: the two totals are saved apart", () => {
  assert.notEqual(SPENDING_KEY, BUDGET_KEY);
});

test("mask: the currency and six dots, whatever the amount", () => {
  assert.equal(maskedAmount("$"), "$ ••••••");
  assert.equal(maskedAmount("MYR"), "MYR ••••••");
});

test("layout: every digit counts as 0", () => {
  assert.equal(zeroed("$12,345.67"), "$00,000.00");
  assert.equal(zeroed("SGD 3,150.00"), "SGD 0,000.00");
});
