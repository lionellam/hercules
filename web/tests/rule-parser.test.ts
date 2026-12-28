// Parse Without AI's rules (Specification 4.7)
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseByRules, type SavedMerchant } from "@/lib/rule-parser";

const CATEGORIES = ["Food & Dining", "Transport", "Groceries", "Health & Medical", "Clothes", "Pets", "Other"];
const TODAY = "2026-12-28"; // a Monday
const read = (text: string, saved: SavedMerchant[] = [], categories = CATEGORIES) => parseByRules(text, categories, TODAY, "SGD", saved);

test("amount: times, counts, sizes and discounts aren't money", () => {
  assert.equal(read("dinner 7.30pm 96").amount, 96);
  assert.equal(read("2 coffees 9").amount, 9);
  assert.equal(read("lunch for 4 came to 62").amount, 62);
  assert.equal(read("500ml shampoo 9.90").amount, 9.9);
  assert.equal(read("$5 off voucher, paid 34.20").amount, 34.2);
  assert.equal(read("bus 88 1.20").amount, 1.2);
});

test("amount: several prices add up, and a comma can be a decimal point", () => {
  assert.equal(read("coffee 4.20 and lunch 8.50").amount, 12.7);
  assert.equal(read("water 12,50").amount, 12.5);
  assert.equal(read("rent 1,480").amount, 1480);
});

test("amount: left blank when there is none, or the prices are in two currencies", () => {
  assert.equal(read("lunch with Sam").amount, null);
  assert.equal(read("coffee usd 5 and lunch rm 10").amount, null);
});

test("currency: named, symbol, or the default", () => {
  assert.equal(read("pad thai 120 baht").currency, "THB");
  assert.equal(read("coffee USD 5.50").currency, "USD");
  assert.equal(read("dinner 40 usd").currency, "USD");
  assert.equal(read("laksa RM25").currency, "MYR");
  assert.equal(read("sushi ¥2,400").currency, "JPY");
  assert.equal(read("lunch $8").currency, "SGD");
});

test("date: words, weekdays, and day-first dates, never in the future", () => {
  assert.equal(read("lunch 8").date, TODAY);
  assert.equal(read("lunch 8 yesterday").date, "2026-12-27");
  assert.equal(read("gym 30 day before yesterday").date, "2026-12-26");
  assert.equal(read("doctor 65 3 days ago").date, "2026-12-25");
  assert.equal(read("parking 4 on Monday").date, "2026-12-21");
  assert.equal(read("parking 4 last Friday").date, "2026-12-25");
  assert.equal(read("bill 98 on 3 Dec").date, "2026-12-03");
  assert.equal(read("bill 98 on 30 Dec").date, "2025-12-30");
  assert.equal(read("hotel 320 on 14/11").date, "2026-11-14");
  assert.equal(read("1/2 chicken 9").date, TODAY);
});

test("merchant: a saved one named in full, whatever its capitals and spacing", () => {
  const saved = [{ name: "Ya Kun", category: "Food & Dining" }, { name: "7-Eleven", category: "Groceries" }];
  assert.equal(read("yakun 6.80", saved).merchant, "Ya Kun");
  const shop = read("7-eleven water 1.80", saved);
  assert.equal(shop.merchant, "7-Eleven");
  assert.equal(shop.amount, 1.8);
  assert.equal(read("kopiyakun 2", saved).merchant, null);
});

test("merchant: part of a saved name, by whole words", () => {
  // Most used first, as the app lists them
  const saved = ["NTUC FairPrice", "NTUC FairPrice Finest", "Song Fa", "Song Kee", "The Coffee Bean", "Popular Bookshop", "Dad's Corner"].map((name) => ({
    name,
    category: name.startsWith("NTUC") ? "Groceries" : "Food & Dining",
  }));
  assert.equal(read("ntuc 54.30", saved).merchant, "NTUC FairPrice");
  assert.equal(read("ntuc 54.30", saved).category, "Groceries");
  assert.equal(read("finest 12", saved).merchant, "NTUC FairPrice Finest");
  assert.equal(read("fairprice finest 12", saved).merchant, "NTUC FairPrice Finest"); // more of its words
  assert.equal(read("song 4", saved).merchant, "Song Fa"); // the one used most
  assert.equal(read("kee 6", saved).merchant, "Song Kee");
  assert.equal(read("coffee 5", saved).merchant, null); // an everyday word
  assert.equal(read("gift for dad 60", saved).merchant, null); // an ordinary word
  assert.equal(read("fair 9", saved).merchant, null); // part of a word
  assert.equal(read("lunch at Maxwell with popular mates 12", saved).merchant, "Maxwell");
  assert.equal(read("books at popular 23", saved).merchant, "Popular Bookshop");
});

test("merchant: otherwise the name after 'at', otherwise blank", () => {
  assert.equal(read("Lunch at Toast Box 12.50").merchant, "Toast Box");
  assert.equal(read("lunch at saizeriya 12 last Friday").merchant, "Saizeriya");
  assert.equal(read("coffee at the airport 6").merchant, null);
  assert.equal(read("panadol 6.20").merchant, null);
  // Nothing is left after "at" once a date or a saved name is set aside
  assert.equal(read("lunch at yesterday 5").merchant, null);
  assert.equal(read("lunch at Ya Kun 5", [{ name: "Ya Kun", category: "Food & Dining" }]).merchant, "Ya Kun");
});

test("category: the saved merchant's own, then everyday words, then Other", () => {
  const saved = [{ name: "Guardian", category: "Health & Medical" }];
  assert.equal(read("guardian 14.80", saved).category, "Health & Medical");
  assert.equal(read("taxi home 18").category, "Transport");
  assert.equal(read("2 coffees 9").category, "Food & Dining");
  assert.equal(read("haircut 18").category, "Other");
  assert.equal(read("pets grooming 40").category, "Pets");
  assert.equal(read("panadol 6.20", [], ["Food & Dining", "Other"]).category, "Other");
  assert.equal(read("taxi to lunch 12").category, "Other");
  assert.equal(read("guardian 14.80", saved, ["Transport", "Other"]).category, "Other");
});
