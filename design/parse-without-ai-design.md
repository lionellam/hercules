# Parsing without AI — design for review

**Status:** approved and built as version 1.35.0, 28 December 2026. Results against Section 7 are in the worklog.

## 1. What it is for

For people who choose not to use AI. With this switched on, **Parse** reads the note with rules instead, and the note isn't sent to Claude. You check the review card and save, as now. It needs a connection, as the app does today.

**Not included in this first version:** other languages, offline use, and switching it on for everyone from the server.

## 2. The switch

An experimental feature, off by default, set on each device.

- **Name:** Parse Without AI
- **Description:** Read notes without AI. Check the details before saving.
- **Internal id:** `parse-without-ai`

While it is on, **Steadier Parsing** and **Intelligent Merchant Selection** have no effect, since both change what is sent to the AI. Their switches stay as they are.

## 3. How each detail is read

The rule throughout: **don't guess.** Leave a detail blank, or for the category use "Other". A wrong guess can be saved without being seen.

| Detail | Rule | If unsure |
|---|---|---|
| Amount | The money figure in the note. Times ("7.30pm"), dates, counts ("2 coffees"), sizes ("500ml") and discounts ("$5 off") are ignored. Several prices are added into one total | Blank |
| Currency | A code, name or symbol that means one currency ("usd", "baht", "€"). A plain "$" is read as it is today | Your default currency |
| Date | "yesterday", "3 days ago", "last Friday", "on Saturday" (the last one), "3 Dec", "14/11" (day first) | Today |
| Merchant | First, a merchant you have saved before. Otherwise the name after "at" | Blank |
| Category | The one you most often saved for that merchant. Otherwise everyday words ("lunch", "taxi"), matched to your categories | "Other" |
| Remarks | Not filled in. The review card already shows your note | Blank |

"12,50" is read as twelve and a half: a comma followed by exactly two digits is a decimal point. "1,480" stays one thousand four hundred and eighty.

**When it could be either.** Everyday words that point to two categories ("taxi to lunch 12") fill in neither, so it becomes "Other". A merchant you have saved equally often under two categories takes the one used most recently.

**Your own categories.** The everyday words are tied to the starting category names. A category you have renamed or added is matched only by its own name, or by merchants you have saved under it.

## 4. Remembering merchants

While reading a note, the server looks up your saved merchants, each with the category you used most for it. Only your own expenses are read.

- No database change.
- Correcting a category on the review card teaches it, once you save.
- A new account starts with nothing, so early results are weaker.

## 5. What you see

- **Parse** works as now, and the review card opens with the merchant blank, and the category as "Other", where the rules weren't sure.
- These parses don't count towards the 100 a day limit, which is there to control the cost of AI.

## 6. How it is built

The rules run on the server.

| Piece | Where |
|---|---|
| The rules (dates, amounts, words) | new `web/lib/rule-parser.ts` |
| Currency and category matching | the existing `resolveCurrency` and `matchCategory` |
| Saved merchants and their categories | one new query in `web/lib/expenses.ts` |
| Choosing which way to read | `web/app/api/parse/route.ts`, marked `Experiment: parse-without-ai` |
| Telling the server the switch is on | `web/components/screens/log.tsx`, as the other two parsing switches do |
| Tests | new `web/tests/rule-parser.test.ts` |

**Why the server and not the device:** the merchants are already there, so no list has to be sent to the device, and improved rules apply at once. Running on the device would not keep notes more private from us, because saved expenses, with their notes, are stored on the server anyway.

With the switch off, Parse behaves exactly as now. That will be shown before committing.

At build time: Specification, Architecture (new decision), Test Plan, Expense Flow, changelog, worklog, Application Screens (the new switch), and a minor version. The Project Charter too, if it describes Parse as always using AI.

## 7. How we judge it

Measured on the 25 notes from the Mac trial and a fresh set, ideally of **your own real notes**, written before the rules are tuned.

- Amount, currency and date right in at least 95 of 100 notes.
- A wrong merchant or category filled in no more than 5 times in 100. A blank merchant, or "Other", is acceptable and doesn't count as wrong.

A trial on 28 December 2026 got 11 of 25 fully right with plain rules, and 23 of 25 with the merchants already remembered (a best case). On 20 new notes it got 10. The amount was right in 43 of 45.

## 8. Decisions for you

**A. When no category is found — decided by the owner, 28 December 2026:** fill in "Other", as Parse does today when nothing fits. (The owner first chose to require a choice, then changed to this the same day.) The review card is unchanged. "Other" may collect more than it does with AI, so check the category before saving.

**B. Where the choice is kept — decided by the owner, 28 December 2026:** on each device, as an experimental switch. Every device needs switching on, and one without it still uses AI. An account-wide setting, which needs a database change, can be considered if the experiment is kept.

**C. Installations with no AI service at all — decided by the owner, 28 December 2026:** left for later. Try the switch first.

## 9. Order of work after your approval

1. Mockup of the switch and the review card.
2. Documents.
3. Rules and their tests, scored against section 7. If they miss the targets, we stop and discuss before touching the app.
4. The app, then testing on your phone.
