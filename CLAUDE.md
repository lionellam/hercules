# Project Hercules — Working Instructions for Claude

How changes to Hercules are made, so every session follows the same routine on any machine. The repository is public: nothing in this file, or anything committed, may contain email addresses (other than the placeholders `demo@example.com` and `you@gmail.com`), secrets or personal details.

Key documents, all at the repository root: Specification, Architecture (decision record), Test Plan, Project Charter, Project Plan, Go-Live Checklist, `WORKLOG.md`, `CHANGELOG.md`, the user guide `Project Hercules - How Hercules Works.html`, `Project Hercules - Screens at a Glance.html` (every screen as a captioned mockup), `Project Hercules - Expense Flow.html` (a swimlane diagram of logging an expense), `Project Hercules - Home Page.html` (the GitHub Pages home page linking to all three, and to the source code on GitHub), and `Project Hercules - Product One-Pager.html` (a standalone introduction to Hercules, on trial). The app is in `web/` (see `web/README.md`). Before writing code there, read `web/AGENTS.md`: this version of Next.js has breaking changes, and its own guides come first.

## Ground rules

- **Commit and push only when asked.** Each approval covers that one commit; ask again for the next. Before committing, show what's staged, and check the staged changes for email addresses.
- **Start of a session:** fetch and check `git status -sb`; work may have been pushed from another machine. Pull only when asked.
- **Commit identity:** commit with the Git name and email already set on this machine. Never set or override them (`git config user.*`, `git -c user.email=…`, `--author`, or the `GIT_AUTHOR_*` and `GIT_COMMITTER_*` variables), and never sign a commit with a placeholder such as `demo@example.com` or `you@gmail.com`: GitHub credits a commit to whoever's account has that address. The rule against email addresses covers files and commit messages, not the author details Git adds to each commit: the owner has chosen to keep their own address there. To credit an AI assistant, use a `Co-Authored-By` line. Before pushing, check that each new commit's author matches this machine's setting, without printing the address: `git log @{u}.. --format='%ae%n%ce' | grep -vxcF "$(git config user.email)"` should print 0. If Git has no email set, stop and ask the owner.
- **Staging:** stage deleted files with `git rm` separately (a deleted path in `git add` stops the whole command), then check the staged list before committing.
- **Secrets:** never read, print or commit `web/.env.local` or any connection string, key or password. To check which database a script will use, count matches only (for example, whether `DATABASE_URL` points at `127.0.0.1`).
- **Outward actions:** anything that changes the live app's database, or another service, is done by the owner or only after their go-ahead (for example, the owner clicks Run in Neon's SQL Editor).
- **Be honest in reports:** say what was tested and what wasn't, and correct mistakes openly, including in the worklog.

## Working alongside another agent

The owner uses Claude Code and Codex on the same folder. These rules apply to both.

- Run `git status -sb` before editing and again before committing, and read a file again before changing it.
- Treat any change you didn't make as the owner's or the other agent's. Don't undo it, overwrite it or include it in a commit without asking.
- Stage files by name, never everything at once.
- Stop only the servers and programs you started.

## How a change is made, in order

1. **Discuss first.** For anything with choices, set out the options with a recommendation, and wait for the owner's decision.
2. **Mockups before building** any visible change: an HTML page in `design/` (kept there), shown in the browser pane. Build only after the owner approves.
3. **Documents before code.** Update the Specification, Architecture (new or updated decision), Test Plan (new or changed test cases; write each expected result as what a tester sees now, never relative to an earlier version, such as "as before" or "no longer", since what changed belongs in the Version History, CHANGELOG and worklog. Add a check only for what a human tester can see or do and judge: exact design values such as sizes, gaps, colours and timings go in the Specification, not the Test Plan. For a look, say what to judge (reads clearly, nothing cut off, looks like drawing N on Application Screens). Use the window sizes and marks defined in the Test Plan's Section 2 (phone width, tablet width, wide window; **[Phone]**, **[Claude]**, **[Developer]**) rather than pixel widths), and the Charter or Project Plan if scope or features change. Each document changed gets its version bumped, a Version History row (author "Lionel Lam") and its Last Reviewed date.
4. **Code.**
5. **App version** (Architecture decision 34, semantic versioning): major for a fundamental or irreversible data change, minor for a new feature, patch for a fix or small tweak; documents-only changes don't bump. Run `npm version <major|minor|patch> --no-git-tag-version` in `web/` and add a plain-English `CHANGELOG.md` entry. Update the version shown on the Expense Flow page too, in both places: its top line and its header comment.
6. **Test locally** (see Testing).
7. **Worklog:** add an entry to `WORKLOG.md` (and update its "Last updated" date): what was done and why, the options considered and the owner's choice, the tests run with their actual results, any slips with the lesson learned, and the clean-up done.
8. **Show the result** (a screenshot from the demo account) and ask before committing.
9. **After pushing an app change:** tag it (`git tag -a vX.Y.Z -m "Version X.Y.Z"`), push the tag, and check the tag is on GitHub.
10. **After the owner checks on their phone:** when they confirm, offer to add a line to that version's worklog entry: `- **Confirmed (D Month YYYY):** after the deploy, the owner checked on their phone that …`, then commit only when asked.

## Experimental features

Experimental features (Settings → Experimental features, Architecture decision 39) are kept separate from the rest of the app, so changing one can't cause a regression elsewhere.

- **A change to an experimental feature stays inside that feature's own code**: the parts that run only when its switch is on (for Intelligent Merchant Selection: `merchantRule` in `web/lib/parser.ts`, `monthMerchants` in `web/lib/expenses.ts`, and the `knownMerchants` flag; for Steadier Parsing: `web/lib/steadier-parsing.ts`, the places marked `Experiment: steadier-parsing` in `web/lib/parser.ts`, and the `steadier` flag; for Loading Screen: `web/components/loading-screen.tsx`, the `.splash` styles in `web/app/globals.css`, and the switch check in the page-head script in `web/app/layout.tsx`; for Daily Budget Alerts: `web/components/budget-alerts.tsx`, `web/lib/budget-alerts.ts`, and the `.budget-alert` styles in `web/app/globals.css` and each theme's stylesheet; for Log Screen Tabs: `web/components/log-tabs.tsx`, the places marked `Experiment: log-tabs` in `web/components/screens/log.tsx` and `web/components/budget-alerts.tsx`, the `.log-tabs`, `.log-tabbed` and `.log-tab-empty` styles in `web/app/globals.css`, and the `.log-tabs` gap in `web/app/redmond.css`; for Expanded Category Details: `web/components/category-details.tsx`, the places marked `Experiment: category-details` in `web/components/pace.tsx` (the `large` and `action` settings of `BurnUp`) and `web/components/screens/summary.tsx`, the `.details-*` and `.daily-row` styles in `web/app/globals.css`, and its rules in the theme stylesheets; for Interactive Spending Breakdown: `web/components/spend-breakdown.tsx`, `web/lib/spend-breakdown.ts`, the places marked `Experiment: spend-breakdown` in `web/components/screens/summary.tsx`, and the `.ib` styles, the themed ones included, in `web/app/globals.css`; `web/lib/spend-share.ts` is shared with the pie chart, which runs with the switch off). Daily Budget Alerts uses Today by category's bar and "!" mark (`TodayBar`, `WarnMark` in `web/components/today-bar.tsx`) and its rows (`.cat`): a change to those needs the before-and-after proof below. If a change would need to touch code that also runs with the switch off, discuss it with the owner first.
- **Every place a feature touches carries the comment `Experiment: <id>`** (for example `Experiment: known-merchants`). Search for it before changing or removing a feature, and add it to any new place.
- **Before committing, prove the switch-off path is unchanged** and say how in the worklog. For a change to what's sent to the language model, build the full prompt with the switch off from both the old and new code and check they are identical, character for character.
- **Test with realistic sizes**, not only the smallest case (for example, a full list of 50 known merchants as well as one), and compare against the switch-off result.

## Themes

The themes (Settings → Appearance, Architecture decision 75) are a standard part of the app, not experimental. Each is its own stylesheet (`web/app/glossy.css`, `glass.css`, `mono.css`, `redmond.css` with `web/public/hercules-ship-16.png`, and `metal.css`), whose rules apply only under its attribute, listed once in `web/lib/themes.ts` (decision 53). They also rely on shared containers (`.panel-group` on Settings, Categories and Appearance, `h-row` on History), which do nothing in Classic.

- A change to one theme stays in its own stylesheet, so Classic and the other themes can't be affected. Discuss anything wider with the owner first.
- When a theme's look or the Log screen changes, take the Appearance pictures again: `swift scripts/theme-previews.swift` from `web/` (see its first lines), and update the copies inside drawing 6.2 on Application Screens.

## Database changes

- The schema is `web/db/schema.sql`. Changes must be additive and safe to re-run (`IF NOT EXISTS`).
- Locally: `npm run db:local` (local Postgres on port 5433), then `npm run db:migrate`.
- **Production (Neon) must be changed before pushing code that needs it**, because every push to `main` that changes `web/` deploys at once. The simplest route: Vercel → hercules → Storage → hercules-db → Open in Neon → SQL Editor (project hercules-db, branch main, database neondb). Type the statement in; the owner clicks Run. Then run a read-only check that the change is there.

## Testing

- Run the app with the `hercules-web` dev server (`npm run dev` in `web/`). Restart it after changing `web/package.json` (version) or `next.config.ts`.
- **Test only on the demo account,** never the owner's:
  - allow it first: `npm run allow -- add demo@example.com` (sample data: `npm run sample`);
  - sign in with the dev sign-in on the local sign-in page;
  - **before every test run, confirm which account is signed in** (`/api/auth/session`), as the test browser may still be signed in to the owner's account.
- Label test data `[TEST]` (expenses) or `zz-test-` (categories).
- Parse tests call Claude Haiku and cost a little: keep them few.
- Always run: `npm test` (the calculations, Architecture decision 60), `npx tsc --noEmit`, `npx eslint .` (one known warning, in `web/lib/client.ts`), and `npm run build`.
- **Clean up afterwards** and check it: delete the test rows, reset any setting changed (for example the default currency), delete the parse entries the tests created, remove the demo account from the allow-list (`npm run allow -- remove demo@example.com`), and sign the test browser back in to whichever account it was on before. Confirm no `[TEST]` rows remain.
- Leave alone any data that the tests didn't create.
- When a calculation or its rule changes, change its test in `web/tests/` in the same commit, from the Specification's rule or worked example, not from what the code returns.

## The user guide

`Project Hercules - How Hercules Works.html`, published to GitHub Pages as `userguide.html` by `.github/workflows/guide-pages.yml` when it changes on `main`. The site's home page (`index.html`) is `Project Hercules - Home Page.html`, with four cards, two by two: the user guide, Application Screens, Expense flow and the source code on GitHub. Every other published page starts with a **← Hercules home** link back to it, except the product one-pager, which has no link home.

The same workflow publishes `Project Hercules - Screens at a Glance.html` as `screens.html` beside it: every screen drawn as a mockup with a short caption, for sharing and screenshots. It follows the same content rules, and its drawings show the app's real wording. When a screen's look or wording changes, update its drawing there too. Each caption starts with a short bold title; within the caption, bold also marks the name of a section or control shown in the drawing (for example **Parse** or **Today by category**), to point the reader to it in the picture.

**White screenshot view:** each drawing on Application Screens has an expand button (top right of the phone; shown on hover, always on touch screens) that opens the phone alone on pure white (`#FFFFFF`), sized to the window and with no shadow, in the current **App theme**. Its close and next/previous controls, the screen number and the mouse pointer fade after 2 seconds without movement, so they stay out of screenshots; Esc closes and the arrow keys step through all the screens. On narrow screens (600px or less) the arrows sit below the phone. Every phone has the same height (`min-height: 613px` on `.phone`), so the screens look like one device and come out the same size in the white view. If a drawing's content grows taller, trim its spacing to fit; if it's a list longer than the screen (such as 9.1, Experimental features), add the `cut` class (`<div class="phone cut">`), which cuts it off at that height with the list running under the tab bar, as on a phone before you scroll. Don't raise the height: that makes every phone taller. A new drawing gets this automatically, as long as it is a `<figure>` in a `.gallery` with a `.phone` and a numbered caption. Mockup: `design/screens-white-view-mockups.html`.

The workflow also publishes `Project Hercules - Expense Flow.html` as `flow.html`: a swimlane diagram of logging an expense, with a "What can go wrong" table. It's the one deliberately technical page (client, server, database queries), so the audience rule below doesn't apply to it; the other content rules do. Keep it accurate: when the logging flow changes (its steps, checks, messages, or what's sent to Claude), update the diagram and its table. Keep its notes readable on their own, rather than cutting them down to pointers to the table.

The workflow also publishes `Project Hercules - Product One-Pager.html` as `product.html`: a one-page introduction to Hercules, written for a global audience by the owner's choice. It's a standalone page on trial, so no other page links to it, and none should until the owner asks. For this page only, leaving out "invite-only" is deliberate; what it says the app does must still be true. Its logo at the top goes back to the top of that page, leaving no # in the address, so the page has no link to the home page. It has two files: the draft, `design/product-one-pager-mockup.html`, and the published page. Change the draft first, then copy the change to the published page once the owner approves. The two differ only in their link addresses, the logo (built into the published page) and the comment at the top of the published page's styles.

**Preview pages:** the workflow also publishes two drafts for review by direct link: `design/user-guide-v2-mockup.html` as `userguide-v2.html`, and `design/product-one-pager-v2-mockup.html` as `product-v2.html`. No other page links to them, and none should until the owner asks. The preview user guide isn't kept up to date with the app: don't update it with other changes, and bring it up to date only if the owner takes it up again.

- **Audience:** the guide is for a general reader. Keep it short and plain: explain what people need to use the app, avoid technical terms and fine detail they'd skim past (exact figures, edge cases, how it works inside), and keep the owner's wording when they've edited it by hand.
- **Content rules:** never name the owner ("the app owner" only where needed, such as asking for an invitation); never name competitor apps; never offer or hint at recovering deleted expenses beyond Undo; update the "Updated" date.
- **Pictures are HTML mockups drawn in the page, not screenshots.** When the app's look changes, edit the mockup to match. The guide's pictures are copies of Application Screens drawings: each guide phone carries `data-screen="4.1"` (and so on) naming its source, and the guide uses the same drawing styles, icons and tab-bar script as Application Screens. When an Application Screens drawing changes, update its copy in the guide too, and when the guide needs a new picture, draw it on Application Screens first and copy it. All phones are the same height (`min-height: 613px` on `.phone`). The guide's drawing styles are a copy of Application Screens' (apart from its white view), so any drawing can be copied as is: when a drawing style changes on Application Screens, copy it to the guide too.
- **Light and dark switch:** every page (home, user guide, Application Screens, Expense Flow, product one-pager) has the same **Light / Dark** switch at the right of its top row, beside "← Hercules home" (alone on the home page, and beside the menu on the one-pager). It starts from the device's setting, and a choice is remembered in the browser under `hercules-pages-theme`, so it carries across all five pages. Give any new page the same switch.
- **Show the owner a preview before committing** a guide change.
- **After pushing, check it's live** before saying so: the workflow run succeeded (`gh run list --workflow guide-pages.yml`) and the live page shows the change. If a run fails on a temporary GitHub error (such as "No artifacts named github-pages were found"), re-run it (`gh run rerun <id>`). If re-runs keep failing the same way, start a fresh run instead (`gh workflow run guide-pages.yml`), which has worked when re-runs didn't.

## Document integrity check

When asked for a "document integrity check":

1. Look at what has changed since the last check.
2. Check each document's version header against the last row of its Version History.
3. Check `web/package.json`, `CHANGELOG.md` and the Git tags (local and on GitHub) agree.
4. Check the Specification, Architecture, Test Plan, Charter, Project Plan and the Expense Flow diagram all describe the app as it is now: search for wording left from earlier versions, and check new features appear in each relevant document (feature lists, Settings, scope).
5. Check that each user guide picture (`data-screen`) is identical to its Application Screens drawing, and that the guide's drawing styles (`.phone` and `.m` rules, other than the white view's and the theme drawings') match Application Screens', with none missing. Check the user guide, Application Screens and Expense Flow follow the content rules, and that the live Pages copies (home page, guide, screens, flow, product one-pager and the two preview pages) match the repository. The preview user guide's content isn't checked against the app. Check the one-pager matches its draft, apart from the differences listed above, and that what it says about the app is true.
6. Check the READMEs and that `WORKLOG.md` is dated.

Report findings as a numbered list with proposed fixes, apply them only when asked, then record the check and its fixes in the worklog. Documents-only fixes don't change the app version.

## Style

Plain English, short sentences. User-facing text is short and friendly. Keep the existing tone of each document.
