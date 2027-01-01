# Project Hercules — Project Plan

```
Version 0.35 · Draft
Last Reviewed: 1 January 2027
Produced with AI Assistance (Claude Code)
```

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 0.1 | 2026-07-03 | James Wong, Lionel Lam | Initial draft project plan |
| 0.2 | 2026-07-05 | James Wong, Lionel Lam | Reordered plan sections; updated milestones format; aligned with spec |
| 0.3 | 2026-07-05 | James Wong, Lionel Lam | Updated NL Parsing Engine feature to reflect category suggestion capability |
| 0.4 | 2026-07-12 | James Wong, Lionel Lam | Updated NL Parsing Engine model reference from Phi-4-mini to Phi-4 |
| 0.5 | 2026-07-12 | James Wong, Lionel Lam | Replaced "SLM" / "Small Language Model" terminology with "local model" / "locally-hosted language model" |
| 0.6 | 2026-10-26 | Lionel Lam | Reframed as a hosted, invite-only web app using a cloud language model; rewrote overview, objectives, vision, features, milestones and risks; added Invited Family Member persona; moved self-hosting personas to future scope |
| 0.7 | 2026-11-02 | Lionel Lam | Category management and per-category monthly budgets delivered ahead of Phases 3 and 4; features and milestones updated |
| 0.8 | 2026-11-07 | Lionel Lam | Features updated for the pie chart and spending pace; allow-list storage and Hobby plan risk brought up to date |
| 0.9 | 2026-11-08 | Lionel Lam | Retiring categories delivered ahead of Phase 4 |
| 0.10 | 2026-11-09 | Lionel Lam | Categories are managed on the Categories & budgets page in Settings |
| 0.11 | 2026-11-09 | Lionel Lam | Monthly CSV export delivered ahead of Phase 4 |
| 0.12 | 2026-11-09 | Lionel Lam | Integrity check: Phase 2 marked complete; features updated for History search, Settings and confirmations with Undo |
| 0.13 | 2026-11-14 | Lionel Lam | Integrity check: features updated for the default currency (parsing, totals and Settings), delivered in 1.2.0 to 1.2.2 |
| 0.14 | 2026-11-14 | Lionel Lam | Accuracy review: the CSV download is listed as delivered early under Phase 4 only; Phase 2 notes the review card is a sheet since 1.3.0; Settings lists the System appearance option |
| 0.15 | 2026-11-16 | Lionel Lam | Settings includes the experimental features page (1.4.0) |
| 0.16 | 2026-11-28 | Lionel Lam | Budget Tracking includes the Log screen's daily budget bars (1.9.0) |
| 0.17 | 2026-12-11 | Lionel Lam | Accuracy review: Budget Tracking includes the experimental Daily Budget Alerts; new Experimental features line naming all six switches; Phase 3 notes daily budgets and Daily Budget Alerts, delivered early; the privacy risk includes the merchant names sent by Intelligent Merchant Selection, as in the Charter |
| 0.18 | 2026-12-12 | Lionel Lam | Document integrity check: the Experimental features line names the Redmond Theme too |
| 0.19 | 2026-12-13 | Lionel Lam | The Experimental features line names the Brushed Metal Theme too (1.20.0) |
| 0.20 | 2026-12-15 | Lionel Lam | Problem statement wording tidied, as in the Charter |
| 0.21 | 2026-12-15 | Lionel Lam | Accuracy review: the privacy line says other invited users can't see your expenses; the review card is named as in the Charter; Phase 3 lists spending pace; the risks include the November security review; the features point to the Specification; small wording fixes |
| 0.22 | 2026-12-15 | Lionel Lam | Integrity check: the parse limit is worded as in the Specification (any 24 hours) |
| 0.23 | 2026-12-16 | Lionel Lam | The Experimental features line names Log Screen Tabs too (1.23.0) |
| 0.24 | 2026-12-19 | Lionel Lam | Integrity check: Budget Tracking includes the total of the monthly budgets (1.26.0) and tapping a category on the Log screen to list today's expenses in it (1.25.0) |
| 0.25 | 2026-12-19 | Lionel Lam | Accuracy review: inviting someone takes two steps, the allow-list and Google Cloud's test users; the privacy risk says category names are sent for parsing too; Phases 3 and 4 say what has been delivered and what is left; losing data is listed as an open risk; the CPMAI objective names the methodology and the PMI-CPMAI certification based on it, and is about applying the methodology rather than proving it; Budget Tracking is split by screen |
| 0.26 | 2026-12-20 | Lionel Lam | Integrity check: Budget Tracking's Summary line includes Daily figures and tapping a day to list its expenses (1.27.0) |
| 0.27 | 2026-12-20 | Lionel Lam | History can jump to an exact date and combine it with a text search (1.28.0) |
| 0.28 | 2026-12-20 | Lionel Lam | Integrity check: Phase 3 says History can be searched by month or by date (1.28.0) |
| 0.29 | 2026-12-22 | Lionel Lam | The Experimental features line names Expanded Category Details too (1.30.0) |
| 0.30 | 2026-12-22 | Lionel Lam | The Experimental features line names Interactive Spending Breakdown too (1.31.0) |
| 0.31 | 2026-12-24 | Lionel Lam | The Experimental features line names Steadier Parsing; the multi-item question notes what it tries (1.32.0) |
| 0.32 | 2026-12-26 | Lionel Lam | The headline spending and budget totals can be hidden (1.33.0) |
| 0.33 | 2026-12-28 | Lionel Lam | The Experimental features line names Parse Without AI (1.35.0) |
| 0.34 | 2026-12-29 | Lionel Lam | The Experimental features line leaves out Parse Without AI (1.36.0) |
| 0.35 | 2027-01-01 | Lionel Lam | Settings has an Appearance page with the themes, which are no longer experimental (1.37.0) |

---

## 1. Overview

Project Hercules is a hosted, open source expense and budget tracker with a natural language interface, powered by a cloud-hosted language model, to remove the friction of manual expense entry. It is a mobile-first web app, invite-only for family members and close friends, with each person's data private to their own account. This plan translates the project charter into a working plan — covering the product vision, objectives, features, phases, and risks.

The Phase 1 proof of concept — a Python CLI using a locally-hosted model (Phi-4 via Ollama) — validated the parsing approach and remains in the repository as a separate, local, experimental tool.

## 2. Problem Statement

Friction of maintaining an up-to-date expense and budget log can be due to the fiddly and cumbersome nature of some expense tracker apps. This project aims to reduce this friction by employing a natural language interface. For personal and home use, this project aims to deliver a working solution without the expense of recurring subscriptions common among the alternatives on the market (e.g. YNAB).

## 3. Project Objectives

- Enable natural language expense entry that is parsed into structured, storable data
- Provide a human-in-the-loop confirmation step before any data is saved
- Support budget and expense tracking by category
- Provide private, per-account data for a small group of invited users
- Keep running costs minimal (model usage under US$5 per month; hosting on free tiers)
- Achieve reliable parsing (target: less than 10% of entries require manual correction)
- Put the CPMAI (Cognitive Project Management for AI) methodology into practice on a real project; it is the method behind the PMI-CPMAI (PMI Certified Professional in Managing AI) certification

## 4. Product Vision

**Elevator Statement**

> For people who want to track spending without the hassle of manual data entry or recurring subscription costs, Project Hercules is an expense tracker that lets you log expenses in plain language from your phone. Unlike commercial tools like YNAB, Project Hercules is free to use, open source, and keeps each person's data private to their own account.

**Vision Box**

- Log an expense the way you'd tell a friend — *"spent $12 on lunch"* — no forms, no dropdowns, no friction.
- Your expenses are private to your account — other invited users can't see them.
- No subscriptions, no ads.
- Installs on your phone's home screen and opens like an app.
- Confirm before it's saved — you're always in control of what gets recorded.

## 5. Feature Breakdown

> Feature priorities are grounded in the target personas — see [Appendix A: Personas](#appendix-a-personas).

A high-level look at the functional pieces of the system. The [Specification](Project%20Hercules%20-%20Specification.md) describes how each one behaves.

- **Authentication** — Google sign-in, restricted to an allow-list of invited users
- **Natural Language Input** — free-form text entry for logging an expense
- **NL Parsing Engine** — cloud language model (Claude Haiku 5.5 via the Anthropic API) that parses input into structured fields and suggests the best-matching expense category from the user's active category list; when the text names no currency, the user's default currency is used
- **Review Card** — editable review step, opened over the Log screen, before data is committed to the database
- **Expense Storage** — structured, queryable storage of logged expenses, scoped per user; edits and soft deletes supported, with a confirmation before deleting and Undo afterwards
- **History & Summary** — month-by-month list of expenses with text search and a date filter that jumps to the selected month, and category totals for the current and previous month, with a pie chart of each category's share. Totals count only the user's default currency; spending in other currencies is shown separately as not included, never converted. The headline total can be hidden from onlookers
- **Budget Tracking** — an optional monthly budget for each category, and tracking against it:
  - **Categories & budgets** (in Settings) — set or change any budget, and see the total of them all (which can be hidden too); a category without one can also be given a budget from Summary or Log
  - **Summary** — the current month's spending against each budget, with spending pace: a marker for the amount expected by today, a note, and a burn-up chart for each budgeted category; under the chart, Daily figures lists each day's spending, and tapping a day lists that day's expenses in the category
  - **Log** — Today by category measures today's spending in each budgeted category against a daily budget; tapping any category lists today's expenses in it
  - **Daily Budget Alerts** (experimental) — an alert when a category nears or goes over its daily budget, or goes over its monthly budget
- **Category Taxonomy** — a per-user, extensible set of expense categories; new users are seeded with a starter list, and can add, rename, retire and restore categories on the Categories & budgets page in Settings
- **Export / Download** — download a month's expenses as a CSV file from Summary (delivered early, November 2026)
- **Settings** — Categories & budgets, the default currency (one of 20), Appearance (System, Light or Dark, and six themes), experimental features that can be switched on and off on each device, the signed-in account with sign-out, and the app's version
- **Experimental features** — switched on and off in Settings, on each device: Intelligent Merchant Selection (merchants you've used before), Steadier Parsing (relative dates read at a steadier speed), a Loading Screen, Daily Budget Alerts, Log Screen Tabs, Expanded Category Details, Interactive Spending Breakdown
- **Hosting & Deployment** — Vercel, with a Neon Postgres database; installable as a Progressive Web App (PWA)

## 6. Milestones & Deliverables (Subject to Revision)

Phased and iterative, as follows:

- **Phase 1 — Foundation (complete)**
Python CLI with natural language parsing working end-to-end via a local model (Phi-4 via Ollama), with a confirmation step, local SQLite storage, history and summary views. Proved out the core parsing approach.
- **Phase 2 — Web App v1 (complete — live since 1 November 2026; released as version 1.0.0 on 9 November)**
Google sign-in with allow-list; Log screen with inline confirmation card (*since 1.3.0, a sheet over the Log screen*); History (month-by-month, with edit and soft delete); Summary (current and previous month). Installable as a PWA. One-off import of existing CLI data.
- **Phase 3 — Budgets & Queries (partly delivered)**
Budgets by category, and ways to ask about spending.
  - **Delivered early, November–December 2026:** a monthly budget per category and the total of those budgets, spending pace on Summary, searching History by month or by date, daily budgets on the Log screen, and the experimental Daily Budget Alerts
  - **Still to do:** budget history (only the current amount is kept, so past months aren't compared with a budget), and asking about spending in plain language
- **Phase 4 — Polish (partly delivered)**
Allow-list administration, and other refinements based on use.
  - **Delivered early, November–December 2026:** managing categories, including retiring and restoring them; the monthly CSV download; a default currency for each person; and the other experimental features (see Section 5), including the five themes
  - **Still to do:** a screen for managing the allow-list

## 7. Risks, Dependencies and Open Questions

- How should multi-item entries in a single input be handled (e.g. "coffee $4 and lunch $12")? *Being tried (24 December 2026):* with the experimental Steadier Parsing on, they are logged as one expense for the total, with the items in the remarks
- Parsing reliability is dependent on the chosen language model's performance on free-form, informal text
- Some personal data is sent to a cloud model provider (Anthropic) each time an expense is parsed — accepted, on the basis that API data is not used for training:
  - **Every time:** the text typed, and the names of the person's active categories, so the model can pick one
  - **Only with the experimental Intelligent Merchant Selection on:** the merchant names from this month and last month
- Dependency on third-party services: Anthropic (model), Vercel (hosting), Neon (database), Google (sign-in)
- Losing data — everyone's expenses are in one Neon database, with no separate backup. *Open: decide whether to keep regular backups, and where*
  - **What helps now:** a deleted expense stays in the database and can be recovered. Neon's free plan can also restore the database to an earlier point, but only up to 6 hours back (Neon's published limit, checked 19 December 2026)
  - **What's missing:** a mistake noticed later than that, or losing the Neon account, could lose everything. The CSV download isn't a full backup: it covers one person's expenses, for this month or last month only
- Model usage costs — mitigated by a US$5 monthly spend limit on the Anthropic account and a limit of 100 parses per user in any 24 hours
- Users need a Google account to sign in
- Security of user data and API keys — addressed by a security review on 20 November 2026, which found access checks, database queries and secret handling sound; security headers and a framework update followed in 1.5.1 (Architecture decision 41). Two low-priority hardening items are set aside
- Inviting someone is done by hand, in two places, and they can't sign in until both are done:
  - **Hercules' allow-list** — an `allowed_emails` database table, managed with `npm run allow` until an administration screen is built
  - **Google Cloud's test users** — needed while the app's Google sign-in is in "Testing" mode, which allows up to 100 people
- Vercel's free Hobby plan is intended for personal, non-commercial use — terms confirmed on 2 November 2026 as suitable for a private family app

## 8. Review Checkpoints

This plan is a living document. It should be revisited:

- At the end of each phase, to confirm scope for the next
- Whenever a significant open question (see Section 7, Risks, Dependencies and Open Questions) is resolved
- As new users are invited and priorities evolve

---

## Appendix A: Personas

A set of representative users the project is designed for. These help ground feature decisions and prioritization in real needs.

### The Busy / Mobile-First Logger

**Jordan, 26, Nurse**
*"I'm not typing into six fields while I'm still holding my coffee."*

- **Goals:** Log expenses in the moment — while walking, in a queue, between tasks — with minimal friction; trust that a quick, casual sentence gets recorded accurately.
- **Frustrations:** Abandons expense tracking within a week or two because manual entry feels like a chore; screen-constrained mobile forms (dropdowns, date pickers) feel disproportionately slow for something as simple as "I bought coffee."
- **Technical Comfort:** Low to moderate — wants to open an app from the home screen and start typing.
- **Relationship to the Product:** Primary day-to-day end-user, and the persona the original problem statement was written around. Success looks like: logging an expense takes less time than opening a banking app.

### The Frugal Subscription-Avoider

**Dave, 41, Teacher**
*"I already pay for five subscriptions I forgot I had. I'm not adding a sixth to track that problem."*

- **Goals:** Track spending and stick to a budget without an ongoing monthly cost; set it up once and have it "just work" long-term.
- **Frustrations:** Frustrated that budgeting tools charge a subscription to manage money he's trying to save; has churned through multiple free-tier apps that eventually paywall core features.
- **Technical Comfort:** Low to moderate — happy to use an app someone else runs, as long as it's simple.
- **Relationship to the Product:** Primary end-user, cost-driven. Success looks like: no recurring bill, ever — and an app simple enough that he doesn't regret the switch from a paid one.

### The Invited Family Member

**Auntie Grace, 58, Retired Administrator**
*"Just tell me where to tap. And I don't want anyone else seeing what I spend."*

- **Goals:** Keep track of her own household spending with something her family has set up for her; see at a glance how this month compares to last.
- **Frustrations:** Finds most finance apps cluttered and intimidating; worries about who can see her information.
- **Technical Comfort:** Low — comfortable with WhatsApp and signing in with Google, but not much more.
- **Relationship to the Product:** Invited end-user with her own private account. Success looks like: she logs expenses without needing help, and trusts that her data is hers alone. Shared or family-wide budgets remain out of scope.

---

## Appendix B: Future / Out of Current Scope

Personas defined when the project was framed as a self-hosted, community-driven tool. Self-hosting is now a non-goal, but these are kept for reference should it return to scope.

### The Privacy-Conscious Home User

**Mei, 34, Product Manager**
*"I just don't want my spending habits sitting on someone else's server."*

- **Goals:** Track personal and household spending without exposing financial data to a third party; maintain full control over where her data lives and who can access it.
- **Frustrations:** Distrusts cloud-based finance apps, even ones with "bank-level encryption" claims; has looked into self-hosted alternatives before but found them either too barebones or too complex to set up.
- **Technical Comfort:** Moderate — comfortable following setup instructions and running a home server, but not a developer. Wants something she can install and mostly forget about.
- **Relationship to the Product:** Would require a self-hosted deployment with local inference. Not served by the hosted web app.

### The Self-Hoster / Homelab Enthusiast

**Priya, 29, DevOps Engineer**
*"If it doesn't have a docker-compose.yml, does it even count as self-hosted?"*

- **Goals:** Add expense tracking to an existing homelab stack alongside Plex, Home Assistant, etc.; wants clean, well-documented deployment and sensible defaults.
- **Frustrations:** Impatient with projects that claim to be "self-hostable" but assume a single specific OS or lack containerization; wants to inspect and, if needed, modify the stack (backend, DB, model) without fighting the architecture.
- **Technical Comfort:** High — can debug, contribute code, and adapt the deployment to her own infrastructure. Likely to raise GitHub issues or PRs.
- **Relationship to the Product:** Would require a self-hosted deployment option. Not served by the hosted web app.

### The Open Source Contributor

**Sam, 24, CS Student**
*"I want to see how far a local model can actually get with real-world messy text."*

- **Goals:** Contribute to a project with an interesting technical problem (local model inference, structured parsing from free-form text); build public portfolio work and learn from code review / collaboration.
- **Frustrations:** Bounces off projects with unclear contribution guidelines, no labeled "good first issue" tickets, or an unclear roadmap; loses motivation if PRs sit unreviewed.
- **Technical Comfort:** High — but may be new to some parts of the stack (e.g. hasn't used Ollama before). Learning-motivated as much as output-motivated.
- **Relationship to the Product:** Partly served by the CLI proof of concept, which still uses local inference. Community contribution is not a current focus.
