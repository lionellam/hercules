// The Log box's example text (Specification Section 4 step 1)
import assert from "node:assert/strict";
import { test } from "node:test";
import { EXAMPLES, nextExample } from "@/lib/examples";

test("12 examples, each shown in turn and then from the start", () => {
  assert.equal(EXAMPLES.length, 12);
  assert.equal(nextExample(null), 0);
  assert.equal(nextExample("0"), 1);
  assert.equal(nextExample("11"), 0);
});

test("a saved value that makes no sense starts again", () => {
  for (const saved of ["", "x", "-1", "1.5"]) assert.equal(nextExample(saved), 0);
});
