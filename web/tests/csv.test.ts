// The CSV download's text (Specification 4.5)
import assert from "node:assert/strict";
import { test } from "node:test";
import { csvCell, toCsv } from "@/lib/csv";

test("text with commas, quotes or line breaks is quoted", () => {
  assert.equal(csvCell("Ya Kun"), "Ya Kun");
  assert.equal(csvCell("Ya Kun, Tampines"), '"Ya Kun, Tampines"');
  assert.equal(csvCell('the "good" one'), '"the ""good"" one"');
  assert.equal(csvCell("two\nlines"), '"two\nlines"');
});

test("text a spreadsheet could run as a formula starts with an apostrophe", () => {
  for (const text of ["=1+1", "+1", "-1", "@x", "\tx"]) assert.equal(csvCell(text), `'${text}`);
  assert.equal(csvCell("\rx"), `"'\rx"`);
});

test("the file starts with a byte-order mark and ends each row with a line break", () => {
  assert.equal(toCsv([["Date", "Merchant"], ["2026-12-16", "Café"]]), "\uFEFFDate,Merchant\r\n2026-12-16,Café\r\n");
});
