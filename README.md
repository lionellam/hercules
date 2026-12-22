# Project Hercules

A private expense tracker for family and close friends. You type an expense the way you'd say it ("lunch at Ya Kun 4.50"), Claude picks out the amount, category, merchant and date, and you check and save it. Hercules then totals your spending by day, month and category, and tracks it against any monthly budgets you set.

It also records expenses in other currencies, shows whether your spending is on pace for the month, and exports a month to CSV. Experimental features, including five visual themes, can be switched on in Settings.

**User guide:** [Hercules User Guide](https://lionellam.github.io/hercules/userguide.html) · **Application screens:** [every screen, drawn](https://lionellam.github.io/hercules/screens.html) · **Expense flow:** [logging an expense, step by step](https://lionellam.github.io/hercules/flow.html) · all linked from the [home page](https://lionellam.github.io/hercules/)

The app is invite-only: sign-in is with Google, for invited email addresses only.

## What's here

| Folder or file | What it is |
|---|---|
| [`web/`](web/) | The web app (Next.js on Vercel, Neon Postgres, Claude Haiku 5.5). See [`web/README.md`](web/README.md) for running it locally and deploying |
| [`poc/`](poc/) | The original command-line proof of concept (Python, local model, SQLite), kept for experiments |
| [`design/`](design/) | Design mockups made while planning changes |
| [`prototypes/`](prototypes/) | Trials that aren't part of the app. [`native-mac/`](prototypes/native-mac/) is a Mac window for logging expenses, parked since 20 December 2026 |
| [Hercules User Guide](Project%20Hercules%20-%20How%20Hercules%20Works.html) | Source of the user guide, with its pictures drawn as mockups in the page itself, published to GitHub Pages as `userguide.html` by [`.github/workflows/guide-pages.yml`](.github/workflows/guide-pages.yml) |
| [Application Screens](Project%20Hercules%20-%20Screens%20at%20a%20Glance.html) | Every screen drawn as a mockup with a short caption, for showing people what Hercules looks like; published beside the guide as `screens.html` |
| [Expense Flow](Project%20Hercules%20-%20Expense%20Flow.html) | A swimlane diagram of logging an expense: who does each step, every request to the database and to Claude, and where the flow can stop; published as `flow.html` |
| [Home Page](Project%20Hercules%20-%20Home%20Page.html) | The GitHub Pages home page, linking to the user guide, Application Screens, Expense flow and this repository |
| [Product One-Pager](Project%20Hercules%20-%20Product%20One-Pager.html) | A one-page introduction to Hercules for people seeing it for the first time; published as `product.html`, a standalone page that no other page links to while it is being tested |
| [`Hercules.command`](Hercules.command) | Starts the command-line proof of concept on a Mac with a double-click, once it's set up as [`poc/README.md`](poc/README.md) describes |
| Early diagrams: [wireframes](Project%20Hercules%20-%20Application%20Wireframes.svg), [entity relationships](Project%20Hercules%20-%20Entity%20Relationship%20Diagram.svg), [logging an expense](Project%20Hercules%20-%20Log%20an%20Expense%20Flow.drawio.png) ([draw.io source](Project%20Hercules%20-%20Log%20an%20Expense%20Flow.drawio)) | From July 2026, kept as a record; they don't show the app as it is now. For that, see Application Screens, Expense Flow and the Specification |

## Project documents

| Document | Covers |
|---|---|
| [Project Charter](Project%20Hercules%20-%20Project%20Charter.md) | Purpose, goals, scope and phases |
| [Project Plan](Project%20Hercules%20-%20Project%20Plan.md) | Features, milestones, risks and personas |
| [Specification](Project%20Hercules%20-%20Specification.md) | How the app behaves: logging an expense, every screen and feature, the spending pace rules and the data model |
| [Architecture](Project%20Hercules%20-%20Architecture.md) | The system and the decision record behind it |
| [Go-Live Checklist](Project%20Hercules%20-%20Go-Live%20Checklist.md) | Steps taken to put the web app live |
| [Test Plan](Project%20Hercules%20-%20Test%20Plan.md) | Step-by-step manual tests for the web app, with expected results |
| [Work Log](WORKLOG.md) | What was done, decisions made and lessons learned, by date |
| [Changelog](CHANGELOG.md) | What's new in each version of the app |
| [CLAUDE.md](CLAUDE.md) | How Claude sessions work on this project: the routine for changes, testing, the user guide and integrity checks (read automatically by Claude Code) |
| [AGENTS.md](AGENTS.md) | Points Codex and other coding agents to the same routine in `CLAUDE.md` (read automatically by Codex) |

## Versions

The web app uses [semantic versioning](https://semver.org), starting at 1.0.0 (Architecture decision 34). Each release bumps the version in `web/package.json`, adds an entry to [CHANGELOG.md](CHANGELOG.md), and is tagged in Git as `vX.Y.Z`. The version running shows at the bottom of Settings in the app.

## License

[MIT](LICENSE)
