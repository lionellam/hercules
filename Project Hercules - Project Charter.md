# Project Hercules — Project Charter

**Natural Language Expense & Budget Tracker**

```
Version 0.23 · Draft
Last Reviewed: 1 January 2027
Produced with AI Assistance (Claude Code)
```

## Version History

| Version | Date | Author | Changes |
|---|---|---|---|
| 0.1 | 2026-07-03 | James Wong, Lionel Lam | Initial draft charter |
| 0.2 | 2026-07-05 | James Wong, Lionel Lam | Updated category taxonomy from fixed to per-user extensible; resolved fixed taxonomy open question |
| 0.3 | 2026-07-12 | James Wong, Lionel Lam | Updated model reference from Phi-4-mini to Phi-4 |
| 0.4 | 2026-07-12 | James Wong, Lionel Lam | Replaced "SLM" / "Small Language Model" terminology with "local model" / "locally-hosted language model" |
| 0.5 | 2026-10-26 | Lionel Lam | Reframed as a hosted, invite-only web app using a cloud language model (Claude Haiku 5.5); self-hosting moved to non-goals; architecture, goals, success criteria and risks updated accordingly. See Architecture document v0.1 |
| 0.6 | 2026-11-02 | Lionel Lam | Category management and per-category monthly budgets delivered ahead of Phases 3 and 4; data model and milestones updated |
| 0.7 | 2026-11-07 | Lionel Lam | Expense data model aligned with the Specification (date only; no time or payment method) |
| 0.8 | 2026-11-08 | Lionel Lam | Retiring categories delivered ahead of Phase 4 |
| 0.9 | 2026-11-09 | Lionel Lam | Categories are managed on the Categories & budgets page in Settings |
| 0.10 | 2026-11-09 | Lionel Lam | Monthly CSV export delivered ahead of Phase 4 |
| 0.11 | 2026-11-09 | Lionel Lam | Integrity check: Phase 2 marked complete |
| 0.12 | 2026-11-13 | Lionel Lam | A default currency per person is delivered; converting between currencies stays out of scope |
| 0.13 | 2026-11-13 | Lionel Lam | Integrity check: the currency non-goal reflects that other currencies are shown separately, not added in |
| 0.14 | 2026-11-14 | Lionel Lam | Accuracy review: milestones place category management and the CSV download under Phase 4, and budgets, spending pace and History search under Phase 3; the User data model includes the default currency |
| 0.15 | 2026-11-20 | Lionel Lam | Integrity check: the security question is marked addressed (Architecture decision 41); merchant names are also sent to the model when Intelligent Merchant Selection is on |
| 0.16 | 2026-11-22 | Lionel Lam | Constraints: Intelligent Merchant Selection sends this month's and last month's merchant names (1.5.6) |
| 0.17 | 2026-12-11 | Lionel Lam | Accuracy review: Phase 3 notes daily budgets on the Log screen and the experimental Daily Budget Alerts, delivered early; the data model points to Specification Section 5 for the full schema |
| 0.18 | 2026-12-15 | Lionel Lam | Accuracy review: title added; the dashboard non-goal notes the daily budget bars and Daily Budget Alerts, delivered early; the core flow covers any device and the review card; the data model is no longer marked proposed; small wording fixes |
| 0.19 | 2026-12-19 | Lionel Lam | Accuracy review: the privacy risk says category names are sent for parsing too; Phases 3 and 4 say what has been delivered and what is left; losing data is listed as an open risk; the CPMAI objective names the methodology and the PMI-CPMAI certification based on it, and is about applying the methodology rather than proving it; Phase 2 gives the release date of version 1.0.0 |
| 0.20 | 2026-12-24 | Lionel Lam | The multi-item question notes what the experimental Steadier Parsing tries (1.32.0) |
| 0.21 | 2026-12-28 | Lionel Lam | An experimental switch reads notes without AI (1.35.0) |
| 0.22 | 2026-12-29 | Lionel Lam | The experimental switch that read notes without AI is removed (1.36.0) |
| 0.23 | 2027-01-01 | Lionel Lam | The themes are a standard feature under Settings → Appearance (1.37.0) |

---

## Team / Collaborators

- James Wong
- Lionel Lam

## 1. Project Overview and Objectives

A hosted, mobile-first web app for logging and tracking personal expenses in plain language. Access is invite-only, for family members and close friends, with each person's data private to their own account. A cloud-hosted language model acts as the Natural Language Interface.

The objectives of this project are to address a personal need to manage and track individual expenses and budgets, and to apply, in a real project, the CPMAI (Cognitive Project Management for AI) methodology, which the PMI-CPMAI (PMI Certified Professional in Managing AI) certification is based on. The Phase 1 proof of concept (a Python CLI using a locally-hosted model, Phi-4 via Ollama) validated the natural language parsing approach; the web app moves inference to a cloud model for reliability, speed, and ease of hosting.

## 2. Problem Statement

Friction of maintaining an up-to-date expense and budget log can be due to the fiddly and cumbersome nature of some expense tracker apps. This project aims to reduce this friction by employing a Natural Language Interface. For personal and home use – this project aims to deliver a working solution without the expense of recurring subscriptions common among the alternatives on the market (e.g. YNAB). Running costs are kept minimal (model usage capped at US$5 per month; hosting on free tiers).

## 3. Goals / Non-Goals

**Goals**

- Natural language expense entry, parsed into structured data
- Review card to check and edit before saving (human-in-the-loop)
- Budget/expenses tracking by category (e.g. food, rent, shopping)
- Invite-only access via Google sign-in, restricted to an allow-list of family members and close friends
- Private data per account — no shared visibility between users
- Installable on the phone's home screen as a Progressive Web App (PWA)

**Non-Goals (Not in current scope)**

- Shared or collaborative budgets between users
- Converting between currencies (each person chooses a default currency, delivered November 2026; totals count only that currency, and spending in others is shown separately, not added in)
- Bank/account sync or import
- Receipt photo / OCR capture
- Dashboard for expenses and budget visualization beyond the monthly summary (daily budget bars on the Log screen and the experimental Daily Budget Alerts were delivered early, November–December 2026)
- Native mobile app / app store distribution
- Self-hosting / on-premises deployment (possible future option)
- Offline expense logging
- ~~Downloadable/exportable list of expenses (deferred beyond the first version)~~ *Delivered early: a month's expenses can be downloaded as CSV (November 2026)*

## 4. Core User Flow

1. User signs in with Google (allow-listed accounts only)
2. User enters a natural language expense (text only) on their phone, tablet or computer
3. Language model (Claude Haiku 5.5) parses the input into structured fields
4. App displays a review card with editable fields, over the Log screen
5. User reviews, corrects if needed, and saves
6. Data is saved to a cloud-hosted database, scoped to the user's account

## 5. Architecture Overview

> Full decision record maintained in the Architecture document.

- **Model:** Claude Haiku 5.5 via the Anthropic API
- **Application:** Next.js (TypeScript), frontend and backend
- **Database:** Neon (hosted Postgres)
- **Authentication:** Google sign-in with an allow-list
- **Hosting:** Vercel (free Vercel address for now)
- **Proof of concept:** the Python CLI (Phi-4 via Ollama, SQLite) remains as a separate, local, experimental tool

## 6. Data Model (High-Level)

- **User —** Google account, email, allow-listed, default currency
- **Expense —** amount, currency, category, date, merchant, remarks, and the original text as typed
- **Budget —** an optional monthly limit stored on each category; a fuller budget record (period, history) may follow in Phase 3
- **Category —** per-user, extensible taxonomy; new users are seeded with a starter list (e.g. Food & Dining, Transport, Groceries, Utilities, Other); users add, rename, retire and restore categories on the Categories & budgets page in Settings

*Full field-level schema maintained in the Specification (Section 5).*

## 7. Success Criteria

- Can log a day's expenses via natural language in under 30 seconds
- Parsing requires manual correction less than 10% of the time
- Model usage costs stay under US$5 per month

## 8. Open Questions / Risks

- How to handle multi-item entries in a single input? — *being tried (24 December 2026) with the experimental Steadier Parsing: one expense for the total, with the items in the remarks*
- ~~Finalize the fixed category taxonomy~~ — *Resolved: categories are per-user and extensible; new users are seeded with a starter list. See spec for details.*
- ~~Containerize the app, or run natively on the home server?~~ — *Resolved: hosted on Vercel; self-hosting is a non-goal for now.*
- Some personal data is sent to a cloud model provider (Anthropic) each time an expense is parsed — accepted, on the basis that API data is not used for training:
  - **Every time:** the text typed, and the names of the person's active categories, so the model can pick one
  - **Only with the experimental Intelligent Merchant Selection on:** the merchant names from this month and last month
- Dependency on third-party services (Anthropic, Vercel, Neon, Google)
- Losing data: everyone's expenses are in one Neon database, with no separate backup, and Neon's free plan can only restore the last 6 hours. Should there be regular backups, and where? (details in the Project Plan, Section 7)
- Users need a Google account to sign in
- ~~Security risks — how do we protect user data and API keys adequately?~~ — *Addressed (20 November 2026): a security review found access checks, database queries and secret handling sound; security headers and a framework update followed in 1.5.1 (Architecture decision 41). Two low-priority hardening items are set aside.*

## 9. Milestones (Draft - To be reviewed)

- **Phase 1 —** CLI parsing + local database (complete — proof of concept)
- **Phase 2 —** Web App v1: sign-in, log with confirmation, history, summary, edit/delete, CLI data import (complete — live since 1 November 2026; released as version 1.0.0 on 9 November)
- **Phase 3 —** Budgets & queries (partly delivered)
  - **Delivered early, November–December 2026:** monthly budgets per category, with spending pace; History search; daily budgets on the Log screen; and the experimental Daily Budget Alerts
  - **Still to do:** budget history, and asking about spending in plain language
- **Phase 4 —** Polish (partly delivered)
  - **Delivered early, November–December 2026:** category management, including retiring and restoring; the monthly CSV download; a default currency for each person; the other experimental features; and five themes, now chosen under Settings → Appearance
  - **Still to do:** a screen for managing the allow-list
