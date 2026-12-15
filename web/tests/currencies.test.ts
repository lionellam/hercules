// Which currency a typed expense is in, and what "Not included" adds up (Specification 4.6)
import assert from "node:assert/strict";
import { test } from "node:test";
import { otherCurrencies, resolveCurrency } from "@/lib/currencies";

test("a named currency is used, even outside the list", () => {
  assert.equal(resolveCurrency("THB", "dinner 450 baht", "SGD"), "THB");
  assert.equal(resolveCurrency("SEK", "coffee 40 SEK", "SGD"), "SEK");
});

test("US dollars only when the text says so", () => {
  assert.equal(resolveCurrency("USD", "lunch $12", "SGD"), "SGD");
  for (const text of ["lunch US$12", "lunch 12 USD", "lunch 12 US dollars"]) assert.equal(resolveCurrency("USD", text, "SGD"), "USD", text);
});

test("a plain $ or ¥ follows the default where it can", () => {
  assert.equal(resolveCurrency(null, "lunch $12", "AUD"), "AUD");
  assert.equal(resolveCurrency(null, "lunch $12", "MYR"), "USD");
  assert.equal(resolveCurrency(null, "ramen ¥900", "CNY"), "CNY");
  assert.equal(resolveCurrency(null, "ramen ¥900", "SGD"), "JPY");
});

test("otherwise the default, also when the answer isn't a currency code", () => {
  assert.equal(resolveCurrency(null, "lunch 12", "MYR"), "MYR");
  assert.equal(resolveCurrency("dollars", "lunch 12", "SGD"), "SGD");
});

test("Not included: the other currencies only, largest first", () => {
  const items = [{ currency: "SGD", amount: 99 }, { currency: "USD", amount: 100 }, { currency: "THB", total: 450 }, { currency: "USD", amount: 20 }, { amount: 5 }];
  assert.deepEqual(otherCurrencies(items, "SGD"), [{ code: "THB", total: 450 }, { code: "USD", total: 120 }]);
});
