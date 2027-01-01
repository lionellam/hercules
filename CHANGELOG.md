# Changelog

What's new in each version of the Hercules web app, newest first. The version shows at the bottom of **Settings** in the app.

Versions follow [semantic versioning](https://semver.org): **major** for a change in how the app fundamentally works, **minor** for a new feature, **patch** for a fix or small tweak. Updates to documents alone don't change the version. See Architecture decision 34.

---

## 1.37.0 — 1 January 2027

**Changed**

- **Appearance** now has its own page in **Settings**, with **System**, **Light** or **Dark** and all the themes, each shown as a picture. Tap a picture to use it.
- The Glossy, Glass, Mono, Redmond and Brushed Metal themes are no longer experimental. If you had one on, it stays on.
- Glossy is always light and Mono always dark, so the light and dark buttons are greyed out while one of them is chosen.

---

## 1.36.0 — 29 December 2026

**Removed**

- **Parse Without AI** has gone from Experimental features. **Parse** reads your notes with AI. If you had the switch on, your next note goes to AI.

---

## 1.35.2 — 28 December 2026

**Changed**

- **Parse Without AI:** when several saved shops share a word, such as "ntuc" in NTUC FairPrice and NTUC FairPrice Finest, it now picks the one you've used most. Before, it left the merchant blank.

---

## 1.35.1 — 28 December 2026

**Changed**

- **Parse Without AI** now recognises a saved shop from part of its name, such as "ntuc" for NTUC FairPrice, when the word points to one shop only.

**Fixed**

- With **Parse Without AI** on, a note with a date straight after "at", such as "lunch at yesterday 5", no longer makes Parse fail.

---

## 1.35.0 — 28 December 2026

**New**

- **Parse Without AI** (Experimental features): **Parse** reads your note with the app's own rules, and nothing is sent to AI. It's less clever than AI, so check the details before saving. It learns a merchant's category from your saved expenses; what it can't tell is left blank or filed under **Other**.

---

## 1.34.0 — 28 December 2026

**New**

- **Up to date when you come back.** Return to Hercules (select its tab, click its window or unlock your phone) and it fetches your latest expenses, including any changed on another device. You no longer need to switch screens.

---

## 1.33.5 — 28 December 2026

**Fixed**

- On a phone, tapping **Go** after pasting a note now parses it. Before, it could start a new line instead, when the keyboard had switched Shift on by itself.

---

## 1.33.4 — 27 December 2026

**Changed**

- A new description under **Steadier Parsing** in Experimental features: "Improve expense note parsing performance and accuracy."

---

## 1.33.3 — 27 December 2026

**Changed**

- In the large card (Expanded Category Details), the number of expenses is now written out, as in "Spent so far · 7 expenses", with more space under the heading.

---

## 1.33.2 — 27 December 2026

**Changed**

- In the Interactive Spending Breakdown, **Explore constituent categories** is a smaller, centred button.

---

## 1.33.1 — 26 December 2026

**Changed**

- On **Summary** and **Categories & budgets**, the two totals are now the same size, and so are the **CSV** and **Add category** buttons beside them.
- **Monthly budget total** shows "$" for dollar currencies, as **Summary** does.
- In the **Mono Theme**, **Add category** is outlined, like **CSV**.

---

## 1.33.0 — 26 December 2026

**New**

- Hide the month's total on **Summary**, or the **Monthly budget total** on **Categories & budgets**, with the eye beside it. Each is set on its own and remembered on the device. With **Interactive Spending Breakdown** on, the chart's centre hides the month's total too.

**Changed**

- On **Categories & budgets**, the budget total is now on the left and **Add category** on the right.
- On narrow phones, **CSV** and **Add category** move to the next line when there isn't room beside the total.

---

## 1.32.2 — 24 December 2026

**Changed (experimental Brushed Metal Theme)**

- In dark, cards and pop-ups are now lighter than the background, as they are in light, and the background is a little darker.

**Fixed**

- A faint straight line could show across large cards and wide windows, where the brushed texture didn't join up.

---

## 1.32.1 — 24 December 2026

**Fixed**

- In **Interactive Spending Breakdown**, each category's percentage now looks like the name and amount beside it.
- The four figures in a category's details now sit two by two, centred, on every screen size. On some widths one could drop to a row of its own.

---

## 1.32.0 — 24 December 2026

**New (experimental)**

- **Steadier Parsing**, in Settings → Experimental features, off until you switch it on for a device. Entries with dates like "last Friday" are read in about the same time as any other, instead of sometimes taking two or three seconds. While it's on:
  - "On Saturday" is always the last Saturday, never the coming one.
  - Dates with slashes are read as day/month, so "05/12" is 5 December.
  - Several items with their own prices, such as "coffee 4.20 and lunch 8.50", become one expense for the total, with the items in the remarks. If the prices are in different currencies, the amount is left blank for you to fill in.

---

## 1.31.8 — 23 December 2026

**Fixes**

- **Parse** no longer fails when Claude returns one of your categories in different capitals: your own spelling is used. If the category matches none of yours, the review card opens with "Other", for you to change.

---

## 1.31.7 — 23 December 2026

**Fixes**

- **Interactive Spending Breakdown** (experimental) with the Glass Theme: the glow around **Explore constituent categories** is no longer cut off in straight edges at its sides.

---

## 1.31.6 — 23 December 2026

**Changes**

- **Interactive Spending Breakdown** (experimental): tapping a slice of the chart no longer moves the page down to the category's details. They still open in the list below.

---

## 1.31.5 — 23 December 2026

**Fixes**

- History's date filter on a computer: clicking anywhere in the date field now opens the calendar (in Edge and Chrome only the icon did), and **Choose a date** no longer lies over the date in Safari.

---

## 1.31.4 — 22 December 2026

**Fixes**

- **Interactive Spending Breakdown** (experimental): with no theme, **Explore constituent categories** is now a solid button, like **Parse** and **CSV**. It was hard to see as a button.

---

## 1.31.3 — 22 December 2026

**Fixes**

- **Expanded Category Details** (experimental): in Safari on a Mac with a mouse plugged in, the **Expected** column is no longer cut off, the headings line up with their figures, and the table doesn't scroll sideways.

**Changes**

- **Interactive Spending Breakdown** (experimental): with the Glass Theme on, **Explore constituent categories** is blue, like **Parse** and **CSV**.

---

## 1.31.2 — 22 December 2026

**Changes**

- **Interactive Spending Breakdown** (experimental): tap a category in the list and its details now open right under it, like the categories on Summary.

---

## 1.31.1 — 22 December 2026

**Changes**

- **Interactive Spending Breakdown** (experimental) now looks more like the rest of the app: its bars follow your theme, amounts in lists have no currency sign, the details slide open, and **All spending** sits below the list of categories.

---

## 1.31.0 — 22 December 2026

**New**

- **Interactive Spending Breakdown** (experimental, Settings → Experimental features): the pie chart on Summary becomes a doughnut you can tap. Choose a category, on the chart or in its list, to see how many expenses it has, the average and largest, the days you spent, and its three largest expenses. You can also open **Everything else** to see the categories inside it.

---

## 1.30.2 — 22 December 2026

**Changes**

- The card of a day's expenses, opened from **Daily figures** on Summary, now shows the year in its heading, and so does the large card in **Expanded Category Details** (experimental).

---

## 1.30.1 — 22 December 2026

**Fixes**

- In **Expanded Category Details** (experimental), the column headings of Daily figures no longer sit on a band of a different colour. They now match the rest of the card in every theme.

---

## 1.30.0 — 22 December 2026

**New**

- **Expanded Category Details** (experimental: Settings → Experimental features, off until you switch it on). On a tablet or computer, open a category on **Summary** and tap **Expand** to see it in a large card: a bigger chart, with Daily figures always showing and scrolling beside or below it. Phones are unchanged.

---

## 1.29.5 — 22 December 2026

**Improved**

- The example in the empty box on **Log** changes each time you open the app. There are 12, showing different ways to type an expense, such as another currency or a past date.

---

## 1.29.4 — 21 December 2026

**Changed**

- In the Glass Theme in dark, the tab bar no longer has a brighter top edge: its edge is the same as the other floating panels', as in light. It keeps the deeper shadow from 1.29.2.

---

## 1.29.3 — 21 December 2026

**Improved**

- In the Glass Theme in dark, the tab bar's bright top edge is softer, so it sits more quietly, as it does in light. Its shadow is unchanged.

---

## 1.29.2 — 21 December 2026

**Improved**

- In the Glass Theme, the tab bar at the bottom has a deeper shadow, so it floats more clearly over the screen. In dark, its top edge is a little brighter too, so it stands out against the dark page.

---

## 1.29.1 — 20 December 2026

**Improved**

- On History, the date field under **Filters** says **Choose a date** when it's empty, instead of being blank on an iPhone, and has a calendar icon like the one on the edit card. Its button is now called **Filter**.

**Fixed**

- The shadow around that button is no longer cut off.

---

## 1.29.0 — 20 December 2026

**Changed**

- On History, the date filter has moved into a **Filters** row below the search field. Tap it to open the date field, choose a date and tap **Show**. The list slides down to make room, so nothing is covered.
- The chosen date shows in the search field as just the date, leaving more room to type.

---

## 1.28.1 — 20 December 2026

**Improved**

- On History, **Filter by date**, its date card and the date shown in the search field now match each theme. In the classic theme they are black, white and grey instead of green.

---

## 1.28.0 — 20 December 2026

**Added**

- On History, tap the search field, tap **Filter by date**, choose a date and tap **Show** to jump straight to that day. Type words to narrow its expenses, or tap **×** to see the full month.

---

## 1.27.6 — 20 December 2026

**Improved**

- On Summary, a category that is partly behind the header when you tap it now eases into view instead of jumping.

---

## 1.27.5 — 20 December 2026

**Improved**

- When you switch categories on Summary, the next category eases into place below the header as the previous chart closes.

---

## 1.27.4 — 20 December 2026

**Fixed**

- On Summary, switching categories keeps the newly opened chart and its category heading clear of the top pane, even when Daily figures was open above it.

---

## 1.27.3 — 20 December 2026

**Improved**

- In **Summary → Daily figures**, a short hint and underlined dates show that you can open any row to see the day’s expenses for that category.

---

## 1.27.2 — 20 December 2026

**Changed**

- Tapping a day under **Daily figures** now lights it up only for a moment, as its card opens. It no longer stays shaded until the card closes.

---

## 1.27.1 — 20 December 2026

**Fixed**

- On phones, the days under **Daily figures** no longer light up as you scroll past them. A day is shaded only when you tap it, while its card is open.

**Changed**

- The small arrow at the end of each day is gone. Tap anywhere on a day to see its expenses, as before.

---

## 1.27.0 — 20 December 2026

**Added**

- On Summary, tap a day under **Daily figures** to see what you spent in that category on that date: each expense and the total, in a card. The rows have a little more room, so they’re easier to tap.

---

## 1.26.4 — 19 December 2026

**Changed**

- Summary’s **Daily figures** table is back to its smaller text and closer rows, as before 1.26.2.

---

## 1.26.3 — 19 December 2026

**Fixed**

- On phones, larger amounts in Summary’s **Daily figures** no longer split across two lines. If they’re too wide for the screen, the table scrolls sideways.

---

## 1.26.2 — 19 December 2026

**Improved**

- Summary’s **Daily figures** table uses larger text and roomier rows that match the expense list under **Today by category** on Log.

---

## 1.26.1 — 19 December 2026

**Improved**

- With **Log Screen Tabs** on, daily and monthly budget warnings fade in the first time **By category** shows them. Switching tabs no longer replays the fade.

---

## 1.26.0 — 18 December 2026

**Added**

- **Categories & budgets** shows your total monthly budget beside **Add category**. It adds the budgets you’ve set for active categories and displays the total in your default currency.

---

## 1.25.2 — 18 December 2026

**Improved**

- On Summary, the **Daily figures** table's column headings are now bold, making them easier to distinguish from the daily values.

---

## 1.25.1 — 18 December 2026

**Improved**

- In the five experimental themes, an open category under **Today by category** on Log now looks like one on Summary. In the Redmond Theme, for example, it has square corners and a sunken edge.

---

## 1.25.0 — 18 December 2026

**Added**

- On Log, tap a row or bar under **Today by category** to see the merchants and amounts behind its total. One category opens at a time, with the same slide as Summary.

---

## 1.24.7 — 18 December 2026

**Fixed**
- On Summary, a category's chart is no longer cut off at the sides: the budget amount and the last day of the month show in full.
- Tapping a category twice very quickly no longer leaves it highlighted with its chart closed.

---

## 1.24.6 — 18 December 2026

**Improved**
- On Summary, the **Daily figures** table now slides open and closed beneath its steady label, with reduced motion respected.

---

## 1.24.5 — 18 December 2026

**Improved**
- On Summary, the category name, amount, budget bar and pace note now ease into place as the chart opens and return smoothly when it closes.

---

## 1.24.4 — 18 December 2026

**Changed**
- Summary's budgeted-category charts now slide open and closed, with reduced motion respected. After a chart has fully closed, **Daily figures** starts closed when you open it again.

---

## 1.24.3 — 18 December 2026

**Fixed**
- When your categories can't be loaded, Categories & budgets now says so, with a **Try again** button, instead of showing "Loading…" for good.

---

## 1.24.2 — 18 December 2026

**Fixed**
- When your expenses can't be loaded, Log, History and Summary now say "Couldn't load your expenses", with a **Try again** button, instead of looking as if you had none. Totals show a dash rather than $0.00.
- If you're offline, the message says so, and your expenses load by themselves once you're back online.

---

## 1.24.1 — 18 December 2026

**Changed**
- Redmond Theme: the Log Screen Tabs now have a little more space below **Spent today** when both Redmond Theme and Log Screen Tabs are on.

---

## 1.24.0 — 17 December 2026

**Changed**
- Turn on Log Screen Tabs to switch between Expenses and By category on tablets and computers too. Both views use the full width of the expense box.

---

## 1.23.1 — 16 December 2026

**Changed**
- Log Screen Tabs: "Nothing spent in SGD today." on the **By category** tab is now plain text in every theme, without a box round it, like "Nothing logged yet today."

---

## 1.23.0 — 16 December 2026

**Added**
- **Log Screen Tabs**, in Settings → Experimental features. When it's on, the Log screen on a phone shows today's expenses or today by category under two tabs, **Expenses** and **By category**, and opens on the last one you used.

---

## 1.22.6 — 16 December 2026

**Changed**
- When you delete an expense or lower its amount, and its category is within today's budget afterwards, its bar under **Today by category** shrinks smoothly to its new length. An amber or red bar returns to its usual colour first. The bar and ring in a **Daily Budget Alerts** alert do the same.

---

## 1.22.5 — 16 December 2026

**Changed**
- **Delete this expense?** shows the amount with its currency, such as "$12.50" or "USD 12.50".
- The message at the parse limit says what the limit is: 100 parses in 24 hours.

**Fixed**
- The retire confirmation names the page where a category can be restored: Categories & budgets.
- With one category left, Settings says "1 category", not "1 categories".

---

## 1.22.4 — 16 December 2026

**Behind the scenes**
- The calculations behind your figures (spending pace, today's budget, Daily Budget Alerts, dates, currencies and the CSV file) now have automated tests, run before each release.
- The code for experimental features is tidier, so features are safer to add, change or remove. Nothing looks or works differently.

---

## 1.22.3 — 15 December 2026

**Changed**
- Summary's **CSV** button is now solid, in the same colours as **Parse** and **Save**, in the classic light and dark look. The experimental themes keep their own CSV buttons.

---

## 1.22.2 — 15 December 2026

**Changed (experimental)**
- **Glass Theme:** every card has the same soft shadow all round as History's days, in light and dark: Log's Today and Today by category, Summary's cards, Settings, Categories & budgets, and the Currency and Experimental features lists. In dark the cards had no shadow before.

---

## 1.22.1 — 15 December 2026

**Changed (experimental)**
- **Glass Theme:** in light, the chosen option in Appearance and Summary's months looks centred on its track: its shadow stays close under it.

---

## 1.22.0 — 14 December 2026

**New**
- **Over pace in amber:** on Summary, a category that's over pace shows its bar, a warning mark and the words "… over pace" in amber, the same amber as Log's "Daily budget exceeded". Its chart is amber too. The amount left stays grey. Over budget is still red. This works in every theme.

**Changed**
- **Glossy Theme:** Summary's **CSV** button is blue, like **Parse** and **Save**.

---

## 1.21.1 — 14 December 2026

**Fixed**
- **Brushed Metal Theme:** in a wide window, the current tab's spun-metal rings no longer break into a wavy pattern. The rings are now round, with soft edges, and stay smooth at every width.

---

## 1.21.0 — 14 December 2026

**New**
- **Escape key:** on a computer, or a tablet with a keyboard, Escape does what tapping outside does on every card and confirmation. A card closes, or asks first if you changed something; a confirmation takes you back to where you were.

---

## 1.20.12 — 14 December 2026

**Changed (experimental)**
- **Glass Theme:** in light, the chosen option in Appearance and Summary's months is easier to see: solid white on a faint grey-blue track.

---

## 1.20.11 — 14 December 2026

**Changed (experimental)**
- **Glass Theme:** the track behind Appearance's options and Summary's months is raised from its card like a glass bar, in place of pressed in. The tab bar is unchanged.

---

## 1.20.10 — 14 December 2026

**Fixed (experimental)**
- **Brushed Metal Theme:** the tabs at the bottom no longer shift sideways when you switch tabs.

---

## 1.20.9 — 14 December 2026

**Changed (experimental)**
- **Glass Theme:** the track behind Appearance's options and Summary's months looks pressed into its card, with no outline, in light and dark.

---

## 1.20.8 — 14 December 2026

**Changed (experimental)**
- **Glass Theme:** buttons, text boxes and the tab bar have an outline that's easy to see, and buttons a small shadow, most noticeably in light. The current tab is raised like the chosen Appearance option, each History day has a soft shadow all round, and **CSV** is blue like **Parse** and **Save**.

**Fixed (experimental)**
- **Brushed Metal Theme:** on the review and edit cards, the fields sit flat, with no shadow under Remarks alone.

---

## 1.20.7 — 13 December 2026

**Changed (experimental)**
- **Brushed Metal Theme:** in dark, the edges round the plates and the cards' fields are quieter, no longer a near-white outline.

---

## 1.20.6 — 13 December 2026

**Fixed (experimental)**
- **Brushed Metal Theme:** on History, each day has the same soft shadow all round as the cards on Log, in place of a thin shadow below it.

---

## 1.20.5 — 13 December 2026

**Changed (experimental)**
- **Brushed Metal Theme:** the plates (Today, Today by category, Summary's categories, each History day and the cards' fields) have soft brush streaks like the background, in place of fine lines.

---

## 1.20.4 — 13 December 2026

**Changed (experimental)**
- **Brushed Metal Theme:** the background's brushed finish is softer and fainter, with no breaks in its pattern.

**Fixed (experimental)**
- **Brushed Metal Theme:** on History, the shadow under each day no longer shows beside the day's last expense.

---

## 1.20.3 — 13 December 2026

**Improved**
- **Experimental features:** on a phone, every row in the list is now the same height, whether its description takes one line or two.

---

## 1.20.2 — 13 December 2026

**Changed (experimental)**
- **Brushed Metal Theme:** a richer metal look. The background is lit by a soft spotlight from the top, and graphite is a deeper charcoal. Buttons are pill-shaped chrome with a streak of light, and the main ones glossy blue. The current tab is a raised pill of spun metal, and the chosen month or Appearance option a raised chrome pill. Plates have a bright rim (darker plates in Dark), budget bars glow, and screen titles look embossed.

---

## 1.20.1 — 13 December 2026

**Changed (experimental)**
- **Brushed Metal Theme:** the plates holding the lists (Today, Today by category, each History day, the Settings groups) and the fields on the review and edit cards are now solid metal, smooth with a faint grain, so the brushed background no longer shows through them.

---

## 1.20.0 — 13 December 2026

**New (experimental)**
- **Brushed Metal Theme**, a new switch in Settings → Experimental features: the app in brushed metal, with metal buttons. Brushed aluminium in Light and graphite in Dark. Raised metal plates hold the lists and groups, and lines and headings look engraved. The main buttons are anodised blue and the others plain steel. Budget bars run in milled grooves with a steel pin for the pace, and "Budget not set" sits on a small brass plate. Cards and confirmations slide up as polished metal sheets. With Daily Budget Alerts on, the alert drops in as a raised metal plate. Only the look changes, and only one theme can be on at a time.

---

## 1.19.9 — 12 December 2026

**Fixed**
- **Redmond Theme** (experimental), on iPhone: "Discard changes" no longer wraps onto two lines in its button when the app asks whether to discard your changes.

---

## 1.19.8 — 12 December 2026

**Fixed**
- In Safari on a Mac, choosing a day on the review and edit sheets now closes the date picker. Before, it stayed open until you clicked elsewhere.

---

## 1.19.7 — 12 December 2026

**Fixed**
- **Redmond Theme** (experimental), in Firefox on a computer: the calendar beside the date is now outside the Date box, in line with the pencils, as in other browsers and the other themes.

---

## 1.19.6 — 12 December 2026

**Fixed**
- In Firefox on a computer, the date on the review and edit sheets showed two calendars, Firefox's own and the app's. It now shows one.

---

## 1.19.5 — 12 December 2026

**Fixed**
- In Safari on a Mac, the date on the review and edit sheets now sits at the right, in line with the other values, as it already did on iPhone and in Chrome and Firefox. On a computer, click the date or its calendar to open the date picker; the empty space beside the date no longer does.

---

## 1.19.4 — 12 December 2026

**Fixed**
- **Redmond Theme** (experimental): on the expense card, the Category, Merchant, Date and Remarks boxes now line up and are the same length. Before, each started where its label ended, so Date was the longest. The Category box no longer has rounded corners in some browsers.

---

## 1.19.3 — 12 December 2026

**Changed**
- **Redmond Theme** (experimental), on tablets and computers: the taskbar is now as wide as the app window and lined up under it, with desktop showing on either side, which suits a full-screen window on a computer. It still sits flush along the bottom, with its buttons centred.

---

## 1.19.2 — 12 December 2026

**Fixed**
- **Redmond Theme** (experimental), on tablets and computers: scrolling a long page such as History no longer takes the window up to the top edge of the screen. A band of desktop stays above it, as with a real window.

---

## 1.19.1 — 12 December 2026

**Fixed**
- **Redmond Theme** (experimental), on tablets and computers: the taskbar now sits flush along the bottom of the window, from edge to edge, with its four buttons centred. Before, it could leave gaps below it and at the sides, with the buttons off to the left.

---

## 1.19.0 — 12 December 2026

**New (experimental)**
- **Redmond Theme**, a new switch in Settings → Experimental features: the app drawn as a late-1990s desktop program. Grey panels with raised and sunken edges, a blue title bar with a small ship on each screen, group boxes, white sunken text boxes, budget bars made of blocks, checkboxes for the switches, and the tab bar as a taskbar. Cards and confirmations open as small windows, and with Daily Budget Alerts on, the alert is a yellow balloon tip above the tab bar. Grey in Light; the period's high-contrast black in Dark. Only the look changes, and only one theme can be on at a time.

---

## 1.18.4 — 11 December 2026

**Fixed**
- Pushes that change only documents failed to deploy on Vercel once more than 10 commits had been pushed since the last app change. They're skipped again, as intended. The app itself is unchanged.

---

## 1.18.3 — 11 December 2026

**Changed**
- On the review card after Parse, **Save expense** and **Discard** have a little more space between them, the same as the buttons in a confirmation such as "Delete this expense?", so they stay clearly apart in every theme.

---

## 1.18.2 — 11 December 2026

**Changed**
- A save that takes a category from within today's budget to over its monthly budget now animates too: the bar fills to the end, then turns red, and "Monthly budget exceeded" fades in, on the Log screen and in a Daily Budget Alerts toast. From amber to red there is still no animation.

---

## 1.18.1 — 11 December 2026

**Changed**
- A category's first expense of the day now animates too: its new row under Today by category appears with an empty bar that fills up, and a Daily Budget Alerts toast for it fills from empty. Opening the app still shows the bars as they are.

---

## 1.18.0 — 11 December 2026

**Added**
- After a save, the bars under Today by category on the Log screen fill up from where they were: smoothly within today's budget, and to the end before turning amber when crossing into "Daily budget exceeded". The bar in a Daily Budget Alerts toast does the same just after the toast appears. Bars that are already over, or getting shorter, change at once, and nothing moves with Reduce Motion on.

---

## 1.17.3 — 11 December 2026

**Changed**
- Without a theme, the budget bars on Log (Today by category) and Summary have a clearer mid grey for their unfilled part, in light and dark, so it's easy to see where each budget ends. It's the same grey as on Daily Budget Alerts, and an opened category on Summary now shows it too. Glossy, Glass and Mono are unchanged.

---

## 1.17.2 — 10 December 2026

**Changed (experimental)**
- **Daily Budget Alerts:** the unfilled part of the alert's bar is a darker grey, so it's easier to see how much of today's budget is left. Today by category and the themes' bars are unchanged.

---

## 1.17.1 — 10 December 2026

**Changed (experimental)**
- **Daily Budget Alerts** now shows an alert every time you save or edit an expense in a category that's nearing or over its budget, instead of once a day for each. A new alert replaces one still showing.

---

## 1.17.0 — 10 December 2026

**New (experimental)**
- **Daily Budget Alerts**, a new experimental feature (**Settings → Experimental features**). Straight after you save or edit an expense, an alert drops in at the top of the screen when a category reaches **75% of today's budget**, goes **over today's budget** (amber), or goes **over its monthly budget** (red). It shows the category's bar from **Today by category**, and tapping it takes you to that category's row on the **Log** screen, which flashes briefly. Each alert shows at most once a day per category, and it works with every theme.

---

## 1.16.8 — 10 December 2026

**Changed**
- Behind the scenes, the experimental themes are listed in one place, so a theme can be added or removed more simply and safely. Nothing looks or works differently.

---

## 1.16.7 — 10 December 2026

**Fixed**
- **Glossy Theme** (experimental): the budget bars' shine now runs their whole length. It used to stop short of each end, leaving dull patches, most noticeable on a full bar.

**Changed**
- **Glossy Theme** (experimental): the budget bars now use the same gel colours as the buttons, with a fine edge, and both are a little deeper in tone. The notes under the bars keep their strong amber and red.

---

## 1.16.6 — 10 December 2026

**Changed**
- **Glossy Theme** (experimental): softer gel buttons. Each has a rounded shine across its top, a gentle glow towards its bottom, a fine edge and a soft shadow, with dark text that's easier to read: sky blue for main buttons and anything chosen, light grey for the rest, soft red for deleting and signing out. Switches that are on use the same blue. The budget bars keep their strong colours.

---

## 1.16.5 — 10 December 2026

**Fixed**
- **Mono Theme** and **Glass Theme** (experimental): the outline around **Appearance** in Settings was missing its bottom edge. It's now complete.

---

## 1.16.4 — 10 December 2026

**Changed**
- **Mono Theme** (experimental): on Summary, the two months look like **Appearance** in Settings: outlined, with the chosen month in solid white, in place of an underline.

---

## 1.16.3 — 10 December 2026

**Changed**
- **Mono Theme** (experimental): on Summary, the two months share the full width, each centred in its half, as in the usual look. The chosen month's white underline runs under its whole half, in line with the boxes below.

---

## 1.16.2 — 9 December 2026

**Changed**
- **Glass Theme** (experimental): the glass is more see-through, so more of the soft colours behind the app show through the cards, the top band, the tab bar and the Log box. The cards that slide up and confirmations stay as solid as before, so their forms stay easy to read.

---

## 1.16.1 — 8 December 2026

**Changed**
- **Log**: with nothing logged yet today, the screen shows just "Nothing logged yet today.", without the **TODAY** heading above it. In the **Glossy**, **Glass** and **Mono** themes it's no longer inside a panel, so it looks like the empty message on **History** and **Summary**.
- **History** and **Summary**: a month with no expenses now names the month, for example "No expenses in November.", so last month's message on **Summary** can't be read as being about this month.

---

## 1.16.0 — 7 December 2026

**Changed**
- **Mono Theme** (experimental): the small ship and **HERCULES** above each screen's heading are gone, so each screen starts with its own heading, as in the other themes.
- The sign-in screen now looks the same whatever theme is on: the usual screen, in light or dark as **Appearance** sets. The **Mono Theme** applies once you're signed in, as the **Glossy** and **Glass** themes do.

---

## 1.15.2 — 7 December 2026

**Fixed**
- **Glossy**, **Glass** and **Mono** themes (experimental): on **Summary**, in a month with no expenses, an empty panel no longer shows above "No expenses this month."

---

## 1.15.1 — 7 December 2026

**Changed**
- **Mono Theme** (experimental): the headings on **Log**, **History** and **Summary** are bold and white, the same as on **Settings**, instead of small grey labels in capitals.

---

## 1.15.0 — 7 December 2026

**Changed**
- On **Log**, today's date now sits just below the **Log an expense** heading, in the usual light and dark looks and in the **Glossy**, **Glass** and **Mono** themes.

---

## 1.14.2 — 7 December 2026

**Changed**
- **Mono Theme** (experimental): on **History**, each day's expenses are grouped in one box with a thin grey outline, with the day's heading inside at the top, as the Glossy and Glass themes group them. Searches are grouped the same way.

---

## 1.14.1 — 7 December 2026

**Fixed**
- **Glossy Theme** (experimental): the pinstripe background now shows evenly all the way down long screens, such as a full month on **History**. Before, Safari on iPads and iPhones could leave whole bands of the page without stripes. Nothing else changes.

---

## 1.14.0 — 6 December 2026

**New (experimental)**
- **Mono Theme**, a fifth experimental feature (**Settings → Experimental features**): shows the app in high-contrast white on black, in a monospaced font, with outlined boxes, segmented bars (amber over today's budget and red over the month's, as usual) and a words-only tab bar. It is dark only, whatever **Appearance** is set to, and covers the sign-in screen too, with Google's dark sign-in button. The **Share of spend** pie keeps its usual colours.
- Only one of the **Glossy**, **Glass** and **Mono** themes can be on at a time: switching one on switches the others off.

---

## 1.13.6 — 6 December 2026

**Fixed**
- On the **Log** screen, under **Today by category**, a category whose monthly budget is used up exactly (not over) now shows a full bar and "**Monthly budget used** · $0.00 left", as Summary says "Budget used". It used to show "Daily budget exceeded". Going even a cent over still shows the red "Monthly budget exceeded".

---

## 1.13.5 — 6 December 2026

**Improved**
- With the experimental **Glass Theme** on a phone, confirmations (deleting an expense, discarding changes, retiring a category, signing out, switching currency) now slide up as a glass card at the bottom of the screen, as they do without the theme, instead of stopping in the middle. On a tablet or computer they stay in the middle.

---

## 1.13.4 — 6 December 2026

**Fixed**
- On a computer that always shows scroll bars (for example a Mac set to show them always, or with a mouse plugged in), the screens and the tab bar no longer shift slightly sideways when moving between a screen that scrolls and one that doesn't. Phones, iPads and other Macs weren't affected and look the same as before.

---

## 1.13.3 — 6 December 2026

**Fixed**
- With the experimental **Glossy Theme** on a tablet or computer, the glossy band at the top of each screen and the tab bar at the bottom now span the whole window, instead of stopping at the edges of the app's centred column. The tabs stay where they were.

---

## 1.13.2 — 6 December 2026

**Fixed**
- With the experimental **Glass Theme** on a tablet or computer, the frosted band at the top of each screen now spans the whole window, instead of stopping at the edges of the app's centred column.

---

## 1.13.1 — 6 December 2026

**Improved**
- With the experimental **Glass Theme** on, the top of each screen is now a full-width frosted band across the top, as in the normal look, instead of a floating panel with a border all round. Your expenses still slide underneath it.

---

## 1.13.0 — 6 December 2026

**New (experimental)**
- **Glass Theme**, in Settings → Experimental features. When it's on, Hercules is drawn with see-through, frosted-glass surfaces over a soft, colourful backdrop: the top of each screen and the tab bar float, and your expenses scroll underneath them. It follows your Appearance setting, in light or dark, and applies straight away. Only the look changes; everything works exactly as before. It's off until you switch it on, on each device.
- Only one theme can be on at a time: switching Glass Theme on switches Glossy Theme off, and the other way round.

---

## 1.12.1 — 6 December 2026

**Fixed**
- With the experimental **Glossy Theme** on, the tab bar on iPhones without a home button showed a separate grey band below the labels. The bar's shine now sits behind the icons, and the strip below them is one even grey.

---

## 1.12.0 — 6 December 2026

**New (experimental)**
- **Glossy Theme**, in Settings → Experimental features. When it's on, Hercules takes on a glossy, early-2000s desktop look: shiny blue "gel" buttons, rounded gel budget bars, fine pinstripes, white panels with soft shadows, and a glossy tab bar. It's always shown in light, whatever your Appearance setting, and it applies straight away when you switch it on or off. Only the look changes; everything works exactly as before. It's off until you switch it on, on each device.

---

## 1.11.0 — 29 November 2026

**New**
- **Press Enter to parse.** On the **Log** screen, pressing Enter in the text box does the same as tapping **Parse**. On a phone, the keyboard's key reads **Go**, and the keyboard closes so the review card shows in full. On a computer, Shift + Enter still starts a new line. If you type in a language where the keyboard builds up words, such as Chinese or Japanese, Enter still just confirms the word.

---

## 1.10.2 — 28 November 2026

**Improved**
- On the **Log** screen, a category within today's budget under **Today by category** now says how much is left under its bar, for example "**Daily budget** · $28.43 left", worded as on Summary. At exactly today's budget it says "**Daily budget used** · $0.00 left". It makes clear that the bar shows today's budget for that category.

---

## 1.10.1 — 28 November 2026

**Improved**
- On the **Log** screen, **Daily budget exceeded** and **Monthly budget exceeded** under **Today by category** now start with a "!" in a small filled circle of the same colour, so they stand out as warnings.

---

## 1.10.0 — 28 November 2026

**New (experimental)**
- **Loading Screen**, in Settings → Experimental features. When it's on, opening Hercules shows a white screen with the ship picture and "Hercules" while the app starts, then fades to the Log screen with your figures already in place. If it takes more than 3 seconds, "Still loading..." appears under the name, and after 10 seconds the Log screen shows anyway. It's off until you switch it on, on each device, and takes effect the next time you open the app.

**Improved**
- The note at the top of **Experimental features** now reads "These features are experimental, and may be turned on to improve your experience with the app. Changes are applied only to this device."

---

## 1.9.0 — 28 November 2026

**New**
- On the **Log** screen, each bar under **Today by category** now shows how much of today's budget for that category you've used, instead of its share of today's spending. Today's budget is what's left of the month's budget, spread evenly over the days left, counting today. It stays the same all day.
- A bar turns amber with **Daily budget exceeded** when you've spent more than today's budget, and red with **Monthly budget exceeded** once the category is over its budget for the month.
- A category without a budget shows **Budget not set for this category**, as on Summary. Tap it, then **Set a budget for…**, to add one right there.

---

## 1.8.0 — 26 November 2026

**New**
- **Clear a field in one tap.** On the review, edit expense and category cards, when you tap into the amount, Merchant, Remarks, a category's name or its budget, a round × appears at its right. Tap it to empty the field and type something new straight away.

**Improved**
- On **Summary**, "Budget not set for this category" now sits in a soft yellow pill, so it stands out.

---

## 1.7.0 — 25 November 2026

**New**
- On **Summary**, a category without a budget no longer has a bar, since there's nothing to measure it against. Instead it says "Budget not set for this category". Tap that line to see where budgets are set, and tap **Set a budget for…** to open the category's card right there and add one. Once saved, the category gets its bar and spending pace straight away.

**Changed**
- Past months on Summary show each category's name and amount, without bars, as budgets for past months aren't recorded.
- A category retired this month shows its name and amount only.

---

## 1.6.2 — 25 November 2026

**Improved**
- **Categories & budgets** now says "Manage your expense categories and category budgets." under its heading.
- A category without a budget shows **Set amount** in its budget box, as a reminder that setting a budget lets Hercules show how your spending compares. You can still leave it blank.

---

## 1.6.1 — 25 November 2026

**Improved**
- **Sign out** in Settings now sits in the middle of its row, so it's easy to reach with either thumb.
- The **Edit category** and **Add category** cards show a pencil beside the name and the monthly budget, as the expense cards do, so it's clear you can tap them to make changes. The built-in "Other" category can't be renamed, so its name has no pencil.

---

## 1.6.0 — 24 November 2026

**New**
- Hercules has its own picture: a sailing ship under the stars. It's the app's icon on the home screen and in the browser tab, and it welcomes you on the sign-in screen, in place of the black square with an "H". In dark mode, the picture on the sign-in screen sits on a white card.
- If Hercules is already on your phone's home screen, it keeps its old icon until you remove it and add it to the home screen again.

---

## 1.5.7 — 23 November 2026

**Improved**
- The sign-in screen is simpler: the line of small text under **Sign in with Google** is gone.

---

## 1.5.6 — 22 November 2026

**Improved**
- The experimental **Intelligent Merchant Selection** now learns merchant names from last month's expenses as well as this month's, so it can match them from the first day of a new month. For example, on 1 December, typing "ntuc" still comes back as "NTUC FairPrice" if you used it in November. Its description in Settings → Experimental features now reads "Infer merchant names from this month's and last month's expenses." With the switch off, nothing has changed.

---

## 1.5.5 — 22 November 2026

**Fixed**
- **Last updated** at the bottom of Settings now changes only when the app itself changes. Before, updating the user guide or other documents rebuilt the app unchanged, so the date (and the short code beside the version) moved even though nothing in the app was new.

---

## 1.5.4 — 21 November 2026

**Fixed**
- With the experimental **Intelligent Merchant Selection** switched on, a merchant you haven't used this month (for example "Groceries from Sheng Siong at $7") could come back with no merchant once many merchants were already used. New merchants are now kept, and tidied as they are with the switch off. With the switch off, nothing has changed.

---

## 1.5.3 — 21 November 2026

**Improved**
- What you've typed on the Log screen now stays in the box when you switch to another tab and come back, online or offline, until you clear it with the × or save the expense. It's kept only while the app is open, not stored on your device.
- Clearer offline message: "You're offline. Parsing of expenses is not available. Please try again later."

---

## 1.5.2 — 21 November 2026

**Improved**
- Behind-the-scenes tidy-up to keep the app easy to maintain. Nothing looks or works differently.

---

## 1.5.1 — 20 November 2026

**Improved**
- Security: Hercules can no longer be shown inside another website's page, and it sends a few more standard protections with every page. Also updated the framework the app is built on (Next.js) to its latest patch, which fixes several reported issues.

---

## 1.5.0 — 20 November 2026

**New (experimental)**
- **Intelligent Merchant Selection**, in Settings → Experimental features. When it's on, Parse recognises shops you've already logged this month, so "ntuc" or "fairprice" comes back as "NTUC FairPrice". New shops come back as you typed them. It's off until you switch it on, on each device.

---

## 1.4.1 — 16 November 2026

**Improved**
- While Log, History and Summary are loading, grey placeholders show where your expenses and totals will appear, instead of "Nothing logged yet today." or a $0.00 total. If it takes more than a few seconds, for example the first time after a quiet spell, a short note explains why.

---

## 1.4.0 — 16 November 2026

**New**
- **Settings → Experimental features**: a page for trying out new features before they're switched on for everyone, each with a switch to turn it on or off. Switches are remembered on that device only. There's nothing to try yet, so for now the page says so.

---

## 1.3.3 — 15 November 2026

**Improved**
- The **CSV** button on Summary now has an outline, so it's easier to spot in both light and dark appearance.

---

## 1.3.2 — 15 November 2026

**Improved**
- On a phone, the review and edit sheets and the confirmations now slide up from the bottom when they open and slide back down when they close, so it's easier to see what needs your attention. On a tablet or computer they fade in and grow slightly instead. With your phone's Reduce Motion setting on, they just fade.

---

## 1.3.1 — 14 November 2026

**Improved**
- A pencil beside Category, Merchant and Remarks shows what you can change, and a calendar beside the date shows it opens a date picker. This applies both when reviewing a new expense and when editing a saved one.

**Fixed**
- On iPhone, the date now lines up on the right with the other details.

---

## 1.3.0 — 14 November 2026

**Changed**
- After you tap **Parse**, the review card now opens over the Log screen, so it's clear it needs an answer. Each line has a **›** to show it can be changed, and the buttons are now **Save expense** and **Discard**.
- Tapping outside the review card does the same as **Discard**: it closes, and your typed text stays in the box to change and parse again. If you've changed anything on the card, it checks with you first.

---

## 1.2.4 — 14 November 2026

**Behind the scenes**
- Each parse now records how long its steps took, so we can see what makes parsing slow before changing anything. Nothing looks different in the app, and the records never include what you typed or who you are.

---

## 1.2.3 — 14 November 2026

**Improved**
- The version and last-updated line in **Settings** now sits at the bottom of the screen, just above the tab bar, instead of directly under Sign out.

---

## 1.2.2 — 13 November 2026

**Improved**
- A small **?** beside "Not included" explains it: "Your default currency is SGD. Expenses in other currencies are not included." Tap it again, or anywhere else, to close.

---

## 1.2.1 — 13 November 2026

**Fixed**
- Totals, budgets, pace and the pie chart now count only expenses in your default currency, so every figure is a real sum in one currency. Spending in other currencies is still saved and listed, and shown under the total as "Not included: USD 120.00". In 1.2.0, all currencies were added together, and switching the default relabelled that sum instead of converting it.
- Switching the default currency now asks first and explains what changes. Switching back restores the earlier totals exactly.

---

## 1.2.0 — 13 November 2026

**New**
- **Settings → Currency:** choose your default currency from 20 common ones. When what you type doesn't name a currency, your default is used, so a plain "$12" no longer comes out as US dollars.
- On the review card, tap the code beside the amount (for example **SGD ▾**) to change the currency of that expense.

**Improved**
- Budgets, and the amounts in History and Today, follow your default currency: amounts in your default show without a code, and others show it, like "USD 12.50". Totals show "$" for a dollar currency such as SGD, and otherwise the code, like "MYR 20.00". Amounts are never converted.

---

## 1.1.5 — 12 November 2026

**Improved**
- On Log, the **Today by category** heading no longer shows a total, which repeated **Spent today** under the text box.

---

## 1.1.4 — 12 November 2026

**Improved**
- On Summary, the total is slightly smaller and sits a little closer to the month switcher, so the section that stays at the top takes less of the screen.

---

## 1.1.3 — 12 November 2026

**Improved**
- On Summary, the month's total, the **CSV** button and the day of the month now stay at the top with the month switcher while you scroll through the categories. On a phone held sideways, nothing stays at the top, as before.
- Summary no longer compares the total with the month before ("+$… vs October"), to keep the top compact.

---

## 1.1.2 — 10 November 2026

**Improved**
- In the iPhone home-screen app, the file behind the **CSV** button is now prepared once and kept while the app is open, instead of on every visit to Summary. It's prepared again only after you save, edit or delete an expense or change a category. Fewer background requests, with the same instant share sheet.

---

## 1.1.1 — 10 November 2026

**Fixed**
- On an iPhone with Hercules opened from the home screen, tapping **CSV** could leave the app stuck on a download screen, with no way back except closing the app. There, **CSV** now opens the iPhone's share sheet instead: tap **Save to Files**, or send it by Mail or AirDrop, and you're back on Summary. Safari, Android and computers still download the file as before.

---

## 1.1.0 — 9 November 2026

**New**
- Download a month's expenses as a spreadsheet file (CSV) from Summary: tap **CSV** beside the total. This month gives everything logged so far; last month gives the whole month. The file opens in Excel, Numbers or Google Sheets.

---

## 1.0.0 — 9 November 2026

The first numbered release. The app has been in use since go-live on 1 November 2026; this version covers everything built up to now.

**Logging**
- Type an expense in plain words; Claude picks out the amount, category, merchant and date for you to check before saving.
- An "×" clears the text box in one tap.
- Today's spending, and a breakdown by category, under the box.

**Fixing and deleting**
- Edit any expense from Today or History.
- Deleting asks first, then offers Undo for about five seconds.
- Closing an edit with unsaved changes asks before throwing them away.

**History**
- Every expense month by month, grouped by day.
- Search the month shown by merchant, category, typed text, remarks or amount, with a count and total of the results.

**Summary**
- This month and last month, with totals by category and a pie chart.
- Monthly budgets with spending pace: whether each budget is on pace, and roughly what you can spend a day for the rest of the month, with a burn-up chart.

**Settings**
- Categories & budgets: add, rename, set budgets, retire and restore categories.
- Appearance: System, Light or Dark.
- Account: sign out, with a confirmation.
- The app version and when it was last updated.

**Behind the scenes**
- Invite-only Google sign-in; each person sees only their own expenses.
- Works on phones, tablets and computers, and can be added to the home screen.
- Impossible dates are refused, and phone fields no longer zoom in when tapped.

---

## Before 1.0.0

Development history from the July 2026 proof of concept to go-live is recorded day by day in `WORKLOG.md`.
