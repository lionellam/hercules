# Project Hercules — Specification

```
Version 1.102 · Draft
Last Reviewed: 28 December 2026
Produced with AI Assistance (Claude Code)
```

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 0.1 | 2026-07-03 | James Wong, Lionel Lam | Initial draft specification sheet for the "Log an Expense" flow |
| 0.2 | 2026-07-05 | James Wong, Lionel Lam | Updated taxonomy and user-specific expense categories |
| 0.3 | 2026-07-05 | James Wong, Lionel Lam | Resolved open questions: user/profile model and "Other" category handling; updated data model accordingly |
| 0.4 | 2026-07-05 | James Wong, Lionel Lam | Extended SLM role to include category suggestion from the user's active category list; updated process flow and AI boundary accordingly |
| 0.5 | 2026-07-12 | James Wong, Lionel Lam | Updated SLM actor reference from Phi-4-mini to Phi-4 |
| 0.6 | 2026-07-12 | James Wong, Lionel Lam | Replaced "SLM" terminology with "local model" throughout |
| 0.7 | 2026-10-26 | Lionel Lam | Updated for the hosted web app: language model changed to Claude Haiku 5.5 with structured outputs; Google sign-in with allow-list replaces hardcoded profiles; soft delete and edits added to Expense; first-version scope and out-of-scope items updated |
| 0.8 | 2026-11-02 | Lionel Lam | Expenses in the Log screen's "Today" list can be opened to edit or delete them, as in History |
| 0.9 | 2026-11-02 | Lionel Lam | Log screen shows today's total spend by category below the "Today" list |
| 0.10 | 2026-11-02 | Lionel Lam | Screens show the last-loaded data straight away and refresh it in the background |
| 0.11 | 2026-11-02 | Lionel Lam | Summary shows a pie chart of the month's spend by category below the category list |
| 0.12 | 2026-11-02 | Lionel Lam | Log screen keeps its heading and text input fixed at the top while the content below scrolls |
| 0.13 | 2026-11-02 | Lionel Lam | Log screen shows today's total spend below the text input, in the fixed top section |
| 0.14 | 2026-11-02 | Lionel Lam | Summary's pie chart shows for any month with expenses, including a month with one category |
| 0.15 | 2026-11-02 | Lionel Lam | Categories screen to add and rename categories and set an optional monthly budget; Summary shows spend against budget for the current month |
| 0.16 | 2026-11-02 | Lionel Lam | Summary's bars show spend against budget for budgeted categories in the current month |
| 0.17 | 2026-11-02 | Lionel Lam | Over-budget bars in Summary turn red |
| 0.18 | 2026-11-02 | Lionel Lam | History keeps its heading and month switcher fixed at the top while the list scrolls |
| 0.19 | 2026-11-02 | Lionel Lam | Summary keeps its heading and month selector fixed at the top while the content scrolls |
| 0.20 | 2026-11-02 | Lionel Lam | Categories screen keeps its heading and add button fixed at the top while the list scrolls |
| 0.21 | 2026-11-07 | Lionel Lam | Summary shows spending pace against budget for the current month: an expected-by-today marker and note on each budgeted category, and a burn-up chart on tap |
| 0.22 | 2026-11-07 | Lionel Lam | Summary no longer lists budgeted categories with no spending yet |
| 0.23 | 2026-11-07 | Lionel Lam | Added Section 4.1, the spending pace rules with a worked example |
| 0.24 | 2026-11-07 | Lionel Lam | Corrected the v0.10 entry and moved the History and Summary pinned-header note into process flow step 8, where it was intended in v0.18 and v0.19 |
| 0.25 | 2026-11-07 | Lionel Lam | Marked merchant suggestions and the "Other" sub-label prompt as not yet built in the web app |
| 0.26 | 2026-11-07 | Lionel Lam | Allow-list storage and `updated_at` wording brought up to date; the July 2026 diagrams noted as historical |
| 0.27 | 2026-11-07 | Lionel Lam | Burn-up chart made larger: no y-axis labels and smaller side margins, runs to the edges of the open category, and its labels move to stay clear of each other (Section 4.1) |
| 0.28 | 2026-11-07 | Lionel Lam | Corrected the v0.27 entry's wording on side margins, and stated exactly when the "Today" label aligns to the chart's edges |
| 0.29 | 2026-11-08 | Lionel Lam | Dates must be real calendar dates in the years 2000 to 2099; a parsed date that isn't falls back to today |
| 0.30 | 2026-11-08 | Lionel Lam | Categories can be retired and restored in the app; retired categories are kept, so past expenses still show them |
| 0.31 | 2026-11-08 | Lionel Lam | In-app confirmation sheets replace the phone's prompts; Undo after deleting an expense or retiring a category; a check before discarding unsaved changes (Section 4.2) |
| 0.32 | 2026-11-09 | Lionel Lam | Search on History, for the month selected (Section 4.3) |
| 0.33 | 2026-11-09 | Lionel Lam | An "×" button clears the Log screen's text box |
| 0.34 | 2026-11-09 | Lionel Lam | Settings tab replaces the Categories tab; Categories becomes "Categories & budgets" inside Settings; Appearance and Sign out move into Settings; the app version and last update are shown (Section 4.4) |
| 0.35 | 2026-11-09 | Lionel Lam | Signing out asks for confirmation, then reloads the page fully (Sections 4.2 and 4.4) |
| 0.36 | 2026-11-09 | Lionel Lam | Download a month's expenses as a CSV file from Summary (Section 4.5); export no longer deferred |
| 0.37 | 2026-11-09 | Lionel Lam | Integrity check: open questions updated for the web app (user model; raw text stored in the expense row) |
| 0.38 | 2026-11-10 | Lionel Lam | CSV download opens the iPhone share sheet when Hercules is opened from the home screen (Section 4.5) |
| 0.39 | 2026-11-10 | Lionel Lam | The CSV prepared for the iPhone share sheet is kept while the app is open and refreshed only after changes (Section 4.5) |
| 0.40 | 2026-11-12 | Lionel Lam | Summary's fixed section also holds the month's total, the CSV button and the day of the month; the comparison with the month before is removed (process flow step 8) |
| 0.41 | 2026-11-13 | Lionel Lam | Default currency chosen in Settings and applied by the application when the text names no currency; currency picker on the review card; budget labels, lists and totals follow the default (Sections 4.4 and 4.6, process flow steps 3 and 5, data model) |
| 0.42 | 2026-11-13 | Lionel Lam | Totals, budgets, pace and the pie chart count only the default currency; other currencies are shown as "Not included"; switching the default asks first (Section 4.6). Replaces 0.41's relabelling of mixed totals |
| 0.43 | 2026-11-13 | Lionel Lam | A "?" beside the "Not included" line explains it (Section 4.6) |
| 0.44 | 2026-11-13 | Lionel Lam | Integrity check: process steps 1 and 8, Section 4.1 and the `currency` field now say totals count only the default currency |
| 0.45 | 2026-11-14 | Lionel Lam | Integrity check: the version line sits at the bottom of Settings, just above the tab bar (Section 4.4), as built in 1.2.3 |
| 0.46 | 2026-11-14 | Lionel Lam | The review card after Parse opens in a sheet over the Log screen, with "›" on each line, **Save expense** and **Discard**; tapping outside does the same as Discard; "Discard your edits?" has no explanation text (step 5, Section 4.2) |
| 0.47 | 2026-11-14 | Lionel Lam | A pencil beside Category, Merchant and Remarks and a calendar beside Date, on both the review sheet and the edit sheet, replacing the "›"; the date sits flush right on every device (step 5) |
| 0.48 | 2026-11-14 | Lionel Lam | Accuracy review: confirmation sheets appear without sliding, and switching the default currency is listed (Section 4.2); "Other" is found by name (step 4); the AI boundary lists currency and remarks (Section 6); the pie chart's "Everything else" shows a count (step 8); `sort_order` added to Category (Section 5.2) |
| 0.49 | 2026-11-15 | Lionel Lam | Sheets slide up and down on phones, and fade and grow on wider screens; fade only with Reduce Motion (step 5, Section 4.2) |
| 0.50 | 2026-11-15 | Lionel Lam | The CSV button is outlined, for an edge contrast of at least 3:1 in light and dark (Section 4.5) |
| 0.51 | 2026-11-16 | Lionel Lam | Experimental features page in Settings, with switches remembered on the device; it starts with no features (Sections 4.4 and 4.7) |
| 0.52 | 2026-11-16 | Lionel Lam | Loading placeholders on Log, History and Summary, with a note when loading is slow (process flow step 8) |
| 0.53 | 2026-11-20 | Lionel Lam | First experimental feature, Intelligent Merchant Selection: Parse matches merchant names to those used this month (step 3, Sections 4.7, 5.1, 5.3 and 6) |
| 0.54 | 2026-11-21 | Lionel Lam | The Log screen's typed text is kept when switching tabs while the app is open (step 1); new offline message (Section 8) |
| 0.55 | 2026-11-22 | Lionel Lam | Settings' "Last updated" changes only when the app itself changes, not for document updates |
| 0.56 | 2026-11-22 | Lionel Lam | Intelligent Merchant Selection uses this month's and last month's merchants, not this month's only (step 3, Sections 4.7, 5.1 and 6) |
| 0.57 | 2026-11-24 | Lionel Lam | New Section 4.8: the ship picture as the app icon and on the sign-in screen, in place of the "H" square |
| 0.58 | 2026-11-25 | Lionel Lam | Sign out is centred in its row, within easy reach of either thumb (Section 4.4); a pencil beside the Name and Monthly budget on the Edit category and Add category sheets, except the Name of "Other" (Section 5.2) |
| 0.59 | 2026-11-25 | Lionel Lam | Categories & budgets encourages setting budgets: the line under its heading reads "Manage your expense categories and category budgets.", and an empty budget box shows "Set amount" (Sections 4.6 and 5.2) |
| 0.60 | 2026-11-25 | Lionel Lam | Summary: bars only where there's a budget to measure against. This month, a category without a budget shows "Budget not set for this category", with a bubble linking to its Edit category card; retired categories and past months show names and amounts only (step 8, Section 4.1) |
| 0.61 | 2026-11-26 | Lionel Lam | The "Budget not set" line is a yellow pill (Section 4.1); a clear button (×) on the review, edit expense and category sheets' typed fields while one is being typed in (step 5, Section 5.2) |
| 0.62 | 2026-11-28 | Lionel Lam | Wording review: retiring a category set out in short labelled parts, including what happens to the spelling and budget when a retired name is added again (Section 5.2); past months and retired categories show the number of expenses too (step 8, Sections 4.1 and 5.2); plainer wording for categories without a budget (Section 4.1); Settings described as it is now, without references to earlier versions (Section 4.4) |
| 0.63 | 2026-11-28 | Lionel Lam | New Section 4.9: the Log screen's Today by category bars show today's spending against a daily budget, worked out at the start of the day, with amber for over today's budget, red for over the monthly budget, and the "Budget not set" pill for categories without one; step 8 points to it |
| 0.64 | 2026-11-28 | Lionel Lam | New Section 4.10: an experimental loading screen with the ship picture, shown while the app starts until the Log screen's figures have arrived; listed in Section 4.7, and step 8 points to it; the Experimental features page's note reworded (Section 4.7) |
| 0.65 | 2026-11-28 | Lionel Lam | The Log screen's "Daily budget exceeded" and "Monthly budget exceeded" notes start with a "!" in a filled circle of the note's colour (Section 4.9) |
| 0.66 | 2026-11-28 | Lionel Lam | A category within today's budget shows "Daily budget · $X left" under its bar, and "Daily budget used · $0.00 left" when exactly at it, worded as on Summary (Section 4.9) |
| 0.67 | 2026-11-29 | Lionel Lam | Document integrity check: Section 4.8 lists the experimental loading screen's use of the ship picture |
| 0.68 | 2026-11-29 | Lionel Lam | Enter in the Log screen's text box parses, as Parse does; Shift + Enter adds a new line on a computer, and the phone keyboard's key reads "Go" (step 1) |
| 0.69 | 2026-12-06 | Lionel Lam | New Section 4.11: an experimental Glossy Theme (gel buttons and bars, pinstripes, glossy panels, light only), listed in Section 4.7 |
| 0.70 | 2026-12-06 | Lionel Lam | New Section 4.12: an experimental Glass Theme (frosted, floating glass surfaces, light and dark), listed in Section 4.7; the Glossy and Glass themes can't both be on (Sections 4.11 and 4.12) |
| 0.71 | 2026-12-06 | Lionel Lam | Glass Theme: the top of each screen is a full-width frosted band, flush with the top and sides, instead of a floating block (Section 4.12) |
| 0.72 | 2026-12-06 | Lionel Lam | Glass Theme: on tablets and computers, the top band spans the whole window, with its contents lined up with the centred column (Section 4.12) |
| 0.73 | 2026-12-06 | Lionel Lam | Glossy Theme: on tablets and computers, the top band and the tab bar span the whole window, with their contents lined up with the centred column (Section 4.11) |
| 0.74 | 2026-12-06 | Lionel Lam | On computers that always show scroll bars, the page keeps the scroll bar's space on every screen, so nothing shifts sideways between screens (step 8) |
| 0.75 | 2026-12-06 | Lionel Lam | Glass Theme: on a phone, confirmations are a floating glass card at the bottom that slides up, as in the classic theme; in the middle on tablets and computers (Section 4.12) |
| 0.76 | 2026-12-06 | Lionel Lam | Today by category: when the month's spending, counting today, is exactly the monthly budget, the row shows "Monthly budget used · $0.00 left", as Summary's "Budget used" (Section 4.9) |
| 0.77 | 2026-12-06 | Lionel Lam | New Section 4.13: an experimental Mono Theme (high contrast, black and white, monospaced, dark only, including the sign-in screen), listed in Section 4.7; only one of the Glossy, Glass and Mono themes can be on (Sections 4.11 to 4.13); the sign-in picture in the Mono Theme (Section 4.8) |
| 0.78 | 2026-12-07 | Lionel Lam | Glossy Theme: the pinstripe background is even all the way down, however long the screen (Section 4.11) |
| 0.79 | 2026-12-07 | Lionel Lam | Mono Theme: each day on History is an outlined box (Section 4.13) |
| 0.80 | 2026-12-07 | Lionel Lam | Log: today's date sits just below the **Log an expense** heading, in every look (Section 4, step 1; Section 4.13) |
| 0.81 | 2026-12-07 | Lionel Lam | Mono Theme: Log, History and Summary have the same bold heading as Settings (Section 4.13) |
| 0.82 | 2026-12-07 | Lionel Lam | Glossy, Glass and Mono themes: an empty panel isn't drawn, so Summary in a month with no expenses shows no empty panel (Sections 4.11 to 4.13) |
| 0.83 | 2026-12-07 | Lionel Lam | Mono Theme: no ship or name above the headings, and the sign-in screen keeps the classic theme's look, as in the other themes (Sections 4.8, 4.13) |
| 0.84 | 2026-12-07 | Lionel Lam | Document integrity check: the Settings example reads "1 of 5 on" (Section 4.4) |
| 0.85 | 2026-12-08 | Lionel Lam | Empty screens: with nothing logged today, Log shows only "Nothing logged yet today." (no Today heading or panel); History and Summary name the month, for example "No expenses in November." (Section 4, step 8; Sections 4.11 to 4.13) |
| 0.86 | 2026-12-09 | Lionel Lam | Glass Theme: the glass is more see-through, so more of the backdrop's colour shows through (Section 4.12) |
| 0.87 | 2026-12-10 | Lionel Lam | Mono Theme: Summary's two months share the full width, each word centred in its half (Section 4.13) |
| 0.88 | 2026-12-10 | Lionel Lam | Mono Theme: Summary's months drawn like Appearance, as outlined segments with the chosen one solid white (Section 4.13) |
| 0.89 | 2026-12-10 | Lionel Lam | Glossy Theme: softer gel buttons, with dark text, a rounded shine, a fine edge and a soft shadow; the switches follow (Section 4.11) |
| 0.90 | 2026-12-10 | Lionel Lam | Glossy Theme: the budget bars take the buttons' colours, a step deeper for both, with a shine along their whole length (Section 4.11) |
| 0.91 | 2026-12-10 | Lionel Lam | New Section 4.14: the experimental Daily Budget Alerts, a toast when a category nears or goes over today's budget or its monthly budget, which goes to the category's row under Today by category when tapped (Sections 4.4 and 4.7) |
| 0.92 | 2026-12-10 | Lionel Lam | Daily Budget Alerts: an alert shows after every save into a category that's nearing or over, not once per level a day (Section 4.14) |
| 0.93 | 2026-12-10 | Lionel Lam | Daily Budget Alerts: a darker track for the alert's bar (Section 4.14) |
| 0.94 | 2026-12-11 | Lionel Lam | The budget bars' unfilled part is a mid grey on Log and Summary too, as on the alert (Sections 4.1, 4.9, 4.14) |
| 0.95 | 2026-12-11 | Lionel Lam | Today by category's bars, and the alert's bar and ring, fill up after a save within today's budget or crossing into Daily budget exceeded (Sections 4.9, 4.14) |
| 0.96 | 2026-12-11 | Lionel Lam | A category's first expense of the day: its new row's bar, and the alert's bar and ring, fill from empty (Sections 4.9, 4.14) |
| 0.97 | 2026-12-11 | Lionel Lam | A bar crossing from within today's budget into Monthly budget exceeded fills, then turns red (Sections 4.9, 4.14) |
| 0.98 | 2026-12-11 | Lionel Lam | The review card's two buttons are as far apart as a confirmation's, in every theme (step 5) |
| 0.99 | 2026-12-11 | Lionel Lam | Accuracy and structure review. Title and Purpose cover the whole app, not just logging an expense. Section 8 no longer lists alerts as out of scope (the Log screen's daily budgets and Daily Budget Alerts exist). Section 9 points to the Expense Flow page, Application Screens and the Project Plan's feature breakdown. The review card (step 5) moves to Section 4.15; History and Summary (step 8) to Section 4.16; empty screens, loading and the fixed tops to Section 4.17, with the content unchanged and references updated. "Normal look" and "usual look" are now the classic theme |
| 1.00 | 2026-12-11 | Lionel Lam | Plainer openings for the experimental features, edited by the owner: each says it's off by default and takes effect only on that device, then what it does (Sections 4.10 to 4.14) |
| 1.01 | 2026-12-11 | Lionel Lam | Daily Budget Alerts: the "Every time" rule split into three plainer bullets (Section 4.14) |
| 1.02 | 2026-12-11 | Lionel Lam | Daily Budget Alerts: plainer bullet labels and tap wording, edited by the owner (Section 4.14) |
| 1.03 | 2026-12-11 | Lionel Lam | Document integrity check: the themes say again that only the look changes, and Loading Screen that nothing changes with it off (Sections 4.10 to 4.13) |
| 1.04 | 2026-12-12 | Lionel Lam | New Section 4.18: an experimental Redmond Theme (a late-1990s desktop program's look: grey bevelled panels, title bars, group boxes, block progress bars and a taskbar; grey in light, high-contrast black in dark), listed in Section 4.7; only one of the four themes can be on (Sections 4.11 to 4.13, 4.18); its budget alert is a balloon tip above the tab bar (Section 4.14) |
| 1.05 | 2026-12-12 | Lionel Lam | Redmond Theme (Section 4.18): on tablets and computers, the taskbar sits flush along the bottom of the whole window with its four buttons centred (1.19.1) |
| 1.06 | 2026-12-12 | Lionel Lam | Redmond Theme (Section 4.18): on tablets and computers, a band of desktop stays above the window when a long page such as History scrolls (1.19.2) |
| 1.07 | 2026-12-12 | Lionel Lam | Redmond Theme (Section 4.18): on tablets and computers, the taskbar is as wide as the app window, with desktop on either side (1.19.3) |
| 1.08 | 2026-12-12 | Lionel Lam | Redmond Theme (Section 4.18): the expense card's boxes line up and are the same length (1.19.4) |
| 1.09 | 2026-12-12 | Lionel Lam | Section 4.15: on a computer, the date on the review and edit sheets also sits at the right in Safari; clicking the date or its calendar opens the date picker (1.19.5) |
| 1.10 | 2026-12-12 | Lionel Lam | Section 4.15: one calendar beside Date in Firefox on a computer too; Section 4.18: with the Redmond Theme, Firefox's own calendar, inside the box (1.19.6) |
| 1.11 | 2026-12-12 | Lionel Lam | Section 4.18: with the Redmond Theme in Firefox, the calendar is outside the Date box, as in other browsers (1.19.7) |
| 1.12 | 2026-12-12 | Lionel Lam | Section 4.15: in Safari on a Mac, choosing a day closes the date picker (1.19.8) |
| 1.13 | 2026-12-12 | Lionel Lam | Section 4.18: with the Redmond Theme, a confirmation's button labels stay on one line (1.19.9) |
| 1.14 | 2026-12-12 | Lionel Lam | Document integrity check: the Settings example reads "1 of 7 on", counting the Redmond Theme (Section 4.4); version header corrected, which had stayed at 1.11 |
| 1.15 | 2026-12-13 | Lionel Lam | New Section 4.19: an experimental Brushed Metal Theme (brushed aluminium in light, graphite in dark, with metal buttons) (1.20.0). Section 4.7 lists it; the other themes' sections and Section 4.14 include it; the Settings example reads "1 of 8 on" (Section 4.4) |
| 1.16 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: the plates and the fields on the cards are solid metal, so the background no longer shows through them (Section 4.19) (1.20.1) |
| 1.17 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: a spotlit background, chrome and glossy pill-shaped buttons, a raised spun-metal current tab, raised chrome segments, plates with a bright rim (darker in dark), glowing bars and embossed titles (Section 4.19) (1.20.2) |
| 1.18 | 2026-12-13 | Lionel Lam | Experimental features: on a phone each description has room for two lines, so every row is the same height (Section 4.7) (1.20.3) |
| 1.19 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: a softer brushed background with no breaks in its pattern, and each History day's shadow only below it (Section 4.19) (1.20.4) |
| 1.20 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: the plates have soft brush streaks like the background, in place of fine lines (Section 4.19) (1.20.5) |
| 1.21 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: History's days have the same soft shadow all round as the other plates (Section 4.19) (1.20.6) |
| 1.22 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: in dark, the plates' edges are quieter (Section 4.19) (1.20.7) |
| 1.23 | 2026-12-14 | Lionel Lam | Glass Theme: clearer edges on buttons and text boxes, with a small shadow on buttons; the current tab is raised like the Appearance choice; History's days have a soft shadow all round; **CSV** is blue (Section 4.12). Brushed Metal Theme: the card's details cast no shadow (Section 4.19) (1.20.8) |
| 1.24 | 2026-12-14 | Lionel Lam | Glass Theme: the segments' track looks pressed into its card, with no outline (Section 4.12) (1.20.9) |
| 1.25 | 2026-12-14 | Lionel Lam | Brushed Metal Theme: the tabs stay in place when the current tab changes (Section 4.19) (1.20.10) |
| 1.26 | 2026-12-14 | Lionel Lam | Glass Theme: the segments' track is raised from its card instead of pressed in (Section 4.12) (1.20.11) |
| 1.27 | 2026-12-14 | Lionel Lam | Glass Theme: in light, the segments' track is a faint grey-blue and the chosen option solid white, so it is easier to see (Section 4.12) (1.20.12) |
| 1.28 | 2026-12-14 | Lionel Lam | The Escape key does what tapping outside does on every card and confirmation (Section 4.2) (1.21.0) |
| 1.29 | 2026-12-14 | Lionel Lam | Brushed Metal Theme: the current tab's rings stay round and smooth in a wide window (Section 4.19) (1.21.1) |
| 1.30 | 2026-12-14 | Lionel Lam | Document integrity check: Escape added to the ways a sheet closes (Section 4.2) and to the review card's tapping outside (Section 4.15) |
| 1.31 | 2026-12-14 | Lionel Lam | Over pace on Summary is amber, as Log's "Daily budget exceeded": the bar, a warning mark, the words "$X over pace" and the burn-up chart (Sections 4.1 and 4.15). Glossy Theme: **CSV** is blue, like **Parse** and **Save** (Section 4.11) (1.22.0) |
| 1.32 | 2026-12-15 | Lionel Lam | Glass Theme: in light, the chosen option's shadow stays close under it, so it looks centred on its track (Section 4.12) (1.22.1) |
| 1.33 | 2026-12-15 | Lionel Lam | Glass Theme: every card has the same soft shadow all round as History's days, in light and dark (Section 4.12) (1.22.2) |
| 1.34 | 2026-12-15 | Lionel Lam | Summary's CSV button is solid, in the main buttons' colours, in the classic light and dark look (Section 4.5) (1.22.3) |
| 1.35 | 2026-12-15 | Lionel Lam | The Purpose's section range runs to 4.19, covering the Redmond and Brushed Metal themes |
| 1.36 | 2026-12-15 | Lionel Lam | Full check against the code: no grab handle in the Glass Theme (4.12); choosing a currency asks first (4.6); merchants from this month and last month (5.3); the parse limit covers any 24 hours (5.4); steel clear buttons in the Brushed Metal Theme (4.19); input limits (new Section 5.5); small additions to Sections 4.3 to 4.5 and 4.10; "review card" in place of "confirmation screen" |
| 1.37 | 2026-12-16 | Lionel Lam | "Delete this expense?" shows the amount's currency (Section 4.2); one category reads "1 category" in Settings (Section 4.4) (1.22.5) |
| 1.38 | 2026-12-16 | Lionel Lam | Today by category's bars, and the alert's bar and ring, shrink when an edit or delete lowers a category's total to within today's budget (Sections 4.9, 4.14) (1.22.6) |
| 1.39 | 2026-12-16 | Lionel Lam | Integrity check: a bar that appears when a budget is set isn't animated (Section 4.9) |
| 1.40 | 2026-12-16 | Lionel Lam | One name for each card: "review card" and "edit card" in place of "review sheet" and "edit sheet" (Sections 4.2, 4.7, 4.15, 5.2) |
| 1.41 | 2026-12-16 | Lionel Lam | New Section 4.20: Log Screen Tabs, an experimental feature; listed in Section 4.7, mentioned in Sections 4.9 and 4.14 (1.23.0) |
| 1.42 | 2026-12-16 | Lionel Lam | Section 4.20: "Nothing spent in SGD today." is one plain line in every theme, without a box (1.23.1) |
| 1.43 | 2026-12-17 | Lionel Lam | Section 4.20: Log Screen Tabs span the entry box at every width (1.24.0) |
| 1.44 | 2026-12-18 | Lionel Lam | Redmond Theme: with Log Screen Tabs on, the tabs sit 8 pixels below Spent today (Section 4.18) (1.24.1) |
| 1.45 | 2026-12-18 | Lionel Lam | Section 4.10: when loading fails, the loading screen still stays for at least half a second; only going offline is immediate (no change to the app) |
| 1.46 | 2026-12-18 | Lionel Lam | Section 4.17: a clear message, with Try again, when Log, History or Summary can't load its expenses (1.24.2) |
| 1.47 | 2026-12-18 | Lionel Lam | Section 4.17: the same message on Categories & budgets, for categories (1.24.3) |
| 1.48 | 2026-12-18 | Lionel Lam | Section 4.1: the Summary's budgeted-category chart and Daily figures slide open and closed, with reduced motion respected (1.24.4) |
| 1.49 | 2026-12-18 | Lionel Lam | Section 4.1: the category row, budget bar and pace note ease into and out of their expanded position with the chart (1.24.5) |
| 1.50 | 2026-12-18 | Lionel Lam | Section 4.1: the Daily figures table slides open and closed beneath its steady label, with reduced motion respected (1.24.6) |
| 1.51 | 2026-12-18 | Lionel Lam | Section 4.9: Log category rows expand to show today’s expenses (1.25.0) |
| 1.52 | 2026-12-18 | Lionel Lam | Section 4.1: Daily figures column headings use bold text (1.25.2) |
| 1.53 | 2026-12-18 | Lionel Lam | Document integrity check: Section 4.9 describes the arrow on each category, and what shows for an expense with no merchant |
| 1.54 | 2026-12-18 | Lionel Lam | Section 4.4: Categories & budgets shows the sum of active category budgets in the default currency (1.26.0) |
| 1.55 | 2026-12-19 | Lionel Lam | Section 4.20: budget warning notes fade once when first shown under By category and do not replay on tab switches (1.26.1) |
| 1.56 | 2026-12-19 | Lionel Lam | Section 4.9: a bar can move just after the Log screen opens, if its figures are then refreshed (no change to the app) |
| 1.57 | 2026-12-19 | Lionel Lam | Section 4.1: align Daily figures table sizing with Today by category expense rows (1.26.2) |
| 1.58 | 2026-12-19 | Lionel Lam | Section 4.1: amounts in Daily figures never split across lines; a table too wide for the screen scrolls sideways (1.26.3) |
| 1.59 | 2026-12-19 | Lionel Lam | Section 4.1: Daily figures back to its smaller text and closer rows; the changes of 1.57 and 1.58 are undone (1.26.4) |
| 1.60 | 2026-12-20 | Lionel Lam | Sections 4.1 and 4.2: tapping a day under Daily figures opens a card of that category's expenses on that date (1.27.0) |
| 1.61 | 2026-12-20 | Lionel Lam | Section 4.1: no arrow on the days under Daily figures, no row highlight while scrolling on touch screens, and the tapped row shaded while its card is open (1.27.1) |
| 1.62 | 2026-12-20 | Lionel Lam | Section 4.1: a tapped day lights up only briefly (1.27.2) |
| 1.63 | 2026-12-20 | Lionel Lam | Section 4.1: a hint and underlined dates in Daily figures (1.27.3) |
| 1.64 | 2026-12-20 | Lionel Lam | Section 4.1 keeps an opening chart below the Summary header (1.27.4) |
| 1.65 | 2026-12-20 | Lionel Lam | Section 4.1 describes the smoother Summary slide and Section 4.9 clarifies Log timing (1.27.5) |
| 1.66 | 2026-12-20 | Lionel Lam | Section 4.1: a category partly behind the header when tapped eases into view (1.27.6) |
| 1.67 | 2026-12-20 | Lionel Lam | Integrity check: Section 4.16 mentions the card of a day's expenses opened from Daily figures (1.27.0) |
| 1.68 | 2026-12-20 | Lionel Lam | Section 4.3 adds a date filter to History search, applied with a Show button (1.28.0) |
| 1.69 | 2026-12-20 | Lionel Lam | Sections 4.3, 4.11 to 4.13, 4.18 and 4.19: History's date cards and date chip match the classic theme and each experimental theme (1.28.1) |
| 1.70 | 2026-12-20 | Lionel Lam | Sections 4, 4.3, 4.11 to 4.13, 4.18 and 4.19: History's date filter moves into a Filters row that opens below the search field (1.29.0) |
| 1.71 | 2026-12-20 | Lionel Lam | Section 4.3: the empty date field says **Choose a date** and has the app's calendar icon, and its button is named **Filter** (1.29.1) |
| 1.72 | 2026-12-20 | Lionel Lam | Integrity check: Section 4.3 says another month loads when filtering by a date, not when choosing one |
| 1.73 | 2026-12-21 | Lionel Lam | Glass Theme: the tab bar has a deeper shadow, so it floats clearly over the content, and in dark a brighter top edge (Section 4.12) (1.29.2) |
| 1.74 | 2026-12-21 | Lionel Lam | Glass Theme: in dark, the tab bar's brighter top edge is softer, closer to light's (Section 4.12) (1.29.3) |
| 1.75 | 2026-12-21 | Lionel Lam | Glass Theme: in dark, the tab bar's rim is the same as the other floating surfaces', as in light; it keeps its deeper shadow (Section 4.12) (1.29.4) |
| 1.76 | 2026-12-22 | Lionel Lam | The Log screen's example text changes each time the app is opened, from a list of 12 (Section 4, step 1) (1.29.5) |
| 1.77 | 2026-12-22 | Lionel Lam | New Section 4.21: the experimental Expanded Category Details, a large card for a category's chart and Daily figures on tablets and computers; listed in Section 4.7 (1.30.0) |
| 1.78 | 2026-12-22 | Lionel Lam | Section 4.21: the large card's column headings have no background of their own (1.30.1) |
| 1.79 | 2026-12-22 | Lionel Lam | The day card and the large card show the year in their headings (1.30.2) |
| 1.80 | 2026-12-22 | Lionel Lam | New Section 4.22: the experimental Interactive Spending Breakdown; Sections 4.7 and 4.16 mention it (1.31.0) |
| 1.81 | 2026-12-22 | Lionel Lam | Section 4.22: the card follows the rest of the app in its bars, amounts, wording, selected entry, expense rows, dates and movement; **All spending** sits below the list (1.31.1) |
| 1.82 | 2026-12-22 | Lionel Lam | Integrity check: the Settings row's example count, and "Expenses" for "transactions" in Section 4.22 |
| 1.83 | 2026-12-22 | Lionel Lam | Section 4.22: the list opens as an accordion, with each category's details under its own entry (1.31.2) |
| 1.84 | 2026-12-22 | Lionel Lam | Section 4.21: the large card's headings and figures share fixed column proportions and never scroll sideways. Sections 4.12 and 4.22: **Explore constituent categories** is blue in the Glass Theme (1.31.3) |
| 1.85 | 2026-12-22 | Lionel Lam | Section 4.22: with no theme, **Explore constituent categories** is solid, in the main buttons' colours (1.31.4) |
| 1.86 | 2026-12-23 | Lionel Lam | Section 4.3: on a computer, clicking anywhere in the date field opens the calendar, and the hint never lies over the date (1.31.5) |
| 1.87 | 2026-12-23 | Lionel Lam | Section 4.22: tapping a slice no longer moves the page (1.31.6) |
| 1.88 | 2026-12-23 | Lionel Lam | Section 4, step 4, and the language model scope table: the returned category is matched ignoring capitals (1.31.8) |
| 1.89 | 2026-12-24 | Lionel Lam | Section 4.7: the experimental Steadier Parsing, and its rules for dates and several prices; Section 4, step 3, and the language model scope table mention it (1.32.0) |
| 1.90 | 2026-12-24 | Lionel Lam | Section 4.22: the percentage matches the rest of its row, and the four figures sit two by two, centred (1.32.1) |
| 1.91 | 2026-12-24 | Lionel Lam | Section 4.19: in dark, plates, cards and pop-ups are lighter than the background; the brush streaks join up with no line (1.32.2) |
| 1.92 | 2026-12-26 | Lionel Lam | New Section 4.23: the headline spending and budget totals can be hidden; Sections 4.4, 4.16 and 4.22 follow it (1.33.0) |
| 1.93 | 2026-12-26 | Lionel Lam | The two headline totals and the buttons beside them are the same sizes; the budget total shows "$" for dollar currencies, as Summary does; in the Mono Theme, Add category is outlined like CSV (Sections 4.4, 4.13 and 4.23) (1.33.1) |
| 1.94 | 2026-12-27 | Lionel Lam | Section 4.22: **Explore constituent categories** is a smaller, centred button (1.33.2) |
| 1.95 | 2026-12-27 | Lionel Lam | Section 9: Application Screens can show its drawings in any app theme, following the app's theme looks; the sign-in drawings stay Classic and the loading screen white |
| 1.96 | 2026-12-27 | Lionel Lam | Section 4.21: the large card writes out the number of expenses ("Spent so far · 7 expenses"), with more space under its heading (1.33.3) |
| 1.97 | 2026-12-27 | Lionel Lam | Section 4.11: new description under Steadier Parsing (1.33.4) |
| 1.98 | 2026-12-28 | Lionel Lam | Step 1: Go parses on a phone even when the keyboard's own Shift is on (1.33.5) |
| 1.99 | 2026-12-28 | Lionel Lam | Section 4.17: the app fetches its data again when you come back to it; Section 4.5: the CSV file is prepared afresh then (1.34.0) |
| 1.100 | 2026-12-28 | Lionel Lam | New experimental Parse Without AI: Section 4.7, with steps 2 and 3 and Section 6 (1.35.0) |
| 1.101 | 2026-12-28 | Lionel Lam | Section 4.7: Parse Without AI also matches a saved merchant by part of its name (1.35.1) |
| 1.102 | 2026-12-28 | Lionel Lam | Section 4.7: when saved merchants share a word, the most used wins (1.35.2) |

---

## 1. Purpose

Define, at an implementation-ready level of detail, how the Hercules web app behaves: logging an expense in natural language, from text input through to a saved, structured record (Section 4), and the screens and features around it — History, Summary, Settings, categories and budgets, currencies, the CSV download and the experimental features (Sections 4.1–4.19) — together with the data model, the boundary of AI involvement, and the open questions still to be resolved.

It is the reference for what the app should do. The Architecture describes how it is built, and the Test Plan how to check it. Exact values such as sizes and timings are recorded here, so changes can be made deliberately.

---

## 2. Design Principles

**Human-in-the-loop.** No parsed data is saved without the user seeing and having the opportunity to edit it first. The review card is not optional.

**Cognitive scope discipline (CPMAI-aligned).** The language model (Claude Haiku 5.5) is used *only* for the cognitive task of interpreting free text into structured fields. It is not used for storage, validation, retrieval, editing, or any task that deterministic application code already handles well. This keeps the AI surface area small, auditable, and technically grounded.

**Audit-friendly by default.** The original natural language input is preserved verbatim alongside the structured output it produced — not just for the record, but to support troubleshooting, diagnostics, and future review of parsing quality.

**Private by account.** The app supports multiple invited users (e.g. family members and close friends) on a single hosted deployment, but there is no shared or collaborative visibility between accounts. Each user's data is private to their own account.

---

## 3. Actors

| Actor | Role |
|---|---|
| **User** | Signs in with Google, enters expense text, reviews parsed output, edits fields directly if needed, confirms/saves |
| **Language model (Claude Haiku 5.5 via the Anthropic API)** | Cognitive component only — parses raw text into structured fields |
| **Application (backend/database)** | All non-cognitive logic — authentication and allow-list, validation, storage, retrieval, usage limits and configuration |

*The Phase 1 CLI proof of concept follows the same flow using a locally-hosted model (Phi-4 via Ollama) and is maintained separately.*

---

## 4. Process Flow (Narrative)

1. **User enters expense** — free text, e.g. *"spent $12 on lunch at McDonald's yesterday"*. The Log screen's heading, **Log an expense**, has today's date in grey just below it (for example "Monday, 7 December"), in the classic theme and every theme. The heading and text input stay fixed at the top of the Log screen while the content below scrolls, so a new expense can be entered from anywhere in the list. While the box is empty, it shows an example in grey. Each time the app is opened (or the page reloaded), it shows the next example in this list, starting again after the last: "e.g. Lunch at LJS for $4.50 yesterday"; "e.g. Kopi at Ya Kun 1.80"; "e.g. Grab home 14.20 last night"; "e.g. NTUC groceries $52.35"; "e.g. Dinner 86 with parents at Jumbo"; "e.g. Pad thai in Bangkok 120 baht"; "e.g. SP bill $98.60 on 3 Dec"; "e.g. Movie tickets $27 last Friday"; "e.g. Panadol at Guardian 8.90"; "e.g. Netflix 19.98 monthly"; "e.g. Birthday present for Mum $60"; "e.g. Coffee USD 5.50 at the airport". The example stays the same while the app is open, including after switching tabs, clearing the box or saving. Each device keeps its own place in the list. Once there is text in the box, an "×" button at its top right clears it in one tap, without asking. Pressing **Enter** in the box does the same as tapping **Parse**, and only when Parse can be used (there is text, the device is online, no parse is running and the review card isn't open); otherwise it does nothing. On a computer, **Shift + Enter** starts a new line instead. On a phone, the keyboard's Enter key is labelled **Go** and parses, so a new line can't be typed there; pasted text with line breaks is kept. It parses even when the phone keyboard has switched its own Shift on, as it may after pasting: only a Shift key held on a physical keyboard starts a new line. When Enter parses, the keyboard closes, so the review card isn't hidden behind it. While a keyboard is still composing a word (for example in Chinese or Japanese), Enter confirms the word as usual and doesn't parse. Text typed but not yet saved stays in the box when switching to another tab and back, online or offline, until it is cleared with the "×" or the expense is saved. It is held only while the app is open, and is never stored on the device, so closing or reloading the app, or signing out, clears it. Directly below the input, this section also shows today's total spend (counting only the default currency; other currencies are listed under it as not included, Section 4.6)
2. **Application fetches active categories** — before calling the language model, the application queries the Category table for the user's active categories and injects the list into the prompt. This is an application-side step; no AI is involved.
3. **Language model parses input** — the AI step. Produces structured fields (amount, category, merchant, date, etc.) from the raw text, returned via structured outputs so the response is always valid JSON in the expected shape. The currency is returned only when the text names one; otherwise the application uses the default currency from Settings (Section 4.6). For category, the language model is instructed to return exactly one name from the injected category list, or "Other" if nothing fits. No free-text category invention. With the experimental **Intelligent Merchant Selection** switched on, the application also injects the merchant names from this month's and last month's expenses, and the model returns a listed name when the text clearly refers to it (Section 4.7). With the experimental **Steadier Parsing** switched on, the application also gives the model the last two weeks as a calendar, and the model answers without a thinking step first (Section 4.7). With the experimental **Parse Without AI** switched on, this step is done by the application's own rules instead, and nothing is sent to a language model (Section 4.7).
4. **Application resolves `category_id`** — the returned category name is matched against the user's active categories, ignoring capitals and spaces at either end, and the user's own spelling is used. An exact match is preferred. If no name matches, the application falls back to the category named "Other", which always sorts last and can't be renamed (Section 5.2). No fuzzy matching required.
5. **Review card is presented** — parsed fields shown as editable form elements (not a static summary), as described in Section 4.15.
6. **User reviews and optionally edits fields directly** — this is the human-in-the-loop step. No re-prompting of the model occurs; corrections are direct field edits.
7. **User confirms/saves** — the system checks the fields, then writes the structured record, the original raw text, and a flag indicating whether any edit occurred. The date must be a real calendar date in the years 2000 to 2099 (so not, for example, 31 February); otherwise the save is refused with a message to check the fields.
8. **Record is available for viewing** — in History and Summary (Section 4.16), and in the "Today" list on the Log screen for expenses dated today. A saved record can be reopened from History or from the Today list in the same editable card to be edited or deleted (soft delete, after a confirmation, with Undo; see Section 4.2). Below the Today list, the Log screen shows today's spending by category, each budgeted category measured against its budget for today (Section 4.9). Empty screens, loading placeholders and the screens' fixed tops are described in Section 4.17. A month's expenses can be downloaded as a CSV file from Summary (Section 4.5).

### 4.1 Spending Pace Rules (Summary, Current Month)

Applies to each category that has a monthly budget and spending in the current month. The previous month shows no pace.

Each budgeted category's chart opens below its bar when tapped and closes when tapped again; only one chart is open at a time. Opening and closing uses a 340 ms vertical slide with cubic-bezier(.35, 0, .25, 1) easing, without a fade. As the chart opens, the arrow rotates and the category name, amount, budget bar and pace note ease into the open card with it; as it closes, they ease back to their original position over the same 340 ms, with no final jump. The **Daily figures** disclosure stays nested under the chart and starts closed when the chart is opened. Its label remains in place while the table slides vertically open or closed beneath it over 220 ms, without a fade; content below the table follows its movement. The table column headings are bold to distinguish them from the daily values. Closing the chart while the table is open resets the disclosure, so it starts closed when the chart is reopened. When the device requests reduced motion, the chart, category padding and Daily figures table change state without animation. The same motion applies in every theme while the theme's own colours, padding and surfaces remain in place.

When a category opens, its top edge must stay at or below the bottom of the pinned Summary header throughout the slide, even if a chart with **Daily figures** open closes above it. If the closing chart would pull the selected category behind the header, spread the necessary scroll adjustment over the whole slide so the category slows to a stop at the header. If the category is already partly behind the header when tapped, ease it into view over the same 340 ms, or move it at once when the device requests reduced motion. Leave the page in place when the category is clear of the header. Let the person scroll freely, including during the slide. On short screens where the header scrolls away, use the top of the window as the limit.

**A day's expenses:** each day under **Daily figures** can be tapped anywhere along its row. Each date is underlined. Above a populated table, show “Tap a row to see that day’s expenses.” Use “Select” in place of “Tap” on wider screens with a mouse or trackpad. The hint stays inside the sliding panel. With a mouse or trackpad, the row under the pointer is lightly shaded; on a touch screen rows don't light up while scrolling. On every device, a tapped row lights up for a moment (half a second) as its card opens, then fades. The rows have 7 px of padding above and below, so they're easier to tap. Tapping one opens a card, for viewing only:

- **Heading:** the category's name, then the date as it shows in the table with its year, in bold: "Food & Dining · Wed, 4 Nov 2026".
- **List:** that category's expenses on that date in the default currency, laid out as the open categories on Log's Today by category: the merchant (or the typed text when there's no merchant) and the amount. A long list scrolls inside the card.
- **Total:** below the list, matching the row's **Spent**. It isn't shown when there's only one expense.
- **Closing:** **Close**, tapping outside the card or pressing Escape. Summary stays as it was, with the chart and table still open.

**Expected by today** = budget × today's day of the month ÷ days in the month. Today counts as a full day, so on the last day the expected amount equals the budget. The day is taken from the device's local date. The marker on the bar sits at this amount.

**The bars' unfilled part** is a mid grey, in light and dark, so where the budget ends shows clearly, including in an opened category's box (since 1.17.3). It's the same grey as under Today by category on the Log screen and in the alert (Sections 4.9 and 4.14). With a theme on, the theme's own track is used.

The note under the bar uses the **first** rule that matches:

| Order | Rule | Note shows |
|---|---|---|
| 1 | Spent is more than the budget | "Over budget by $X" in red with a warning icon, where X = spent − budget |
| 2 | Spent equals the budget | "Budget used · $0.00 left" |
| 3 | Spent is within 5% of the **full monthly budget** either side of expected | "On pace" |
| 4 | Spent is above that band | "$X over pace" in amber with a warning icon, where X = spent − expected |
| 5 | Spent is below that band | "$X under pace", where X = expected − spent |

For rules 3–5, the note continues with "$Y left, about $Z/day", where Y = budget − spent and Z = Y ÷ the days remaining after today. On the last day of the month it reads "$Y left today" instead.

Notes:
- Order matters: a one-off payment of the whole budget (such as rent on day 1) shows "Budget used" rather than "over pace".
- Red is used only for over budget. Spending early is not overspending, so "over pace" is a caution in amber, the amber of Log's "Daily budget exceeded": the bar, the warning icon and the words "$X over pace". The rest of the note ("$Y left, about $Z/day") stays grey and not bold.
- There is no "too early to tell" period: early in the month, a single expense can show as over pace.
- Amounts are compared in whole cents. Only expenses in the default currency count, as elsewhere in Summary (Section 4.6); nothing is converted.

**Worked example** — 7 November, day 7 of 30:

| Category | Budget | Expected by today | On-pace band | Spent | Note |
|---|---|---|---|---|---|
| Food & Dining | $500 | $500 × 7 ÷ 30 = $116.67 | $91.67 – $141.67 (±$25) | $210.00 | $93.33 over pace (amber) · $290.00 left, about $12.61/day |
| Transport | $150 | $35.00 | $27.50 – $42.50 (±$7.50) | $30.00 | On pace · $120.00 left, about $5.22/day |
| Groceries | $400 | $93.33 | $73.33 – $113.33 (±$20) | $45.00 | $48.33 under pace · $355.00 left, about $15.43/day |
| Entertainment | $100 | $23.33 | — | $128.00 | Over budget by $28.00 (red) |
| Rent | $2,000 | $466.67 | — | $2,000.00 | Budget used · $0.00 left |

**Categories without a budget** (current month). A bar is drawn only where there is a budget to measure it against. A category with spending but no budget shows its name, number of expenses and amount on its own (not "x of budget"), with no bar or marker, and below it the line "Budget not set for this category" with an "i" in a circle, in a soft yellow pill (dark amber text on pale yellow in the light theme, pale yellow on deep amber in the dark theme) so it stands out from the grey pace notes. Red stays for over budget only. Tapping anywhere on that line opens a bubble below it, with a link, and the "i" turns dark while it's open:

> The budget for this category can be set in Settings › Categories & budgets.
> **Set a budget for [category]**

Tapping elsewhere closes the bubble. Tapping the link closes it and slides up the category's Edit category card over Summary, the same card as on Categories & budgets, with no box selected, so the keyboard stays closed. Saving a budget closes the card and the row then shows its bar, "x of budget", marker and pace note. Cancel, and the card's other actions, work as on Categories & budgets (Section 4.2). A retired category with spending this month shows its name, number of expenses and amount only: no bar and no "Budget not set" line, as it can't be given a budget until it's restored.

**Burn-up chart layout.** The chart spans the full width of the open category, with no y-axis labels and only small side margins, so the plot uses most of the screen. It shows the running total (solid; amber while over pace and red once over budget, with its shading and today's dot), the budget spread evenly over the month (dashed), the budget line with a "Budget X" label, today's line with a "Today" label, and today's amount beside today's dot. Labels move to stay clear of each other:
- **Today's amount** sits above and to the right of the dot, and moves to the dot's left when it would run past the right edge.
- **"Budget X"** sits at the right end of the budget line, and moves to the left end late in the month once spending reaches 80% of the budget, where the line and dot would otherwise reach it.
- **"Today"** is centred on today's line, and aligned to the chart's left edge on the first day and its right edge on the last two days of the month.
- **Dates** run along the bottom, with the first day aligned to the left edge and the last day to the right edge.

### 4.2 Confirmations, Undo and Unsaved Changes

Confirmations are shown in the app's own confirmation sheet, which appears at the bottom of the open screen (a centred dialog on wider screens), rather than the phone's or browser's built-in prompt. The main action is on top and the way back underneath; tapping outside the sheet counts as the way back. Routine actions (saving, restoring, adding a category, changing a budget) don't ask.

**Movement:** on a phone (narrower than 768 pixels), a sheet slides up from the bottom edge and eases to a stop as the darkened background fades in, in 0.3 seconds; when it closes, however it closes (a button, tapping outside, pressing Escape, saving or deleting), it slides back down as the background fades out, in 0.2 seconds. On wider screens the centred dialog fades in while growing from 97% to full size, and reverses when it closes. This applies to the review card, the edit cards (expenses and categories), the card of a day's expenses (Section 4.1) and every confirmation sheet; a confirmation opening over another sheet moves on its own, and closing both at once moves both. When the device's Reduce Motion setting is on, sheets only fade, without sliding or growing.

| Action | Confirmation | Afterwards |
|---|---|---|
| Delete an expense | "Delete this expense?", showing the expense's merchant (or typed text), category, date and amount, as "$12.50" in a dollar default currency and with its code in any other currency ("USD 12.50"); red "Delete expense" button | "Expense deleted" bar with **Undo** for about five seconds; Undo brings the expense back |
| Retire a category | "Retire *name*?", explaining that it won't be offered for new expenses and past expenses keep it; a second paragraph when it has a budget; red "Retire category" button | "*name* retired" bar with **Undo** for about five seconds; Undo restores it |
| Close Edit expense, Edit category or Add category with unsaved changes (Cancel, or tapping outside) | "Discard changes?", with "Discard changes" and "Keep editing" | Nothing is saved |
| Discard on the Log screen's review card, or tapping outside it, after changing any parsed detail | "Discard your edits?" (no explanation text), with a red "Discard" and "Keep reviewing" | The typed text stays in the box |
| Switch the default currency (Settings → Currency) | "Switch to *code*?", explaining what changes (Section 4.6) | The new default is saved; no expense or budget changes |
| Sign out (Settings) | "Sign out?", explaining that signing in with Google is needed again on this device and that expenses stay safe in the account; red "Sign out" button | Signed out, back at the sign-in screen. The page reloads fully, so nothing loaded for that person stays in the browser's memory |

A card with no changes closes straight away, and Discard on an unchanged review card works straight away, since the typed text is still there to parse again. Only the most recent Undo is offered; a new one replaces it.

**The Escape key** (on a computer, or a tablet with a keyboard) does what tapping outside does, on whichever card or confirmation is on top:

- **On a card** (the review card, an expense's edit card, a category's card): it closes the card if nothing was changed, and asks first, with the confirmation in the table above, if something was.
- **On the card of a day's expenses** (Section 4.1): it closes the card.
- **On a confirmation:** it is the way back (**Cancel**, **Keep editing** or **Keep reviewing**), returning to the card underneath, or to the screen for a confirmation on its own (**Sign out?**, **Switch to *code*?**).
- **One layer at a time:** each press acts only on what is on top. While a confirmation is working (after its main button is tapped), Escape waits, as tapping outside does. When a list or date picker is open on a card, Escape closes the picker first.

On a phone without a keyboard nothing changes.

### 4.3 Searching History

History has a search field below its month control, in the section fixed at the top. It searches the month shown. A date filter can jump to a different month and year.

- **As you type:** the list is filtered with each keystroke, keeping the grouping by day. Matching text is highlighted.
- **What matches:** each word typed must appear, in any order and regardless of capitals, in the expense's merchant, original typed text, category, remarks or amount (for example "14.20").
- **Filters:** a **Filters** row sits below the search field, with an arrow at its right. Tapping it slides open the filter options and moves the list down, so nothing is covered; tapping it again closes them. With the device's Reduce Motion setting on, they open and close without the slide. The options stay open while the search field is typed in.
- **Filtering by date:** the one option for now is **Date**, a date field with a **Filter** button. Tapping the field opens the device's own date picker, and a date can also be typed. It accepts dates in the supported expense range (2000–2099). An empty field says **Choose a date** in grey, with the same calendar icon as the review and edit cards at its right. On a computer, clicking anywhere in it opens the calendar, and while the field is in use the hint gives way to the browser's own day, month and year, to type over. Firefox shows its own empty date and icon instead. When a date is already applied, the field opens with that date in it.
- **Showing a date:** nothing changes while a date is being chosen or typed, and **Filter** can't be tapped until the date is complete. After tapping **Filter**, or pressing Enter in the date field, the options close, History changes its month heading to the selected month and year, and the date shows as a chip inside the search field, for example **14 Mar 2025**. Results must match that exact date and every word in the field. With no words, all expenses on that date appear.
- **Results line:** above the list, the number of matching expenses and their total in the default currency ("3 results", "$52.80").
- **No matches:** "No search results", with the selected date when filtering by date and the search text when present.
- **Look:** the **Filters** row is plain text with a small icon, with no box of its own. The date field looks like the search field, with the same focus outline. The date chip is the text colour in reverse (white on black in light, black on white in dark). Each experimental theme draws the field and the chip in its own style (Sections 4.11 to 4.13, 4.18 and 4.19).
- **Clearing:** one **×** appears in the search field when there is text or a date. It clears both, closes the options and keeps the displayed month. Escape in the search field does the same. Using a month arrow or leaving History clears the search too. Closing the options without tapping **Filter**, with the **Filters** row or Escape in the date field, leaves the current search in place.

Matching happens on the device. Filtering by a date in another month uses the usual month load if needed.

### 4.4 Settings

Settings is the fourth tab, with a gear icon, after Log, History and Summary. It replaces the Categories tab and lists:

- **Spending:** **Categories & budgets**, with the number of categories in use and how many have a budget (for example "14 categories · 5 with a budget", or "1 category" for one). Tapping it opens the Categories & budgets page (see the Category notes in Section 5), with "‹ Settings" at the top to go back. Below it, **Currency** shows the default currency (for example "SGD · Singapore dollar") and opens the Currency page (Section 4.6).
- **Appearance:** System, Light or Dark. System follows the device's setting. The choice is saved on that device only.
- **Experimental:** **Experimental features**, showing how many are switched on (for example "2 of 11 on"), or "None right now" when there are none. It opens the Experimental features page (Section 4.7).
- **Account:** the email address signed in with, and **Sign out**, which asks for confirmation first (Section 4.2). Sign out is centred in its full-width row, so either thumb can reach it.
- **At the bottom of the screen,** just above the tab bar: the app's version number, with a short code for the build in brackets, and the date and time it was last updated, meaning when the version running was built and deployed. Updates to documents alone don't rebuild the app, so they don't change it. On a screen too short to show everything, it follows Sign out and is reached by scrolling.

Opening the Settings tab always shows the Settings list, even if Categories & budgets, Currency or Experimental features was open when you left it.

On **Categories & budgets**, the fixed header shows **Monthly budget total** on the left, with a muted label above a bold amount and an eye button that hides it (Section 4.23), and **Add category** on the right. It adds the defined monthly budgets of active categories, including **Other** if it has a budget. Retired categories and categories marked **No budget** contribute nothing. The total has two decimal places and is written as Summary's total is: "$" for a dollar currency (for example "$2,850.00"), otherwise the currency code (for example "MYR 2,850.00"). It updates as budgets change or categories are retired or restored. When the list has loaded and no category has a budget, it shows zero. While categories are loading or unavailable, the header omits the total, and **Add category** stays on the right.

### 4.5 Downloading Expenses (CSV)

Summary has a **CSV** button beside the month's total. It is solid, in the same colours as the main buttons (Parse, Save expense): black with white text in light appearance, near-white with dark text in dark. It is smaller than they are, so it sits beside the total without competing with it. Each experimental theme gives it its own look. It downloads the expenses for the month selected at the top of Summary as a CSV file, which opens in Excel, Numbers or Google Sheets:

- **This month:** everything logged for the month so far (month to date). This is the same set of expenses Summary adds up, so the file's total matches Summary's, including any expense already dated later in the month.
- **Last month:** the whole month.

**The file:**

- **Name:** `hercules-expenses-YYYY-MM.csv` for the month it covers, for example `hercules-expenses-2026-11.csv`.
- **Rows:** one per expense, oldest first (by date, then by when it was logged). Deleted expenses are not included. A header row names the columns.
- **Columns:** Date (`YYYY-MM-DD`), Category, Merchant, Amount (two decimal places, no currency symbol), Currency, Remarks, What you typed, Edited (`Yes` or `No`), Logged at (`YYYY-MM-DD HH:MM`, Singapore time).
- **Format:** UTF-8 with a byte-order mark so Excel shows symbols correctly, comma-separated, with text quoted where needed. Any text that starts with `=`, `+`, `-`, `@`, a tab or a line return is prefixed with an apostrophe so a spreadsheet can't treat it as a formula.

The file is produced by the server and sent as a download. After tapping the button, a short message names the file being downloaded.

**iPhone, opened from the home screen:** there, a download would replace the app's full-screen window with the file's preview and leave no way back to the app. So when Hercules is opened from the home screen and the phone can share files, **CSV** opens the iPhone's share sheet instead (Save to Files, AirDrop, Mail and so on); closing it returns to Summary. To open the share sheet the moment the button is tapped, the file for the month shown is prepared in the background the first time that month is shown after the app opens. It is kept while the app is open, so returning to Summary doesn't fetch it again, and it is prepared afresh after any change made in the app (saving, editing or deleting an expense, or changing categories) and after the app fetches again on coming back to it. Changes made on another device are included once the app has fetched again after you come back to it (Section 4.17). If it isn't ready yet, a short message asks to try again in a moment. In Safari, on Android and on computers, the normal download is used. A month with no expenses still downloads, with the header row only.

### 4.6 Default Currency

Each person chooses a **default currency** in Settings → **Currency**. It starts as SGD. It is stored with the account, so it applies on every device.

**The list:** 20 currencies, shown as code and name, with SGD first and then by region:

| Region | Currencies |
|---|---|
| Home | SGD Singapore dollar |
| Southeast Asia | MYR Malaysian ringgit, IDR Indonesian rupiah, THB Thai baht, PHP Philippine peso, VND Vietnamese dong |
| East Asia | CNY Chinese yuan, HKD Hong Kong dollar, TWD New Taiwan dollar, JPY Japanese yen, KRW South Korean won |
| South Asia and Middle East | INR Indian rupee, AED UAE dirham |
| Oceania | AUD Australian dollar, NZD New Zealand dollar |
| Europe and Americas | USD US dollar, EUR Euro, GBP British pound, CHF Swiss franc, CAD Canadian dollar |

The Currency page lists them with a ✓ beside the default. Tapping another one asks first, then saves it (see "Switching the default" below). A note at the top reads: "Used when what you type doesn't name a currency. Totals and budgets count only this currency."

**When parsing,** the currency is decided in this order:

1. If the text names a currency by its code, its name or a symbol used by only one currency (for example "USD", "US$", "baht", "RM", "€", "£", "₩", "₹"), that currency is used, even if it isn't one of the 20.
2. A plain `$` means the default currency if the default is a dollar (SGD, HKD, TWD, AUD, NZD, USD or CAD); otherwise US dollars. A plain `¥` means the default if it is JPY or CNY; otherwise Japanese yen.
3. Otherwise, the default currency.

The language model is asked to report a currency only when the text names one; the application applies rules 2 and 3 itself. A result of USD is only accepted if the text mentions US dollars, so a plain "$12" can never come out as USD for someone whose default is SGD.

**Changing it on the review card:** the code beside the amount (for example "SGD ▾") opens the list of 20, to change the currency of that expense only. An expense already in a currency outside the list keeps it as an extra option. Changing the currency marks the expense as edited.

**Following the default:** budgets are in the default currency ("Monthly budget (SGD)" on the budget field). In History and the Today list, every expense is listed; amounts in the default currency show the number alone, and others show their code, for example "USD 12.50".

**Totals count only the default currency.** Spent today, Today by category, the Summary total, the category bars, pace notes and the burn-up chart, the pie chart and the History search total add up only expenses in the default currency, so every figure is a real sum in one currency. Nothing is converted. Where the period has spending in other currencies, a line under the total lists it, largest first, for example "Not included: USD 120.00 · THB 450.00": under Spent today on Log, under the day line in Summary's fixed section, and under the result count in a History search. A small circled **?** at the end of the line opens a short explanation just below it: "Your default currency is SGD. Expenses in other currencies are not included.", with the person's default currency. Tapping the **?** again, or anywhere else, closes it; it doesn't close on its own. Totals show "$" when the default is a dollar currency (SGD, HKD, TWD, AUD, NZD, USD or CAD), and otherwise its code, for example "MYR 20.00". The CSV file is unchanged and lists every expense with its currency.

**Switching the default** asks first, with a confirmation sheet: "Switch to MYR?" explains that totals, budgets and pace will count only MYR, that expenses in other currencies, including SGD ones, aren't converted and will show as not included, and that budgets keep their amounts. Switching changes no saved expense or budget, so switching back restores the earlier totals exactly.

### 4.7 Experimental Features

A page for trying out features that are built and deployed but not yet switched on for everyone, so each can be turned on and off without a new release.

- **Who sees it:** everyone signed in.
- **The page:** "‹ Settings" to go back, the heading **Experimental features**, and a short note: "These features are experimental, and may be turned on to improve your experience with the app. Changes are applied only to this device." Below it, one row per feature with its name, a short description and a switch. On a phone each description has room for two lines, so every row is the same height whether its description takes one line or two (a description that needs more, on a very small screen, still shows in full); on tablets and computers each description fits on one line, so the rows are one line high. A switch takes effect at once, with no Save step.
- **No features:** the page says "Nothing to try right now" and "New features being tested will appear here.", and the Settings row reads "None right now". The page started this way, with no features, in 1.4.0.
- **Remembered on the device:** each switch is saved on that device and browser only, not in the account, so a feature switched on at the computer is off on the phone until switched on there too. Every feature is off until switched on.
- **What a switch can and can't do:** a feature's code is built and deployed once, hidden behind its switch; after that it can be turned on and off as often as needed without another release. A feature that needs a database change still needs that change first.
- **Adding and removing features:** each feature is added to the list in the code with its own name and description. When a feature is ready for everyone, its switch is removed and it is simply part of the app (a normal release); when one is dropped, its code and switch are removed. A saved switch for a feature no longer in the list is ignored.
- **Features listed now:**
  - **Intelligent Merchant Selection** ("Infer merchant names from this month's and last month's expenses."): when on, each Parse also gives the language model the merchant names already on this month's and last month's expenses (the month of today's date on the device, and the calendar month before it), and the model returns the name exactly as listed when the text clearly refers to one of them, even shortened, in different capitals or only in part (for example "ntuc" or "fairprice" for "NTUC FairPrice"). Otherwise it returns the merchant as written, or none, as when the switch is off; it doesn't force an unrelated merchant onto the list. Names that differ only in capitals or spaces count as one, using the spelling used most often across the two months; the list holds at most the 50 merchants used most across both. With no merchants in either month, parsing works as with the switch off. The review card looks the same; only the merchant it shows can differ, and it can be changed before saving as usual. Only Parse on the Log screen uses it. While it's on, this month's and last month's merchant names are sent to the language model with each entry.
  - **Steadier Parsing** ("Improve expense note parsing performance and accuracy."): when on, Parse works to these rules. It takes effect with the next Parse. Only Parse on the Log screen uses it, and it works with Intelligent Merchant Selection on or off.
    - **No thinking step:** the language model answers straight away, instead of sometimes working through the entry first. Entries with a relative date, such as "last Friday", come back in about the same time as others. An entry with no date may take slightly longer than with the switch off.
    - **A calendar:** the application tells the model today's day of the week, and the day of the week and date of each of the 14 days before it. The model still decides which day the person means.
    - **A day of the week on its own** ("on Saturday") is the most recent one before today, never a future date.
    - **Dates written with slashes** are day/month: "05/12" is 5 December, and "9/12/2026" is 9 December 2026. The application spells such dates out for the model, which still decides whether a date is meant.
    - **Several items, each with its own price:** the amount is their total, and the items with their prices go in the remarks. For example, "coffee 4.20 and lunch 8.50" gives 12.70. The model lists the prices and the application adds them up. If the prices are in different currencies, the amount is left blank to fill in. A price after a quantity ("2 shirts 39.80") is for all of them, unless the text says "each".
    - Everything else is as with the switch off: the default currency, matching the category, the review card, and the original text, which is sent and saved as typed. No more personal information is sent.
  - **Parse Without AI** ("Read notes without AI. Check the details before saving."): for people who choose not to use AI. When on, **Parse** reads the note with the application's own rules, and nothing is sent to a language model. It takes effect with the next Parse, needs a connection like the rest of the app, and these parses don't count towards the limit of parses in 24 hours. While it is on, Intelligent Merchant Selection and Steadier Parsing have no effect. The review card is the same, with the note as typed. The rules don't guess: what they can't tell is left blank, or filed under "Other". They read English only.
    - **Amount:** the money figure. Figures that are times ("7.30pm"), dates, counts of items ("2 coffees"), sizes ("500ml") or discounts ("$5 off") are ignored. Several prices are added up; prices in different currencies leave the amount blank. "12,50" is read as 12.50, and "1,480" as 1480. With no amount found, it is left blank to fill in.
    - **Currency:** a code, name or symbol that means one currency ("usd", "baht", "€"); "$" as in Section 4.6; otherwise the default currency.
    - **Date:** "today", "yesterday", "last night", "3 days ago", "last Friday" or "on Saturday" (the last such day before today), "3 Dec", "14/11" (day first). With no year typed, a date that would be in the future is taken as last year's. Otherwise today.
    - **Merchant:** a merchant already on your saved expenses, named in full in the note (capitals, spaces and apostrophes don't matter; the longest name wins). Failing that, a saved merchant named in part, by whole words of its name ("ntuc" for "NTUC FairPrice"): the word has at least three letters and isn't an everyday or ordinary word such as "coffee" or "dad". When several saved merchants share it, the one with most of the typed words wins, then the one used on most expenses, then the latest used. When the note has a name after "at", only that name is matched this way. Otherwise the capitalised name, or the name, after "at". Otherwise blank.
    - **Category:** for a merchant you have saved, the category you have used most for it (in a tie, the one used most recently), if it is still active. Otherwise everyday words, such as "lunch" or "taxi", tied to the starting categories; a category you have renamed or added is matched by its own name in the note. If nothing matches, or words point to two categories, "Other".
    - **Remarks:** left blank; the review card shows the note.
  - **Loading Screen** ("Show the app loading screen while the app starts. while the app starts."): when on, opening the app shows a screen with the ship picture and "Hercules" until the Log screen is ready (Section 4.10). Unlike the other switches, it takes effect the next time the app is opened or reloaded, since the app has already started when it's switched on.
  - **Daily Budget Alerts** ("Show an alert when a category nears or goes over today's budget."): when on, an alert drops in at the top of the screen after every save or edit into a category that's at 75% of today's budget or more, over it, or over its monthly budget, with the category's bar from Today by category; tapping it goes to that row (Section 4.14). It takes effect straight away, and can be on with any theme.
  - **Log Screen Tabs** ("Show today's expenses and categories under separate tabs."): when on, the Log screen shows today's expenses or today by category, one at a time, under two tabs (Section 4.20). It takes effect straight away, and can be on with any theme.
  - **Expanded Category Details** ("Open a category's chart and figures in a larger view."): when on, on tablets and computers an open category on Summary has an **Expand** button that shows its chart and daily figures in a large card (Section 4.21). It takes effect straight away, and can be on with any theme.
  - **Interactive Spending Breakdown** ("Tap the spending chart for category details and largest expenses."): when on, the pie chart on Summary is a doughnut chart that can be tapped for a category's details and largest expenses (Section 4.22). It takes effect straight away, and can be on with any theme.
  - **Glossy Theme** ("Show the app in a glossy, early-2000s desktop style."): when on, the app is shown in a glossy style, in light only (Section 4.11). It takes effect straight away.
  - **Glass Theme** ("Show the app with frosted glass surfaces."): when on, the app is shown with floating, frosted-glass surfaces, in light or dark (Section 4.12). It takes effect straight away.
  - **Mono Theme** ("Show the app in high-contrast black and white."): when on, the app is shown in white on black with a monospaced font, in dark only (Section 4.13). It takes effect straight away.
  - **Redmond Theme** ("Show the app in a late-1990s desktop style."): when on, the app is shown as a late-1990s desktop program, with grey bevelled panels, title bars and block progress bars, in light or dark (Section 4.18). It takes effect straight away.
  - **Brushed Metal Theme** ("Show the app in brushed metal, with metal buttons."): when on, the app is shown in brushed metal, aluminium in light and graphite in dark, with metal buttons (Section 4.19). It takes effect straight away.
  - **One theme at a time:** only one of the Glossy, Glass, Mono, Redmond and Brushed Metal themes can be on. Switching one on switches the others off.

### 4.8 App Icon and Sign-in Picture

Hercules's picture is a sailing ship drawn in fine lines, with stars above it and the sea below.

- **Sign-in screen:** the whole picture, 180 pixels square on a white card with rounded corners, sits above "Hercules" and "Log expenses the way you'd say them.". On the light theme the card can't be told apart from the white screen; on the dark theme it shows as a white card. The picture is decoration only: screen readers skip it and read "Hercules" next.
- **App icon:** a close-up of the same picture (the ship and the waves under it, leaving out most of the stars), on white. It's the icon on the home screen (180 pixels on iPhone; 192 and 512 pixels for Android and installed apps) and, with rounded corners, in the browser tab (64 pixels).
- **Loading screen** (experimental, Section 4.10): the whole picture, 160 pixels square on white, from a 320-pixel copy.
- **Phones keep their icon:** a phone that already has Hercules on its home screen keeps the icon it was added with. Removing Hercules from the home screen and adding it again shows the current icon.

### 4.9 Today by Category (Log Screen)

Below the Today list, **Today by category** lists each category with spending today, largest first, with its number of expenses and the amount. It counts the default currency only (Section 4.6) and is hidden on a day with no spending. The heading shows no total; that's **Spent today**. With the experimental Log Screen Tabs on, it has its own tab at every width (Section 4.20). Each budgeted category's bar shows today's spending against **today's budget** for that category, so the bars answer "how am I doing today?" rather than showing each category's share of today's spending.

Tap a category’s heading or budget bar to show today’s expenses in that category and the default currency. Each line shows the merchant and amount; an expense with no merchant shows the text originally typed instead. A small arrow at the right of each category's heading points down when its list is closed and up when it's open. Opening another category closes the current one. Tapping the open category collapses it. The list and category padding ease together over 220 ms on Log. Reduced motion makes the change immediate. The budget setup control remains available separately.

**Today's budget**

> Today's budget = (monthly budget − spent in the category this month before today) ÷ days left in the month, counting today

- It is worked out from spending before today, so it stays the same all day, however much is logged today. If it were recalculated after each expense, today's spending would shrink today's own budget.
- Spending more than planned earlier in the month makes today's budget smaller, and spending less makes it bigger. On the last day of the month, it is whatever is left of the monthly budget.
- If the monthly budget was used up before today, today's budget is $0.00.
- Amounts are compared in whole cents, as on Summary (Section 4.1).
- It is a different figure from Summary's "about $X/day", which is what's left after today's spending, spread over the days after today (Section 4.1). Summary doesn't change.

**What each row shows**

| Situation | Bar | Amount at the right | Note under the bar |
|---|---|---|---|
| Within today's budget | Filled to the share of today's budget used, in the usual colour | Today's spending "of" today's budget, for example "5.00 of 16.67" | "**Daily budget** · $11.67 left" |
| Exactly at today's budget | Full, in the usual colour | For example "16.67 of 16.67" | "**Daily budget used** · $0.00 left" |
| Over today's budget, while the month's spending, counting today, is still within the monthly budget | Full, in amber | For example "45.90 of 16.67" | "! Daily budget exceeded", in amber |
| The month's spending, counting today, is exactly the monthly budget | Full, in the usual colour | The amount alone, for example "600.00" | "**Monthly budget used** · $0.00 left", as Summary's "Budget used" |
| The month's spending, counting today, is over the monthly budget | Full, in red | The amount alone, for example "38.00" | "! Monthly budget exceeded", in red |
| No budget | No bar | The amount alone | "Budget not set for this category" in the yellow pill, with the same bubble and link as on Summary (Section 4.1). The link slides up the category's Edit category card over the Log screen; after Save, the row shows its bar and "of" figure |
| Retired category | No bar | The amount alone | None |

- **The month comes first:** a category over its monthly budget shows red even if it is also over today's budget. Spending exactly the monthly budget isn't over it: it shows "Monthly budget used", as Summary's "Budget used", even if today's spending was more than today's budget. Only otherwise do the daily notes apply. For example, with a $600 monthly budget and nothing spent before 5 December, spending $600 that day shows "Monthly budget used", not "Daily budget exceeded"; one cent more shows "Monthly budget exceeded".
- **What's left for today:** within today's budget, the note says how much of it is left, so it's clear the bar measures today's budget for that category. It is worded as on Summary (Section 4.1): the label in bold in the usual text colour, then "·" and the amount left in grey. The amount follows the default currency, as on Summary: "$11.67" for a dollar currency, or the code for others, such as "MYR 11.67". There is no "!".
- **The exceeded notes start with a "!"**: a small filled circle in the note's colour, with the "!" cut out in the screen's background colour. It marks the note as a warning. It does nothing when tapped, and has no bubble, unlike the "i" on "Budget not set". Screen readers skip it, since the note says the same thing.
- **Colours:** amber is new, with its own shade for each theme; in the light theme the note text is a darker amber than the bar, so it reads well on white. Red is the same as Summary's over budget, and the yellow pill is the same as Summary's "Budget not set". The bar's unfilled part is the same mid grey as on Summary (Section 4.1), so where today's budget ends shows clearly (since 1.17.3).
- **Bars that fill up (since 1.18.0):** when a bar's figures go up while it's on screen, as after saving an expense, it grows from its old length to the new one in about 0.6 seconds, easing to a stop. This happens only in these cases:
  - **Within today's budget:** the bar grows in the usual colour; the amount left changes at once.
  - **Crossing into Daily budget exceeded:** the bar fills to the end in the usual colour, then turns amber, and "Daily budget exceeded" fades in under it.
  - **Crossing into Monthly budget exceeded (since 1.18.2):** from within today's budget, the bar fills to the end in the usual colour, then turns red, and "Monthly budget exceeded" fades in under it.
  - **A category's first expense of the day (since 1.18.1):** its row appears under Today by category with an empty bar, which then fills by the same rules: in the usual colour within today's budget, or to the end and then amber (red if it also takes the month over its budget) if that one expense goes over it. This includes the day's very first expense, when Today by category itself appears.
- **Bars that shrink (since 1.22.6):** when a bar gets shorter while it's on screen, as after deleting an expense or lowering its amount, it shrinks to its new length in about 0.6 seconds. The amounts and the note under the bar change at once. This happens only when the category ends up within today's budget:
  - **From within today's budget, or from "Monthly budget used":** the bar shrinks in the usual colour.
  - **From Daily budget exceeded or Monthly budget exceeded:** the bar first returns from amber or red to the usual colour (about 0.2 seconds), then shrinks.
  - If a category's last expense of the day is deleted or moved to another category or date, its row disappears at once.
- **When the bars don't move:** a bar that stays full changes at once: still over today's budget, still over the monthly budget, amber to red or red to amber, or going further from "Monthly budget used". When a budget is set on a "Budget not set" category, its bar appears at its length, with no animation. Opening the app or the Log screen draws the bars as they are, without playing it. The Log screen first shows the last figures it had, then refreshes them (Section 4.17), so if they changed meanwhile, for example on another device, a bar can move just after the screen opens. With the device's Reduce Motion setting on, nothing animates. The themes play it the same way.

**Worked example** — 25 November, day 25 of 30, so 6 days are left, counting today:

| Category | Budget | Spent before today | Today's budget | Spent today | Shows |
|---|---|---|---|---|---|
| Shopping | $300 | $200.00 | $100.00 ÷ 6 = $16.67 | $45.90 | Full amber bar, "45.90 of 16.67", Daily budget exceeded (the month is at $245.90 of $300) |
| Entertainment | $100 | $90.00 | $10.00 ÷ 6 = $1.67 | $38.00 | Full red bar, "38.00", Monthly budget exceeded (the month is at $128.00 of $100) |
| Household | none | — | — | $12.50 | No bar, the "Budget not set" pill |
| Transport | $200 | $140.00 | $60.00 ÷ 6 = $10.00 | $10.00 | Full bar in the usual colour, "10.00 of 10.00", Daily budget used · $0.00 left |
| Food & Dining | $500 | $400.00 | $100.00 ÷ 6 = $16.67 | $5.00 | Bar 30% full, "5.00 of 16.67", Daily budget · $11.67 left |

### 4.10 Loading Screen (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Loading Screen** turned on, launching Hercules will display the app's loading screen, while the app loads and assembles the user interface components in the background. With it turned off, nothing changes.

**What it shows**

- A white screen with the ship picture (Section 4.8), 160 pixels square, and "Hercules" below it in the heading style, centred a little above the middle.
- It is white in both themes, so it looks the same whatever the Appearance setting. Once it fades, the Log screen shows in the chosen theme.
- It fills the whole window, on a phone, tablet or computer, with the picture and name the same size on each.
- The picture is decoration only. Screen readers read "Loading Hercules".

**When it shows**

- When the app is opened or reloaded while signed in, including straight after signing in.
- Not when switching tabs, or months on Summary and History. Those show the grey placeholders (Section 4.17).
- Not on the sign-in screen.

**When it goes**

- Once the sign-in has been checked and the Log screen's data (this month's expenses and the categories) has arrived for the first time. It then fades out over about 0.3 seconds, showing the Log screen with Today, **Spent today** and **Today by category** already filled in.
- It stays for at least half a second from when the app's script starts, so a quick load doesn't flash it on and off.
- With the device's Reduce Motion setting on, it disappears without fading.

**When loading is slow or fails**

| Situation | What happens |
|---|---|
| Still loading after 3 seconds | "Still loading..." appears under "Hercules", in grey |
| Still loading after 10 seconds | It gives way to the Log screen, which shows its grey placeholders and its slow-start note (Section 4.17) until the data arrives |
| Loading fails | It gives way to the Log screen as soon as the failure is known, but after at least half a second. The Log screen shows what it shows with the switch off |
| The device goes offline | It gives way to the Log screen straight away, which shows its offline message |

The app never stays stuck on the loading screen.

**How it works with the rest of the app**

- **Behind it,** the Log screen loads exactly as with the switch off, grey placeholders included. The loading screen only covers it.
- **The switch is read before anything is drawn.** It's saved in the browser's storage on the device (Section 4.7) and read as the page arrives, as the Appearance setting is, so with the switch on, "Loading…" never shows first.
- **Switching it on or off** is saved straight away, and takes effect the next time the app is opened or reloaded.
- **Not covered:** the blank moment before the page itself arrives, for example while the home-screen app starts. That moment is white, as set by the app's manifest.

### 4.11 Glossy Theme (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Glossy Theme** turned on, the app is displayed in a glossy style inspired by early-2000s desktop software design. Only the look changes; everything works the same as with it turned off.

**What changes**

| Part of the app | With Glossy Theme on |
|---|---|
| Background | Fine grey-and-white horizontal pinstripes, even all the way down however long the screen (for example a full month on History) |
| Content | Grouped in white panels with rounded corners and a soft shadow: on Log, the Today list and Today by category; on Summary, the categories and the pie chart; on History, each day; on Settings, each group (Spending, Appearance, Experimental, Account); on Categories & budgets, the categories and the Retired group; on Currency and Experimental features, the list. A panel with nothing in it isn't drawn: on Summary in a month with no expenses, only "No expenses in [month]." shows. On Log with nothing logged today, "Nothing logged yet today." shows on its own, with no panel (Section 4.17) |
| Top of each screen | A glossy light-grey band with a fine shadow under it. On tablets and computers it spans the whole window, with its contents lined up with the centred column |
| Main buttons | Sky-blue "gel" pills with dark navy text: **Parse**, **Save expense**, **Save**, **Add category**, **Set a budget for…** and the like, and Summary's **CSV**. Every gel button glows lighter towards its bottom, has a rounded shine across its top, a fine edge that is darker along the bottom, and a soft shadow |
| Delete and sign out buttons | Soft red gel pills with dark red text (**Delete expense**, **Sign out** in its confirmation) |
| Other buttons | Light grey gel pills with dark grey text: **Cancel**, **Keep editing**, **Restore**, the month arrows on History; **Delete** and **Retire** on the cards keep their red text |
| Selected segment | A sky-blue gel pill with navy text, like the main buttons: the month on Summary, the Appearance choice |
| Budget bars | Rounded gel bars with still diagonal stripes, a fine darker edge and a shine along their whole length, to their rounded ends, in the same soft gel colours as the buttons: blue; amber over today's budget and red over budget, as without the theme. Summary's pace marker sits on top |
| Text boxes | White, inset, with a thin grey border: the Log box, History's search (rounded), and the fields on the cards |
| History's date filter | The date field is white and inset, like the search field. The date chip is a small blue gel pill |
| Cards that slide up and confirmations | Glossy panels with a soft top shine; on the review and edit cards, the details sit in an inset white box |
| Switches | Sky-blue gel when on, like the main buttons; grey inset when off |
| Tab bar | A glossy light-grey bar; the current tab in blue. On tablets and computers it spans the whole window, with the tabs staying over the centred column |
| Undo bar | A dark glossy capsule with **Undo** in light blue |

**What stays the same**

- All wording, layout, sizes of text, icons and amounts.
- The note colours (amber, red, the yellow "Budget not set" pill) and the pie chart's colours. The burn-up chart's running total is blue (amber while over pace, red over budget).
- The sign-in screen and the loading screen (Section 4.10), which come before the theme applies.

**How it works with the rest of the app**

- **Light only:** with the switch on, the app uses its light colours whatever the Appearance setting, including the phone's status-bar colour. Switching it off brings back the chosen appearance.
- **Takes effect straight away** when switched on or off, with no reload. It's saved in the browser's storage on the device (Section 4.7) and read as the page arrives, as the Appearance setting is, so reopening the app never shows the classic theme first.
- **No movement:** the bar stripes are still, so Reduce Motion needs no change.
- **With the switch off,** the app looks exactly as it does without the feature.
- **Only one theme at a time:** switching Glossy Theme on switches the Glass Theme (Section 4.12), the Mono Theme (Section 4.13), the Redmond Theme (Section 4.18) and the Brushed Metal Theme (Section 4.19) off, and switching any of them on switches Glossy Theme off.

### 4.12 Glass Theme (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Glass Theme** turned on, the app is displayed with an aesthetically pleasing, see through, frosted glass look and feel. Only the look changes; everything works the same as with it turned off.

**What changes**

| Part of the app | With Glass Theme on |
|---|---|
| Background | A soft, colourful backdrop that stays still behind the app: pale blue, pink, green and yellow patches in light; deep, dark versions of them in dark |
| Top of each screen | A full-width frosted glass band, flush with the top and sides of the screen as in the classic theme, with no outside border or rounded corners; a fine line and a soft shadow run along its bottom edge. On tablets and computers it spans the whole window, while its contents line up with the centred column below. The content scrolls underneath it and shows through, blurred |
| Tab bar | A floating glass capsule above the bottom of the screen, with a fine outline and a deeper shadow than the other floating surfaces, so it clearly floats over the content; its rim is the same as the other floating surfaces', in light and dark. The current tab is lit, in blue, and raised with a soft shadow, like the chosen Appearance option. The content scrolls underneath it |
| Content | Grouped in soft see-through cards with rounded corners, the same groups as the Glossy Theme's panels (Section 4.11); each card has a soft shadow all round, in light and dark: Log's Today and Today by category, Summary's cards, the groups on Settings and Categories & budgets, and the Currency and Experimental features lists; on History, each day is a card with the same shadow. A panel with nothing in it isn't drawn: on Summary in a month with no expenses, only "No expenses in [month]." shows. On Log with nothing logged today, "Nothing logged yet today." shows on its own, with no panel (Section 4.17) |
| Main buttons | Solid blue capsules: **Parse**, **Save expense**, **Save**, **CSV**, **Add category**, **Set a budget for…** and the like, and **Explore constituent categories** in the Interactive Spending Breakdown (Section 4.22) |
| Delete and sign out buttons | Solid red capsules in their confirmations; **Delete** on the edit card is glass with red text |
| Other buttons | Glass capsules with a fine outline and a small shadow: **Cancel**, **Keep editing**, **Discard**, the currency button beside the amount, the round month arrows on History; the Settings icons are drawn the same way. In light the outline is a soft grey-blue, so it shows against the pale glass; in dark it is a faint white line |
| Selected segment | A lit glass thumb, raised with a soft shadow, on a glass track raised from its card like a glass bar, with a bright edge, a highlight along its top, a faint shade along its bottom and a soft shadow below; in light the track is a faint grey-blue and the chosen option solid white, so it stands out as clearly as in dark, with its shadow kept close under it so it looks centred on the track: the month on Summary, the Appearance choice |
| Text boxes | Glass, with the same fine outline as the buttons: the Log box (a stronger, more solid glass, so typing stays readable), History's search (rounded), the fields on the cards, and the expense in a delete confirmation |
| History's date filter | The date field is glass, like the search field. The date chip is a pale blue pill |
| Budget bars | Rounded bars on a glass track, in blue, with a soft glow; amber over today's budget and red over budget, as without the theme. Summary's pace marker sits on top |
| Cards that slide up | Floating glass sheets, inset from the screen edges, with rounded corners |
| Confirmations | On a phone, a floating glass card at the bottom of the screen, inset from the edges with rounded corners, sliding up as in the classic theme; on tablets and computers, a glass dialog in the middle, as in the classic theme. This applies to every confirmation (deleting an expense, discarding changes or edits, retiring a category, signing out, switching the default currency) |
| Switches | Capsules, blue when on, with a glassy knob |
| Undo bar | A glass pill above the tab bar, **Undo** in blue |

**What stays the same**

- All wording, sizes of text, icons and amounts, and the order of everything on each screen.
- The note colours (amber, red) and the pie chart's colours. The "Budget not set" pill keeps its yellow, see-through.
- The sign-in screen and the loading screen (Section 4.10).

**How it works with the rest of the app**

- **Light and dark** follow the Appearance setting (System, Light or Dark).
- **Takes effect straight away** when switched on or off, with no reload; read before the page is drawn, as the Glossy Theme is (Section 4.11).
- **Only one theme at a time:** switching Glass Theme on switches the Glossy, Mono, Redmond and Brushed Metal themes off, and switching any of them on switches Glass Theme off. Each switch on the Experimental features page shows its new position at once.
- **How see-through:** the cards are about 40% solid (42% in dark), the top band, tab bar and undo bar about a third, and the Log box about half, so the backdrop's colours show through them. The cards that slide up and confirmations stay more solid, about three quarters, so the forms in them stay easy to read.
- **Blur only where it floats:** the frosted blur is used on the top band, the tab bar, the cards that slide up, confirmations and the undo bar. The cards in the scrolling content are see-through without blur, so scrolling stays smooth.
- **Reduce Transparency:** where the device reports this setting, the glass becomes solid. Where it isn't reported, the glass is still solid enough, and the blur strong enough, that text stays readable over anything behind it. Where blur isn't available, the surfaces are drawn more solid instead.
- **No movement:** nothing in the theme moves, so Reduce Motion needs no change.
- **With the switch off,** the app looks exactly as it does without the feature.

### 4.13 Mono Theme (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Mono Theme** turned on, the app is displayed in white on pure black, with a monospaced font, thin outlined boxes and few filled shapes. Only the look changes; everything works the same as with it turned off.

**What changes**

| Part of the app | With Mono Theme on |
|---|---|
| Colours | White text on pure black. Grey for secondary text, labels and lines. Red for over the monthly budget, delete and sign out; amber for over today's budget, as without the theme; green for "Saved" |
| Font | A monospaced font (JetBrains Mono) for all text and figures |
| Top of each screen | The screen's own heading at the top, as without the theme. On tablets and computers, the band's bottom line spans the whole window, while its contents line up with the centred column below |
| Headings | Every screen's heading is bold and white, in the monospaced font, the same size on Log, History, Summary, Settings and Settings' pages; on Log, today's date sits in grey just below it |
| Content | Grouped in boxes with a thin grey outline and no fill: Log and Summary's columns, the Settings groups, the categories list, the currency list and the experimental features list. On History, each day is one outlined box, with the day's heading inside at the top, in searches too. A panel with nothing in it isn't drawn: on Summary in a month with no expenses, only "No expenses in [month]." shows. On Log with nothing logged today, "Nothing logged yet today." shows on its own, with no panel (Section 4.17) |
| Main buttons | Solid white with black text: **Parse**, **Save expense**, **Save** and the like. **Add category** on Categories & budgets is outlined in white with no fill, like **CSV** |
| Delete and sign out buttons | Solid red with black text in their confirmations; **Delete** and **Retire** on the cards are red text |
| Other buttons | **Cancel** and the like in grey text; **CSV** and History's month arrows outlined |
| Selected segment | Summary's months and Appearance alike, as without the theme: outlined segments sharing the full width, with a grey line between; the chosen one solid white with black text, the others in grey |
| Text boxes | Outlined in grey, with no fill: the Log box and History's search. The fields on the cards are rows divided by grey lines |
| History's date filter | The date field is outlined in grey with no fill, like the search field. The date chip is solid white with black text |
| Budget bars | Segmented bars of small blocks: white for what's spent, dark grey for what's left, amber when over today's budget and red when over the monthly budget, as without the theme. Summary's pace marker is a white tick |
| Notes | "Daily budget exceeded" in amber and "Monthly budget exceeded" in red, as without the theme. The "Budget not set" pill is outlined in grey |
| Search matches | Shown in reverse: black text on a white block |
| Tab bar | Text only, without icons: the current tab in white with a white line above it, the others in grey. On tablets and computers, its top line spans the whole window |
| Cards that slide up, and confirmations | Black, with a white line along the top edge on a phone; on tablets and computers, a black dialog with a white outline |
| Switches | Outlined capsules; when on, solid white with a black knob |

**What stays the same**

- All wording, the sizes of amounts, and the order of everything on each screen.
- The pie chart's colours on Summary.
- The loading screen (Section 4.10), which stays white.

**How it works with the rest of the app**

- **Dark only:** with the switch on, the app is black whatever the Appearance setting, including the phone's status bar. The Appearance choice is kept, and applies again when the switch is turned off.
- **Not on the sign-in screen:** as with the Glossy and Glass themes, the sign-in screen keeps the classic theme's look, in light or dark as Appearance sets, whatever theme is on, so it is the same for everyone.
- **Takes effect straight away** when switched on or off, with no reload; read before the page is drawn, as the other themes are (Section 4.11).
- **Only one theme at a time:** switching Mono Theme on switches the Glossy, Glass, Redmond and Brushed Metal themes off, and switching any of them on switches Mono Theme off.
- **Over budget:** a bar that's over its budget is amber (today's budget) or red (the monthly budget) all the way across, as without the theme.
- **No movement:** nothing in the theme moves, so Reduce Motion needs no change.
- **With the switch off,** the app looks exactly as it does without the feature.

### 4.14 Daily Budget Alerts (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Daily Budget Alerts** turned on, a notification alert toast drops in at the top of the screen straight after you save or edit an expense that brings the total daily spend for that expense category close to, or past the daily budget. In principle, this feature is designed to "nudge" users towards better awareness of one's spending habits.

Tapping on the notification alert toast takes the user to the **Today by category** (Section 4.9) section on the **Log** screen.

**When an alert shows**

- **Straight after a change you make in the app:** saving an expense while on the Log screen, editing one (in the Log or History screen), or restoring a deleted expense item by tapping on **Undo**. Opening the app, switching screens or loading the latest data does not show the alert toast, reducing excessive notifications.
- **Applicable only for today's spending:** a new or changed expense dated today, in the default currency, in a category with a monthly budget, measured as Today by category measures it: against **today's budget**, the monthly budget left before today spread over the days left, which stays the same all day.
- **Three notification alert toasts, based on the following rules:**

| The category… | Alert | Second line | Bar and mark |
|---|---|---|---|
| reaches 75% of today's budget or more, without going over | **[Category] is nearing today's budget** | "$13.20 of $16.67 · $3.47 left" | Filled to the share used, in the usual colour; a ring showing the share |
| goes over today's budget | **[Category] is over today's budget** | "$18.70 of $16.67 · $2.03 over" | Full, amber; the amber "!" |
| goes over its monthly budget | **[Category] is over this month's budget** | "$202.10 of $200.00 this month · $2.10 over" | Full, red; the red "!" |

- **Each time you save an expense:** whenever you save or edit one of today's expenses, the app checks that category afterwards. If it's nearing (75% or more of today's budget) or over, the alert shows, even if the same alert has already been shown today, or the amount was lowered but is still nearing or over. (Since 1.17.1. Version 1.17.0 showed each alert only once a day per category.)
- **Not all alerts are of equal importance:** if a category is over both today's budget and its monthly budget, only the monthly alert shows ("over this month's budget"), not "over today's budget".
- **No alert when the month's budget is spent exactly:** if a category's spending for the month exactly equals its monthly budget, no alert shows. Today by category already shows "Monthly budget used" for it.
- **One at a time:** a new alert replaces one still showing, and slides in afresh.

**The alert**

- **Look:** a card in the screen's own colours, lifted by a shadow, just below the top of the screen, as wide as the app's column (at most 456 pixels). It shows a ring or "!" mark, the two lines above, the category's bar from Today by category (the same bar, so the two always match, in every theme), and **×** to close. The bar's unfilled part is a mid grey, so where today's budget ends shows clearly on the card (since 1.17.2); since 1.17.3 it's the same grey as on the Log screen and Summary. With a theme on, the theme's own track is used. Since 1.18.0, just after the card slides in, its bar fills from where it was before the save (from empty for a category's first expense of the day, since 1.18.1), as on the Log screen (Section 4.9), and in the nearing case the ring fills with it. Since 1.22.6, when an edit lowers the category's total but it's still nearing today's budget, the bar and ring shrink from where they were, by the same rules. Neither moves with Reduce Motion on.
- **How long:** it slides down, stays about 5 seconds, then slides away. **×**, or swiping it up, closes it sooner.
- **Tap to navigate:** tapping anywhere on the toast except **×** closes it, switches to the **Log** screen if needed, and scrolls down until that expense category's row under the **Today by category** section is in view. The row then flashes softly for about a second: a light tint and outline that fade away. With Log Screen Tabs on, it opens the **By category** tab first (Section 4.20).
- **Inside the app only:** no phone notifications, sounds or badges.

**How it works with the rest of the app**

- **Themes:** each theme draws the alert as it draws its other floating surfaces: Glossy as a glossy white panel, Glass as frosted glass, Mono as a black card with a white outline (the row flashes dark grey with a white outline), Redmond as a pale yellow balloon tip with a tail, rising from just above the tab bar instead of dropping in at the top (Section 4.18), Brushed Metal as a raised metal plate (Section 4.19). The bar is drawn as the theme draws Today by category's bars.
- **Accessibility:** screen readers announce the alert. After tapping it, the focus moves to the category's row. With Reduce Motion on, the alert fades in and out instead of sliding, and the screen jumps to the row instead of scrolling smoothly.
- **Takes effect straight away** when switched on or off. It can be on with any theme.
- **Nothing kept:** nothing about the alerts is saved, on the device or in the account.
- **With the switch off,** the app looks and works exactly as it does without the feature.

### 4.15 The Review Card

After Parse (Section 4, step 5), the parsed fields are shown in the review card for checking and editing before anything is saved.

The review card opens in a sheet at the bottom of the screen, over the darkened Log screen (a centred dialog on wider screens), like the edit card for a saved expense, so it is clear that it needs an answer. It keeps the heading "Review before saving" and shows the typed text in quotes for reference.

A pencil beside Category, Merchant and Remarks shows they can be changed, and a calendar beside Date shows it opens a date picker; the amount has no icon. The date sits at the right, in line with the other values, on every device, with one calendar beside it. On a computer, clicking the date or its calendar opens the date picker, and choosing a different day closes it; moving between months, or typing the date instead, doesn't. On a phone, tapping the empty space beside the date opens the picker too, and it closes in the phone's usual way.

**Clearing a field:** while the amount, Merchant or Remarks is being typed in and has something in it, a round grey × shows at its right, in place of the pencil for Merchant and Remarks. Tapping the × empties the field and leaves the cursor in it, with the keyboard still open, ready for new text; once the field is empty the pencil comes back. Category and Date have none, as they are picked rather than typed. The app draws these icons itself, so they look the same on every device, and every value, the date included, sits flush right.

Below the fields are two full-width buttons, **Save expense** and **Discard**, one above the other with the same gap between them as in a confirmation such as "Delete this expense?" (8 pixels, since 1.18.3), so the two stay clearly apart in the themes that draw Discard as a button.

Tapping outside the card, or pressing Escape, does the same as Discard: the card closes, nothing is saved, and the typed text stays in the box, so it can be changed and parsed again (asking first if any detail was changed; Section 4.2). The card slides up into view and back down when it closes (Section 4.2).

The edit card for a saved expense has the same pencil and calendar icons, and keeps its **Save** button and its Delete, Cancel and Save row. The currency code beside the amount is a small button that opens a list of the 20 currencies in Section 4.6, to change the currency of this expense only; the same applies when editing a saved expense.

### 4.16 History and Summary

**Summary's categories:** for the current month, a category with a budget shows its spend as "x of budget", with its bar showing the share of the budget used (full at or above 100%, amber while over pace, and red once spend is over the budget). Each budgeted bar also has a marker at the amount expected by today (budget × day of month ÷ days in month, counting today), and a note: "Over budget by $X" (red), "Budget used", "On pace" (within 5% of the budget either side of the expected amount), or "$X over pace" (amber) or "$X under pace", followed by the amount left and about how much a day remains (see Section 4.1 for the exact rules). Tapping a budgeted category opens a burn-up chart of its running total against the budget spread evenly over the month, with a "Daily figures" table; tapping a day in the table opens a card of that category's expenses on that date (Section 4.1). Categories with no spending in the month are not listed, whether or not they have a budget. Past months are shown without pace notes or bars: each category shows its name, number of expenses and amount only, because Hercules keeps only each category's current budget, not what it was in earlier months. In the current month, a category without a budget has no bar; see "Categories without a budget" in Section 4.1. Below its category list, Summary shows a pie chart of the month's spend by category for any month with expenses: up to six slices, with any beyond the largest five grouped as "Everything else" with their count, for example "Everything else (3)". With **Interactive Spending Breakdown** turned on, this is a doughnut chart that can be tapped (Section 4.22).

**Fixed tops:** History and Summary keep their heading and month control fixed at the top while the content below scrolls; on History, a search field and a **Filters** row sit below the month control (Section 4.3). On Summary, the fixed section also holds the month's total, with its eye button (Section 4.23) and the **CSV** button, and, for the current month, the day of the month ("Day 12 of 30 · Thu, 12 Nov"), so the total stays in view while scrolling through the categories. Summary doesn't compare the total with the month before.

### 4.17 Empty Screens, Loading and Fixed Tops

**When there is nothing to show:** with nothing logged today, the Log screen shows only "Nothing logged yet today." as a plain grey line below **Spent today**, with no Today heading and, in the themes, no panel around it; the heading and panel come back once something is logged today. History and Summary, for a month with no expenses, show "No expenses in [month].", naming the month shown, for example "No expenses in November.". These look the same in the classic theme and every theme.

**Short screens and scroll bars:** on a short screen, such as a phone held sideways (under 500 pixels tall), nothing is fixed on any screen, so there is room to scroll. On a computer that always shows scroll bars (for example a Mac set to show them always, or with a mouse plugged in), the page keeps the scroll bar's space on every screen, so the content and the tab bar stay in the same place whether or not a screen is long enough to scroll.

**When loading fails:** if a screen's expenses can't be loaded and it has none to show yet, Log, History and Summary show a message in the middle of the screen, laid out like History's "No search results", in place of the list. It has no panel around it in any theme. "Nothing logged yet today.", "No expenses in [month]." and $0.00 show only when the app knows they're true.

| Situation | Message | Button |
|---|---|---|
| Online | **Couldn't load your expenses**, then "The ones you've saved are safe. Check your connection and try again." | **Try again** |
| Offline | **Couldn't load your expenses**, then "You're offline. They'll show here once you're back online." | None |

- **Spent today** on Log and the total on Summary show a dash (—). With the experimental **Log Screen Tabs** on, the tabs don't show.
- **Try again** brings the grey placeholders back while the app tries. It tries everything that failed to load, not only that screen's list. The app also tries again by itself when the device comes back online, when the screen is opened again, and after a save, edit or delete.
- If expenses are already showing and a later refresh fails, they stay on the screen, with no message.
- **Categories & budgets** does the same when the categories can't be loaded, with "Couldn't load your categories" as the first line. Its row on Settings then reads "Couldn't load". While loading, both say "Loading…".

**While loading:** screens show the last-loaded data straight away and refresh it in the background; saving, editing or deleting a record reloads it. Until a screen's data has arrived for the first time (for example when the app is opened after a quiet spell, or History is moved to a month not yet loaded), grey placeholders the shape of what's coming stand in for it, with a soft shimmer (still when the device's Reduce Motion setting is on): on Log, three placeholder rows under Today and a short bar for the "Spent today" figure; on History, two placeholder day headings with rows; on Summary, a bar for the month's total and four placeholder category bars. Empty messages ("Nothing logged yet today.", "No expenses in [month].") and totals appear only once the data has arrived, so nothing shows as empty or $0.00 while it's still loading. If loading takes more than 3 seconds, a line under the placeholders reads "Taking a little longer than usual. Hercules is starting up after a quiet spell." The text box, Parse, the month buttons, search and CSV work while the data loads. Later refreshes keep showing the current data, without placeholders. With the experimental **Loading Screen** switched on, opening the app shows a loading screen over the Log screen while it loads, instead of the "Loading…" line and placeholders (Section 4.10).

**Coming back to the app:** so that changes made on another device show without switching screens, the app fetches what it has loaded again when you come back to it: when its browser tab or window is shown again (including unlocking the device), when its window is clicked or switched to, when the browser's Back or Forward button brings it back, and when the device comes back online. It does this quietly, keeping what is on screen until the new data arrives, with no message if it fails. It doesn't do it again within 10 seconds (coming back online always does), or while the app is hidden or offline. Moving the mouse, scrolling or waiting does nothing, so a window left in view beside another isn't updated until it is clicked. An open edit or review card keeps what is in it. Daily Budget Alerts (Section 4.14) still appear only after a change made on this device.

### 4.18 Redmond Theme (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Redmond Theme** turned on, the app is displayed as a late-1990s desktop program: grey panels with raised and sunken edges, a blue title bar on each screen, and a taskbar along the bottom. Only the look changes; everything works the same as with it turned off.

**What changes**

| Part of the app | With Redmond Theme on |
|---|---|
| Colours | Light: black text on mid grey, with navy for the budget bars and selections. Dark: the period's high-contrast black scheme, white text on black, with purple title bars and cyan budget bars. Amber for over today's budget and red for over the monthly budget, as without the theme |
| Font | A plain system font without smoothing: Tahoma where it's installed (most computers), Verdana on phones, which don't have Tahoma |
| Top of each screen | The screen's own heading becomes a title bar: white bold text on a navy-to-blue bar (purple in dark), with the ship as a small pixelated icon at its left. It is always the first thing at the top, including on Settings' pages, where **‹ Settings** sits just below it |
| Content | Grouped in group boxes: a thin etched line around each group, with the group's heading sitting on the top line. These are Log and Summary's columns, the Settings groups, the currency list and the experimental features list. On History, each day is one box, with the day in bold at the top, in searches too. A panel with nothing in it isn't drawn (Section 4.17) |
| Buttons | Square grey buttons with a raised edge, which look pressed in while tapped. The main button (**Parse**, **Save expense**, **Save**, **Add category** and the like) has an extra black outline. **Delete**, **Retire**, **Delete expense** and **Sign out** have red text. A button that can't be used has greyed, engraved text |
| Text boxes | White, with a sunken edge: the Log box, History's search, and the fields on the cards, whose text is aligned left. On the expense card, the Category, Merchant, Date and Remarks boxes line up and are the same length. Their pencils and calendar are outside the boxes |
| History's date filter | The date field is white and sunken, like the search field (black with a white edge in dark). The date chip takes the title bar's colour: navy in light, purple in dark |
| Selected segment | Summary's months are tabs, like a settings window's tabs, with the chosen month raised in front. Appearance is a row of round radio buttons. On the Currency page, the chosen currency is selected, white on navy (purple in dark). With Log Screen Tabs on, the Log screen's **Expenses** and **By category** tabs are raised in the same style, with an 8-pixel gap below **Spent today** |
| Budget bars | Block progress bars: small navy blocks (cyan in dark) in a sunken white track, amber when over today's budget and red when over the monthly budget, as without the theme. Summary's pace marker is a black line across the bar |
| Notes and tooltips | Summary's chart tooltip and the "Not included" bubble are pale yellow with a black edge, like the period's tooltips, and the "Budget not set" pill matches them; in dark, all three are black with a white edge |
| Switches | Square checkboxes, before the feature's name instead of after it; a tick when on |
| Settings | Row icons in small raised squares; each row's arrow in a small raised button |
| Tab bar | A taskbar: four raised buttons side by side, each with its icon beside the word; the current tab is pressed in, in bold, on a fine chequered pattern |
| Cards that slide up, and confirmations | Grey dialog windows with a raised edge. The card's title (for example **Review before saving** or **Edit expense**) and a confirmation's question are in a title bar across the top. A confirmation whose button deletes, discards or signs out shows a yellow warning triangle beside its text. Its two buttons sit side by side, each label on one line; on a phone too narrow for both, they stack |
| Undo bar | A grey raised window |
| Pie chart | The period's 16-colour palette: navy, teal, maroon, olive, purple, green and grey in light; brighter versions in dark |

**What stays the same**

- All wording, the order of everything on each screen, and where "Saved" and History's result count appear.
- The sign-in screen and the loading screen (Section 4.10).

**How it works with the rest of the app**

- **Light and dark** follow the Appearance setting (System, Light or Dark): the grey scheme in light, the high-contrast black scheme in dark.
- **Not on the sign-in screen:** as with the other themes, the sign-in screen keeps the classic theme's look, whatever theme is on, so it is the same for everyone.
- **Takes effect straight away** when switched on or off, with no reload; read before the page is drawn, as the other themes are (Section 4.11).
- **Only one theme at a time:** switching Redmond Theme on switches the Glossy, Glass, Mono and Brushed Metal themes off, and switching any of them on switches Redmond Theme off.
- **Daily Budget Alerts** (Section 4.14): the alert is a pale yellow balloon tip with a black edge and a tail, rising from just above the tab bar rather than dropping in at the top. It works as without the theme: tapping it goes to the category's row, which flashes in navy.
- **Tablets and computers:** the app becomes a window on a teal desktop (black in dark), centred and as wide as without the theme, with its title bar across the top. The taskbar sits flush along the bottom of the screen, as wide as the app window and lined up under it, with desktop on either side, and the four tab buttons at a fixed width, centred. When a long page such as History scrolls, the window's title bar stays below a band of desktop at the top, as a window would, rather than scrolling to the top edge of the screen.
- **No new movement:** the theme adds no animation of its own; the alert's slide is replaced by a short rise. With Reduce Motion on, the alert only fades, as without the theme.
- **With the switch off,** the app looks exactly as it does without the feature.

### 4.19 Brushed Metal Theme (Experimental)

An experimental feature (Section 4.7); this is turned off by default, and when it is turned on, it takes effect only on that device and browser (it isn't synced to your other devices).

With **Brushed Metal Theme** turned on, the app looks as if it is made of brushed metal: aluminium in light and graphite in dark, with metal buttons. Only the look changes; everything works the same as with it turned off.

**What changes**

| Part of the app | With Brushed Metal Theme on |
|---|---|
| Background | Brushed metal with soft, faint horizontal brush streaks that join up with no breaks, staying still behind the app, lit by a soft spotlight from the top that fades to darker edges: light aluminium in light, dark charcoal graphite in dark |
| Top of each screen | A band of the same brushed metal as the background, lit from the top, flush with the top and sides of the screen as in the classic theme, with a darker edge and a soft shadow along its bottom. On tablets and computers it spans the whole window, while its contents line up with the centred column below. The content scrolls underneath it |
| Tab bar | A polished metal bar along the bottom, spanning the whole window; the current tab is a raised pill of spun metal, with fine, soft-edged round rings around its centre, which stay smooth however wide the tab is. The four tabs share the bar equally and stay in place when the current tab changes |
| Content | Raised metal plates with rounded corners and a bright rim (in dark, a quiet edge a few shades lighter than the plate), the same groups as the Glass Theme's cards (Section 4.12): on Log, Today and Today by category; on Summary, the categories and Share of spend; on History, each day, holding its date and its expenses, with the same soft shadow all round as the other plates; on Settings, each group, holding its heading; and the lists on Currency and Experimental features. Rows on a plate are parted by engraved lines, and headings and text look engraved into the metal; each screen's title, and the total on Summary, looks embossed, lit from above. The plates are solid metal with only faint brush streaks of their own, like the background's, so the background doesn't show through them: in both light and dark a shade lighter than the background's tone. A plate with nothing in it isn't drawn (Section 4.17) |
| Main buttons | Glossy blue pills: **Parse**, **Save expense**, **Save**, **Add category**, **Set a budget for…** and the like. With nothing to parse, **Parse** is a chrome pill |
| Delete and sign out buttons | **Delete expense** and the other red buttons in confirmations are glossy red pills; **Delete** on the edit card and **Sign out** on Settings are chrome pills with red lettering |
| Other buttons | Chrome pills with a streak of light across them: **Cancel**, **Keep editing**, **Discard**, **CSV**, the month arrows on History, the small buttons and the currency button beside the amount. The clear (×) buttons in the Log box and History's search are small round steel buttons; those on the cards stay grey |
| Selected segment | A slot milled into the metal, with the chosen option as a raised chrome pill: the month on Summary, the Appearance choice |
| Text boxes | Recessed wells: the Log box, History's search and the amount on the cards. The other fields on the cards sit on a solid raised plate, like the content's, in rows parted by engraved lines, flat on the card with no shadow under them |
| History's date filter | The date field is a recessed well, like the search field. The date chip is a steel pill |
| Budget bars | A groove milled into the metal with a glowing anodised fill, bright along its middle: blue, amber over today's budget and red over budget, as without the theme. Summary's pace marker is a small steel pin standing in the groove |
| "Budget not set" | A small brass plate |
| Settings icons | Small steel tiles |
| Switches | A groove in the metal, anodised blue when on, with a steel knob |
| Cards that slide up and confirmations | Polished metal sheets with a darker edge, over a darkened screen (in dark the same lighter graphite as the plates, as are the large category card and Daily Budget Alerts): on a phone at the bottom of the screen, sliding up, and on tablets and computers in the middle, as in the classic theme. In a delete confirmation the expense sits on a small raised plate |
| Undo bar | A steel bar above the tab bar, **Undo** in blue |
| Pie chart | Its colours, with a light edge between the slices and a soft shadow, so it sits on its plate |

**What stays the same**

- All wording, sizes of text, icons and amounts, and the order of everything on each screen.
- The note colours (amber, red) and the pie chart's colours.
- The sign-in screen and the loading screen (Section 4.10).

**How it works with the rest of the app**

- **Light and dark** follow the Appearance setting (System, Light or Dark).
- **Takes effect straight away** when switched on or off, with no reload; read before the page is drawn, as the other themes are (Section 4.11).
- **Only one theme at a time:** switching Brushed Metal Theme on switches the Glossy, Glass, Mono and Redmond themes off, and switching any of them on switches Brushed Metal Theme off.
- **The grain stays behind the content:** it is part of the background, the top band, the tab bar and the sheets, and the plates have a faint grain of their own; nothing is laid over the scrolling content, so scrolling stays smooth.
- **No movement:** the theme adds no movement; sheets and confirmations slide or fade as in the classic theme, so Reduce Motion needs no change.
- **With the switch off,** the app looks exactly as it does without the feature.

---

### 4.20 Log Screen Tabs (Experimental)

With **Log Screen Tabs** turned on, the Log screen's two lists, Today and Today by category, share one centred column at every width, so today's categories aren't pushed further down with every expense logged.

- **The tabs:** **Expenses** (the Today list) and **By category** (Section 4.9), in the same style as Summary's month switch. They sit in the fixed top band, below **Spent today** (and the line about other currencies, when it shows), so they stay in place while the list scrolls. They stand in for the two headings, which don't show.
- **Changing tab:** the list changes at once and starts at its top. Nothing in either list is different from the usual Log screen.
- **Remembered on the device:** the last tab tapped is the one shown the next time the app opens. It's saved on that device and browser only. The first time, it's **Expenses**.
- **Wider windows (768 pixels and up):** the tabs and the selected list span the same width as the expense entry box. Resizing keeps the selected tab.
- **Nothing logged today:** no tabs, just "Nothing logged yet today." (Section 4.17).
- **Only other currencies today:** **By category** says "Nothing spent in SGD today." (the default currency), as it counts only that currency (Section 4.6). It's one plain line, like "Nothing logged yet today.", with no box round it in any theme.
- **From a Daily Budget Alert:** tapping the alert opens **By category** at the category's row (Section 4.14). It doesn't change the remembered tab, so the next time the app opens it's back on the last one tapped.
- **The bars' animations** (Section 4.9) play only where they can be seen: after a save with **Expenses** showing, **By category** already shows the new lengths when it's opened.
- **Exceeded-budget warning fade:** a daily or monthly warning fades in the first time its note appears under **By category** after a budget crossing. Switching to **Expenses** and back does not replay it; leaving while it is fading ends the fade. A new crossing can fade in again. This applies only with **Log Screen Tabs** on; with it off, the existing fade plays on the visible list.
- **Switched off:** both lists have headings and appear one above the other on phones and side by side from 768 pixels.

### 4.21 Expanded Category Details (Experimental)

With **Expanded Category Details** turned on, an open category on Summary can be shown in a large card, with more room for its chart and daily figures. The category's chart and **Daily figures** under it on Summary are unchanged.

- **Where it shows:** only in windows at least 768 pixels wide and more than 500 pixels tall (tablets and computers, not phones, held upright or sideways). Only this month's categories with a budget have a chart, so only they have the button.
- **Opening:** an **Expand** button, with an arrows mark, at the right of the open category's **Daily figures** line.
- **The card:** in the middle of the screen over a darkened Summary, as wide as the window less 24 pixels each side (at most 1120 pixels) and as tall as the window less 24 pixels above and below (at most 820 pixels). In each theme it looks like the other cards.
  - **Heading:** the category's name, the month and the year ("Food & Dining · December 2026"), with **Close**.
  - **Figures:** "Spent so far" with the number of expenses written out after a dot ("· 7 expenses", or "· 1 expense"), 22 pixels below the heading, the amount "of" the budget, the budget bar with its expected-by-today marker, and the pace note, all as on Summary (Section 4.1).
  - **Chart:** the same burn-up chart, drawn at the card's size, so its labels stay a normal reading size. Pointing at it, touching it and the arrow keys work as on Summary.
  - **Daily figures:** always showing, with the same columns, hint and day cards as on Summary. Only the figures scroll, up and down and never sideways; their column headings stay in view, with the card showing through them as it does through the rows. The headings and figures share the same column widths, set as proportions of the table (Mono has its own, as its letters are wide; with a figure of 10,000.00 or more, the widths follow the longest figures, and a long heading may take two lines), so they line up whether or not scroll bars take up room.
- **Layout:** when the card is at least 760 pixels wide inside, or the window is 640 pixels tall or less, the chart is on the left and the figures on the right. Otherwise the chart is above the figures.
- **Closing:** **Close**, tapping outside the card or pressing Escape. Summary stays as it was, with the category open and **Daily figures** open or shut as before.
- **A day's expenses:** tapping a day opens its card (Section 4.1) on top. Escape, **Close** or a tap outside closes that card first and leaves the large card open.
- **Making the window smaller:** if the window drops below the size above (narrowing it, turning the device or splitting the screen), the card closes, with any day's card opened from it, and doesn't reopen by itself.
- **Keyboard and screen readers:** focus moves into the card, the page behind can't be reached while it's open, and on closing focus returns to **Expand**. The card is named by its heading.
- **Movement:** it grows and fades in and out as the other cards do on wider screens (Section 4.2), and only fades with Reduce Motion on.
- **Switched off:** there is no **Expand** button, and Summary looks and works as described elsewhere.

### 4.22 Interactive Spending Breakdown (Experimental)

With **Interactive Spending Breakdown** turned on, the pie chart under **Share of spend** on Summary becomes a doughnut chart that can be tapped, to go from the month's make-up to a category, its spending and its largest expenses. Everything stays on Summary. It doesn't depend on any other experimental feature.

- **The chart:** one slice for each category shown, with the grouping, order and colours of the pie chart (Section 4.16): up to six slices, the smallest grouped as "Everything else" beyond six categories. Its centre reads "Total in [month]" with the month's total, hidden while the total at the top of Summary is hidden (Section 4.23).
- **The list:** under the chart, one entry per slice, with its colour, name, amount (without a currency sign, as in other lists; the centre of the chart shows it) and percentage. The whole entry can be tapped, and has an arrow that turns when it is open. The percentage has the same colour and weight as the name and amount, open or shut. "Everything else" shows its number of categories, for example "Everything else (3)". A name or amount too long for one line wraps.
- **Selecting:** tap a slice or its entry. The slice grows a little and the others fade; the entry opens to show its details, shaded as an open category is in the theme, and is bold with a larger colour mark; and the centre shows the name, amount and percentage of the month ("20% of December"). Only one is selected, and open, at a time. Tapping it again, or pressing Escape, clears it. With a pointer, a slice brightens and an entry is shaded on hover. Slices keep their angles.
- **Details** (under the chosen entry, above the entries after it). The four figures sit two by two at every width, each centred in its half:
  - **Expenses:** how many.
  - **Average:** their total divided by the number, to the cent.
  - **Largest**.
  - **Days with spending:** the number of different days with an expense, of the days so far (for this month, up to today) or of the whole month (last month). A future-dated expense counts in the total and in **Expenses**, but not in the days.
  - **Largest expenses:** up to three, largest first, in rows divided by lines, each with its merchant (or the text typed, if it has none), date with its weekday, amount, share of the category and a bar of that share, drawn as the theme's budget bars are. Amounts in the details have no currency sign. Equal amounts: the later date first, then the one logged later. For viewing only.
- **"Everything else"** selects like a category, with the number of categories under its percentage, and its details cover all of them together: each of its largest expenses also names its category, and the shares are "of this group". Above the details, **Explore constituent categories** shows the chart of just those categories. It is a centred button only as wide as its words, 36px high like **CSV** (taller if its words need a second line), and can be tapped over at least 44 pixels of height. With no theme it is solid, in the main buttons' colours, like **CSV** (Section 4.5); in the Glass Theme it is blue, like the main buttons (Section 4.12).
- **Inside "Everything else":** the heading is **Everything else**, with a note: "Percentages here are of Everything else, not the whole month." The centre shows the group's total, number of categories and share of the month. **All spending**, centred below the list, goes back. Each category has its own slice and entry, largest first; the first six take the chart's six colours in turn and any more are two alternating greys. Percentages are of the group; the centre of a selected category also gives its share of the month. **All spending**, or Escape with nothing selected, returns with "Everything else" selected.
- **Which figures:** all come from the month's saved expenses in the default currency (Section 4.6), the same ones for the chart, list and details, so they agree. Last month's expenses are loaded when last month is shown; meanwhile there is a placeholder, and if they can't be loaded, "Couldn't load your expenses" with **Try again** (Section 4.17).
- **Changing month** or leaving Summary clears the selection.
- **Size:** on every device the chart sits above the list. Opening an entry can take the chart out of view, above all on a phone; the entry keeps the amount and percentage. A large amount in the centre is drawn smaller to fit.
- **Keyboard and screen readers:** the entries, **Explore constituent categories** and **All spending** are buttons; a selected entry is announced as expanded, and the new centre is read out. The slices are for pointing and touch only. Focus moves to the first category's entry on exploring, and back to "Everything else" on return.
- **Movement:** the other slices fade quickly. An entry's details slide open and shut as a category does on Summary, one closing as the next opens, and their bars fill from empty. After a tap on a slice the page stays where it is, so the chart stays in view; the entry still opens below. After a tap on an entry the page moves only as far as needed: the opening entry is never left under the heading at the top, and if its details run off the bottom, it moves up to show them, as far as the entry allows. With Reduce Motion on, every change is immediate.
- **Switched off:** Summary shows the pie chart of Section 4.16. The switch changes no saved data, total, budget or CSV file.

### 4.23 Hiding the Headline Amounts

Two headline amounts can be hidden from people looking at the screen: the **month's total on Summary** and the **Monthly budget total** on Categories & budgets. Each has an eye button just after it. This is visual privacy only, not security: nothing is encrypted or locked, and the figures that add up to each total stay visible.

**The button**

| State | Amount | Icon | Button's name, as read out |
|---|---|---|---|
| Shown | the amount, for example "$2,450.80" | open eye | "Hide spending amount" or "Hide total monthly budget" |
| Hidden | "$ ••••••" | eye struck through | "Show spending amount" or "Show total monthly budget" |

- A hidden amount keeps its currency as the shown one does ("$", or a code such as "MYR"), a space, then six dots, whatever the amount.
- The real amount isn't put on the page while hidden, so screen readers can't read it: they hear the currency and "Amount hidden". The button has no tooltip.
- The button is at least 44 pixels square and can be used with a keyboard, with a visible focus ring. Tapping it asks the server for nothing.

**What each setting covers**

- **Spending:** one setting for this month and last month. It also hides the total in the centre of the doughnut chart (Interactive Spending Breakdown, Section 4.22), including what a screen reader reads there.
- **Budget:** its own setting. Hiding one total doesn't hide the other.
- **Not hidden:** individual expenses, category figures and budgets (including "Everything else" and a chosen slice on the doughnut), charts, daily figures, the "Not included" line, Log, History, alerts and the CSV file.

**Remembering the choice**

- Saved on the device, in the browser, as Appearance is: only "hidden" or "shown", never an amount. Nothing goes to the server, and another device or browser has its own choice.
- It is kept through reloading, closing and reopening the app, and signing out and in. It belongs to the browser, not the account, so another person signing in on the same browser gets the same choice.
- With nothing saved, both totals are shown. Clearing the browser's storage, therefore, shows them again.
- A change applies at once to other open tabs of Hercules in the same browser.
- A hidden total never shows, even briefly, while a screen or its figures load: the saved choice is read before the amount is first drawn.
- **If the saved choice can't be read,** or holds anything else, the total is hidden. The eye still works. If a choice can't be saved, it lasts until the app is closed.
- An iPhone home-screen app keeps its own storage, separate from Safari's.

**Layout**

- The two headline totals are drawn the same way: a 14px muted label above a 26px bold amount. **CSV** and **Add category** match too: 36px high, 14px bold text, sitting level with the bottom of the amount. **Add category** can still be tapped over at least 44 pixels of height.
- Hiding a total doesn't change its size. When a total and its button (**CSV** or **Add category**) don't fit on one line, the button moves to the next line, on the right. It stays there whether the amount is hidden or shown, so nothing moves under a finger.
- On a screen narrower than 360 pixels, **Add category** is always on its own line. On the narrowest phones **CSV** is too, for most totals.
- While the figures are loading, or can't be loaded, Summary shows its placeholder or dash as usual, with the eye beside it.

## 5. Data Model (Draft)

### 5.1 `Expense`

| Field | Type | Notes |
|---|---|---|
| `id` | identifier | Primary key |
| `user_id` | identifier (FK → `User`) | Scopes the record to a user account |
| `raw_input` | string | Original natural language text, stored verbatim |
| `amount` | number | Parsed or user-edited |
| `currency` | string | Three-letter currency code. The currency named in the text, otherwise the user's default currency (Section 4.6); can be changed on the review card. Totals and summaries count only the default currency and never convert (Section 4.6) |
| `category_id` | identifier (FK → `Category`) | References a category from the user's own list, not a raw string |
| `merchant` | string (optional) | Free text; autocomplete-suggested from the user's prior entries, not constrained to a list. *Suggestions not yet built in the web app.* With the experimental Intelligent Merchant Selection on, Parse matches the merchant to one already used this month or last month (Section 4.7) |
| `date` | date | Parsed or defaulted to today. Must be a real calendar date in the years 2000 to 2099; a parsed date that isn't falls back to today |
| `other_sub_label` | string (optional) | Only populated when the selected category has `is_other = true`; captures specificity (e.g. "gift", "charity") without overloading `remarks`. *Not yet built in the web app: the column exists, but the review card doesn't ask for it, so it is currently always empty* |
| `remarks` | string (optional) | Freeform, **user-authored** notes — distinct from `raw_input`, which is model input |
| `was_edited` | boolean | Flags whether the user modified any parsed field before saving — a proxy signal for parsing accuracy over time |
| `created_at` | timestamp | System-generated |
| `updated_at` | timestamp | Set when a saved record is edited (from History or the Log screen's Today list) |
| `deleted_at` | timestamp (optional) | Set when a record is deleted (soft delete). Deleted records are hidden from History and Summary but remain recoverable, in line with the audit-friendly principle |
| `source_ref` | string (optional) | Origin of imported records (e.g. `cli:42` for a CLI record); empty for entries made in the app. Makes the one-off CLI import safe to re-run |

### 5.2 `Category`

Per-user and extensible — this is a **user preference**, not a global constant.

| Field | Type | Notes |
|---|---|---|
| `id` | identifier | Primary key |
| `user_id` | identifier (FK → `User`) | Each user has their own category list |
| `name` | string | e.g. "Food", "Transport", or a user-added custom category |
| `is_default` | boolean | Distinguishes preset/seeded categories from user-added ones |
| `is_active` | boolean | Allows retiring a category without deleting historical records that reference it |
| `is_other` | boolean | Flags the built-in "Other" catch-all; ensures only one such category exists per user. When `true`, the expense entry will prompt for an `other_sub_label` to capture specificity (*prompt not yet built in the web app*) |
| `sort_order` | number | Keeps the starter categories in their set order; categories are listed by it, then by name, with "Other" last |
| `monthly_budget` | number (optional) | The category's current monthly budget in the user's default currency; empty means no budget. Only the current amount is kept, so past months' budgets are not recorded |

**Preset behavior:** each new user is seeded with their own copy of the starter list — Food & Dining, Transport, Groceries, Entertainment, Utilities, Health & Medical, Household, Shopping, Rent, Clothes, Education, Professional Development, Travel — plus an **"Other"** catch-all. The Categories & budgets page, opened from Settings (Section 4.4), adds and renames categories and sets their monthly budgets; its heading and add button stay fixed at the top while the list scrolls. Names must be unique for the user regardless of capitalisation, with a limit of 50 active categories per user. "Other" cannot be renamed or retired and stays last in the list, because the application falls back to it by name.

**The category card:** Edit category and Add category show a pencil beside the Name and the Monthly budget, as on the review and edit expense cards, so it's clear both can be changed; tapping the pencil puts the cursor in that box. The Name of "Other" has no pencil, as it can't be renamed. While the Name or the budget is being typed in and has something in it, its pencil turns into a ×, which empties it as on the expense cards (Section 4.15).

**Encouraging budgets:** budgets are what let Hercules show spending against a plan, so the page nudges people to set them. The line under the Categories & budgets heading reads "Manage your expense categories and category budgets.", and an empty budget box shows "Set amount". A budget can still be left blank.

**Retiring a category**

Any category except "Other" can be retired from its Edit category card, after a confirmation. Retiring hides a category from future use without losing its history: it is never deleted from the database.

*What changes when a category is retired*
- It is no longer offered when logging a new expense, and it is no longer sent to the language model as a choice.
- Its budget is kept, so it comes back if the category is restored, but it isn't tracked while the category is retired.

*What stays the same*
- Expenses already in it keep it. History, the Today list and Summary still show its name.
- On Summary, any spending in it this month shows its name, number of expenses and amount only. It has no bar, no pace note and no "Budget not set" line, because it can't be given a budget until it's restored.
- One of its expenses can still be opened, edited and saved. The edit card shows the category as "*name* (retired)" and also offers the active categories, so the expense can be moved to one of them. A retired category can't be chosen for any other expense.

*Where retired categories are listed*

At the bottom of the Categories & budgets page, in a "Retired" group that starts collapsed. A retired category can't be renamed until it's restored.

*Bringing one back*

There are two ways:
- **Restore**, beside the category in the Retired group, brings it back with the budget it had.
- **Adding a category with the same name**, with any capitalisation, brings back the retired one instead of creating a second category. It keeps its original spelling, and its budget becomes whatever is typed in Add category. If the budget box is left empty, it comes back with no budget.

Either way, it counts towards the limit of 50 active categories. At the limit, it can't be restored until another category is retired.

### 5.3 `Merchant` — no dedicated table (for now)

Merchant is handled as autocomplete-over-free-text, not a constrained/enum list. Suggestions are derived from the user's own prior entries (e.g. distinct prior `merchant` values for that `user_id`), rather than stored as a separate managed list. *Not yet built in the web app: the merchant field is currently plain free text with no suggestions.* The experimental Intelligent Merchant Selection (Section 4.7) uses the same idea at parse time: the distinct merchants on this month's and last month's expenses are given to the language model, so a shortened or differently written name comes back in the spelling already used.

*Flagged as a possible future refinement:* a dedicated `Merchant` table would become worthwhile if richer metadata is ever needed (e.g. a default category per merchant, merchant aliases/name normalization) — not required for this phase.

### 5.4 `User`

| Field | Type | Notes |
|---|---|---|
| `id` | identifier | Primary key |
| `email` | string | Google account email; must match an allow-list entry to sign in |
| `google_id` | string | Google account identifier, used to recognise the user on later sign-ins |
| `display_name` | string | Human-readable name taken from the Google account (e.g. "Lionel") |
| `is_active` | boolean | Allows disabling a user without deleting their data |
| `default_currency` | string | Three-letter code of the currency used when the text names none; one of the 20 in Section 4.6. `SGD` unless changed in Settings |
| `created_at` | timestamp | System-generated |

**Authentication and access:**

- **Google sign-in only.** Users sign in with their Google account; there are no app-specific passwords.
- **Allow-list.** Only invited email addresses may sign in. Anyone else who signs in with Google is refused. In the first version, the allow-list is an `allowed_emails` database table, managed with `npm run allow`; an administration screen is deferred.
- **First sign-in.** When an allow-listed user signs in for the first time, a `User` record is created and seeded with the starter category list.
- **Usage limits.** Each user may parse up to 100 times in any 24 hours, as a safeguard on model costs. Every parse counts, whether or not the expense is saved.

**Design intent:** user data is private and non-shared. Each account operates as an independent silo within the same deployment.

### 5.5 Input Limits

| Input | Limit |
|---|---|
| Typed text (Log box) | At most 500 characters; the box stops there |
| Amount | Above zero, at most 10,000,000 |
| Merchant | At most 200 characters |
| Remarks | At most 1,000 characters |
| Category name | At most 50 characters |
| Monthly budget | Above zero, at most 10,000,000, or left blank |

The date's limits are in Section 4, step 7, and the limit of 50 active categories in Section 5.2.

---

## 6. Boundary of AI Involvement

To keep this explicit and reviewable:

| In scope for the language model | Out of scope for the language model |
|---|---|
| Parsing free text → structured fields (amount, merchant guess, date, remarks, and a currency only when the text names one) | Validating the parsed output |
| Category suggestion — selecting the best match from the user's active category list (injected into the prompt by the application); returns a name from the list or the sentinel "Other" | Fetching the category list (application responsibility) |
| — | Resolving the returned category name to a `category_id` (application responsibility — matched by name, ignoring capitals) |
| — | Saving/storing data |
| — | Retrieving or querying past expenses |
| — | Handling user edits |
| Merchant matching, with the experimental Intelligent Merchant Selection on: returning a name from the merchant list for this month and last month (injected by the application) when the text clearly refers to it | Fetching the merchant list for this month and last month (application responsibility) |
| Deciding which day the person means by a phrase such as "last Friday" | With the experimental Steadier Parsing on (Section 4.7): working out the days and dates of the last two weeks, and spelling out dates typed with slashes (application responsibility) |
| With the experimental Steadier Parsing on: listing the price of each item, when the text gives several | Adding those prices up (application responsibility) |
| — | Any category/merchant list management |
| — | Authentication, allow-list checks, and usage/spend limits |

With the experimental Parse Without AI on (Section 4.7), the language model has no part: the application reads the entry itself.

This table exists to make the CPMAI-aligned scoping decision auditable at a glance, and to prevent scope creep where the model gets pulled into tasks better handled by deterministic code.

---

## 7. Open Questions

Carried forward, not yet resolved:

- **Multi-item entries** — how should input like *"coffee $4 and lunch $12"* be handled? Single record, or split into two?
- **Low-confidence parsing** — should the review card indicate when the model was uncertain about a specific field (e.g. no date mentioned, so it defaulted to today)? Deferred to a later phase, or in scope now?
- ~~**`raw_input` storage shape**~~ — *Resolved: a single table. The original text is stored in the expense row alongside the structured fields, as drafted.*
- ~~**Category "Other" handling**~~ — *Resolved in v0.3: `is_other` flag added to `Category`; `other_sub_label` field added to `Expense` for specificity. `remarks` remains a general-purpose notes field.*
- ~~**User/profile model**~~ — *Resolved: the proof of concept used hardcoded profiles (a profile picker, no sign-in). The web app replaced them with Google sign-in, restricted to an allow-list, with a `User` record per person (Section 5).*
- **`was_edited` granularity** — currently a single boolean. A likely future refinement is tracking *which* fields were edited (e.g. `edited_fields: [category, amount]`) for richer parsing-quality signal — not required now.

---

## 8. Explicitly Out of Scope (This Spec)

- Budget tracking beyond each category's monthly budget, its share for today on the Log screen (Section 4.9) and the experimental Daily Budget Alerts (Section 4.14): no budget history, rollover, or alerts sent outside the app
- Querying expenses beyond History search, and exports other than the monthly CSV download (Section 4.5)
- Shared or collaborative visibility between user accounts
- Receipt photo / OCR capture
- Bank/account sync or import
- Offline expense logging (Parse needs the cloud model, so while offline the Log screen shows "You're offline. Parsing of expenses is not available. Please try again later." and keeps the typed text in the box)
- Multi-currency conversion
- Permanently deleting categories (retired categories are kept)
- Allow-list administration screen

---

## 9. Next Steps

1. Review and resolve (or explicitly defer) the open questions in Section 7
2. The Expense Flow page now shows the process flow for this spec (one bounded AI step, no re-parse loop, edits made at the review card), and Application Screens shows the current screens. The Log an Expense Flow (draw.io), Entity Relationship Diagram and Application Wireframes in the repository date from July 2026 and still show the proof-of-concept design (profile picker, local model); treat them as historical. The Entity Relationship Diagram has not been redrawn; Section 5 is the current data model
3. The feature breakdown is in the Project Plan (Section 5); keep it in step with this spec as features are added

### Application Screens theme picker

**App theme** appears in the sidebar on wide windows and in the bar at the top on narrower ones. It starts on **Classic · Light**. Readers can choose Classic, Glass, Redmond or Brushed Metal in light or dark, Glossy in light, or Mono in dark. The drawings change immediately and keep the selected theme in the white screenshot view. Each look follows the app's own theme: its backgrounds, panels or boxes, controls, sheets and confirmations, and chart colours. Where a look makes a screen longer than the phone, the list runs under the tab bar. The drawings use the page's own fonts and icons, so they are a close likeness rather than a screenshot.

As in the app, the sign-in drawings (1.1, 1.2) stay in the Classic look: a light or dark choice sets their light or dark, and Glossy or Mono leaves it as it was. The loading screen (9.4) stays white. The five named theme examples (9.9–9.13) keep their documented looks in both views. The **Light / Dark** page control works independently of the drawings.
