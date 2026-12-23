// Matching the category in Claude's reply to the person's own (Specification Section 4 step 4)
import assert from "node:assert/strict";
import { test } from "node:test";
import { matchCategory } from "@/lib/category-match";

const names = ["Food & Dining", "Transport", "eBay finds", "Other"];

test("a name returned as listed is kept", () => {
  for (const name of names) assert.equal(matchCategory(name, names), name);
});

test("different capitals, or spaces at either end, still match, in the person's own spelling", () => {
  assert.equal(matchCategory("Food & dining", names), "Food & Dining");
  assert.equal(matchCategory("TRANSPORT", names), "Transport");
  assert.equal(matchCategory("Ebay Finds", names), "eBay finds");
  assert.equal(matchCategory(" transport ", names), "Transport");
  assert.equal(matchCategory("other", names), "Other");
});

test("an exact match is preferred", () => {
  assert.equal(matchCategory("transport", ["Transport", "transport", "Other"]), "transport");
});

test("a name that matches none becomes Other, with no guessing at similar names", () => {
  for (const name of ["Food", "Food and Dining", "Holidays", ""]) assert.equal(matchCategory(name, names), "Other");
});
