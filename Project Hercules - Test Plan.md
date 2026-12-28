# Project Hercules — Test Plan: Web App v1

```
Version 2.91 · Draft
Last Reviewed: 28 December 2026
Produced with AI Assistance (Claude Code)
```

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | 2026-11-09 | Lionel Lam | First complete set of manual test cases for the web app, covering Specification v0.33 and Architecture v0.14 |
| 1.1 | 2026-11-09 | Lionel Lam | Settings tab: categories, appearance and sign-out tests updated; new Section Q for Settings (Specification v0.34) |
| 1.2 | 2026-11-09 | Lionel Lam | Sign-out confirmation (A-05, A-09), and nothing carrying over after sign-out (A-10) |
| 1.3 | 2026-11-09 | Lionel Lam | Integrity check: S-02 updated for Settings; B-07 reference corrected; A-09 and A-10 in order; Q-08 and new S-07 check the version against the changelog; clean-up also clears test parses |
| 1.4 | 2026-11-09 | Lionel Lam | CSV download: new Section R |
| 1.5 | 2026-11-09 | Lionel Lam | Integrity check: after-deploy check S-08 for the CSV download |
| 1.6 | 2026-11-10 | Lionel Lam | R-10: CSV from the iPhone home-screen app uses the share sheet |
| 1.7 | 2026-11-10 | Lionel Lam | Integrity check: new R-11 (the prepared CSV is refreshed after a change, 1.1.2); S-08 covers the home-screen app |
| 1.8 | 2026-11-12 | Lionel Lam | Summary's total stays in place while scrolling (new H-10); no comparison with the month before (H-01, H-02); M-03 covers a phone held sideways |
| 1.9 | 2026-11-12 | Lionel Lam | B-10: Today by category no longer shows a combined total |
| 1.10 | 2026-11-13 | Lionel Lam | Default currency: new Section T, including totals (T-12); Q-02 lists the Currency row |
| 1.11 | 2026-11-13 | Lionel Lam | Totals count only the default currency: T-03 confirms the switch; T-12 rewritten; new T-13 and T-14 |
| 1.12 | 2026-11-13 | Lionel Lam | T-15: the "?" explanation beside "Not included" |
| 1.13 | 2026-11-13 | Lionel Lam | Integrity check: Section T's note lists every test that changes the default |
| 1.14 | 2026-11-14 | Lionel Lam | Integrity check: Q-08 and S-07 find the version line at the bottom of Settings (1.2.3) |
| 1.15 | 2026-11-14 | Lionel Lam | O-05: each parse reports how long its steps took, without recording the expense text or who parsed it (1.2.4) |
| 1.16 | 2026-11-14 | Lionel Lam | Review card in a sheet: B-01, C-03 and C-04 updated; new C-07 to C-11; S-03 uses **Save expense** |
| 1.17 | 2026-11-14 | Lionel Lam | Pencil and calendar icons: C-07 and C-11 updated; new C-12 (the date sits flush right on iPhone) |
| 1.18 | 2026-11-14 | Lionel Lam | Accuracy review: M-04 says sheets appear at the bottom (no sliding) and includes the review sheet; M-05 includes the review sheet as a centred dialog; C-12 tagged **[Phone]** |
| 1.19 | 2026-11-15 | Lionel Lam | Sheet animation: C-07 and M-04 updated; new C-13 to C-16 |
| 1.20 | 2026-11-15 | Lionel Lam | R-01 checks the CSV button's outline in light and dark (1.3.3) |
| 1.21 | 2026-11-16 | Lionel Lam | Experimental features: Q-02 updated; new Q-09 and Q-10 |
| 1.22 | 2026-11-16 | Lionel Lam | New M-07 and M-08: loading placeholders and the slow-start note (1.4.1) |
| 1.23 | 2026-11-20 | Lionel Lam | New B-15 to B-17: Intelligent Merchant Selection (1.5.0); Q-09 applies only when no feature is listed |
| 1.24 | 2026-11-20 | Lionel Lam | Integrity check: Q-10 uses Intelligent Merchant Selection, now that a feature is always listed |
| 1.25 | 2026-11-20 | Lionel Lam | New A-11 and S-09: security headers (1.5.1) |
| 1.26 | 2026-11-21 | Lionel Lam | S-06: the GitHub Pages site now has a home page linking to the user guide (moved to `userguide.html`) and Screens at a Glance (`screens.html`) |
| 1.27 | 2026-11-21 | Lionel Lam | B-18: typed text stays when switching tabs; O-01: new offline message, and the text stays when switching tabs offline |
| 1.28 | 2026-11-21 | Lionel Lam | S-06: the home page has a third card, linking to the source code on GitHub |
| 1.29 | 2026-11-21 | Lionel Lam | New B-19: Intelligent Merchant Selection keeps new merchants when many merchants are known (1.5.4) |
| 1.30 | 2026-11-22 | Lionel Lam | S-06: four cards (Expense flow added), shown two by two, and a link back to the home page at the top of each page; the screens page is called App Screens |
| 1.31 | 2026-11-22 | Lionel Lam | New S-10: the same Light / Dark switch at the top of all four GitHub Pages, remembered across them; App Screens' drawing switch is called App theme |
| 1.32 | 2026-11-22 | Lionel Lam | S-06, S-10: the screens page is now called Application Screens |
| 1.33 | 2026-11-22 | Lionel Lam | New S-11: a documents-only push doesn't rebuild the app, so Settings' version line stays the same (1.5.5) |
| 1.34 | 2026-11-22 | Lionel Lam | New B-20: Intelligent Merchant Selection matches a merchant used only last month, not one from two months ago (1.5.6) |
| 1.35 | 2026-11-23 | Lionel Lam | New S-12: Application Screens' white screenshot view |
| 1.36 | 2026-11-23 | Lionel Lam | S-12: every screen is the same size as you step through the white view |
| 1.37 | 2026-11-23 | Lionel Lam | A-01: no line of text under the Sign in with Google button (1.5.7) |
| 1.38 | 2026-11-23 | Lionel Lam | B-17 and B-19: expected results describe what the tester sees, without referring to how the app worked before |
| 1.39 | 2026-11-23 | Lionel Lam | C-11, Q-04, Q-07 and I-06: expected results describe what the tester sees, without referring to how the app worked before |
| 1.40 | 2026-11-24 | Lionel Lam | A-01 and N-01 name the ship picture and icon; new A-12 (sign-in picture in light and dark), M-09 (browser tab icon) and S-13 (the icon on the phone after a release) |
| 1.41 | 2026-11-25 | Lionel Lam | Q-07 says Sign out is centred; K-08 says Other's Name has no pencil; new K-09 (pencils on the category sheet) |
| 1.42 | 2026-11-25 | Lionel Lam | K-01 and K-03 name the line under the heading and the "Set amount" placeholder; T-10 updated to match |
| 1.43 | 2026-11-25 | Lionel Lam | Summary without budgets: H-02 and H-05 updated; new H-11 to H-14 (the bubble, setting a budget from Summary, retired categories, past months) |
| 1.44 | 2026-11-25 | Lionel Lam | H-12 wording shortened |
| 1.45 | 2026-11-26 | Lionel Lam | H-05 names the yellow pill; new C-17 and C-18 (clearing fields on the expense sheets) and K-10 (on the category sheet) |
| 1.46 | 2026-11-28 | Lionel Lam | Wording review: L-08 expects no bar for a retired category, and H-13 (which repeated it) is removed, so the old H-14 is now H-13; L-10 checks the original spelling and an empty budget; K-10 opens Other and checks the keyboard; C-17 also clears a field on the review sheet; clearer steps or results in Q-07, H-05, H-11 and H-12 |
| 1.47 | 2026-11-28 | Lionel Lam | New B-20 to B-26: the Log screen's Today by category against a daily budget, including over today's budget (amber), over the monthly budget (red), no budget and retired categories |
| 1.48 | 2026-11-28 | Lionel Lam | New M-10 to M-18: the experimental loading screen; M-07 runs with it off; Q-10 counts two experimental features; Q-09 matches the reworded note |
| 1.49 | 2026-11-28 | Lionel Lam | B-22 and B-23: the notes start with a "!" in a filled circle |
| 1.50 | 2026-11-28 | Lionel Lam | Today by category: "Today's budget", "Today's budget stays the same all day" and "Exactly at today's budget" check the new "Daily budget · $X left" and "Daily budget used · $0.00 left" notes; the Today by category tests renumbered B-21 to B-27 (they had been numbered B-20 to B-26 in 1.47, reusing B-20), and placed after the Intelligent Merchant Selection test B-20 |
| 1.51 | 2026-11-29 | Lionel Lam | New B-28 to B-31: Enter parses in the Log screen's text box, Shift + Enter for a new line, when Enter does nothing, and the phone keyboard's Go key |
| 1.52 | 2026-12-06 | Lionel Lam | New M-19 to M-26: the experimental Glossy Theme; Q-10 counts three experimental features |
| 1.53 | 2026-12-06 | Lionel Lam | New M-27 to M-35: the experimental Glass Theme; Q-10 counts four experimental features |
| 1.54 | 2026-12-06 | Lionel Lam | M-27 and M-28: the top of each screen is a full-width frosted band (1.13.1) |
| 1.55 | 2026-12-06 | Lionel Lam | M-27: on a computer, the top band spans the whole window (1.13.2) |
| 1.56 | 2026-12-06 | Lionel Lam | M-19: on a computer, the Glossy Theme's top band and tab bar span the whole window (1.13.3); its Settings count corrected to "1 of 4 on", which 1.53 missed when the fourth feature was added |
| 1.57 | 2026-12-06 | Lionel Lam | New M-36: screens don't shift sideways where scroll bars are always shown (1.13.4) |
| 1.58 | 2026-12-06 | Lionel Lam | Document integrity check: M-10's Settings count corrected to "1 of 4 on" |
| 1.59 | 2026-12-06 | Lionel Lam | M-31: on a phone, Glass Theme confirmations slide up at the bottom; in the middle on a computer (1.13.5) |
| 1.60 | 2026-12-06 | Lionel Lam | New B-32: Today by category when the monthly budget is exactly used up (1.13.6) |
| 1.61 | 2026-12-06 | Lionel Lam | New M-37 to M-45: the experimental Mono Theme; M-10, M-19, M-27, M-30 and Q-10 count five experimental features (1.14.0) |
| 1.62 | 2026-12-07 | Lionel Lam | New M-46: the Glossy pinstripes on a long screen (1.14.1) |
| 1.63 | 2026-12-07 | Lionel Lam | New M-47: History's days as outlined boxes in the Mono Theme (1.14.2) |
| 1.64 | 2026-12-07 | Lionel Lam | A-02 and new M-48: today's date just below the Log heading, in every look (1.15.0) |
| 1.65 | 2026-12-07 | Lionel Lam | M-37 and M-48: the Mono Theme's headings all match Settings' (1.15.1) |
| 1.66 | 2026-12-07 | Lionel Lam | New M-49: no empty panel on Summary in a month with no expenses, in the three themes (1.15.2) |
| 1.67 | 2026-12-07 | Lionel Lam | M-37, M-42, M-45 and M-48: the Mono Theme has no ship or name, and the sign-in screen keeps its usual look (1.16.0) |
| 1.68 | 2026-12-08 | Lionel Lam | F-03, M-07 and M-49, and new B-33, H-14 and M-50: empty screens show one plain line, and name the month (1.16.1) |
| 1.69 | 2026-12-09 | Lionel Lam | New M-51: the Glass Theme's more see-through glass (1.16.2) |
| 1.70 | 2026-12-10 | Lionel Lam | New M-52: the Mono Theme's month tabs on Summary share the full width (1.16.3) |
| 1.71 | 2026-12-10 | Lionel Lam | M-52: Summary's months drawn like Appearance in the Mono Theme (1.16.4) |
| 1.72 | 2026-12-10 | Lionel Lam | New M-53: Appearance's outline is complete in the Mono and Glass themes (1.16.5) |
| 1.73 | 2026-12-10 | Lionel Lam | New M-54: the Glossy Theme's softer gel buttons (1.16.6) |
| 1.74 | 2026-12-10 | Lionel Lam | New M-55: the Glossy Theme's bars in the buttons' colours, with a full-length shine; M-54 updated (1.16.7) |
| 1.75 | 2026-12-10 | Lionel Lam | Document integrity check: M-23 describes the Glossy buttons since 1.16.6 (Cancel light grey, dark text) |
| 1.76 | 2026-12-10 | Lionel Lam | New M-56: the themes after being listed in one place (1.16.8) |
| 1.77 | 2026-12-10 | Lionel Lam | New Section U (U-01 to U-11): the experimental Daily Budget Alerts; M-10, M-19, M-27, M-30 and Q-10 count six experimental features (1.17.0) |
| 1.78 | 2026-12-10 | Lionel Lam | U-05: an alert after every save into a category that's nearing or over (1.17.1) |
| 1.79 | 2026-12-11 | Lionel Lam | New M-57: the budget bars' mid-grey track in the classic theme (1.17.3) |
| 1.80 | 2026-12-11 | Lionel Lam | New M-58 and U-12: the bars fill up after a save (1.18.0) |
| 1.81 | 2026-12-11 | Lionel Lam | M-58 and U-12: a category's first expense of the day fills from empty (1.18.1) |
| 1.82 | 2026-12-11 | Lionel Lam | M-58 and U-12: crossing into Monthly budget exceeded (1.18.2) |
| 1.83 | 2026-12-11 | Lionel Lam | New M-59: the review card's buttons spaced as a confirmation's (1.18.3) |
| 1.84 | 2026-12-11 | Lionel Lam | Audit for testers, pass 1. M-59 removed: the review card's button spacing is a design value, not something a tester can judge or that changes what they can do (it stays in Specification step 5). M-56 removed: it checked a behind-the-scenes change, and M-21, M-25, M-30, M-32, M-35, M-39, M-43 and M-45 already cover what it saw. Section 2 names three window sizes (phone width, tablet width, wide window) and a **[Developer]** mark, now on A-11, B-17, B-20, D-08, O-05, T-11, S-09 and Section P; checks use these in place of pixel widths, and M-05 and U-10 describe the layout instead of measuring it. Switch counts no longer quote a total ("1 of 5 on" in M-37 and M-39 had gone stale). M-54, M-55, M-57, U-11 and U-12 no longer compare with an earlier release. "Normal look" and "usual look" are now the classic theme. M-54 names the review card's **Discard**, not Cancel |
| 1.85 | 2026-12-11 | Lionel Lam | Audit for testers, pass 2. Section M grouped by subject (layout, loading, budget bars, then each theme), with a note on judging the look against the drawings on Application Screens; IDs kept. Look checks (M-19, M-22–M-25, M-27, M-31, M-35, M-37, M-40, M-41, M-45, M-47, M-51, M-52) rewritten around what a tester can judge, pointing to drawings 9.4–9.6; M-25, M-35 and M-45 no longer need screenshots from before each theme. M-54 folded into M-23 and M-55 into M-22. Long checks split: M-58 into M-58, M-60, M-61 and M-62; U-12 into U-12 and U-13; S-12's phone part into S-14; C-17's review-sheet part into C-18. B-19 marked **[Developer]** |
| 1.86 | 2026-12-11 | Lionel Lam | S-11: also when more than 10 commits have been pushed since the last app change (1.18.4) |
| 1.87 | 2026-12-12 | Lionel Lam | New M-63 to M-71: the experimental Redmond Theme; U-09 covers its balloon-tip alert (1.19.0) |
| 1.88 | 2026-12-12 | Lionel Lam | M-70: the taskbar sits flush along the bottom of a wide window, side to side, with its buttons centred (1.19.1) |
| 1.89 | 2026-12-12 | Lionel Lam | M-70: when History scrolls, a band of desktop stays above the window (1.19.2) |
| 1.90 | 2026-12-12 | Lionel Lam | M-70: the taskbar is as wide as the app window, with desktop on either side (1.19.3) |
| 1.91 | 2026-12-12 | Lionel Lam | M-68: the expense card's boxes line up and are the same length (1.19.4) |
| 1.92 | 2026-12-12 | Lionel Lam | New C-19: the date sits at the right in Safari on a Mac (1.19.5) |
| 1.93 | 2026-12-12 | Lionel Lam | C-19: also in Firefox, with one calendar beside the date (1.19.6) |
| 1.94 | 2026-12-12 | Lionel Lam | C-19: with the Redmond Theme in Firefox, the calendar is outside the box (1.19.7) |
| 1.95 | 2026-12-12 | Lionel Lam | C-19: choosing a day closes the date picker (1.19.8) |
| 1.96 | 2026-12-12 | Lionel Lam | New M-72: the Redmond Theme's confirmation buttons on a phone (1.19.9) |
| 1.97 | 2026-12-12 | Lionel Lam | Document integrity check: M-48, M-49, M-50 and M-57 cover the Redmond Theme, and M-39 no longer assumes three themes; version header corrected, which had stayed at 1.94 |
| 1.98 | 2026-12-12 | Lionel Lam | Drawing numbers updated, as Application Screens now shows the experimental features in the order of their switches: Glossy 9.5, Glass 9.6, Mono 9.7 |
| 1.99 | 2026-12-13 | Lionel Lam | New M-73 to M-82: the experimental Brushed Metal Theme; M-48, M-49, M-50, M-57 and U-09 cover it (1.20.0) |
| 2.00 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: points to drawing 9.9 on Application Screens |
| 2.01 | 2026-12-13 | Lionel Lam | New M-83: the Brushed Metal Theme's solid plates and fields (1.20.1) |
| 2.02 | 2026-12-13 | Lionel Lam | Brushed Metal Theme: M-73, M-76 to M-78 describe the chrome and glossy buttons, the spun-metal tab, the chrome segment and the glowing bars (1.20.2) |
| 2.03 | 2026-12-13 | Lionel Lam | New Q-11: the Experimental features rows are the same height (1.20.3) |
| 2.04 | 2026-12-13 | Lionel Lam | M-73 describes the softer brushed background; new M-84: no breaks in the background, and History's shadows (1.20.4) |
| 2.05 | 2026-12-13 | Lionel Lam | M-83: the plates have faint brush streaks like the background (1.20.5) |
| 2.06 | 2026-12-13 | Lionel Lam | M-84: History's days have the same shadow as Log's cards (1.20.6) |
| 2.07 | 2026-12-13 | Lionel Lam | M-74: in dark, the plates' edges are quiet (1.20.7) |
| 2.08 | 2026-12-14 | Lionel Lam | New M-85: the Glass Theme's buttons, text boxes, current tab, History days and **CSV** stand out; M-83: the cards' fields cast no shadow (1.20.8) |
| 2.09 | 2026-12-14 | Lionel Lam | M-53 and M-85: in the Glass Theme, Appearance's track looks pressed in (1.20.9) |
| 2.10 | 2026-12-14 | Lionel Lam | New M-86: the Brushed Metal Theme's tabs don't move when switching tabs (1.20.10) |
| 2.11 | 2026-12-14 | Lionel Lam | M-53 and M-85: in the Glass Theme, Appearance's track is raised (1.20.11) |
| 2.12 | 2026-12-14 | Lionel Lam | M-85: the chosen segment is easy to see in light (1.20.12) |
| 2.13 | 2026-12-14 | Lionel Lam | New D-10 to D-12: the Escape key on cards and confirmations (1.21.0) |
| 2.14 | 2026-12-14 | Lionel Lam | New M-87: the current tab's rings look smooth in a wide window (1.21.1) |
| 2.15 | 2026-12-14 | Lionel Lam | I-02: over pace is amber; new J-07: the over-pace chart is amber; M-23: Glossy's **CSV** is blue; new M-88: over pace in every theme (1.22.0) |
| 2.16 | 2026-12-15 | Lionel Lam | M-85: in light, the chosen option looks centred on its track (1.22.1) |
| 2.17 | 2026-12-15 | Lionel Lam | M-85: every card has the same shadow as History's days, in light and dark (1.22.2) |
| 2.18 | 2026-12-15 | Lionel Lam | R-01: the CSV button is solid, in Parse's colours, and outlined in the Mono Theme (1.22.3) |
| 2.19 | 2026-12-15 | Lionel Lam | Section 6: a Steps column added, as the expected results of S-05 to S-14 were missing from the page on GitHub; S-01 to S-04 split into steps and expected results |
| 2.20 | 2026-12-16 | Lionel Lam | Section 1: points to the automated tests of the calculations (Architecture decision 60) |
| 2.21 | 2026-12-16 | Lionel Lam | D-03: the amount's currency; L-01: where to restore; O-02: the limit message (1.22.5) |
| 2.22 | 2026-12-16 | Lionel Lam | Integrity check: "parse limit" rather than "daily" (Section 3, O-02), as it covers any 24 hours; a missing comma in L-01 |
| 2.23 | 2026-12-16 | Lionel Lam | New M-89 and U-14: the bars shrink after an edit or delete; M-58 (4) and M-62 follow (1.22.6) |
| 2.24 | 2026-12-16 | Lionel Lam | One name for each card: "review card" and "edit card" in place of "sheet" (Sections B to E, K and M) |
| 2.25 | 2026-12-16 | Lionel Lam | New Section V (V-01 to V-09): the experimental Log Screen Tabs; U-01 follows (1.23.0) |
| 2.26 | 2026-12-16 | Lionel Lam | V-07: the message is plain text, with no box, in every theme (1.23.1) |
| 2.27 | 2026-12-17 | Lionel Lam | V-08 and V-09: check tab alignment and the switch at wider widths (1.24.0) |
| 2.28 | 2026-12-18 | Lionel Lam | V-09: check Redmond tab spacing and the unchanged paths when either experiment is off (1.24.1) |
| 2.29 | 2026-12-18 | Lionel Lam | Eight fixes from the check of 16 December: default-currency totals (H-03, R-02, R-03, R-11, S-08), daily budget tests on a month's last day, what the sample data covers, M-15's result, missing labels, drawings 9.9 and 9.10; new O-06 (input limits) and O-07 (parsing fails) |
| 2.30 | 2026-12-18 | Lionel Lam | New M-90 to M-92: the message when expenses can't be loaded (1.24.2) |
| 2.31 | 2026-12-18 | Lionel Lam | New M-93: the same message for categories (1.24.3) |
| 2.32 | 2026-12-18 | Lionel Lam | New J-08: the Summary chart closes cleanly and resets Daily figures; new M-94: animation in every theme and reduced motion (1.24.4) |
| 2.33 | 2026-12-18 | Lionel Lam | J-08 and M-94: check the category header eases with the Summary chart and returns without a jump (1.24.5) |
| 2.34 | 2026-12-18 | Lionel Lam | J-05, J-08 and M-94: check the Daily figures table slides beneath its steady label, resets with its chart, and respects reduced motion in every theme (1.24.6) |
| 2.35 | 2026-12-18 | Lionel Lam | J-03: check that no chart labels are cut off at the sides (1.24.7) |
| 2.36 | 2026-12-18 | Lionel Lam | New J-09: check rapid chart taps and category switches during the slide, including Daily figures reset (1.24.7) |
| 2.37 | 2026-12-18 | Lionel Lam | B-34 and B-35: Log category disclosures, motion and themes (1.25.0) |
| 2.38 | 2026-12-18 | Lionel Lam | B-35: an open category on Log looks like one on Summary in each theme (1.25.1) |
| 2.39 | 2026-12-18 | Lionel Lam | J-05: Daily figures column headings are bold (1.25.2) |
| 2.40 | 2026-12-18 | Lionel Lam | K-11 and K-12: monthly budget total, excluded categories, default currency and layout (1.26.0) |
| 2.41 | 2026-12-19 | Lionel Lam | V-10: warning notes fade once on first view under By category and don't replay when switching tabs (1.26.1) |
| 2.42 | 2026-12-19 | Lionel Lam | Audit fixes: B-21 to B-24 work on any day but the 1st; Section L has its own setup; new M-95 and U-15, and B-34 and U-06 check more; M-60 allows for older figures refreshing; the demo account, the tests that need Claude and the clean-up explained (Sections 2, 3 and T) |
| 2.43 | 2026-12-19 | Lionel Lam | L-03: the number beside Retired counts every retired category, not only the test one |
| 2.44 | 2026-12-19 | Lionel Lam | B-21 to B-24 are run on any day except the 1st or the last day of the month |
| 2.45 | 2026-12-19 | Lionel Lam | J-05: compare Daily figures with Today by category rows at phone width (1.26.2) |
| 2.46 | 2026-12-19 | Lionel Lam | New J-10: large amounts in Daily figures (1.26.3) |
| 2.47 | 2026-12-19 | Lionel Lam | J-05 back to its wording before 2.45, and J-10 removed: the Daily figures sizing is undone (1.26.4) |
| 2.48 | 2026-12-20 | Lionel Lam | New J-11 to J-14: the card of a day's expenses, opened from Daily figures (1.27.0) |
| 2.49 | 2026-12-20 | Lionel Lam | J-11: no arrow to tap, and the tapped row is shaded while its card is open; new J-15: scrolling past the days on a phone (1.27.1) |
| 2.50 | 2026-12-20 | Lionel Lam | J-11: the tapped row lights up only briefly (1.27.2) |
| 2.51 | 2026-12-20 | Lionel Lam | J-11: a hint and underlined dates in Daily figures (1.27.3) |
| 2.52 | 2026-12-20 | Lionel Lam | J-11: the hint and underlined dates are described before the card, so each sentence is clear about which it means |
| 2.53 | 2026-12-20 | Lionel Lam | J-16 covers switching Summary charts below the pinned header (1.27.4) |
| 2.54 | 2026-12-20 | Lionel Lam | J-09 and J-16 cover rapid switches and a gradual stop under the header (1.27.5) |
| 2.55 | 2026-12-20 | Lionel Lam | J-16 covers tapping a category partly behind the header (1.27.6) |
| 2.56 | 2026-12-20 | Lionel Lam | G-14 to G-18 cover date filtering, the Show button, clearing and dismissal (1.28.0) |
| 2.57 | 2026-12-20 | Lionel Lam | New M-96: History's date filter in every look (1.28.1) |
| 2.58 | 2026-12-20 | Lionel Lam | G-14 to G-18 and M-96 follow the Filters row; new G-19: opening Filters partway down the list (1.29.0) |
| 2.59 | 2026-12-20 | Lionel Lam | G-14, G-15, G-17 and M-96 reworded for the **Filter** button; new G-20: the empty date field (1.29.1) |
| 2.60 | 2026-12-20 | Lionel Lam | Integrity check: F-04 includes the **Filters** row (1.29.0) |
| 2.61 | 2026-12-21 | Lionel Lam | M-85: the tab bar floats clearly over the content, with its top edge easy to see in dark (1.29.2) |
| 2.62 | 2026-12-21 | Lionel Lam | M-85: in dark, the tab bar's top edge doesn't stand out more than in light (1.29.3) |
| 2.63 | 2026-12-21 | Lionel Lam | M-85: the tab bar's rim looks like the Undo bar's, in light and dark (1.29.4) |
| 2.64 | 2026-12-22 | Lionel Lam | Integrity check: M-67 and M-78 say what a tester sees when using Appearance and the switches |
| 2.65 | 2026-12-22 | Lionel Lam | New B-36: the Log box's example text changes with each launch (1.29.5) |
| 2.66 | 2026-12-22 | Lionel Lam | New section W: the experimental Expanded Category Details (1.30.0) |
| 2.67 | 2026-12-22 | Lionel Lam | W-04: the column headings look like the rest of the card (1.30.1) |
| 2.68 | 2026-12-22 | Lionel Lam | J-12 and W-03: card headings show the year (1.30.2) |
| 2.69 | 2026-12-22 | Lionel Lam | New Section X: the experimental Interactive Spending Breakdown (1.31.0) |
| 2.70 | 2026-12-22 | Lionel Lam | X-02 to X-07, X-11 and X-12: amounts, wording, the chosen entry, expense rows, movement and **All spending** below the list; new X-15 (1.31.1) |
| 2.71 | 2026-12-22 | Lionel Lam | X-03, X-06, X-07, X-10, X-11, X-13 and X-15: the list opens as an accordion (1.31.2) |
| 2.72 | 2026-12-22 | Lionel Lam | New W-13: the large card in Safari with always-visible scroll bars; X-12: **Explore constituent categories** is blue in Glass (1.31.3) |
| 2.73 | 2026-12-22 | Lionel Lam | X-12: **Explore constituent categories** is solid with no theme (1.31.4) |
| 2.74 | 2026-12-23 | Lionel Lam | New G-21: the date field on a computer, in Safari and Edge or Chrome (1.31.5) |
| 2.75 | 2026-12-23 | Lionel Lam | X-13: tapping a slice leaves the page where it is (1.31.6) |
| 2.76 | 2026-12-23 | Lionel Lam | Integrity check: W-12, W-13 and X-13 to X-15 in number order |
| 2.77 | 2026-12-24 | Lionel Lam | New B-37 to B-42: the experimental Steadier Parsing; O-05 checks the thinking tokens in the timing line (1.32.0) |
| 2.78 | 2026-12-24 | Lionel Lam | X-03 and X-04: the percentage matches its row, and the four figures sit two by two (1.32.1) |
| 2.79 | 2026-12-24 | Lionel Lam | M-74: in dark, cards are lighter than the background; no seam in the brushed texture (1.32.2) |
| 2.80 | 2026-12-26 | Lionel Lam | New Section Y: hiding the headline totals (1.33.0) |
| 2.81 | 2026-12-26 | Lionel Lam | New Y-17: the two headline totals and their buttons match; K-11 and Y-04: the budget total shows "$" for dollar currencies (1.33.1) |
| 2.82 | 2026-12-27 | Lionel Lam | X-12: **Explore constituent categories** is a small centred button (1.33.2) |
| 2.83 | 2026-12-27 | Lionel Lam | Drawing numbers follow Application Screens' new order for the experimental features |
| 2.84 | 2026-12-27 | Lionel Lam | Application Screens' controls stay in view (new case S-15); drawing numbers above the theme and tab cases corrected |
| 2.85 | 2026-12-27 | Lionel Lam | Application Screens theme dropdown and fixed examples (S-10, S-12, S-15 and new S-16) |
| 2.86 | 2026-12-27 | Lionel Lam | W-03: the large card writes out the number of expenses (1.33.3) |
| 2.87 | 2026-12-28 | Lionel Lam | New B-43: Go parses a pasted note even with the keyboard's Shift on (1.33.5) |
| 2.88 | 2026-12-28 | Lionel Lam | New O-08 and O-09: changes from another device show on coming back; O-04 opens the edit card before deleting (1.34.0) |
| 2.89 | 2026-12-28 | Lionel Lam | New section Z: Parse Without AI (1.35.0) |
| 2.90 | 2026-12-28 | Lionel Lam | New Z-12 and Z-13: part of a saved name, and a date after "at" (1.35.1) |
| 2.91 | 2026-12-28 | Lionel Lam | New Z-14: several saved names sharing a word (1.35.2) |

---

## 1. Purpose

A complete, human-readable set of test steps for the Hercules web app. Each test case says what to do and what you should see, so anyone can run it by hand on a phone or computer and record the result. The command-line proof of concept has its own plan in `poc/TEST_PLAN.md`.

Run the whole plan before a large release, and the relevant sections after a smaller change. Section 6 is a short check to run on the live app after every deploy.

The calculations behind the figures (pace, today's budget, alerts, dates, currencies and the CSV's text) also have automated tests, which Claude runs before every release with `npm test` in `web/` (Architecture decision 60). They don't replace the test cases here, which check what the app shows.

## 2. Where to Test

**Test on the local app, not the live one.** The local app has its own database, so test data never mixes with real spending. Only Section 6 is run against the live app, and it adds nothing that isn't removed straight away.

**Setting up the local app** (full details in `web/README.md`):

1. Start the local database: `npm run db:local` in `web/`.
2. Apply the schema: `npm run db:migrate`.
3. Allow a test email address: `npm run allow -- add <your test email>`.
4. Start the app: `npm run dev`, then open http://localhost:3000.
5. Sign in with **Dev sign in**, using the allowed email address.
6. Optional: load sample data with `npm run sample -- add <your test email>`, which adds made-up expenses for September, October and 1 to 7 November 2026 only. Add `[TEST]` expenses for the current month where a test needs them. Remove the sample expenses afterwards with `npm run sample -- remove <your test email>`.

**The demo account:** where a test says "the demo account", use the test account you set up above, never your own. Claude uses `demo@example.com`.

**Parsing locally:** with no Anthropic API key in `web/.env.local`, a simple keyword stand-in replaces Claude. It recognises amounts, "yesterday", and a few words per category (lunch, grab, NTUC, and so on). Test cases marked **[Claude]** need a real API key, since they test how well the real model reads text.

**Window sizes:** tests name three: **phone width** (a phone, or a browser window narrower than about 770 pixels), **tablet width** (a tablet, or a window wider than that) and a **wide window** (a full laptop or desktop screen, about 1,280 pixels or more). The exact width doesn't matter; the browser's developer tools can set one if needed.

**Daily budget tests:** run any test that uses up or goes over today's budget (such as B-23, B-25 and U-03) on any day except the last of the month. On that day, today's budget is all that's left of the monthly budget, so the monthly message shows instead.

**[Developer]:** test cases marked **[Developer]** need the browser's developer tools, the dev server's output, the database or a command line. Ask Claude to run them if you'd rather not.

**Phones:** test cases marked **[Phone]** need a real phone. To open the local app from a phone on the same Wi-Fi, use the computer's address, for example `http://192.168.1.20:3000`.

## 3. Test Data and Clean-up

- **Mark everything you create.** Start test expense text with `[TEST]` (for example `[TEST] lunch 5.50`) and test category names with `zz-test-` (for example `zz-test-pets`). This makes test data easy to find and remove.
- **Don't change existing records** unless the test needs it. If it does, note the original values and put them back afterwards.
- **Clean up after testing.** Removing test data from the local database needs the database itself, since deleting in the app only hides an expense. Ask Claude to do it, or run:

  ```sql
  DELETE FROM expenses     WHERE raw_input LIKE '[TEST]%';
  DELETE FROM categories   WHERE name LIKE 'zz-test-%';
  DELETE FROM parse_events WHERE created_at > '<when testing started>';
  ```

  The last line removes the records of test parses, which otherwise count towards the parse limit (O-02).
- **Put settings back too.** Set the default currency back to what it was (Section T), switch off any experimental features you turned on, and set Appearance as it was. Take test accounts off the allow-list with `npm run allow -- remove <email>`, and sign out.

## 4. Recording Results

For each run, note the date, the device and browser, whether it was the local or live app, and for each test case: **Pass**, **Fail** (with what you saw instead), or **Not run**. A results table for copying is in Section 7.

---

## 5. Test Cases

### A. Signing In and Access

| ID | Test | Steps | Expected result |
|---|---|---|---|
| A-01 | Sign-in screen | Open the app while signed out | The Hercules sign-in screen shows the ship picture, "Hercules" and "Log expenses the way you'd say them.", and "Sign in with Google" at the bottom. |
| A-02 | Invited account signs in | Sign in with an allowed email address | The Log screen opens, showing "Log an expense" with today's date in grey just below it |
| A-03 | Uninvited account is refused | Sign in with an email address that isn't on the allow-list | Back on the sign-in screen with "This account hasn't been invited. Ask the app owner to add your email address." |
| A-04 | Removing access takes effect at once **[Developer]** | While signed in on one device, remove that email address from the allow-list (`npm run allow -- remove <email>`), then reload the app | The sign-in screen appears; the person can't get back in. Add the address again afterwards |
| A-05 | Signing out | Settings → **Sign out** → **Sign out** on the confirmation | "Sign out?" appears first, with a red Sign out button. After confirming, the sign-in screen appears; opening the app again asks you to sign in |
| A-06 | Data needs sign-in | While signed out, open `http://localhost:3000/api/expenses?month=2026-11` in the browser | The page shows `{"error":"Not signed in"}` and no expenses |
| A-07 | Each person sees only their own expenses | Allow a second test email address. Sign in as each in turn, logging one `[TEST]` expense as each | Each account sees only its own expense in Today, History and Summary |
| A-08 | Dev sign-in is local only | Open the live app's sign-in screen | Only "Sign in with Google" shows; there's no "Dev sign in" form |
| A-09 | Cancelling sign-out | Settings → **Sign out**, then **Cancel** (or tap outside the sheet) | The sheet closes and you stay signed in on Settings |
| A-10 | Nothing carries over after sign-out | Open Settings, sign out, then sign in again on the same browser tab (or as a second test account, see A-07) | The app opens fresh on **Log**, showing only the signed-in person's data, not the tab or data from before |
| A-11 | Security headers **[Developer]** | Load the app and an API route (for example `/api/settings`), and look at the response headers in the browser's developer tools (Network) | Both carry `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: same-origin`. Opening the app inside a frame on another page shows nothing |
| A-12 | Sign-in picture, light and dark | Open the app while signed out, with the device (or the browser) in light mode, then in dark mode | Light: the ship picture sits above "Hercules" on the white screen, with no visible edge. Dark: the picture sits on a white card with rounded corners. In both, nothing else on the screen moves or overlaps |

### B. Logging an Expense

| ID | Test | Steps | Expected result |
|---|---|---|---|
| B-01 | Parse and save | Type `[TEST] lunch at Ya Kun 4.50`, tap **Parse**, then **Save expense** | The review card opens with SGD 4.50, Food & Dining and today's date. After saving, "Saved" shows briefly, the box empties, and the expense appears under **Today** |
| B-02 | Relative date | Type `[TEST] grab home 14.20 yesterday` → Parse | The review card's date is yesterday |
| B-03 | Specific date **[Claude]** | Type `[TEST] NTUC groceries 62.30 on 3 Nov` → Parse | Date is 3 November of this year; category Groceries; merchant NTUC |
| B-04 | Another currency **[Claude]** | Type `[TEST] coffee USD 5` → Parse → Save | The card shows USD 5.00; in the Today list the amount shows as "USD 5.00" |
| B-05 | No amount | Type `[TEST] lunch` → Parse | The amount on the card is empty. Tapping Save shows "Please enter an amount." and nothing is saved |
| B-06 | Unmatched category falls back to Other **[Claude]** | Type `[TEST] mystery item 9.99` → Parse | Category is **Other** (or the closest of your own categories), never a new category name |
| B-07 | Only your categories are offered **[Claude]** | Retire a category (see L-01), then type an expense that clearly belongs in it → Parse | The card shows one of your active categories or Other, not the retired one. Restore the category afterwards |
| B-08 | Parse button state | Look at **Parse** with the box empty, then type something | Parse is dimmed and can't be tapped while the box is empty, and while a review card is open |
| B-09 | Spent today total | Note **Spent today**, then save a `[TEST]` expense of 5.00 dated today | Spent today goes up by $5.00 |
| B-10 | Today by category | Save two `[TEST]` expenses today in different categories | **Today by category** lists each category with its count and total, largest first. The heading shows no total (that's **Spent today**) |
| B-11 | Expense dated another day | Save `[TEST] taxi 10 yesterday` | It appears in History under yesterday's date, not under Today, and doesn't change Spent today |
| B-12 | Typed text is kept | Save `[TEST] dinner with the team 30`, then open it from Today | The card shows the original text in italics at the top: "[TEST] dinner with the team 30" |
| B-13 | Text length limit | Paste text longer than 500 characters into the box | The box stops accepting text at 500 characters |
| B-14 | Clearing the box | With the box empty, look for an ×; then type some text and tap the **×** at the top right of the box | No × while the box is empty. With text, the × appears; tapping it empties the box without asking, the cursor stays in the box, Parse dims, and the × disappears until you type again |
| B-18 | Text kept when switching tabs | Type `[TEST] kopi 1.80` without parsing, open History, then tap **Log** again. Then tap **×**, switch tabs and come back. Then type again and reload the page | The text is still in the box after switching tabs. After **×**, the box stays empty when you come back. After a reload, the box is empty |
| B-15 | Intelligent Merchant Selection matches a known merchant **[Claude]** | Save `[TEST] groceries 20` with the merchant changed to "NTUC FairPrice", dated this month. Switch **Intelligent Merchant Selection** on (Settings → Experimental features). Parse `[TEST] ntuc 45.20`, then `[TEST] fairprice 12` | Both review cards show the merchant "NTUC FairPrice", which can still be changed before saving. Nothing else on the card looks different |
| B-16 | Intelligent Merchant Selection leaves new merchants alone **[Claude]** | With the switch on and "NTUC FairPrice" saved this month, parse `[TEST] sheng siong 18.90` | The merchant is "Sheng Siong" (as written), not "NTUC FairPrice" |
| B-17 | Intelligent Merchant Selection switched off **[Claude]** **[Developer]** | Switch it off, then parse `[TEST] ntuc 45.20` | The merchant comes back as typed ("ntuc" or "NTUC"), not changed to a merchant you've used before. The server log's parse timing line has no `merchants` step or `merchants_sent` count; with the switch on (B-15) it has both, and never the names |
| B-19 | Intelligent Merchant Selection keeps new merchants when many are known **[Claude]** **[Developer]** | Run by Claude against the parser itself, nothing saved: with the switch's merchant list holding 50 known merchants (none of them Sheng Siong, Prime Supermarket or Din Tai Fung), parse each of these 10 times: `Groceries from Sheng Siong at $7`, `Bought vegetables from Prime Supermarket $12`, `dintaifung dinner 48`, `ntuc 45.20`, `Bus fare $2`. Repeat with the switch off | Switch on: Sheng Siong, Prime Supermarket and Din Tai Fung come back in every run (never no merchant); `ntuc` comes back as "NTUC FairPrice"; `Bus fare` has no merchant. Switch off: the prompt has no list of known merchants, and each merchant comes back as typed |
| B-20 | Intelligent Merchant Selection uses last month's merchants **[Claude]** **[Developer]** | With nothing saved this month under the names below, save `[TEST] groceries 20` with the merchant changed to "NTUC FairPrice", dated in last month, and `[TEST] cake 15` with the merchant "Swensens", dated two months ago. Switch **Intelligent Merchant Selection** on, then parse `[TEST] ntuc 45.20` and `[TEST] swensens 9` | The first review card shows "NTUC FairPrice" (last month's merchant is on the list). The second shows the merchant as typed or tidied ("Swensens" or "Swensen's"), as with the switch off, never a listed name: two months ago is not on the list. The server log's `merchants_sent` count includes last month's merchant |
| B-21 | Today's budget | Run B-21 to B-24 on any day except the 1st or the last day of the month. Make `zz-test-daily` with a budget of 200 plus 10 for each day left in the month, counting today (for example 320 on the 19th of a 30-day month, with 12 days left), and save a `[TEST]` expense of 200.00 in it dated the 1st of this month. Then save a `[TEST]` expense of 5.00 in it today | Under **Today by category**, its row reads "5.00 of 10.00". Its bar is half full, in the usual colour, with "Daily budget · $5.00 left" under it; "Daily budget" is in the usual text colour and the rest in grey |
| B-22 | Today's budget stays the same all day | Save another `[TEST]` expense of 1.00 in `zz-test-daily` today | The row reads "6.00 of 10.00", with today's budget still 10.00, and "Daily budget · $4.00 left" |
| B-23 | Daily budget exceeded | Save another `[TEST]` expense of 6.00 in `zz-test-daily` today. Look in the light theme, then the dark theme | The bar is full and amber, the amount reads "12.00 of 10.00", and "Daily budget exceeded" shows under the bar in amber, starting with a "!" in a filled amber circle, in both themes |
| B-24 | Monthly budget exceeded | Save a `[TEST]` expense in `zz-test-daily` today of 10 for each day left in the month, counting today (for example 120.00 with 12 days left), which takes the month over its budget. Look in both themes | The bar is full and red, the amount shows on its own with no "of", and "Monthly budget exceeded" shows under the bar in red, starting with a "!" in a filled red circle, in both themes |
| B-25 | Exactly at today's budget | Make `zz-test-exact` with a budget of 10 × (days in this month − today's date + 1), with nothing spent in it before today. Save a `[TEST]` expense of 10.00 in it today | The row reads "10.00 of 10.00", the bar is full in the usual colour, and "Daily budget used · $0.00 left" shows under it, with no "!" |
| B-26 | No budget | Make `zz-test-nobudget` with no budget and save a `[TEST]` expense in it today. Tap its yellow line, then **Set a budget for zz-test-nobudget**; enter 100 and **Save** | Before: no bar, the amount on its own, and the yellow pill "Budget not set for this category" with an "i". Tapping the line opens the same bubble as on Summary (H-11), and the link slides up the category's Edit category card over the Log screen. After Save, the card closes and the row shows a bar and "… of" today's budget |
| B-27 | Retired category | Retire `zz-test-nobudget` from B-26 | Its row shows its name, number of expenses and amount only: no bar and no note |
| B-28 | Enter parses | On a computer, type `[TEST] lunch 5.50` in the Log screen's box and press **Enter** | The review card opens, as after tapping **Parse**, with no new line added to the text |
| B-29 | Shift + Enter | On a computer, type `[TEST] lunch`, press **Shift + Enter**, then type `5.50` | A new line starts in the box and nothing is parsed. Pressing **Enter** then parses the two lines together |
| B-30 | When Enter does nothing | Press **Enter**: with the box empty; with the review card open; and, with the computer's Wi-Fi off, with text in the box | Nothing happens each time: no parse, no new line, and the text stays as it was |
| B-31 | Phone keyboard **[Phone]** | On a phone, tap the box and look at the keyboard's Enter key; type `[TEST] kopi 1.80` and tap that key | The key reads **Go** (or a "go" arrow, depending on the keyboard). Tapping it parses: the keyboard closes and the review card opens in full view. With an input method that composes words, such as Chinese pinyin, Enter confirms the word without parsing |
| B-32 | Monthly budget exactly used | Make `zz-test-used` with a budget of 600 and nothing spent in it before today; save a `[TEST]` expense of 600.00 in it today. Then save another `[TEST]` expense of 0.01 in it today | First: a full bar in the usual colour, the amount "600.00" on its own, and "Monthly budget used · $0.00 left" (not "Daily budget exceeded"). After the extra 0.01: a full red bar, "600.01" and "Monthly budget exceeded" |
| B-33 | Nothing logged today | On a day with nothing logged, open **Log**; then log a `[TEST]` expense | With nothing logged: below **Spent today** $0.00 there is only "Nothing logged yet today." in grey, with no **TODAY** heading. After saving: the **TODAY** heading and the expense under it |
| B-34 | Expand today’s categories | On Log with entries today across two categories and more than one currency, open one category from its bar and then open the other. Tap it again. Also try a category without a budget, and one with an expense that has no merchant. | The open category lists only today’s expenses in the default currency, with a merchant and amount on each line; an expense with no merchant shows the text you typed instead. Opening the second closes the first. Tapping again closes the second. The budget help opens separately. |
| B-35 | Category motion **[Developer]** | At phone width and in a wide window, switch categories in each theme with Log Screen Tabs off and on. Tap rapidly. Test reduced motion and keyboard activation. | The item list slides and the header offset moves smoothly, with legible text and amounts. The final open category follows the last activation. Reduced motion changes the state immediately. Closed items are hidden from assistive technology. In each theme, the open category has the same background, corners and edge as an open one on Summary. |
| B-36 | Example text | With the box empty on **Log**, note the grey example. Switch to another tab and back; type something, then clear it. Then close the app completely and open it again (on a computer, reload the page), at least 12 times | The box shows an example starting "e.g.", which stays the same while the app is open. Each fresh opening shows the next one in the list in the Specification (Section 4, step 1), starting again after the 12th. Each reads in full, with nothing cut off |
| B-37 | Steadier Parsing: days and phrases **[Claude]** | Switch **Steadier Parsing** on (Settings → Experimental features). Parse `[TEST] movie 14 last Friday`, `[TEST] badminton 24 on Saturday` and `[TEST] taxi 18 yesterday`, discarding each | Each card shows the right date, checked against a calendar. "On Saturday" is the most recent Saturday before today, not a coming one. The wait feels about the same for all three |
| B-38 | Steadier Parsing: dates with slashes **[Claude]** | With the switch on, parse `[TEST] petrol 70 05/12` and `[TEST] parking 5 on 9/12/2026` | The dates are 5 December and 9 December 2026: the day comes first, then the month |
| B-39 | Steadier Parsing: several prices **[Claude]** | With the switch on, parse `[TEST] eggs 3.20, milk 4.10 and bread 2.70`, then `[TEST] 2 shirts 39.80`, then `[TEST] coffee 4.50 and lunch 100 baht` | The first is 10.00, with each item and its price in the remarks. The second is 39.80, not doubled. The third has a blank amount, as the prices are in different currencies, and both are in the remarks |
| B-40 | Steadier Parsing: everyday entries **[Claude]** | With the switch on, parse `[TEST] lunch at Ya Kun 4.50`, then `[TEST] pad thai in Bangkok 120 baht` | The first shows 4.50, Ya Kun, today's date and the default currency; the second shows THB 120. Every detail can be changed before saving |
| B-41 | Steadier Parsing with Intelligent Merchant Selection **[Claude]** | With both switches on and "NTUC FairPrice" saved this month, parse `[TEST] ntuc 45.20 last Friday` | The merchant is "NTUC FairPrice" and the date is last Friday's |
| B-42 | Steadier Parsing's timing line **[Claude]** **[Developer]** | Parse `[TEST] movie 14 last Friday` with the switch on, then off, and look at the server's output | On: the line has `steadier=on` and `tokens_thinking=0`. Off: there is no `steadier`, and `tokens_thinking` is usually above 0. Neither line has any expense text |
| B-43 | Go after pasting **[Phone]** | Copy `[TEST] lunch 5.50.` with a space after the full stop, paste it into the box on **Log**, and, with the keyboard's Shift key lit, tap **Go** | The note is parsed and the review card opens; no new line is added |

### C. The Review Card

After Parse, the review card opens in a sheet over the Log screen. Its save button is labelled **Save expense**; where a test says **Save** after Parse, it means this button.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| C-01 | Every field can be changed | Parse `[TEST] lunch 5.50`. Change the amount to 6.00, the category, the merchant, the date and add a remark → Save | The saved expense shows all the changed values, and an **edited** tag in the list |
| C-02 | Unchanged expense isn't marked edited | Parse and save without changing anything | No **edited** tag on the expense |
| C-03 | Discard without changes | Parse `[TEST] lunch 5.50` → tap **Discard** | The card closes straight away, with no question. The typed text stays in the box. Nothing is saved |
| C-04 | Discard after a change asks first | Parse, change the amount → tap **Discard** | "Discard your edits?" appears, with no explanation text and a red **Discard**. **Keep reviewing** returns to the card with your change. **Discard** closes the card; the typed text stays; nothing is saved |
| C-05 | Amount must be above zero | On a card, set the amount to 0 or text such as "abc" → Save | "Please enter an amount." Nothing is saved |
| C-06 | Impossible date is refused **[Developer]** | Using the browser's developer tools or the API, try to save an expense dated 2026-02-31 | The save is refused with "Please check the amount and fields." |
| C-07 | The review card | On a phone, parse `[TEST] lunch 5.50` | A card opens at the bottom over the darkened Log screen, with no handle, sliding up from the bottom edge as the background darkens. It shows "REVIEW BEFORE SAVING", the typed text in quotes, the amount with its currency, and Category, Merchant, Date and Remarks. Category, Merchant and Remarks each have a pencil, Date has a calendar, and the amount has no icon. Below are full-width **Save expense** and **Discard** buttons. The Today list can't be tapped while the card is open |
| C-08 | Tapping outside without changes | Parse `[TEST] lunch 5.50` → tap the darkened area above the card | The card closes straight away, as with Discard. The typed text stays in the box and Parse can be tapped again. Nothing is saved |
| C-09 | Tapping outside after a change | Parse, change the merchant → tap the darkened area | "Discard your edits?" appears. **Keep reviewing** returns to the card with the change; **Discard** closes it, the typed text stays, nothing is saved |
| C-10 | Wider screens | In a tablet-width or wider window, parse `[TEST] lunch 5.50` | The review appears as a centred dialog over the darkened screen; tapping outside works as in C-08 |
| C-11 | Edit card | Open a saved `[TEST]` expense from Today | The edit card has the same pencil and calendar icons as the review card. Its button says **Save**. Save keeps your changes; Cancel closes the card without saving (asking "Discard changes?" first if you changed something); Delete asks you to confirm |
| C-12 | Date on iPhone **[Phone]** | On an iPhone, in Safari or the home-screen app, parse `[TEST] lunch 5.50`, then open a saved expense; tap the date on each | On both cards the date sits flush right, lined up with the values above and below, with the calendar icon beside it. Tapping the date opens the date picker |
| C-13 | Cards slide away | On a phone, parse `[TEST] lunch 5.50` → **Discard**; parse again → tap outside; parse again → **Save expense**; open the saved expense → **Cancel**; open it again → **Delete** → **Delete expense** | Each time the card slides back down (about a fifth of a second) as the background lightens, then is gone. After Delete, both the confirmation and the edit card slide away together and Undo appears. Nothing stays on screen or blocks taps |
| C-14 | Confirmation over a card | Parse, change the merchant → **Discard**; then **Keep reviewing** | "Discard your edits?" slides up over the review card, which stays still; **Keep reviewing** slides only the confirmation away |
| C-15 | Wider screens | In a tablet-width or wider window, parse `[TEST] lunch 5.50`, then **Discard** | The dialog fades in while growing slightly, and fades out while shrinking slightly; it doesn't slide |
| C-16 | Reduce Motion **[Phone]** | Turn on the phone's Reduce Motion (iPhone: Settings → Accessibility → Motion), then repeat C-13's first step | The card fades in and out without sliding |
| C-17 | Clearing a field | Open a saved `[TEST]` expense with a merchant and remarks; tap **Merchant**; tap the × that appears; type a new merchant; do the same with **Remarks** and the amount; **Cancel** | Before tapping, Merchant and Remarks show their pencils and the amount has no icon. **Merchant:** while it's being typed in, a round grey × replaces its pencil. Tapping the × empties it, showing "—", with the cursor still in it and the keyboard open, and the pencil comes back; typing brings the × back. **Remarks:** the same, showing "Optional" when empty. **Amount:** a × shows at its right; clearing it shows "0.00" |
| C-18 | Clearing on the review card | Parse a `[TEST]` expense; clear its Merchant with the ×; then tap **Category**, **Date**, and the empty Remarks; **Discard** | Merchant clears as in C-17. Category and Date never show a ×. An empty field shows its pencil, and a × appears once something is typed |
| C-19 | Date on a computer | On a Mac, in Safari or the app installed from it, open a saved `[TEST]` expense; click the date and choose a different day, then click its calendar, move to another month and choose a day. Repeat with **Redmond Theme** on, and in Firefox and Chrome | The date sits at the right, lined up with the values above and below, with one calendar beside it. Clicking either one opens the date picker. It stays open while you move between months, and closes when you choose a day, with the new date showing. With Redmond Theme on, the date is at the left of a box as long as the others, with the one calendar outside the box |

### D. Fixing, Deleting and Undo

| ID | Test | Steps | Expected result |
|---|---|---|---|
| D-01 | Edit from Today | Tap a `[TEST]` expense under Today → change the amount → Save | The card closes; the new amount shows in Today, History and Summary, with an **edited** tag |
| D-02 | Edit from History | History → tap a `[TEST]` expense → change the remarks → Save | The change is saved; reopening shows the new remark |
| D-03 | Delete asks first | Open a `[TEST]` expense → **Delete** | "Delete this expense?" appears, showing the expense's merchant (or text), category, date and amount with its currency ("$12.50" in the default currency if that's a dollar; an expense in another currency shows its code, such as "USD 12.50"), with **Delete expense** and **Cancel** |
| D-04 | Cancel a delete | In D-03, tap **Cancel** | The confirmation closes; the edit card is still open; nothing is deleted |
| D-05 | Delete and Undo | Delete a `[TEST]` expense → tap **Undo** on the bar at the bottom | "Expense deleted · Undo" appears for about five seconds. After Undo, the expense is back in the list with all its details |
| D-06 | Undo bar times out | Delete a `[TEST]` expense and wait | The bar disappears after about five seconds; the expense stays deleted |
| D-07 | Deleted expense is hidden everywhere | After D-06, check Today, History, Summary and the totals | The expense appears nowhere, and totals no longer include it |
| D-08 | Deleted expense is kept in the database **[Developer]** | After D-06, look at the expense in the database | It's still there, with a `deleted_at` time set |
| D-09 | Move an expense to another date | Edit a `[TEST]` expense's date to last month → Save | It moves to last month in History and leaves this month's Summary |
| D-10 | Escape on the edit card | In a **wide window** with a keyboard: open a `[TEST]` expense and press **Escape**; open it again, change the remarks and press **Escape**; press **Escape** again; then press **Escape** once more and tap **Discard changes** | Unchanged, the card closes. Changed, "Discard changes?" appears; Escape there goes back to the card with the change still in it; Escape on the card asks again, and Discard changes closes it with nothing saved |
| D-11 | Escape on a confirmation | In a **wide window**: open a `[TEST]` expense, tap **Delete**, then press **Escape**; then press **Escape** again. In Settings, tap **Sign out**, then press **Escape** | Escape on "Delete this expense?" closes it and leaves the edit card open, with nothing deleted; the next Escape closes the card. Escape on "Sign out?" closes it, still signed in |
| D-12 | Escape on the other cards | In a **wide window**: parse `[TEST] lunch 5.50` and press **Escape**; parse again, change the merchant and press **Escape**, then **Escape**; open a category in Categories & budgets and press **Escape**; open it again, change the budget and press **Escape** | The review card closes with the text still in the Log box; changed, "Discard your edits?" appears and Escape returns to the review card. The category's card closes; changed, "Discard changes?" appears. Nothing is saved |

### E. Unsaved Changes

| ID | Test | Steps | Expected result |
|---|---|---|---|
| E-01 | Edit expense, no changes | Open an expense → tap **Cancel**, then open it again and tap outside the card | Each time the card closes straight away |
| E-02 | Edit expense, with a change | Open an expense, change the amount → tap **Cancel** | "Discard changes?" appears. **Keep editing** keeps the card open with your change |
| E-03 | Tapping outside with a change | Open an expense, change a field → tap the dimmed area above the card | "Discard changes?" appears. **Discard changes** closes the card; the expense is unchanged |
| E-04 | Category card | Settings → Categories & budgets → open a category, change its budget → tap outside | "Discard changes?" appears; discarding leaves the budget unchanged |
| E-05 | Add category | Settings → Categories & budgets → **Add category** → type a name → **Cancel** | "Discard changes?" appears. With nothing typed, Cancel closes straight away |

### F. History

| ID | Test | Steps | Expected result |
|---|---|---|---|
| F-01 | Month list | Open **History** | This month's expenses, newest first, grouped under day headings such as "Sun, 8 Nov" |
| F-02 | Earlier months | Tap **‹** | The previous month's expenses load. **›** returns towards this month and is dimmed on the current month |
| F-03 | Empty month | Go back to a month with no expenses | "No expenses in [month].", naming the month shown, for example "No expenses in October." |
| F-04 | Pinned top | Scroll a long month | The heading, month switcher, search field and **Filters** row stay at the top |

### G. Searching History

Use a month with several expenses, such as one filled with sample data.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| G-01 | Field placement | Open History | A field reading "Search expenses" sits below the month switcher, with no × yet |
| G-02 | Filters on each letter | Type `g`, then `r`, `a`, `b`, one letter at a time | The list narrows after every letter; "Grab" is highlighted in each result |
| G-03 | Results line | With `grab` typed | A line above the list shows the number of results and their total, for example "3 results" and "$69.80". Check the total by adding the amounts shown |
| G-04 | Searches the category | Type `transport` | Every Transport expense in the month shows |
| G-05 | Searches the typed text and remarks | Save `[TEST] dinner with the team 30` with merchant "Jumbo" and remark "birthday". Search `team`, then `birthday` | The expense shows both times, even though "team" and "birthday" aren't in the merchant or category |
| G-06 | Searches amounts | Type an amount that appears in the month, such as `64.90` | Only expenses of that amount show, with the amount highlighted |
| G-07 | Capitals and word order | Type `KUN ya` | Ya Kun expenses show |
| G-08 | Every word must match | Type `grab sushi` | "No search results", with "Nothing in [month] matches "grab sushi"." |
| G-09 | Clear with × | With text typed, tap **×** | The field empties, the × disappears, and the full list returns |
| G-10 | Clear with Escape (computer) | With text typed, press Escape | Same as G-09 |
| G-11 | Changing month clears it | Type `grab`, then tap **‹** | The previous month opens with an empty search field and its full list |
| G-12 | Leaving History clears it | Type `grab`, switch to Log, then back to History | The field is empty and the full list shows |
| G-13 | Searching doesn't change data | Run any searches, then check Summary | Totals are unchanged |
| G-14 | Date filter and month jump **[Phone] [Claude]** | Tap **Filters** below the search field, and choose a day with expenses in another month and year. Then tap **Filter**. Check phone width and a wide window | The date field and the **Filter** button slide open, and the list moves down. The list's contents don't change until **Filter** is tapped. Then the filters close, the heading shows the date's month and year, the date shows as a chip in the search field, and only that day's expenses and their count and total appear |
| G-15 | Combine date and text **[Claude]** | Type part of a merchant name, then use **Filters** to filter by a date with a matching expense and a different merchant. Replace the text with an unmatched word | The first results match the day and the word, with matching words highlighted. The unmatched search shows **No search results** and names the selected date and word |
| G-16 | Clear date and text **[Claude]** | Apply a date and search word. Tap **×**. Repeat and use a month arrow | There is only one **×**. It clears both the date and the word and shows the full selected month. The arrow opens the adjacent month with an empty field. Try both arrows |
| G-17 | Close Filters without applying **[Phone] [Claude]** | Apply a date, open **Filters** again, choose another day, then tap **Filters** to close it without tapping **Filter**. On a phone, also open the date field with no date applied and close the phone's picker without choosing | The earlier date and search words stay applied. Opening **Filters** again shows the applied date, not the one left unused. Closing the phone's picker filters nothing by itself |
| G-18 | Type over a date (computer) **[Claude]** | Apply a date. Open **Filters** again, type a different full date over it, then press Enter. Open **Filters** once more, click into the date field and press Escape | The filters stay open and the list stays the same while you type. Enter shows the new date. Escape closes the filters and keeps the date applied |
| G-19 | Open Filters partway down the list **[Phone] [Claude]** | On a month with many expenses, scroll partway down, then tap **Filters** to open it, and again to close it | The list slides down below the open filters, with no expense hidden behind them, and slides back when they close |
| G-20 | Empty date field **[Phone] [Claude]** | With no date applied, tap **Filters**. On a phone, choose a date, then close and reopen **Filters** without tapping **Filter**. On a computer, click into the field, then click elsewhere | The empty field says **Choose a date** in grey, with a calendar icon at its right, and **Filter** can't be tapped. Choosing a date replaces the hint. Reopening **Filters** shows the hint again. On a computer, the day, month and year show while the cursor is in the field, and the hint comes back afterwards (Firefox keeps its own empty date and icon) |
| G-21 | Date field on a computer | With no date applied, tap **Filters** and click the middle of the date field, away from the icon. Close the calendar without choosing, then click elsewhere; open it again and choose a day; type a full date. Do this in Safari on a Mac and in Edge or Chrome | The calendar opens from anywhere in the field. **Choose a date** never shows over the day, month and year, and returns when an empty field is left. A chosen or typed date stays in the field and **Filter** can be pressed |

### H. Summary

| ID | Test | Steps | Expected result |
|---|---|---|---|
| H-01 | This month | Open **Summary** | "Spent so far this month", the total with a **CSV** button beside it, and "Day X of Y" with today's date. There is no comparison with last month |
| H-02 | Last month | Tap last month's name at the top | "Spent in [month]" and that month's total. No day line, no comparison with the month before, no pace notes and no bars |
| H-03 | Totals match History | Add up a month's amounts in the default currency in History (or use a search for each category), leaving out other currencies | Each category's figure on Summary matches. Expenses in other currencies aren't counted in it |
| H-04 | Only categories with spending | Have a category with a budget but no spending this month | It isn't listed on Summary |
| H-05 | No budget, this month | Look at a category with spending this month and no budget, in the light theme and then the dark theme | Its name, number of expenses and amount on its own (not "x of budget"), with no bar. Below it: "Budget not set for this category" and an "i" in a circle, in a yellow pill, in both themes |
| H-06 | Bars with a budget | Set a budget on a category with spending this month | It reads "x of budget", and the bar fills against the budget |
| H-07 | Over budget is red | Make a `zz-test-` category with a 10.00 budget and log `[TEST]` expenses totalling 12.00 in it | Its bar is full and red, with "Over budget by $2.00" in red and a warning icon |
| H-08 | Pie chart | Look below the category list | "Share of spend" with up to six slices and percentages. With more than six categories, the smaller ones are grouped as "Everything else (n)" |
| H-09 | Future-dated expense | Save a `[TEST]` expense dated later this month | It counts towards this month's total and pace straight away |
| H-10 | Total stays in place | On a phone held upright (and on a tablet or computer), scroll Summary down to the pie chart, on this month and last month | The heading, month switcher, total, **CSV** button and (this month) day line stay at the top, with a thin line below them; the categories scroll underneath. **CSV** still works while scrolled |
| H-11 | The "Budget not set" bubble | Tap the words "Budget not set for this category" (not the "i"); tap elsewhere; then tap the "i" | Tapping the words opens a bubble below the line: "The budget for this category can be set in Settings › Categories & budgets." and the link **Set a budget for [category]**. The "i" is dark while it's open. Tapping elsewhere closes it. Tapping the "i" opens the same bubble |
| H-12 | Setting a budget from Summary | Make a `zz-test-` category with no budget and log a `[TEST]` expense in it; on Summary, open its bubble and tap **Set a budget for zz-test-…**; then **Cancel**; open it again, enter 100 and **Save** | The category's Edit category card slides up over Summary. Cancel closes it. After Save, the card closes and the row shows a bar, "of 100.00", the marker for the amount expected by today, and a pace note, without leaving Summary |
| H-13 | Past months | Switch to last month | Every category shows its name, number and amount only, with no bars and no "Budget not set" lines |
| H-14 | A month with no expenses | Open **Summary** on a month with no expenses, then switch to the other month if it has none either | Below the total: "No expenses in [month].", naming the month shown (for example "No expenses in November." on last month), with no categories or chart |

### I. Spending Pace (This Month)

Pace applies to categories with a budget and spending this month. **Expected by today** = budget × today's day ÷ days in the month. "On pace" means within 5% of the whole budget either side of that amount.

Worked example for a **$300 budget on day 7 of a 30-day month**: expected $70.00, on pace between $55.00 and $85.00, and "about $/day" divides what's left by the 23 days remaining. Adjust the figures to today's date and month when you test.

| ID | Test | Spent | Expected note |
|---|---|---|---|
| I-01 | On pace | $60.00 | **On pace** · $240.00 left, about $10.43/day |
| I-02 | Over pace | $90.00 | **$20.00 over pace** · $210.00 left, about $9.13/day. The bar, a warning icon and "$20.00 over pace" are amber, like Log's "Daily budget exceeded" (not red); "$210.00 left, about $9.13/day" is grey and not bold |
| I-03 | Under pace | $50.00 | **$20.00 under pace** · $250.00 left, about $10.87/day |
| I-04 | Budget used | $300.00 | **Budget used** · $0.00 left |
| I-05 | Over budget | $320.00 | **Over budget by $20.00**, in red with a warning icon |
| I-06 | Last day of the month | Any amount under budget, on the last day | Shows "… left today", not the "about $…/day" shown on other days |
| I-07 | Marker position | Any budgeted category | A small upright marker on the bar sits at the expected-by-today amount |
| I-08 | Last month has no pace | Switch to last month | No markers or pace notes |

To set up I-01 to I-05: create a `zz-test-` category with a $300 budget and log `[TEST]` expenses in it dated this month, adjusting the total between checks.

### J. Burn-up Chart

| ID | Test | Steps | Expected result |
|---|---|---|---|
| J-01 | Opening and closing | Tap a budgeted category on this month's Summary | Its chart opens below the bar; tapping again closes it. Only budgeted categories open |
| J-02 | Lines | Look at the chart | A solid line steps up on each day with spending, a dashed line runs from zero to the budget across the month, and an upright line marks today labelled "Today" |
| J-03 | Labels | Look at the chart | "Budget X" by the budget line, today's amount beside the dot, and dates along the bottom (first day, 10, 20, last day). No labels overlap, and none are cut off at the sides |
| J-04 | Pointing at a day | Touch or drag across the chart (or use the arrow keys on a computer) | A box shows that day's date, amount spent so far, the expected amount, and whether it was on, over or under pace |
| J-05 | Daily figures | Open and close **Daily figures** under the chart | Its label stays in place as the table slides smoothly open and closed beneath it; the column headings are bold, above each day's spending, running total and expected amount, which match the chart |
| J-06 | Over-budget chart | Open the category from H-07 | The line and shading are red |
| J-07 | Over-pace chart | Open the category from I-02 | The line, shading and today's dot are amber, matching its bar |
| J-08 | Close and reopen | On this month's Summary with two budgeted categories, open one chart, open **Daily figures**, close the daily table, reopen it, close the chart, reopen it, then open the other category. After each chart is open, touch or drag across it, then use the arrow keys on a computer | Each chart slides open and closed below its own bar; only one chart is open at a time. The category name, amount, budget bar and pace note ease into and out of their expanded position with the chart, with no jump after closing. The **Daily figures** label stays in place while its table slides beneath it; after the chart has fully closed and is reopened, the daily table starts closed. The chart still shows its tooltip by touch, pointer and arrow keys |
| J-09 | Rapid taps and category switches **[Developer]** | In the local app with two budgeted categories, use browser automation to double tap the same category 13 times, at intervals ranging from immediate to the end of the slide. Then switch between the two categories at seven points during opening or closing. Repeat once with **Daily figures** open before the chart starts closing | After each sequence settles, the chart state matches the last tap. A closed chart has no highlighted category row, no more than one chart is open, and **Daily figures** is closed when a chart opens after a category switch or a completed close |
| J-11 | A day's expenses | At phone width, save three `[TEST]` expenses in a budgeted category dated yesterday (or today, on the 1st), one of them without a merchant. Open its chart on Summary, then **Daily figures**, and tap that day's row: once on the date, once on an amount and once at the far right, closing the card each time | A hint above the rows explains how to see that day’s expenses. Every date is underlined and the figures remain easy to read. Each tap slides a card up from the bottom. The card's heading is bold, with the category and then the date. It lists that category's expenses on that date, with the merchant (or what was typed, if there's no merchant) and the amount. The total matches **Spent** in the row. The tapped row lights up for a moment as the card opens, then fades |
| J-12 | Only one expense that day | Open a day with a single expense | The card lists it, with no total. Its heading shows the category and the date with the year |
| J-13 | Closing the card | Close the card with **Close**, then open it again and tap outside it. In a **wide window** with a keyboard, open it again and press **Escape** | It closes each time, with the chart and **Daily figures** still open behind it. In the wide window the card is in the middle of the screen |
| J-14 | The card in every look **[Developer]** | Repeat J-11 in Classic Light and Dark and in each experimental theme. Include a day with at least 15 expenses, and a category with a long name | The heading is bold and easy to read, nothing is cut off, and the long list scrolls inside the card, with **Close** always in view |
| J-15 | Scrolling past the days | On a phone, open **Daily figures** in a category with several days of spending, and scroll the screen with a finger on the rows | The screen scrolls, no row lights up, and no card opens |
| J-16 | Switching charts below the header **[Phone]** | Open a chart, scroll until the next category is just below the Summary header, then tap it. Repeat with a long **Daily figures** table open above it, switch quickly, then try a category with plenty of room above it. Close all charts, scroll until a category is partly behind the header and tap the part you can see. Repeat with reduced motion and at tablet width and in a wide window. | The selected category name, bar and start of the chart stay clear of the header as the previous chart closes. When needed, the page moves with the closing chart and the new category slows gently to a stop below the header. There is no sudden jump or second scroll. A category with room above it opens without moving the page. One that starts partly behind the header eases into view; with reduced motion it moves at once. Scrolling by hand works during and after the slide. |

### K. Categories and Budgets

| ID | Test | Steps | Expected result |
|---|---|---|---|
| K-01 | List | Settings → **Categories & budgets** | Under the heading: "Manage your expense categories and category budgets." Your categories, each with its budget or "No budget". **Other** is last |
| K-02 | Add | **Add category** → name `zz-test-pets`, budget 50 → Save | It appears in the list with 50.00, and in the review card's category list |
| K-03 | Add without a budget | **Add category**, look at the empty budget box, then add `zz-test-gifts` with the budget blank; open it again | The empty budget box shows "Set amount". The category saves and shows "No budget" in the list; opened again, its budget box shows "Set amount" |
| K-04 | Duplicate name | Add `ZZ-TEST-PETS` | "That name is already in use, or you've reached the limit of 50 categories." |
| K-05 | Rename | Rename `zz-test-pets` to `zz-test-animals` | The new name shows in the list, and on every past expense in that category in History and Summary |
| K-06 | Budget validation | Set a budget of 0, or of "abc" | "Enter a budget above zero, or leave it blank." |
| K-07 | Remove a budget | Clear a test category's budget → Save | It shows "No budget"; Summary no longer shows "of budget" for it |
| K-08 | Other can't be renamed or retired | Open **Other** | The name can't be edited and has no pencil; there's no Retire button; the note says it can't be renamed or retired. The budget can still be changed, and has a pencil |
| K-09 | Pencils on the category card | Open a category's edit card, tap the pencil beside **Name**, then the pencil beside **Monthly budget**; then do the same on **Add category** | A pencil shows to the right of each value. Tapping a pencil puts the cursor in that box, with the keyboard open on a phone |
| K-10 | Clearing on the category card | Open a `zz-test-` category with a budget; tap **Name**, then its ×; type the name back; tap **Monthly budget**, then its ×; **Cancel**. Then open **Other** and tap its Name | Each × empties its box (the budget shows "Set amount"), with the cursor still in it and the keyboard open on a phone. **Other**'s Name can't be typed in and shows no × |
| K-11 | Monthly budget total | On the demo account, open **Categories & budgets** and note the total. Add two test categories, one with a budget of 50.25 and one without a budget. Change 50.25 to 70.50, retire the budgeted category, restore it, then clear its budget | The total shows the sum of active category budgets with two decimal places, with "$" for a dollar currency such as SGD and the currency code otherwise. It increases by 50.25 after adding both categories, increases by another 20.25 after editing, returns to the starting total on retirement, increases by 70.50 on restoration and returns to the starting total when the budget is cleared |
| K-12 | Budget total layout and currency | View **Categories & budgets** at phone width and in a wide window. Scroll at phone width. Change the default currency, then return to the page | The total and **Add category** remain readable without overlap, and stay with the header while the category list scrolls at phone width. The total shows the new currency code with the same amount |

### L. Retiring and Restoring Categories

Before starting, make `zz-test-pets` with a budget of 50 and log a `[TEST]` expense in it today. Run these in order: each one starts where the last left off.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| L-01 | Retire asks first | Open `zz-test-pets` (with a budget) → **Retire** | "Retire zz-test-pets?" explains it won't be offered for new expenses, past expenses keep it, and it can be restored from Categories & budgets, plus a paragraph about its budget |
| L-02 | Retire and Undo | Confirm **Retire category** → tap **Undo** | "zz-test-pets retired · Undo" appears; after Undo it's back in the list with its budget |
| L-03 | Retired group | Retire it again and let the bar time out | A collapsed "Retired (1)" row appears at the bottom; the number is higher if other categories are already retired. **Show** lists it in grey with its budget and a **Restore** button |
| L-04 | Not offered for new expenses | Parse a new `[TEST]` expense and open the category list | The retired category isn't in the list |
| L-05 | Past expenses keep it | With the category retired, find its `[TEST]` expense in History | The expense still shows the category name |
| L-06 | Editing an old expense | Open that expense, change the amount → Save | The category shows "zz-test-pets (retired)"; the expense saves normally |
| L-07 | Can't move other expenses into it | Open a different expense and look at its category list | The retired category isn't offered |
| L-08 | Summary while retired | Look at this month's Summary | The retired category's spending still counts in the total. Its row shows its name, number of expenses and amount only: no bar, no pace note and no "Budget not set" line, even though it still has a budget |
| L-09 | Restore button | Categories & budgets → Retired → **Restore** | It returns to the main list with its budget; the Retired row disappears when empty |
| L-10 | Re-adding the name restores it | Retire it, then **Add category**, type `ZZ-TEST-PETS` and leave the budget empty | A note says it was retired and saving restores it, and the button reads **Restore**. After saving, it's back as "zz-test-pets" (its original spelling), with no budget and with its past expenses |
| L-11 | Retired categories can't be renamed **[Developer]** | Via the API, try to rename a retired category | Refused with "That name is already in use, or this category has been retired." |

### M. Look and Layout

**Judging the look.** Where a check says a screen looks like a drawing, compare it with that drawing on Application Screens (https://lionellam.github.io/hercules/screens.html). It passes if it clearly has the same look, everything reads easily, and nothing is cut off, overlapping or missing. Small differences in shade, size or spacing don't fail a check; if something just looks wrong, note it as a Fail with what you saw.

#### Layout, in every look

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-01 | Light and dark | Settings → Appearance → **Light**, then **Dark** | The app switches theme at once. Reload: the choice is kept on that device |
| M-02 | System follows the device | Settings → Appearance → **System**, then switch the device between light and dark | The app follows the device. A new device starts on System |
| M-03 | Pinned tops | Scroll on each of the four tabs; then hold a phone sideways and scroll again | Upright, each tab's heading and main control stay at the top (on Summary, also the total). Sideways on a phone, nothing stays at the top |
| M-04 | Phone layout | Use a phone, or a phone-width window | One column; the review and edit cards, and confirmations, slide up from the bottom of the screen |
| M-05 | Tablet and computer | Use a tablet-width window, then widen it to a wide window | The app sits in a centred column that grows a little with the window but never stretches across a wide screen; Log and Summary show two columns; the review and edit cards, and confirmations, open as centred dialogs |
| M-06 | No sideways scrolling | Check each screen at phone width | Nothing makes the page scroll sideways |
| M-09 | Browser tab icon | Open the app in a browser on a computer | The tab shows a small ship on white, with rounded corners |
| M-36 | Always-visible scroll bars | On a Mac, set System Settings → Appearance → **Show scroll bars** to **Always**. In a wide window, switch between a screen that doesn't scroll (Log with few expenses) and one that does (Settings in a short window, or a full History month), with no theme and with each theme | The title and the tab buttons stay in exactly the same place on every screen; nothing shifts sideways when moving between screens that scroll and screens that don't |
| M-48 | Log: the date below the heading | Open Log in the classic theme in **Light** and **Dark**, then with **Glossy Theme**, **Glass Theme** (light and dark), **Mono Theme**, **Redmond Theme** (light and dark) and **Brushed Metal Theme** (light and dark) on in turn (Settings → Experimental features) | Each time, **Log an expense** comes first and today's date (for example "Monday, 7 December") sits in grey just below it, with the text box below that. In the Mono Theme, **Log an expense** is in bold white at the top, with the date below it. In the Redmond Theme it is in the blue title bar (purple in dark), with the date below the bar |
| M-49 | Themes: a month with no expenses | On an account with no expenses this month, open Summary with **Glossy Theme**, then **Glass Theme**, **Mono Theme**, **Redmond Theme** and **Brushed Metal Theme** on; then log a `[TEST]` expense and open Summary again | With no expenses, below the total there is only "No expenses in [month].", with no empty panel, card or box above it. With the expense, the categories show in their panel, card, box, group box or plate as usual |
| M-50 | Empty screens in every look | On a day and month with no expenses, open Log, History and Summary in the classic theme in **Light** and **Dark**, then with **Glossy Theme**, **Glass Theme** (light and dark), **Mono Theme**, **Redmond Theme** (light and dark) and **Brushed Metal Theme** (light and dark) on | In every look: Log shows "Nothing logged yet today." as a plain line below **Spent today**, with no **TODAY** heading and no panel, card, box or plate around it; History and Summary show "No expenses in [month]." as a plain line, at the same distance below the line under the top of the screen (the Redmond Theme has no such line) |

#### Loading

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-07 | Loading placeholders | With **Loading Screen** off (Settings → Experimental features), open the app after it has been closed for a while (or, locally, slow the expenses route down); on Log, then Summary, then History moved to an earlier month | While loading: grey placeholder rows (Log, History) or bars (Summary) with a soft shimmer, and a short grey bar instead of "Spent today" or the month's total. No "Nothing logged yet today.", "No expenses in [month]." or $0.00 until the data arrives; then the real content replaces the placeholders. The text box, Parse, month buttons and search still work |
| M-08 | Slow-start note | As M-07, with loading taking more than 3 seconds | "Taking a little longer than usual. Hercules is starting up after a quiet spell." appears under the placeholders and goes when the data arrives. With Reduce Motion on, the placeholders don't shimmer |
| M-90 | Expenses can't be loaded **[Developer]** | Locally, make the expenses route return an error and reload. Look at Log, History and Summary; repeat in each theme, and with **Log Screen Tabs** on. Then put the route back and tap **Try again** | Each screen says "Couldn't load your expenses" in the middle, with "The ones you've saved are safe. Check your connection and try again." and a **Try again** button, clear to read and with no box round it. **Spent today** and Summary's total show a dash, and Log has no tabs. Nowhere says there are no expenses. After **Try again**, the placeholders show, then the expenses |
| M-91 | Expenses can't be loaded while offline | Open the app, then turn on airplane mode. In History, go back to a month you haven't opened yet. Turn airplane mode off | "Couldn't load your expenses", with "You're offline. They'll show here once you're back online." and no button. Back online, the month's expenses show by themselves |
| M-92 | Expenses already showing stay | With today's and this month's expenses showing, turn on airplane mode and switch between Log, History and Summary | The expenses and totals stay on each screen, with no "Couldn't load" message |
| M-93 | Categories can't be loaded **[Developer]** | Locally, make the categories route return an error and reload. Look at Settings, then **Categories & budgets**; repeat in each theme. Then put the route back and tap **Try again** | The Settings row says "Couldn't load". The page says "Couldn't load your categories" in the middle, with "The ones you've saved are safe. Check your connection and try again." and a **Try again** button, with no box round it. After **Try again**, the categories show, and the Settings row counts them |
| M-94 | Summary chart and daily table motion in every look **[Developer]** | With a budgeted category on this month's Summary, open and close its chart and its **Daily figures** table at phone width and in a wide window. Repeat in Classic Light and Dark, Glossy, Glass Light and Dark, Mono, Redmond Light and Dark, and Brushed Metal Light and Dark. In developer tools, emulate `prefers-reduced-motion: reduce` and open and close both panels again | In each look, the chart and daily table slide open and closed without clipping or overlap. The category name, amount, budget bar and pace note ease with the chart and return to their original position without a jump. The **Daily figures** label stays in place as the table moves beneath it, and content below follows the table. The table headings are bold and easy to distinguish from the daily values. Theme colours, surfaces and padding remain intact, and the category list still scrolls. With reduced motion emulated, the chart, category shift and table change state without transitions |
| M-96 | History's filters in every look | On History, tap **Filters**, choose a day with expenses and tap **Filter**, then open **Filters** again. Do this in the classic theme in **Light** and **Dark**, then with **Glossy Theme**, **Glass Theme** (light and dark), **Mono Theme**, **Redmond Theme** (light and dark) and **Brushed Metal Theme** (light and dark) on | In every look, the date field matches the search field, the **Filter** button and date chip match the rest of the theme, and all the text is easy to read. The button's shadow has no straight, cut-off edges |
| M-10 | Loading screen | Switch **Loading Screen** on (Settings → Experimental features), then reload the app | A white screen with the ship picture and "Hercules" below it shows, with no "Loading…" line before it. It fades out to the Log screen with Today, **Spent today** and **Today by category** already filled in, without grey placeholders. The Settings row counts it as on |
| M-11 | Not on tabs or months | With it on, switch between all four tabs, and change month on Summary and History | The loading screen doesn't show. A month not yet loaded shows the grey placeholders (M-07) |
| M-12 | Quick load | With it on, reload the local app a few times | The loading screen shows for at least half a second each time, then fades; it never just flickers |
| M-13 | Slow load **[Developer]** | With it on, locally slow the expenses route by about 5 seconds, then reload | After 3 seconds, "Still loading..." appears under "Hercules". When the data arrives, the screen fades to a filled-in Log screen |
| M-14 | Loading takes too long **[Developer]** | As M-13, with a delay of about 15 seconds | At 10 seconds the loading screen gives way to the Log screen, which shows its grey placeholders and "Taking a little longer than usual. Hercules is starting up after a quiet spell." The figures replace them when they arrive |
| M-15 | Loading fails **[Developer]** | With it on, locally make the expenses route return an error, then reload | The loading screen gives way to the Log screen before "Still loading..." appears, and the Log screen shows what it shows with the switch off. The app isn't stuck on the loading screen |
| M-95 | Going offline while loading **[Developer]** | As M-13, with a delay of about 8 seconds; before 3 seconds are up, set the browser's developer tools to offline. Set them back online afterwards | The loading screen gives way to the Log screen straight away, without waiting for the data, and the Log screen shows its offline message. The app isn't stuck on the loading screen |
| M-16 | Themes and Reduce Motion | With it on: set Appearance to **Dark** and reload; then turn on the device's Reduce Motion setting and reload | In Dark, the loading screen is white, and the Log screen after it is dark. With Reduce Motion on, it disappears without fading |
| M-17 | Sizes and sign-in | With it on: reload in a computer browser window, wide and narrow; sign out, then sign in again | The white screen fills the window, with the picture and name in the middle at the same size as on a phone. The sign-in screen shows without it; after signing in, the loading screen shows, then the Log screen |
| M-18 | Switched off | Switch **Loading Screen** off and reload | "Loading…" shows, then the Log screen with its placeholders until the data arrives (M-07). No loading screen. On another device or browser where it was never switched on, it is off |

#### Budget bars

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-57 | Classic theme: bar tracks | With no theme on, in Light and then Dark (Settings → Appearance), look at Today by category on Log and at a month on Summary with budgeted categories, then open one with a pace marker | The unfilled part of every bar is a clear mid grey (lighter grey in dark), so where each budget ends is easy to see, also inside the opened category's box. Fills show clearly against it, and the pace marker stands out. A Daily Budget Alert's bar has the same grey. While the app loads, the placeholder bars stay pale. With Glossy, Glass, Mono, Redmond or Brushed Metal on, the bars keep that theme's own look (M-22, M-31, M-40, M-66, M-76) |
| M-58 | Bars that fill up | On Log, with a budgeted category within today's budget: (1) save an expense that keeps it within; (2) save one that takes it over today's budget; (3) save another into it; (4) delete one of them, leaving the category still over today's budget; (5) reload the app | (1) The bar grows smoothly from its old length to the new, in its within-budget colour. (2) It fills to the end, then turns amber, and "Daily budget exceeded" fades in. (3) Nothing moves; only the amount changes. (4) The same: nothing moves. (5) The bars show as they are, with no animation |
| M-60 | Bars that fill up: first expense of the day | On Log, save the first expense of the day into a budgeted category, within its daily budget; then, in another category, one that takes it straight over its daily budget | Each new row appears with an empty bar, which fills: the first in its within-budget colour; the second to the end, then amber, with "Daily budget exceeded" fading in. Rows already there when the Log screen opens don't animate, unless their figures then change: Log shows the last figures it had, then refreshes them, so a change made on another device can move a bar just after Log opens |
| M-61 | Bars that fill up: the monthly budget | On Log: (1) with a category within today's budget and close to its monthly budget, save an expense that takes the month over; (2) with a category already over today's budget, save one that takes the month over; (3) save another into a category already over its monthly budget | (1) The bar fills to the end, then turns red, and "Monthly budget exceeded" fades in. (2) The bar turns red at once, with no animation. (3) Nothing moves |
| M-62 | Bars that fill up: Reduce Motion and themes | Repeat M-58 (1) and M-89 (1) with the device's Reduce Motion on; then with Reduce Motion off and each theme on in turn | With Reduce Motion on, the bar changes with no animation. In each theme, the same animations play in that theme's own bar |
| M-89 | Bars that shrink | On Log, with a budgeted category that has at least two expenses today: (1) within today's budget, lower an expense's amount, then delete one, leaving at least one; (2) over today's budget, delete or lower one so the category is back within it; (3) over the monthly budget, delete or lower one so it's back within both budgets; (4) over the monthly budget, lower one so it's back under the month but still over today's budget; (5) delete a category's only expense today | (1) Each time, the bar shrinks smoothly to its new length in its within-budget colour. (2) The bar turns from amber to its within-budget colour, then shrinks; "Daily budget · $X left" replaces "Daily budget exceeded". (3) The same, from red. (4) The bar stays full and turns from red to amber at once. (5) The row disappears at once |

#### Glossy Theme

Drawing 9.9 on Application Screens shows the look.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-19 | Glossy Theme | Switch **Glossy Theme** on (Settings → Experimental features), then go to each tab; then look at Log in a narrow, a medium and a wide computer window | It takes effect at once, with no reload, and each tab looks like drawing 9.9: a light pinstriped background, content in white panels, glossy blue buttons and bars, a glossy top band and tab bar with the current tab in blue. The Settings row counts it as on. In every window the top band and tab bar run edge to edge, the title lines up with the content, and the page never scrolls sideways |
| M-20 | Light only | With it on, set Appearance to **Dark**, then **System** on a device in dark mode; then switch Glossy Theme off | With it on, the app stays light, including the phone's status bar. Switched off, the app turns dark, as chosen |
| M-21 | Reopening | With it on, reload the app, and close and reopen the home-screen app | The glossy look shows from the start; the classic theme never flashes first |
| M-22 | Bars | With it on, on a phone and in a wide window: look at Today by category on Log (one row within today's budget, one over it, one over the month's), and at Summary this month with a full bar, a short bar and one over budget | The bars are glossy: blue, amber over today's budget, red over budget, and how full each one is is easy to see, even a short one. The shine covers the whole bar, with no dull patch at either end. The notes below keep their strong amber and red, and Summary's pace marker shows clearly |
| M-23 | Buttons | With it on, use the buttons: **Parse** and the review card's **Save expense** and **Discard**; Summary's months and **CSV**; History's month arrows; Settings' Appearance and the Experimental features switches; **Add category** and a retired category's **Restore**; **Delete** on an expense and **Sign out** in Settings, with their confirmations. Try one while it's greyed out | Main buttons, **CSV**, the chosen month and Appearance choice, and switches that are on are glossy blue; **Delete expense** and **Sign out** in their confirmations glossy red; the rest glossy grey. Every label reads clearly, a greyed-out button looks paler than the rest, and every button works as with no theme |
| M-24 | Cards, fields and undo | With it on: open the review card, an expense's edit card and a category's card; search on History; delete an expense | The cards, text boxes and undo bar have the glossy look of drawing 9.9, and everything in them reads clearly. **Undo** works |
| M-46 | Glossy pinstripes on a long screen | With **Glossy Theme** on, on an iPad and an iPhone, open History on a month with many expenses and scroll slowly from top to bottom; then do the same on Settings and Summary | The fine grey-and-white pinstripes show evenly beside and between the panels all the way down, with no bands where they are missing |
| M-25 | Switched off | Switch Glossy Theme off, then visit each tab, Settings and Categories & budgets, in **Light** and **Dark** | Every screen is back in the classic theme, as on Application Screens, with nothing glossy left behind |
| M-26 | Other screens and devices | With it on, sign out; reopen with Loading Screen on; open the app on another device | The sign-in screen and the loading screen look as with it off. On another device or browser where it was never switched on, it is off |

#### Glass Theme

Drawing 9.10 on Application Screens shows the look.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-27 | Glass Theme | Switch **Glass Theme** on (Settings → Experimental features), then go to each tab; then look at Log in a narrow, a medium and a wide computer window | It takes effect at once, with no reload, and each tab looks like drawing 9.10: see-through frosted cards over a soft colourful backdrop, a frosted band across the top, a floating tab bar with the current tab in blue, and a solid blue **Parse**. The Settings row counts it as on. In every window the top band runs edge to edge, the title lines up with the content, and the page never scrolls sideways |
| M-28 | Top band and floating tab bar | With it on, scroll Log, History and Summary to the bottom and back | The content scrolls under the top band and the tab bar and shows through them, blurred. The last row of each screen can be scrolled clear of the tab bar; nothing is hidden for good |
| M-29 | Light and dark | With it on, set Appearance to **Light**, then **Dark**, then **System** with the device in dark mode | The glass follows the choice: bright frosted glass in light, smoky glass over a dark backdrop in dark, and the status bar matches |
| M-30 | Only one theme | With Glass Theme on, switch **Glossy Theme** on; then switch Glass Theme on again | Switching Glossy on turns Glass off at once (its switch flips), and the glossy look shows; switching Glass on turns Glossy off. Only one theme switch is on at a time |
| M-31 | Bars, buttons and cards | With it on: look at Today by category and Summary's bars; parse an expense; open an expense and tap **Delete**; tap **Sign out** in Settings; delete an expense and use **Undo** | The bars are blue, amber over today's budget and red over budget, and how full each one is is easy to see; Summary shows its pace marker. Cards and sheets look like frosted glass; **Save expense** is solid blue and **Delete expense** solid red. On a phone, confirmations slide up from the bottom; on a computer they open in the middle. **Undo** works |
| M-51 | Glass Theme: how see-through | With **Glass Theme** on, in **Light** and then **Dark**: look at Log with an expense logged today; scroll History on a full month; parse an expense; open an expense and tap **Delete** | The backdrop's colours show through the Log box, the cards, the top band and the tab bar, and names, amounts and typed text still read clearly; what scrolls behind the top band and tab bar is only a soft blur. The review card and the delete confirmation are more solid than the cards, so their fields read easily |
| M-53 | Appearance's outline in the themes | Open Settings with **Mono Theme** on, then **Glass Theme** in **Light** and **Dark**, on a phone and in a wide window; tap each Appearance option in turn | Mono Theme: Appearance's outline is complete on all four sides, including the bottom edge under each option, whichever option is chosen. Glass Theme: Appearance's track looks raised from its card, its edge complete on all four sides, whichever option is chosen. Every Settings box still has no line under its last row |
| M-85 | Glass Theme: edges and shadows | With **Glass Theme** on, in **Light** and then **Dark**: look at the tab bar and Settings; open History on a month with a day of several expenses; open Summary; parse an expense; open an expense and tap **Delete** | The tab bar floats clearly over the content, with a soft shadow under it, stronger than under the Undo bar; its rim looks like the Undo bar's, in dark as in light. The current tab looks raised like the chosen Appearance option, and the tab bar's outline is easy to see. Appearance's track, and the months' on Summary, look raised from their card like a glass bar, with the chosen option raised on it; in light as in dark, the chosen option is easy to tell from the others at a glance, and looks centred on its track, with as much space above it as below. Each History day has a soft shadow all round, and so does every other card (Log's **Today** and **Today by category**, Summary's cards, the groups on Settings and Categories & budgets, the Currency and Experimental features lists), the same strength as the days', in dark as well as light. **CSV** is blue, like **Parse** and **Save**. **Cancel**, **Discard**, **Delete**, the currency button, the month arrows, History's search, the Log box and the fields on the cards each have an outline that is easy to see. Light and dark look like the same theme |
| M-32 | Reopening | With it on, reload the app, and close and reopen the home-screen app | The glass look shows from the start; the classic theme never flashes first |
| M-33 | Readability and Reduce Transparency **[Phone]** | With it on, read each screen in bright light; then turn on the phone's Reduce Transparency setting | Text is readable over everything that passes behind the glass. Where the browser reports Reduce Transparency, the glass becomes solid |
| M-34 | Smooth scrolling **[Phone]** | With it on, scroll a long History month quickly on a phone | Scrolling stays smooth |
| M-35 | Switched off | Switch Glass Theme off, then visit each tab, Settings, Categories & budgets and Currency, in **Light** and **Dark** | Every screen is back in the classic theme, as on Application Screens, with no glass left behind |

#### Mono Theme

Drawing 9.11 on Application Screens shows the look.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-37 | Mono Theme | Switch **Mono Theme** on (Settings → Experimental features), then go to each tab | It takes effect at once, with no reload, and each tab looks like drawing 9.11: white text on black in a typewriter-style font, content in boxes with a thin grey outline, a solid white **Parse** and a tab bar of words only, the current one white. Each tab starts with its heading (**Log an expense**, **History**, **Summary**, **Settings**), all the same size, with no ship or name above. The Settings row counts it as on |
| M-38 | Dark only | With it on, set Appearance to **Light**, then **Dark**, then **System** with the device in light mode; then switch Mono Theme off | The app stays black whatever Appearance says, and so does the phone's status bar. With the switch off, the app follows the Appearance choice again |
| M-39 | Only one theme | With Mono Theme on, switch **Glass Theme** on; then **Glossy Theme**; then Mono Theme again | Each switch turns the theme that was on off at once (its switch flips), and only the newest theme shows. Only one theme switch is on at a time |
| M-40 | Bars, notes and buttons | With it on: look at Today by category and Summary, with a category over today's budget and one over its monthly budget; open a category on Summary; search History for a merchant | The bars are rows of small blocks, white for what's spent and dark grey for what's left, amber when over today's budget and red when over the monthly budget; how full each one is is easy to see. "Daily budget exceeded" is amber and "Monthly budget exceeded" red. The pace marker and chart show clearly; the pie chart keeps its colours. Search matches stand out |
| M-41 | Cards, confirmations and undo | With it on: parse an expense; open an expense and tap **Delete**; delete one and use **Undo**; open a category's card | Cards and confirmations are black, with their fields in rows divided by grey lines, and read clearly. **Save expense** and **Save** are solid white, **Delete expense** solid red, and **Delete** and **Retire** red text. **Undo** works |
| M-47 | Mono Theme: History's days | With **Mono Theme** on, open History on a month with several days of expenses, including a day with one expense; then search for a merchant that appears on more than one day; then use a wide window | Each day's expenses sit in their own outlined box, with the day's heading inside at the top; a day with one expense is a single box. In the search, the count and total sit above the boxes, and each day with a match has its own box. In the wide window the boxes fill the centred column |
| M-52 | Mono Theme: Summary's months | With **Mono Theme** on, open Summary on a phone, then in a wide window; tap the other month, then back; then open Settings | The two months sit side by side across the full width, the chosen one solid white with black text. Tapping switches the month and the white moves with it. In the wide window they fill the centred column. On Settings, **Appearance** has the same style |
| M-42 | Sign-in screen | With it on, sign out | The sign-in screen has the classic look, in light or dark as Appearance sets: the colour ship on its white card, **Hercules**, the tagline and **Sign in with Google**, in the classic font. Signing in again opens the app in the Mono Theme |
| M-43 | Reopening, and the loading screen | With it on, reload the app, and close and reopen the home-screen app; then switch **Loading Screen** on and reopen | The Mono look shows from the start; the classic theme never flashes first. The loading screen stays white, then gives way to the Mono look |
| M-44 | Wider screens | With it on, use a wide window | The content stays in the centred column, with Log and Summary in two columns. The line under the top band and the line above the tab bar run the whole width of the window. Cards and confirmations open as black dialogs with a white outline in the middle |
| M-45 | Switched off | Switch Mono Theme off, then visit each tab, Settings, Categories & budgets and Currency, in **Light** and **Dark** | Every screen is back in the classic theme, as on Application Screens, following Appearance again |

#### Redmond Theme

Drawing 9.12 on Application Screens shows the look in light.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-63 | Redmond Theme | Switch **Redmond Theme** on (Settings → Experimental features), then go to each tab in **Light** | It takes effect at once, with no reload, and each tab looks like drawing 9.12: grey panels, a blue title bar with a small ship holding the screen's heading, group boxes with their heading on the top line, white sunken text boxes, block progress bars, and a taskbar of four raised buttons with the current one pressed in. The Settings row counts it as on |
| M-64 | Light and dark | With it on, set Appearance to **Dark**, then **System** with the device in dark mode, then **Light** | Dark: white on black with purple title bars and cyan bars, everything readable. Light: grey with navy title bars. It follows each change at once |
| M-65 | Only one theme | With it on, switch **Mono Theme** on; then switch Redmond Theme on again; then try **Glossy Theme** and **Glass Theme** | Each switch turns the others off at once (their checkboxes or switches flip), and only the newest theme shows |
| M-66 | Bars, notes and buttons | With it on: look at Today by category and Summary, with a category over today's budget and one over its monthly budget; open a category on Summary and touch the chart; search History for a merchant; tap and hold a button | The bars are rows of blocks in a white track: navy within budget, amber over today's budget, red over the monthly budget; Summary's pace marker is a black line. The chart's tooltip is pale yellow with a black edge. Search matches are white on navy. A held button looks pressed in |
| M-67 | Settings | With it on, open Settings, Experimental features, Categories & budgets and Currency | Each page starts with its title bar, with **‹ Settings** below it on the inner pages. **Appearance** is three radio buttons, and choosing one changes the app to it; the experimental features have checkboxes before their names, and tapping one turns the feature on or off; the chosen currency is white on navy |
| M-68 | Cards, confirmations and undo | With it on: parse an expense; open an expense and tap **Delete**; delete one and use **Undo**; open a category's card | Each card is a grey window with its title in a blue bar; its fields are white and sunken with square corners (on the expense card, Category, Merchant, Date and Remarks line up and are the same length), and **Save expense** or **Save** has a black outline. **Delete this expense?** shows a yellow warning triangle and its two buttons side by side, **Delete expense** in red text. **Undo** works |
| M-69 | Sign-in, reopening and the loading screen | With it on, reload the app, and close and reopen the home-screen app; then switch **Loading Screen** on and reopen; then sign out | The theme shows from the start; the classic theme never flashes first. The loading screen stays white. The sign-in screen has the classic look, and signing in again opens the app in this theme |
| M-70 | Wider screens | With it on, use a wide window in **Light** and **Dark** | The app is a grey window, centred on a teal desktop (black in dark), with its title bar across the top and two columns on Log and Summary. The taskbar sits flush against the bottom of the screen with no gap below it, as wide as the app window and lined up under it, with desktop on either side, and the four tab buttons centred; the end of a long History list isn't hidden behind it. Scrolling a long History list, a band of desktop stays above the window's title bar, and nothing shows through it. Cards and confirmations open as windows in the middle |
| M-71 | Switched off | Switch Redmond Theme off, then visit each tab, Settings, Categories & budgets and Currency, in **Light** and **Dark** | Every screen is back in the classic theme, as on Application Screens, following Appearance again, with the switches back after the feature names |
| M-72 | Confirmation buttons **[Phone]** | With **Redmond Theme** on, on a phone, change a saved `[TEST]` expense and tap **Cancel**, then **Keep editing**; tap **Delete**, then **Cancel**. In Categories & budgets, open a category, tap **Retire**, then **Cancel** | Each confirmation's two buttons sit side by side, every label on one line and inside its button |

#### Brushed Metal Theme

Drawing 9.13 on Application Screens shows the look in light. The mockups in `design/metal-theme-mockups.html` show it in light and dark, `design/metal-solid-plates-mockups.html` the solid plates (option A, Satin), and `design/metal-reference-look-mockups.html` the chrome look (all six parts).

| ID | Test | Steps | Expected result |
|---|---|---|---|
| M-73 | Brushed Metal Theme | Switch **Brushed Metal Theme** on (Settings → Experimental features), then go to each tab in **Light** | It takes effect at once, with no reload, and each tab looks like drawing 9.13: brushed aluminium with soft brush streaks, a metal band across the top lit from above, a metal tab bar with the current tab as a raised spun-metal pill, content on raised plates with a bright rim, and **Parse** as a chrome pill that turns glossy blue once something is typed. The Settings row counts it as on |
| M-74 | Light and dark | With it on, set Appearance to **Dark**, then **System** with the device in dark mode, then **Light** | Dark: dark graphite metal with light text, everything readable; the plates have a quiet grey edge, not a white outline, and they, the pop-ups and the large category card are clearly lighter than the metal behind them, with grey and red words easy to read. In a **wide window**, in Light and Dark, no straight line cuts across a large card or the background where the brush streaks fail to join. Light: light aluminium. It follows each change at once |
| M-75 | Only one theme | With it on, switch **Glass Theme** on; then switch Brushed Metal Theme on again; then try **Glossy Theme**, **Mono Theme** and **Redmond Theme** | Each switch turns the others off at once (their switches flip), and only the newest theme shows |
| M-76 | Bars, plates and notes | With it on, in **Light** and **Dark**: look at Today by category and Summary, with a category over today's budget, one over its monthly budget and one with no budget; open a category on Summary; look at History on a month with a day of several expenses; search History for a merchant | The bars sit in a groove with a soft glow: blue, amber over today's budget, red over budget, and how full each one is is easy to see; Summary's pace marker is a small steel pin. "Budget not set for this category" is a small brass plate. Each History day is one plate with its date at the top and its expenses below, parted by lines; a day with one expense is a single plate. Search matches stand out. The pie chart keeps its colours |
| M-77 | Buttons, cards and confirmations | With it on, in **Light** and **Dark**: parse an expense; open an expense and tap **Delete**, then **Cancel**; change it and tap **Cancel**, then **Keep editing**; delete one and use **Undo**; open a category's card; tap **Sign out**, then **Cancel** | The buttons are pill-shaped: **Save expense** and **Save** glossy blue; **Delete expense** glossy red; **Cancel**, **Keep editing** and **Discard** chrome; **Delete** on the edit card and **Sign out** on Settings chrome with red lettering. All read clearly. The cards and confirmations are polished metal, their fields readable, and on a phone they slide up from the bottom. **Undo** works |
| M-78 | Settings pages | With it on, open Settings, Experimental features, Categories & budgets and Currency | Each Settings group is a plate with its heading inside, and the icons are small steel tiles. **Appearance** is a slot with the chosen option as a raised chrome pill, and choosing an option works. The switches are anodised blue when on, and tapping one turns the feature on or off; the chosen currency is marked |
| M-79 | Sign-in, reopening and the loading screen | With it on, reload the app, and close and reopen the home-screen app; then switch **Loading Screen** on and reopen; then sign out | The theme shows from the start; the classic theme never flashes first. The loading screen stays white. The sign-in screen has the classic look, and signing in again opens the app in this theme |
| M-80 | Wider screens | With it on, use a wide window in **Light** and **Dark** | The top band and the tab bar run the whole width of the window, the title lines up with the content, Log and Summary show two columns, cards and confirmations open in the middle, and the page never scrolls sideways |
| M-81 | Smooth scrolling **[Phone]** | With it on, scroll a long History month quickly on a phone | Scrolling stays smooth, and the grain behind the plates stays still while the plates move |
| M-82 | Switched off | Switch Brushed Metal Theme off, then visit each tab, Settings, Categories & budgets and Currency, in **Light** and **Dark** | Every screen is back in the classic theme, as on Application Screens, following Appearance again, with no metal left behind |
| M-83 | Solid plates and fields | With it on, in **Light** and **Dark**: look at Log with expenses logged today; scroll History on a full month; parse an expense; open an expense | The plates (Today, Today by category, each History day) and the fields on the review and edit cards are solid metal, smooth with faint brush streaks like the background's, and no fine lines: the background doesn't show through them, and names, amounts and fields read clearly. The fields on the cards sit flat, with no shadow under the last one (Remarks). They look like drawing 9.13 |
| M-84 | Background and History's shadows | With it on, in **Light** and **Dark**: look at Log in a wide window and on a phone, and scroll; then look at History on a month with a day of several expenses | The background's brush streaks are soft and run across the screen with no straight breaks or steps in the pattern. On History, each day's plate has the same soft shadow all round as the cards on Log, even down both sides, with no dark patch beside any one expense |
| M-86 | Tabs stay in place | With **Brushed Metal Theme** on, in **Light** and **Dark**, on a phone and in a wide window: tap **Log**, then **Settings**, several times, then **History** and **Summary** | Only the raised pill moves to the tab tapped; the tabs' icons and names stay exactly where they are |
| M-87 | Current tab's rings in a wide window | With **Brushed Metal Theme** on, in a **wide window** and on a phone: look closely at the current tab, then tap each of the other tabs | The raised pill shows fine, even rings around its centre, with no wavy or broken pattern across it, at every width |
| M-88 | Over pace in every look | With a category over pace this month (I-02), open Summary and the category's chart in the classic theme in **Light** and **Dark**, then with **Glossy Theme**, **Glass Theme**, **Mono Theme**, **Redmond Theme** and **Brushed Metal Theme** on (each in light and dark where it has both) | In every look its bar, warning icon, "… over pace" and chart are amber, the amber that look uses for Log's "Daily budget exceeded", and clearly different from the red of over budget; the rest of the note reads clearly in grey |

### N. Phones

| ID | Test | Steps | Expected result |
|---|---|---|---|
| N-01 | Add to home screen **[Phone]** | iPhone Safari: Share → Add to Home Screen. Android Chrome: ⋮ → Add to Home screen or Install app | The Hercules icon, a ship on a white background, appears; it opens full-screen like an app |
| N-02 | No zooming on fields **[Phone]** | On an iPhone, open an expense and tap Merchant, Date, Remarks and Category, then a category's Name and Budget | The page stays at its normal size; no need to zoom back out |
| N-03 | Pinch to zoom still works **[Phone]** | Pinch on any screen | The page zooms, and zooms back |
| N-04 | Staying signed in **[Phone]** | Close the app and reopen it the next day | Still signed in (sign-in lasts up to 90 days) |

### O. Offline, Limits and Errors

| ID | Test | Steps | Expected result |
|---|---|---|---|
| O-01 | Offline | Turn on airplane mode, open the Log screen and type something. Switch to History and back to Log | "You're offline. Parsing of expenses is not available. Please try again later." Parse and Save are dimmed. The text is still in the box after switching tabs. Back online, Parse works and the text is still there |
| O-02 | Parse limit | Locally, parse 100 `[TEST]` expenses within 24 hours (or ask Claude to set up the limit), then parse once more | "You've reached the limit of 100 parses in 24 hours. Please try again later." The typed text stays in the box |
| O-03 | Category limit | Locally, with 50 active categories, add another | "That name is already in use, or you've reached the limit of 50 categories." |
| O-04 | Stale screen | Open an expense's edit card on one device, delete the expense on another, then save the edit on the first without leaving the app | "This expense or its category is no longer available. Please refresh and try again." |
| O-05 | Parse timing **[Developer]** | Locally, open the browser's developer tools on the Network tab, parse a `[TEST]` expense, and select the `parse` request. Then look at the dev server's output | The request's timing shows `auth`, `limit`, `categories`, `model` and `total`. The server output has one `parse timing` line with the same steps in milliseconds, the model and the input, output and thinking tokens, and no expense text, parsed details, email address or user ID |
| O-06 | Input limits | Parse `[TEST] lunch 5.50`. On the review card, paste more than 200 characters into Merchant and more than 1,000 into Remarks; then change the amount to 10000001 and tap **Save expense**. In Settings → Categories & budgets, tap **Add category** and paste more than 50 characters into the name; then name it `zz-test-limit`, with a monthly budget of 10000001, and tap **Save** | Merchant stops at 200 characters, Remarks at 1,000 and the category name at 50. The expense is refused with "Please check the amount and fields." and the category with "Please check the name and budget." Nothing is saved |
| O-07 | Parsing fails **[Developer]** | Locally, start the app with a made-up API key: `ANTHROPIC_API_KEY=not-a-real-key npm run dev`. Type `[TEST] lunch 5.50` and tap **Parse**. Restart the app normally afterwards | "Parsing failed. Please try rephrasing." shows. No review card opens, and the typed text stays in the box |
| O-08 | Coming back shows other devices' changes | With Hercules open on two devices or two browsers, wait 10 seconds, save a `[TEST]` expense on one, then go back to the other by each of: selecting its tab, clicking its window, and unlocking the phone | The new expense shows without switching screens, with no message and no grey placeholders. The same happens for an edit or a delete |
| O-09 | Coming back keeps what you're doing | Open an expense's edit card and change a field without saving; switch to another window for over 10 seconds, then come back. Repeat with a note typed in the box on **Log** | The card stays open with your change, and the typed note is still there |

### P. Data Safety Checks (Database) **[Developer]**

These need a look at the local database; ask Claude to run them.

| ID | Test | Expected result |
|---|---|---|
| P-01 | Saved expense | A saved expense has the original typed text, the amount, currency, category, merchant, date, remarks, and the "edited" flag set correctly |
| P-02 | Soft delete | A deleted expense keeps its row, with `deleted_at` set; Undo clears it again |
| P-03 | Retire keeps the row | A retired category keeps its row and budget, with `is_active` set to false |
| P-04 | Per-person records | Every expense and category belongs to exactly one person's account |

### Q. Settings

| ID | Test | Steps | Expected result |
|---|---|---|---|
| Q-01 | Tab bar | Look at the tabs at the bottom | Log, History, Summary and **Settings** (a gear). There's no Categories tab |
| Q-02 | Settings list | Open **Settings** | Groups for Spending (**Categories & budgets** and **Currency**), Appearance, Experimental (**Experimental features**) and Account, then the version and last-updated time |
| Q-03 | Category count | Look at the Categories & budgets row; then add or retire a `zz-test-` category and look again | It shows the number of categories in use and how many have a budget, and updates after the change |
| Q-04 | Opening and going back | Tap **Categories & budgets**, then **‹ Settings** | The Categories & budgets page opens, showing your categories, **Add category** and the Retired group; **‹ Settings** returns to Settings |
| Q-05 | Returning to Settings | Open Categories & budgets, switch to Log, then tap Settings | The Settings list shows, not Categories & budgets |
| Q-06 | No theme icon on screens | Look at the top of Log, History and Summary | There's no sun or moon icon |
| Q-07 | Account | Look at the Account group | Your email address, and **Sign out**, in red and centred in its row. Sign out appears only here (signing out is tested in A-05) |
| Q-08 | Version and last updated | Look at the bottom of Settings; compare with `CHANGELOG.md` and the latest deploy; then try a short window (for example a phone held sideways) | The line sits at the bottom of the screen, just above the tab bar (on a short window, after Sign out once scrolled). The version number matches the newest entry in the changelog (for example 1.0.0), followed by a short code for the exact version and the date and time of the latest deploy |
| Q-09 | Experimental features, none **[when no feature is listed]** | Settings → look at the Experimental row, then tap **Experimental features**, then **‹ Settings** | The row reads "None right now". The page shows the heading, the note that the features are experimental and changes apply only to this device, and "Nothing to try right now"; "‹ Settings" returns to the list. Switching to another tab and back to Settings shows the list |
| Q-10 | Experimental switch | Open Experimental features and switch **Intelligent Merchant Selection** on; check it works (B-15); reload the page; then switch it off | The Settings row counts it as on, and back down when it is switched off. The feature works straight away, is still on after the reload, and stops when switched off (merchants come back as typed, B-17). On another device or browser it is off |
| Q-11 | Experimental features rows | Open **Experimental features** on a phone; then in a wide window | On the phone every row is the same height, whether its description takes one line or two, and every description shows in full, as in drawing 9.1. In the wide window each description is on one line and the rows are the same height |

### R. Downloading Expenses (CSV)

| ID | Test | Steps | Expected result |
|---|---|---|---|
| R-01 | Button placement and look | With every theme off in Experimental features, open Summary, in light and then dark appearance. Then switch on **Mono Theme** and open Summary again; switch it off afterwards | A **CSV** button sits beside the month's total. It is solid, in the same colours as **Parse** on Log but smaller: black with white text in light, near-white with dark text in dark. In the Mono Theme it has a white outline and no fill |
| R-02 | This month | On this month, tap **CSV**; open the file in a spreadsheet | The file `hercules-expenses-YYYY-MM.csv` downloads (a phone shows its save or share options). A message names the file. It has a header row and one row per expense dated this month, oldest first. The Amount column, counting only rows in the default currency, adds up to Summary's total |
| R-03 | Last month | Switch to last month, tap **CSV** | The file is named for last month and contains the whole month. Its Amount column, counting only rows in the default currency, matches last month's Summary total |
| R-04 | Columns | Look at the header row and a few rows | Date, Category, Merchant, Amount, Currency, Remarks, What you typed, Edited (Yes/No), Logged at (Singapore time); amounts have two decimal places |
| R-05 | Deleted expenses left out | Delete a `[TEST]` expense, then download | The deleted expense isn't in the file |
| R-06 | Commas, quotes and symbols | Save `[TEST] lunch, with "Ann" café 9.50` with remark `=SUM(1)`, then download and open | The text shows exactly as typed, including the comma, quotes and é; the remark shows as text (`'=SUM(1)`), not as a calculated result |
| R-07 | Empty month | Download a month with no expenses (on a fresh test account, or via the API for an earlier month) | The file downloads with the header row only |
| R-08 | Signed out | While signed out, open `/api/expenses/export?month=` with this month | `{"error":"Not signed in"}`; no file |
| R-09 | Another person's data | As a second test account (see A-07), download the same month | Only that account's expenses are in the file |
| R-10 | iPhone home-screen app **[Phone]** | Open Hercules from the home-screen icon → Summary → **CSV**; choose **Save to Files**; then try again and close the share sheet without choosing | The share sheet opens over the app. The file saves to Files with the right name and contents. Closing the sheet returns to Summary; the app never gets stuck on a download screen |
| R-11 | File refreshed after a change **[Phone]** | In the home-screen app: Summary → **CSV**, close the share sheet. Log `[TEST] coffee 1.00` → Save. Back to Summary → **CSV** → **Save to Files**; open the file. Then delete the test expense | The share sheet opens at once both times. The second file includes the `[TEST]` expense, and its Amount column, counting only rows in the default currency, adds up to the new total on Summary |

### T. Default Currency

Use a test account (see A-07) for the tests that change the default (T-03, T-05, T-06, T-09, T-10 and T-13), or set your default back to SGD afterwards. Only T-07 needs a real API key; the rest work with the stand-in (Section 2).

| ID | Test | Steps | Expected result |
|---|---|---|---|
| T-01 | Currency row | Open **Settings** | Under Spending, **Currency** shows "SGD · Singapore dollar" |
| T-02 | Currency page | Tap **Currency** | A page with "‹ Settings", a short note, and 20 currencies with codes and names, SGD first with a ✓ |
| T-03 | Change the default | Tap **MYR**; read the sheet; tap **Switch to MYR**; go back to Settings; reload the app; open Settings on another device | A sheet asks "Switch to MYR?" first (Cancel keeps SGD). After confirming, the ✓ moves to MYR; the row shows "MYR · Malaysian ringgit" after the reload and on the other device |
| T-04 | Plain dollar sign | With the default SGD, parse `[TEST] lunch $12` | The review card shows **SGD** (never USD) |
| T-05 | Nothing named | With the default MYR, parse `[TEST] lunch 12` | The review card shows **MYR** |
| T-06 | Plain dollar, non-dollar default | With the default MYR, parse `[TEST] coffee $5` | The review card shows **USD** |
| T-07 | Named currency kept **[Claude]** | Parse `[TEST] dinner 450 baht`, then `[TEST] hotel USD 120`, then `[TEST] taxi 30 pesos MXN` | THB, USD and MXN respectively, whatever the default |
| T-08 | Picker on the review card | Parse `[TEST] lunch 12`; tap the code beside the amount; choose **JPY**; Save; open the expense from Today | The list shows the 20 currencies; the saved expense is in JPY and is marked "edited". In the Today list it shows "JPY 12.00" |
| T-09 | Lists follow the default | With an SGD and an MYR `[TEST]` expense today, switch the default between SGD and MYR and look at Today and History | The amount in the default currency shows the number alone; the other shows its code |
| T-10 | Budget labels | Change the default to MYR; open Categories & budgets and a category | The budget box reads "Monthly budget (MYR)". Budget amounts are unchanged |
| T-11 | Not in the list **[Developer]** | Via the API, try to set the default to `XYZ` (`PATCH /api/settings` with `{"default_currency":"XYZ"}`) | Refused with an error; the default is unchanged |
| T-12 | Totals count the default only | With the default SGD, save a `[TEST]` SGD 10.00 and a `[TEST]` USD 120.00 expense today. Look at Log, Summary (this month) and a History search for `[TEST]` | Spent today, Today by category, the Summary total, bars and pace, the pie and the search total include the SGD 10.00 only. Under each total: "Not included: USD 120.00". Both expenses are listed in Today and History |
| T-13 | Switching keeps totals honest | Then switch the default to MYR and look again; then switch back to SGD | With MYR, totals count no SGD or USD ("MYR 0.00" if there's no MYR spending) and the line lists "Not included: SGD … · USD 120.00"; nothing is relabelled. Back on SGD, every figure is exactly as before |
| T-14 | Last month | Switch Summary to last month with expenses in two currencies | The total and bars count the default currency only, with the others under the total |
| T-15 | Explanation | With a "Not included" line showing (see T-12), tap the **?** at its end on Summary, Log and in a History search; then tap the **?** again; then open it and tap elsewhere | A dark bubble opens below the line: "Your default currency is SGD. Expenses in other currencies are not included." (with your default). It closes when the **?** is tapped again or anywhere else is tapped, and doesn't move anything on the screen |

### U. Daily Budget Alerts (Experimental)

On the demo account, with **Daily Budget Alerts** switched on (Settings → Experimental features). Set up `zz-test-` categories with a monthly budget and no spending this month, so today's budget is the budget divided by the days left in the month (for example $220 with 22 days left gives $10.00 a day). For U-04, use one with most of its monthly budget spent before today.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| U-01 | The switch | Open Settings → Experimental features | **Daily Budget Alerts** ("Show an alert when a category nears or goes over today's budget.") is listed after Loading Screen, off. Switching it on takes effect at once; the Settings row counts it as on |
| U-02 | Nearing today's budget | Log `[TEST] coffee 8` in a `zz-test-` category with a $10.00 daily budget, then **Save expense** | Straight after saving, an alert drops in at the top: "**zz-test-… is nearing today's budget**", "$8.00 of $10.00 · $2.00 left", a ring, and a bar filled to 80%, matching the row under Today by category. It leaves by itself after about 5 seconds |
| U-03 | Over today's budget | In History, edit that expense to 12.00 and **Save** | "**… is over today's budget**", "$12.00 of $10.00 · $2.00 over", an amber "!", and a full amber bar |
| U-04 | Over the monthly budget | Edit today's expense in a category that has most of its month spent so that the month goes over | "**… is over this month's budget**", "$[month] of $[budget] this month · $[over] over", a red "!", and a full red bar, as the row's "Monthly budget exceeded" |
| U-05 | Every time | After U-02, log another `[TEST]` expense in the same category that keeps it between 75% and 100%; then, after U-03, edit that expense down but still over today's budget; then edit it down below 75% | The first shows "nearing" again with the new figures; the second shows "over today's budget" again; the third shows nothing. A second save while an alert is still showing replaces it, and the new one slides in |
| U-06 | Nothing to say | Delete an expense; edit an expense dated before today; save an expense in a category with no budget; save one that brings a category's spending this month to exactly its monthly budget; open Log, History and Summary; reload the app | No alert for any of them. The category at exactly its monthly budget shows "Monthly budget used · $0.00 left" on Log |
| U-07 | Tap to go there | Log enough `[TEST]` expenses that Today by category is below the screen; trigger an alert and tap it (not ×) straight away. Then trigger one from History and tap it | The alert closes; the screen scrolls until the category's row is in view (just below the top band, or as far as it scrolls), and the row flashes softly for about a second. From History, it switches to Log first |
| U-08 | Closing | Trigger an alert and tap **×**; trigger another and swipe it up | Each closes at once and the screen stays where it is |
| U-09 | Themes and Appearance | Trigger an alert in Light and Dark, then with **Glossy Theme**, **Glass Theme**, **Mono Theme**, **Redmond Theme** and **Brushed Metal Theme** on in turn, and tap one in Mono | Light: a white card; Dark: a dark grey card. Glossy: a glossy white panel with a gel bar; Glass: frosted glass; Mono: a black card with a white outline and a segmented bar, and the row flashes dark grey with a white outline. Redmond: a pale yellow balloon tip with a black edge, rising from just above the tab bar with its tail pointing down. Brushed Metal: a raised metal plate dropping in at the top, its bar in a milled groove |
| U-10 | Wider screens and Reduce Motion | Trigger an alert in a wide window; then on a phone with Reduce Motion on, trigger one and tap it | Wide: the alert sits centred over the app's column, narrower than the column, not stretched across the window. Reduce Motion: it fades in and out instead of sliding, and the screen jumps straight to the row |
| U-11 | Switched off | Switch **Daily Budget Alerts** off and repeat U-02 and U-03 | No alerts, and nothing else about saving changes |
| U-12 | The alert's bar fills | With **Daily Budget Alerts** on: (1) save an expense that takes a category to 75% or more of today's budget; (2) save one that takes it over; (3) save a category's first expense of the day at 75% or more of its daily budget | (1) Just after the card slides in, its bar grows from where it was before the save, and the ring fills with it. (2) The bar fills to the end in its within-budget colour, then turns amber. (3) The card's bar and ring fill from empty. Each time, the Log screen's bar behind does the same. With Reduce Motion on, neither moves |
| U-13 | The alert's bar: the monthly budget | With **Daily Budget Alerts** on, save an expense that takes a category within today's budget over its monthly budget | The card reads "…is over this month's budget"; its bar fills to the end, then turns red. The Log screen's bar behind does the same |
| U-14 | The alert's bar shrinks | With **Daily Budget Alerts** on: (1) within today's budget, lower an expense so its category is still at 75% or more of it; (2) over today's budget, lower one so its category is back within it, at 75% or more; (3) delete an expense, leaving its category at 75% or more | (1) The card shows, and its bar and ring shrink from where they were. (2) Its bar turns from amber to the within-budget colour, then shrinks, and the ring shrinks with it. (3) No card shows. In (1) and (2) the Log screen's bar behind does the same |
| U-15 | After Undo | With **Daily Budget Alerts** on and a category over today's budget, delete one of today's `[TEST]` expenses in it, then tap **Undo** | No alert after the delete. After Undo, the expense is back and "**… is over today's budget**" shows, with the same figures as before the delete |

### V. Log Screen Tabs (Experimental)

On the demo account, on a phone or in a phone-width window, with **Log Screen Tabs** switched on (Settings → Experimental features) and a few `[TEST]` expenses dated today in different categories. Drawing 9.6 on Application Screens shows the two tabs.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| V-01 | The switch | Open Settings → Experimental features | **Log Screen Tabs** ("Show today's expenses and categories under separate tabs.") is listed after Daily Budget Alerts and before the themes, off. Switching it on takes effect at once; the Settings row counts it as on |
| V-02 | The two tabs | Open **Log**; tap **By category**; tap **Expenses** | Two tabs show below Spent today. **Expenses** lists today's expenses; **By category** lists each category's total for today. Only one list shows at a time, with no TODAY or TODAY BY CATEGORY heading |
| V-03 | The tabs stay in place | Log enough expenses that the list is longer than the screen; scroll down; tap the other tab | The tabs stay in view while the list scrolls. The other list starts at its top |
| V-04 | The last tab is remembered | Tap **By category**; go to History and back to Log; then close the app and open it again. Repeat with **Expenses** | Each time, Log shows the tab tapped last |
| V-05 | Saving and editing | On **Expenses**, log an expense; tap **By category**; go back to **Expenses** and open it, change its amount, **Save** | The new expense is at the top of Expenses, and its category's total includes it. After the edit, both tabs show the new amount |
| V-06 | From a Daily Budget Alert | Switch **Daily Budget Alerts** on too. On **Expenses**, save an expense that takes a category over today's budget, and tap the alert. Then close the app and open it again | The alert opens **By category** at that category's row, which flashes softly. After reopening, Log shows **Expenses** |
| V-07 | Nothing logged, and other currencies | With nothing logged today, open Log; then log one expense in another currency only, and tap **By category** | First, no tabs: just "Nothing logged yet today." Then the tabs show; **Expenses** lists the expense, and **By category** says "Nothing spent in SGD today." in plain text, with no box round it, in every theme |
| V-08 | Wider windows | Select By category, widen from phone width to tablet width and a wide window, switch to Expenses and narrow again | The selected tab stays selected during resizing. Only its list shows. The tabs and list line up with both edges of the expense box |
| V-09 | Themes and switched off | Try both tabs with each theme at phone width and in a wide window. With Redmond selected, switch Redmond Theme off. Then switch Log Screen Tabs off | In the other themes, the tabs match Summary’s month switch. In Redmond, a clear gap separates the tabs from Spent today. Switching Redmond Theme off restores the selected Appearance's styling. With Log Screen Tabs off, both lists have headings and appear stacked on phones and side by side in wide windows |
| V-10 | Warning notes fade once **[Developer]** | With Log Screen Tabs on and Daily Budget Alerts off, on **Expenses** save `[TEST]` expenses that take one category over today's budget and another over its monthly budget. Switch to **By category**, then to **Expenses** and back several times, including once before the fade finishes. Repeat in Light, Dark and with each experimental theme on. Turn Log Screen Tabs off and trigger a warning again | Each warning note fades in on its first view under **By category**. Later tab switches, including one during the fade, don't replay it. A new crossing after spending returns within budget fades once. With tabs off, the note fades once on the visible list. Bars and amounts remain correct in every theme |

---

### W. Expanded Category Details (Experimental)

On the demo account, at tablet width or in a wide window, with **Expanded Category Details** switched on (Settings → Experimental features). Use `[TEST]` expenses on many days of this month in a category with a budget.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| W-01 | The switch | Open Settings → Experimental features | **Expanded Category Details** ("Open a category's chart and figures in a larger view.") is listed after Log Screen Tabs and before the themes, off. Switching it on takes effect at once; the Settings row counts it as on |
| W-02 | The button | On Summary, open a budgeted category | **Expand** shows at the right of the **Daily figures** line. A category without a budget, and last month, have no button |
| W-03 | The large card | Tap **Expand** at tablet width held upright, held sideways, and in a wide window | A card in the middle of the screen shows the category, month and year, "Spent so far" with the number of expenses written out (such as "· 7 expenses", or "· 1 expense" for a single one), the amount of the budget, the bar and pace note, a large chart with labels that read comfortably, and Daily figures. Held upright the chart is above the figures; sideways and in a wide window they are side by side. Nothing is cut off |
| W-04 | Scrolling the figures | With more days than fit, scroll Daily figures | Only the figures scroll. The chart and the column headings stay in view, and the page behind doesn't move. The headings have the same background as the rest of the card, with no band behind them, in each theme, and line up with their columns |
| W-05 | The chart | Point at or touch the chart, and use the arrow keys on it | The same day details as on Summary show |
| W-06 | A day's expenses | Tap a day in the large card; close its card with **Close**, again by tapping outside, and again with **Escape** | The day's card opens on top. Each way closes only it, leaving the large card open |
| W-07 | Closing | Note whether **Daily figures** is open on Summary, open the large card, and close it with **Close**, by tapping outside, and with **Escape** | It closes each time. The category is still open, and Daily figures is as it was |
| W-08 | Keyboard | With a keyboard, move to **Expand** and press Enter; press **Tab** repeatedly; press **Escape** | Focus moves into the card and stays among its controls (or the browser's own bar), never the page behind. After Escape it is back on **Expand** |
| W-09 | A smaller window | With the card open, narrow the window to phone width, or turn a tablet or phone so it no longer fits; then widen it again | The card closes and Summary shows with the category still open. It doesn't reopen |
| W-10 | Phones | With the switch on, open a budgeted category on a phone, upright and sideways | No **Expand** button; Summary looks and works as usual |
| W-11 | Themes | Open the large card with each theme, in Light and Dark, and with Reduce Motion on | It looks like the theme's other cards, with every label readable. With Reduce Motion it only fades |
| W-12 | Switched off | Switch it off and open a category on Summary | No **Expand** button. The category, chart and Daily figures look and work as in Section J |
| W-13 | Always-visible scroll bars, Safari | On a Mac, set System Settings → Appearance → **Show scroll bars** to **Always**. In Safari, in a wide window, open the large card for a category with a few days of spending, one with more days than fit and one with a day of 10,000.00 or more, with no theme and with each theme | Every column heading shows in full, **Expected** included, and lines up with its figures. There is no sideways scroll bar; one for scrolling up and down shows only when there are more days than fit |

---

### X. Interactive Spending Breakdown (Experimental)

On the demo account with **Interactive Spending Breakdown** switched on (Settings → Experimental features). Use `[TEST]` expenses in more than six categories this month and in some last month, with at least three in one category and two or more in one of the small categories.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| X-01 | The switch | Open Settings → Experimental features | **Interactive Spending Breakdown** ("Tap the spending chart for category details and largest expenses.") is listed after Expanded Category Details and before the themes, off. Switching it on takes effect at once; the Settings row counts it as on |
| X-02 | The doughnut | On Summary, look under **Share of spend** | A ring chart with the month's total in its centre, and under it one entry per slice with colour, name, amount (no currency sign) and percentage. There are up to six, the last being "Everything else (n)" when there are more than six categories. The amounts add up to the total |
| X-03 | Selecting | Tap a slice; tap another category's entry; tap that entry again; select one and press **Escape** | The chosen slice grows and the others fade, its entry opens under itself, shaded like an open category, with its arrow turned, and the centre shows its name, amount and share of the month. Only one is open at a time. In every entry, open or shut, the percentage looks like the name and amount beside it. A second tap, or Escape, shuts it |
| X-04 | Details | Select a category; check its figures against History for that month | Expenses, average, largest, days with spending (of the days so far this month) and up to three largest expenses, largest first with weekday and date, amount and share, all match. The first four sit two by two, each centred in its half, at phone width and in a wide window. A category with one expense lists one |
| X-05 | Future date | Save a `[TEST]` expense dated later this month in the selected category | It counts in the total and Expenses; Days with spending doesn't count it |
| X-06 | Everything else | Select "Everything else"; tap **Explore constituent categories** | The details cover the whole group, naming the category of each large expense. Exploring shows a ring of just those categories, the group's total and share of the month in the centre, percentages of the group and the note that says so. The amounts add up to the group's total |
| X-07 | Inside the group and back | Select a category inside; then tap **All spending** | Its centre shows its share of the group and of the month, and its details open under its entry. **All spending** is centred below the list, and returns to the whole month with "Everything else" open |
| X-08 | Last month | Switch to last month with something selected | Nothing is selected, and the chart, list and total are last month's. Days with spending is of the whole month |
| X-09 | Offline | Without opening History first, go offline and switch to last month | The card says it couldn't load your expenses (or that you're offline), not an empty chart; back online it loads |
| X-10 | Sizes | Look at phone width, tablet width (upright and sideways) and in a wide window, with long category names | Chart, list and details read clearly with nothing cut off. The details are under the chosen entry; on the wider sizes the card stays beside the categories |
| X-11 | Keyboard and screen reader | Move through the card with **Tab** and press Enter on entries, Explore and All spending; try VoiceOver | Each can be reached and shows where focus is; a chosen entry is announced as expanded and the centre's words are read. A shut entry's details can't be reached. Exploring puts focus on the first category, returning puts it on "Everything else" |
| X-12 | Themes | Look at the card with each theme, in Light and Dark, and with Reduce Motion on | It suits the theme, everything is readable and the choice is clear. **Explore constituent categories** is a small centred button, easy to tap, with its words uncut. With no theme it is solid, like **CSV**: dark in Light, near-white in Dark. With Glass Theme it is blue, like **CSV**. With Reduce Motion the change is immediate |
| X-13 **[Phone]** | Touch | On a phone, tap slices and entries | Each tap opens or shuts the one tapped. After a slice the page stays where it is, with the chart in view, and the entry is open below. After an entry the page moves smoothly, and the opened entry is in view, never under the heading at the top |
| X-14 | Switched off | Switch it off and look at Summary, this month and last | The pie chart and its list, as in H-08 |
| X-15 | Movement and bars | Select a category, then another lower down, then clear it, in the classic look and a theme with its own bars (such as Redmond or Mono) | Details slide open and shut as a category does, one shutting as the next opens, and the bars fill in the theme's own bar style. With Reduce Motion nothing slides or fills |

### Y. Hiding the Headline Totals

On the demo account, with `[TEST]` expenses this month and last month, and categories with budgets. To start afresh, clear the browser's saved data for the app.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| Y-01 | First use | With nothing saved, open Summary, then Settings → **Categories & budgets** | Both totals show, each with an open eye just after it. **Add category** is on the right of the budget total |
| Y-02 | Hide and show spending | On Summary, tap the eye; tap it again | The total becomes "$ ••••••" with a struck-through eye; the second tap shows the total again. Category rows, chart and **CSV** are unaffected |
| Y-03 | Both months, one setting | Hide the total, then switch to last month and back; go to Log and return | It stays hidden on both months and after returning |
| Y-04 | Hide and show the budget | Hide the budget total; look at the category list; tap **Add category**, then **Cancel** | "$ ••••••" (the currency code instead of "$" if your default isn't a dollar currency). Each category's budget still shows, and the card opens as usual |
| Y-05 | Independent | Hide one total only, then check the other screen | The other total still shows. Repeat the other way round |
| Y-06 | Changes while hidden | With both hidden, log and delete a `[TEST]` expense with Undo, and change a `zz-test-` category's budget, retire and restore it; then show both | Both stay hidden throughout, and show the up-to-date totals when tapped |
| Y-07 | Reload and relaunch | For each of the four hidden/shown pairs, reload the page, then close the browser and open it again | Each total comes back as it was left, and Appearance is unchanged |
| Y-08 | Sign out and in | Hide both, sign out, sign in again | Both are still hidden |
| Y-09 | Nothing shows while loading **[Developer]** | With both hidden, slow the connection down, reload, and go straight to Summary, then Categories & budgets | The real totals never appear, even for a moment |
| Y-10 | Screen reader and keyboard | Reach each eye with **Tab** and press Enter; try VoiceOver with the total hidden | Focus shows clearly; the button is named "Show…" or "Hide…" for its total, and a hidden total is read as "Amount hidden", never the figure |
| Y-11 | Doughnut centre | With **Interactive Spending Breakdown** on, hide the total; look at the ring's centre, tap a slice, tap it again; then show the total | The centre hides the month's total too. A chosen slice still shows its category's amount |
| Y-12 | Two tabs | Open the app in two tabs, both on Summary; hide the total in one | The other hides it too, without reloading |
| Y-13 | Damaged or blocked storage **[Developer]** | Set `hercules-hide-spending` to other text and reload; then block the site's storage | The total is hidden, the eye still shows it, and nothing breaks |
| Y-14 | Sizes and looks | With large `[TEST]` amounts and everyday ones, look at both screens at phone width (including a very small phone), tablet width and a wide window, in Light and Dark and with each theme; tap each eye | Nothing overlaps, is cut off or scrolls sideways. A button without room moves to the next line, and doesn't move when the eye is tapped. The eyes are easy to see |
| Y-15 | Nothing extra sent **[Developer]** | With the Network panel open, tap each eye | No requests |
| Y-16 **[Phone]** | On the phone | In Safari and in the home-screen app, hide both, close the app fully and open it again | Each comes back hidden where it was hidden. Safari and the home-screen app are set separately |
| Y-17 | Matching headings | Look at Summary, then Settings → **Categories & budgets**, with every theme off; then again with **Mono Theme** on, and switch it off afterwards | The two totals and their labels look the same size, and **CSV** and **Add category** look like a matching pair that reads clearly. In the Mono Theme both buttons are outlined |

---

### Z. Parse Without AI (Experimental)

On the demo account, with the starting categories, **Parse Without AI** switched on, and `[TEST]` expenses saved for merchants `[TEST] Ya Kun` (Food & Dining) and `[TEST] Guardian` (Health & Medical).

| ID | Test | Steps | Expected result |
|---|---|---|---|
| Z-01 | The switch | Open Settings → **Experimental features** | **Parse Without AI**, "Read notes without AI. Check the details before saving.", under **Steadier Parsing**, off until switched on |
| Z-02 | A saved merchant | Parse `[test] ya kun 6.80` | Amount 6.80, merchant **[TEST] Ya Kun**, category **Food & Dining**, today's date |
| Z-03 | Nothing to go on | Parse `haircut 18` | Amount 18.00, merchant blank, category **Other** |
| Z-04 | Everyday words and dates | Parse `taxi 18 yesterday`, then `lunch at Saizeriya 12 last Friday` | Transport, yesterday's date; then Food & Dining, merchant Saizeriya, the last Friday's date |
| Z-05 | Currency | Parse `pad thai 120 baht`, then `coffee usd 5.50` | THB 120.00; USD 5.50 |
| Z-06 | Several prices and counts | Parse `coffee 4.20 and lunch 8.50`, then `2 coffees 9` | 12.70; then 9.00 |
| Z-07 | Two categories | Parse `taxi to lunch 12` | Category **Other** |
| Z-08 | No amount | Parse `lunch with Sam`, then tap **Save expense** | The amount is blank, and the card asks for an amount |
| Z-09 | No AI, no limit **[Developer]** | With the server's AI key removed, parse a note | The review card opens as usual, and no parse is added to the day's count |
| Z-10 | Other switches | Switch on **Intelligent Merchant Selection** and **Steadier Parsing** too, and parse `haircut 18` | The same result as Z-03 |
| Z-11 | Switched off | Switch **Parse Without AI** off and parse `lunch at Ya Kun for $4.50` | Parse reads the note with AI, as in Section B |
| Z-12 | Part of a saved name | Save a `[TEST]` expense for merchant `Zebra Grocer`, then parse `zebra 12` and `zeb 12` | Merchant **Zebra Grocer** with its category; then merchant blank |
| Z-13 | A date after "at" | Parse `lunch at yesterday 5` | The review card opens with yesterday's date and a blank merchant |
| Z-14 | Shared word | Save two `[TEST]` expenses for `Zebra Grocer` and one for `Zebra Grocer Finest`, then parse `zebra 12` and `finest 12` | Merchant **Zebra Grocer**, the one used most; then **Zebra Grocer Finest** |

## 6. After Every Deploy (Live App)

A quick check on the live app after each deploy. Use your own account, and remove anything you add.

| ID | Test | Steps | Expected result |
|---|---|---|---|
| S-01 | Sign in | Open the live app and sign in with Google | The Log screen opens |
| S-02 | Each tab opens | Open **Log**, **History**, **Summary** and **Settings**, then Settings → **Categories & budgets** | Each screen loads with your data, and Categories & budgets lists your categories |
| S-03 | Log and remove a test expense | On Log, parse `[TEST] coffee 1.00` → **Save expense**. Open it under Today → **Delete** → confirm | After saving, the expense appears under Today. After deleting, it disappears and the totals return to what they were |
| S-04 | Summary figures | Open **Summary** on this month | The total and pace notes look right for your spending |
| S-05 | Signed-out data check | In a private browser window, open `/api/expenses?month=` with this month (for example `2026-11`) on the live address | `{"error":"Not signed in"}` |
| S-06 | User guide, application screens, expense flow and source code | Open https://lionellam.github.io/hercules/, then each of its four cards. On the user guide, Application Screens and Expense flow pages, tap **← Hercules home** at the top | The home page loads with its four cards two by two (one column on a phone); they open the user guide (`userguide.html`), Application Screens (`screens.html`), Expense flow (`flow.html`) and the repository on GitHub. From each of those three pages, **← Hercules home** returns to the home page |
| S-07 | Version | Settings → look at the bottom, above the tab bar | After a release, the version matches the newest entry in `CHANGELOG.md`, the short code matches the latest commit, and "Last updated" is the time of this deploy |
| S-08 | CSV download | Summary → **CSV** on this month; open the file. In the iPhone home-screen app, the share sheet opens instead: choose **Save to Files**, then open the file | The file downloads (or saves to Files), and its Amount column, counting only rows in the default currency, adds up to this month's total on Summary |
| S-09 | Security headers **[Developer]** | On the live address, check the response headers as in A-11 (or `curl -sI` the address) | The four headers from A-11 are there, as well as `Strict-Transport-Security` |
| S-10 | Light and dark on the GitHub Pages | Open https://lionellam.github.io/hercules/ and choose **Dark** with the switch at the top right. Open each card, reload one page, then choose **Light** on any page and go back to the home page. On Application Screens, pick a theme from **App theme** | Every page has the same **Light / Dark** switch at the top right, on the row with **← Hercules home** (alone on the home page). The first time, it matches the device's setting. Dark stays on as you move between pages and after the reload; choosing Light on any page carries to the others. **App theme** changes the regular drawings independently of the page’s Light and Dark choice |
| S-11 | Documents-only push | After the next push that changes only documents (nothing under `web/`), including one more than 10 commits after the last app change, look at the commit's Vercel check on GitHub, then Settings → the bottom | Vercel reports the build as skipped (ignored build step), not deployed. Settings still shows the same version, short code and "Last updated" as before the push |
| S-12 | White screenshot view on Application Screens | On a computer, open https://lionellam.github.io/hercules/screens.html, hover over a drawing and click the expand button at its top right. Wait 2 seconds without moving the mouse, then move it; press → and ←, then Esc. Choose **Classic · Dark** from **App theme** and open a regular drawing again | The phone opens alone on a pure white background, as large as the window allows, with no caption or shadow. After 2 seconds the ×, the arrows, the screen number and the pointer fade out, and come back when the mouse moves. → and ← step to the next and previous screens, each the same size as the last; Esc closes, back where you were. With **Classic · Dark** selected, the phone is dark on white |
| S-13 | App icon on the phone | After a release that changes the icon: remove Hercules from the phone's home screen and add it again, as in N-01 (a phone keeps the icon Hercules was added with) | The home screen shows the ship icon; signing out shows the ship picture on the sign-in screen |
| S-14 | White screenshot view on a phone **[Phone]** | On a phone, open Application Screens and tap a drawing's expand button; use the arrows; close it | The expand button shows without hovering; the drawing opens alone on white, with the arrows below it, not over it, and they step through the screens |
| S-15 | Controls stay in view on Application Screens | Open https://lionellam.github.io/hercules/screens.html in a wide window and scroll to the bottom; click a section under **Contents**. Then make the window phone width, scroll down, change **App theme** and **Captions**, and pick a section from **Jump to a section** | In the wide window a sidebar with the **App theme** dropdown, the **Captions** switch and the section names stays in view, and marks the section being read. At phone width the dropdown, switch and menu stay at the top, without covering a section's heading after a jump. Nothing is cut off |
| S-16 | App theme dropdown on Application Screens | Open Application Screens. Use the **App theme** dropdown with the keyboard in a wide window and by touch at phone width. Try every choice and open a regular drawing and a named theme example in the white view | The dropdown starts on **Classic · Light** and lists ten choices. Regular drawings take on the selected look in the gallery and on white, reading clearly, with the same panels or boxes as the app in that theme. The sign-in drawings (1.1, 1.2) stay Classic, turning light or dark with a light or dark choice and staying as they were for **Glossy** and **Mono**. The loading screen (9.4) stays white. Drawings 9.9–9.13 keep their own looks in both views. The selected theme is visible in the control and the page’s Light and Dark setting stays in place |

The test expense from S-03 stays in the database as a deleted record. That's harmless, but it can be removed by Lionel if wanted.

---

## 7. Results Record

Copy this table for each run.

```
Date:            Tester:
App:             Local / Live (version or commit: ________)
Device/browser:

| ID   | Result (Pass / Fail / Not run) | Notes |
|------|--------------------------------|-------|
| A-01 |                                |       |
| ...  |                                |       |
```
