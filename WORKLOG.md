# Project Hercules — Work Log

```
Maintained by: Lionel Lam Song Poh, James Wong
Purpose: Record of work done, decisions made, challenges encountered, and assumptions held —
to serve as a lessons learned reference for current and future contributors.
Last updated: 1 January 2027
```

---

## 02 July 2026 — Project Initialisation

### What Was Done
- Created the GitHub repository and made the initial commit with the Project Charter.
- Added the Project Plan, including Appendix A (Personas) and a risks section.
- Added the MIT License with Lionel Lam and James Wong as co-copyright holders.
- Renamed the project plan file to follow the same naming convention as the charter.
- Added CPMAI (Cognitive Project Management AI) as a stated objective in the project plan.

### Decisions Made
- **MIT License chosen** — open source, permissive, community-friendly. Aligns with the project's stated goal of building for the community.
- **Two copyright holders** — both Lionel Lam and James Wong credited from the outset, reflecting co-creation intent.
- **CPMAI framework adopted** — the project is explicitly framed as a real-world validation of cognitive project development methodology, not just a utility app.
- **Claude Code used as AI pair** — all Claude-assisted commits are co-authored with `Claude Sonnet 4.6 <noreply@anthropic.com>` to maintain transparency in the git history.

### Assumptions
- The project will remain self-hosted and open source throughout its development.
- CPMAI will be applied progressively as the project matures beyond the POC phase.

---

## 03 July 2026 — Initial Backlog, ERD, and Specification

### What Was Done
- Added the Project Hercules Specification document (v0.1).
- Added the initial backlog (HRC-001 to HRC-023).
- Added the Entity Relationship Diagram (SVG, aligned with v0.4 data model).
- Added the feature breakdown structure by delivery phase.
- Added a stakeholder presentation deck (9 slides).
- Resolved several open questions in the specification:
  - User/profile model confirmed — multiple independent profiles on a single deployment, no cross-profile visibility.
  - "Other" category handling resolved — a dedicated `is_other` flag on the Category table; an `other_sub_label` field captures specificity without overloading `remarks`.
  - SLM role extended to include category suggestion from the user's active category list (not free-text invention).
  - Confirmation screen made mandatory — no parsed data is saved without user review.
  - Category taxonomy made extensible — not fixed at build time.
- Specification bumped from v0.1 through to v0.4 across the day's commits.
- Initial backlog was added then removed — superseded by the feature breakdown structure, which was deemed a cleaner representation at this stage.

### Decisions Made
- **SLM scope kept narrow (CPMAI-aligned)** — the SLM (Phi-4-mini via Ollama) is used only for the cognitive task of interpreting free text into structured fields. Storage, validation, retrieval, and editing are handled by deterministic application code. This keeps the AI surface area small, auditable, and technically grounded.
- **Human-in-the-loop is non-negotiable** — the confirmation screen is mandatory. No parsed data is ever written to the database without the user seeing and approving it first.
- **Audit trail by design** — the original natural language input is preserved verbatim alongside structured output, enabling future diagnostics and parsing quality review.
- **`other_sub_label` field added** — captures specificity (e.g. "gift", "charity") when the selected category is "Other", without conflating it with `remarks` (which is user-authored context, not categorisation).
- **Stakeholder deck removed** — added and removed on the same day; deemed premature for the current project phase.

### Assumptions
- The application will eventually support multiple user profiles, but the POC is single-user.
- Categories will be user-configurable in later phases; the POC uses a fixed flat list loaded from a text file.

---

## 04 July 2026 — Minor Documentation Fix

### What Was Done
- Fixed SLM acronym capitalisation in the project overview.

---

## 05 July 2026 — Diagrams, Wireframes, and POC Preparation

### What Was Done
- Added the "Log an Expense" process flow diagram (SVG, UPN-style, aligned with v0.4 spec).
- Added mid-fidelity application wireframes (SVG).
- Added a draw.io version of the flow diagram and exported it as PNG.
- Removed the SVG flow diagram — superseded by the draw.io version.
- Removed the feature breakdown structure and stakeholder deck — superseded.
- Added version history tables to the charter and project plan.

### Decisions Made
- **draw.io chosen over SVG for diagrams** — provides an editable source file (`.drawio`) alongside a rendered export (`.png`), making future updates easier without requiring SVG editing tools.
- **UPN-style process flow** — Universal Process Notation used for the "Log an Expense" flow to align with PM methodology standards and improve readability for non-technical stakeholders.
- **Wireframes at mid-fidelity** — sufficient to communicate layout and user flow without over-investing in visual design at the POC stage.
- **Feature breakdown and backlog removed** — the team decided to keep planning artefacts lean at this stage; detailed backlog management deferred to when development moves beyond the POC.

---

## 06 July 2026 — CLI Proof of Concept (Phase 1)

### What Was Done
- Built the CLI POC as a Python application under `poc/`.
- Created the following files:
  - `cli.py` — main entry point and application loop
  - `parser.py` — SLM call boundary (the only file that touches the model)
  - `db.py` — SQLite database operations (init, save, retrieve)
  - `models.py` — Pydantic data models (`ParsedExpense`, `Expense`)
  - `prompts/parse_expense.txt` — prompt template with `{raw_input}` and `{categories}` placeholders
  - `data/categories.txt` — 10 default expense categories (one per line)
  - `requirements.txt` — Python dependencies (`pydantic`, `ollama`)
  - `README.md` — setup and usage instructions
- Added `.gitignore` to exclude `__pycache__`, `*.pyc`, `venv/`, and `data/expenses.db`.
- Used Phi-4-mini via Ollama for the SLM step.

### Decisions Made
- **Python CLI chosen for the POC** — lightweight, no frontend required, easy to run locally. Appropriate for validating the core expense parsing flow before committing to a web stack.
- **SQLite chosen for storage** — zero-configuration, file-based, no server required. Appropriate for a single-user local POC; can be replaced with PostgreSQL or similar in a production deployment.
- **Pydantic for data validation** — provides type checking and structured parsing of SLM JSON output with minimal boilerplate. Acts as a gatekeeper between the model's output and the rest of the application.
- **SLM boundary isolated in `parser.py`** — all model interaction is contained in a single function (`parse_expense()`). This makes it easy to swap models, migrate to a web backend, or replace the SLM without touching other parts of the application.
- **Categories loaded from a text file** — one category per line in `data/categories.txt`. Keeps categories configurable without code changes; the naming convention (`categories_default.txt`) anticipates future per-user category lists.
- **Human-in-the-loop confirmation screen implemented** — consistent with the spec. Every parsed expense is shown to the user before saving. The user can edit any field or discard entirely.
- **`was_edited` flag recorded** — tracks whether the user modified any parsed field before saving. Acts as a proxy signal for parsing accuracy over time.
- **`raw_input` stored verbatim** — the original natural language text is preserved alongside the structured record, consistent with the audit-trail design principle.
- **Prompt uses `.replace()` not `.format()`** — the prompt template contains JSON curly braces `{}` which would conflict with Python's `str.format()`. Simple string replacement avoids this.

### Challenges and Fixes
- **Model wraps JSON in markdown code fences** — Phi-4-mini returned ` ```json { } ``` ` instead of raw JSON. Fixed by stripping the fence before parsing: if the response starts with ` ``` `, split on newlines and drop the first and last lines.
- **Pydantic model immutability** — `raw_input` was not initially declared in `ParsedExpense`, causing an error when trying to set it after parsing. Fixed by adding `raw_input: Optional[str] = None` and using `model.model_copy(update={"raw_input": raw})`.
- **`pip` not found on macOS** — system Python blocked direct pip install. Fixed by creating a virtual environment: `python3 -m venv venv` and using `venv/bin/pip`.

### Assumptions
- Ollama is running locally and Phi-4-mini is already pulled.
- The POC is single-user; no authentication or profile selection is required at this stage.
- The `poc/` directory is a subdirectory of the main project repository, not a separate repo.

---

## 11 July 2026 — Housekeeping

### What Was Done
- Added draw.io backup files to `.gitignore` to prevent build artefacts from being committed.

---

## 12 July 2026 — Month-to-Date Summary, Date Normalisation, and Model Switch

### What Was Done

#### Month-to-Date Summary Feature
- Added a `summary` / `s` command to the CLI showing month-to-date spending totals grouped by category.
- Added `get_monthly_summary()` to `db.py` — queries expenses filtered by the current year-month prefix.
- Updated the startup hint text to list all available commands.

#### Date Normalisation
- Identified that `date` was stored as free text (e.g. "today", "yesterday") from the original prompt, making SQL date filtering unreliable.
- Updated `prompts/parse_expense.txt` to instruct the SLM to return dates in `YYYY-MM-DD` format.
- Injected `{today}` (today's actual date) into the prompt at runtime via `parser.py` so the model can resolve relative date terms.

#### Test Plan and Results
- Created `poc/TEST_PLAN.md` — 10 test cases covering startup, expense logging, confirmation screen, history, summary, and edge cases.
- Ran all test cases via automated stdin piping.
- **TC-03 (relative date — "yesterday")** initially failed: Phi-4-mini resolved the day and month correctly but used the wrong year (`2023` instead of `2026`). Fixed by tightening the prompt to explicitly prohibit use of any year other than the one in `{today}`, and to frame relative date resolution as arithmetic counting back from `{today}`.
- Created `poc/TEST_RESULTS.md` documenting round 1 results, the fix applied, and round 2 confirmation.

#### Explicit Back-Date Issue — Investigation
- Discovered that expenses logged with an explicit past date (e.g. "07 July 2026") were consistently being stored as today's date, requiring the user to manually edit field `[4]` on the confirmation screen.
- Confirmed via database inspection: all 6 records for 07 July 2026 had `was_edited = 1`.
- Investigated root cause systematically:
  - Multiple prompt revisions attempted (priority rules, few-shot examples, chain-of-thought framing) — none resolved the issue with Phi-4-mini.
  - Tested llama3.2 — same failure pattern.
  - Discovered that the full prompt entered directly in the Ollama desktop app returned the correct date. The desktop app maintains a conversational context (stateful), whereas the Python `ollama.generate()` API is stateless (single-shot). Small models rely on conversational context to reason correctly about conditional date logic; without it, they default to today.
  - Confirmed via direct Python API test: the same prompt that works in the Ollama desktop app fails via `ollama.generate()`.

#### Model Switch to Phi-4 (Full)
- Downloaded the full Phi-4 model (9 GB) and tested it against all date format scenarios via the Python API.
- Results: all 9 date format scenarios passed — explicit dates in all common formats (`07 July 2026`, `7 July`, `07-July-2026`, `2026-07-07`, `7th July 2026`, `July 7 2026`), relative dates ("yesterday"), and no date (default to today).
- Switched the POC from `phi4-mini` to `phi4` by updating `MODEL_NAME` in `parser.py`.
- Updated the CLI banner to reflect the model change.

#### Database Cleanup
- Identified and deleted 4 test records (IDs 1–4) created during development and testing:
  - Record 1: date stored as `"today"` (pre-normalisation), duplicate entry
  - Record 2: duplicate Ya Kun entry from TC-02 test run
  - Record 3: wrong year (`2023-07-11`) from TC-03 before date fix
  - Record 4: generic test input ("lunch $15") from TC-04

### Decisions Made
- **Phi-4 (full model) adopted over Phi-4-mini** — the date issue proved to be a fundamental limitation of small model reasoning in stateless API calls, not a prompt engineering problem. After exhausting prompt-level fixes and testing llama3.2, the full Phi-4 model was found to resolve all date formats correctly. The trade-off (9 GB vs 2.5 GB, slower response) is acceptable for a local POC.
- **`dateparser` Python library considered but deferred** — an alternative fix was to move date resolution entirely into Python (`dateparser` library handles all common formats). This remains on the backlog as a future option, particularly if the project moves to a lighter model in production. It is the recommended approach if Phi-4 proves too slow or resource-intensive in practice.
- **Prompt kept clean rather than over-engineered** — after testing multiple prompt variants (rules-based, few-shot, chain-of-thought), the final prompt is intentionally lean. Complexity in the prompt did not improve small model accuracy; what mattered was model capability.
- **Test artifacts committed to the repository** — `TEST_PLAN.md` and `TEST_RESULTS.md` kept in `poc/` as part of the project record, not discarded after testing.
- **Database cleanup done manually via Python script** — no migration tooling used at POC stage; direct SQLite deletion is sufficient.

### Challenges
- **Stateless vs. stateful model behaviour** — the most significant discovery of this session. The Ollama desktop app (stateful chat) and the Python API (stateless single-shot) produce different outputs for the same prompt and model. This is a fundamental architectural consideration for any project using local SLMs via API: do not assume desktop app behaviour translates to API behaviour.
- **Small model instruction-following ceiling** — both Phi-4-mini and llama3.2 failed identically on explicit back-dated entries via the API, despite the prompt clearly stating the expected behaviour. This is not a prompt problem — it is a model capability ceiling. The lesson: for tasks requiring conditional reasoning (if X, do Y; else Z), a minimum model size threshold applies. For local Ollama models, 7B+ parameters is the practical minimum for reliable instruction-following in stateless calls.
- **Few-shot examples did not help small models** — contrary to common prompt engineering advice, adding few-shot examples to the prompt did not improve small model accuracy on the date task. The models appeared to pattern-match on the example outputs (all using today's date) rather than reason from the examples. This may be specific to the date-reasoning task or to models below a certain capability threshold.

### Assumptions
- Phi-4 (full) will remain performant enough for local POC use on the development machine.
- The `dateparser` approach remains viable as a fallback if model performance becomes an issue.
- Real expense data entry begins from 07 July 2026; records prior to that date in the database are test artefacts.

---

## 12 July 2026 — Flow Diagram Update

### What Was Done
- Updated the "Log an Expense" flow diagram (`.drawio`) and re-exported the PNG.

---

## 12 July 2026 — Documentation Terminology Updates

### What Was Done

#### Model Reference Update (Phi-4-mini → Phi-4)
- Updated all references to `Phi-4-mini` → `Phi-4` across the three project documents: Charter (v0.3), Project Plan (v0.4), and Specification (v0.5).
- Also updated `poc/parser.py` (MODEL_NAME constant) and `poc/README.md` (prerequisites section) to reflect the model switch.

#### Terminology Update (SLM → Local Model)
- Replaced all content-level uses of "SLM" (Small Language Model) and "Small Language Model" with "local model" and "locally-hosted language model" across Charter (v0.4), Project Plan (v0.5), and Specification (v0.6).
- Historical version history rows that referenced "SLM" were left unchanged as they record past decisions.

### Decisions Made
- **"Local model" preferred over "SLM"** — Phi-4 at 14B parameters does not accurately fit the Small Language Model classification (typically applied to models in the 1–7B range). "Local model" better reflects the architectural intent of the project: the defining characteristic is that the model runs on-premises via Ollama, not that it is small. The CPMAI-aligned design principle (narrow cognitive scope) remains unchanged.

---

## 12 July 2026 — History Command Update and Category Addition

### What Was Done
- Changed the `history` / `h` command to show all expenses for the current calendar month, replacing the previous fixed limit of 10 most recent entries.
- Added `get_monthly_expenses()` to `db.py` — queries expenses filtered by the current year-month prefix, ordered by date then creation time. Mirrors the scoping approach used by `get_monthly_summary()`.
- Updated the history display header to show the month and year (e.g. `EXPENSES — July 2026`), consistent with the summary view.
- Added **Household** as a new expense category in `poc/data/categories.txt`.

### Decisions Made
- **History scoped to month-to-date** — aligns the history view with the summary view, making both commands consistently month-scoped. The previous "last 10" behaviour was arbitrary and less useful for reviewing a month's spending.

---

## 16 July 2026 — Single-Click Launcher

### What Was Done
- Created `Hercules.command` — a shell script at the project root that activates the venv and launches the CLI, double-clickable from Finder with no terminal setup required.
- Fixed a path issue on first launch: the script initially `cd`'d to the project root, causing `sqlite3.OperationalError: unable to open database file` because `db.py` resolves `data/expenses.db` relative to the working directory. Fixed by `cd`-ing into `poc/` before launching.

### Decisions Made
- **Shell script (`.command`) chosen over Automator or Platypus** — simplest option with no new dependencies. Covers the goal (single-click launch, no venv setup) with minimal complexity. Electron was considered but ruled out as the interaction quality inside the app was not a concern at this stage.
- **Launcher kept in the project root** — natural home alongside the rest of the project; easy to find and double-click from Finder or pin to the Dock's file area.

---

## 16 July 2026 — Previous Month Summary in Summary Command

### What Was Done
- Extended the `summary` / `s` command to show both the previous month's full summary and the current month-to-date summary in a single view, with the previous month displayed first.
- Added `get_previous_month_summary()` to `db.py` — derives the previous month's year-month prefix by stepping back from the first day of the current month, then queries using the same `date LIKE 'YYYY-MM-%'` pattern as `get_monthly_summary()`.
- Refactored `show_monthly_summary()` in `cli.py` by extracting a reusable `_print_summary_block()` helper to avoid duplicating the table-rendering logic for each month.

### Decisions Made
- **Previous month shown first** — provides a natural reading order from older to newer, and gives the previous month as a reference point before seeing the current month's running total.
- **Empty previous month handled gracefully** — if no expenses exist for the previous month, a "No expenses recorded" note is shown rather than an empty table.

---

## 30 August 2026 — Summary Table Alignment Fix

### What Was Done
- Fixed column misalignment in the `summary` command when a category name exceeds 22 characters (e.g. "Professional Development").
- Updated `_print_summary_block()` in `cli.py` to calculate the category column width dynamically based on the longest category name in the results, with a minimum of 22 characters.

### Decisions Made
- **Dynamic column width** — a hardcoded width is fragile as categories are user-configurable. Sizing to the longest name ensures the table always renders correctly regardless of what categories exist.

---

## 26 October 2026 — Web App UI Mockup

### What Was Done
- Added **Professional Development** as a new expense category in `poc/data/categories.txt`, and saved a backup of the parser prompt template to `poc/prompts/Backup/parse_expense.txt`.
- Created a clickable, mobile-first HTML mockup of a proposed web app UI at `design/ui-mockup.html`, covering four screens:
  - **Sign in** — a single "Sign in with Apple" button.
  - **Log** — natural language input with an inline, editable review card (amount, category, merchant, date, remarks) and Save / Discard actions.
  - **History** — month-to-date entries grouped by day, with a month switcher and an "edited" tag on corrected entries.
  - **Summary** — current / previous month toggle, total spent with change vs the previous month, and per-category bars.
- The mockup's parsing is a simple keyword and pattern-matching stand-in to demonstrate the flow; no language model is called.

### Decisions Made
- **Mobile-first** — expenses are typically logged on the go, so the log screen is designed for one-handed use with a bottom tab bar.
- **Clean, minimal visual tone** — monochrome with a single accent, following the system light / dark setting.
- **User authentication via Sign in with Apple** — replaces the Phase 1 hardcoded profile picker described in the Specification.
- **Confirmation shown inline, not on a separate screen** — preserves the mandatory human-in-the-loop review from the Specification while keeping logging to a single screen.

### Assumptions
- The web app will reuse the existing parser prompt, with the review, edit, and save flow unchanged.
- Moving to a cloud-hosted model and Apple sign-in will require updates to the Charter and Specification; an architecture proposal will be drafted for review before any app code is written.

---

## 26 October 2026 — Web App Architecture Decisions and Document Updates

### What Was Done
- Worked through a 21-question decision list covering users and access, the language model, hosting and data, the application stack, first-version scope, and process.
- Created the **Architecture document** (v0.1), recording all 21 decisions with the reason for each, plus a system overview diagram.
- Updated the **Project Charter** (v0.4 → v0.5), **Project Plan** (v0.5 → v0.6) and **Specification** (v0.6 → v0.7) to reflect the hosted web app.
- In the Project Plan, added an **Invited Family Member** persona and moved the Mei, Priya and Sam personas to a new Appendix B (Future / Out of Current Scope). Sam's quote was updated to remove the outdated reference to a 3.8B model.

### Decisions Made
- **Reframed as a hosted, invite-only family app** — self-hosting and local inference moved to non-goals. A "two tracks" framing (hosted app plus self-hosted CLI) was considered but not chosen.
- **Google sign-in with an allow-list** — Sign in with Apple was the first choice, but it requires a paid Apple Developer Program membership (US$99/year); Google sign-in is free and also covers Android users.
- **Claude Haiku 5.5 via the Anthropic API** — fast and inexpensive for simple extraction; structured outputs guarantee valid JSON. Sending expense text to a cloud provider was accepted, on the basis that API data is not used for training.
- **Cost guards** — US$5/month spend limit on the Anthropic account and 100 parses per user per day.
- **Vercel, Neon and Next.js (TypeScript)** — chosen together; Python was not required for the web app, and SQLite cannot persist on Vercel.
- **CLI kept separate** — it continues as a local, offline, experimental tool using Phi-4 and SQLite; existing CLI data will be imported into the web app once.
- **First version limited** to sign-in, Log, History and Summary, with edit and soft delete; installable as a PWA; SGD only; no offline logging; per-user categories with no management screen.

### Assumptions
- James Wong may review these decisions later; the new document versions are authored by Lionel Lam only.
- The Vercel Hobby plan's terms permit a personal, non-commercial family app (to be confirmed on sign-up).

---

## 26 October 2026 — Mockup Updated to Google Sign-In

### What Was Done
- Replaced the "Sign in with Apple" button in `design/ui-mockup.html` with a standard "Sign in with Google" button (multicolour Google logo, Google's light and dark button colours).
- Updated the sign-in screen's note to "Invite only. Your expenses are private to your account."
- Marked the mockup follow-up as done in the Architecture document.

### Decisions Made
- **Follow Google's standard button styling** — a recognisable, familiar sign-in button, consistent with Google's branding guidance, rather than restyling it to match the app's monochrome theme.

---

## 26 October 2026 — Web App v1 Built (Local)

### What Was Done
- Built the Phase 2 web app in a new `web/` folder: Next.js 16 (TypeScript), Auth.js with Google sign-in, Postgres via `pg`, and the Anthropic SDK.
  - **Screens:** Google sign-in, Log (with inline review card), History (month-by-month, tap to edit or delete), Summary (current and previous month, with change vs the previous month).
  - **Parser:** the CLI prompt ported to TypeScript, calling Claude Haiku 5.5 with structured outputs; the category is constrained to the user's own list. Locally, a keyword stand-in is used when no API key is set.
  - **Access:** allow-list stored in an `allowed_emails` table and re-checked on every request; uninvited accounts see a friendly "not invited" message. Sessions last 90 days.
  - **Safeguards:** 100 parses per user per rolling 24 hours; soft delete; edits recorded with `updated_at` and the `edited` flag.
  - **PWA:** web manifest and generated app icons for Add to Home Screen.
  - **Scripts:** `db:migrate`, `allow` (add / remove / list), and `import:cli` (one-off import of the CLI's SQLite data, with a dry-run option).
- Tested end to end locally (PGlite database, dev sign-in): sign-in refusal and success, parse and save, History month navigation, edit, soft delete, Summary, and the import of all 229 CLI records (monthly counts and totals match the CLI exactly).
- Added `web/README.md` with local setup and step-by-step deployment instructions.
- Added a `source_ref` field to the Expense table in the Specification.

### Decisions Made
- **Allow-list in a database table** — invitations take effect without redeploying.
- **Imported records tracked by their CLI id (`source_ref`)** — the first approach (matching on raw text and timestamp) would have silently skipped 11 genuine expenses, because a batch of CLI records shares identical text and timestamps.
- **History shows the original text when there is no merchant** — most CLI records have no merchant, so a dash was uninformative.
- **Dev sign-in for local testing only** — enabled by `DEV_LOGIN=true` and never available in production builds.
- **Today's date comes from the phone** — so relative dates ("yesterday") resolve in the user's own timezone, not the server's.

### Assumptions
- Deployment still requires accounts and keys to be set up by the owner (Anthropic, Vercel, Neon, Google Cloud); see `web/README.md`.

---

## 26 October 2026 — Real Parsing Verified with Claude Haiku 5.5

### What Was Done
- Added an Anthropic API key locally (in `web/.env.local`, which is not committed) and tested the real parser with six informal inputs. All were parsed correctly, including relative dates ("yesterday", "last Friday"), slang amounts ("12 bucks"), dates without a year ("3 Oct"), and category choices such as Household for aircon servicing and Professional Development for an online course. Responses took about 1–3 seconds.
- Fixed a bug found during testing: a detected non-SGD currency (e.g. "USD 15") was shown and saved as SGD. The review card now shows the detected currency, it is saved with the expense, and lists show the currency for non-SGD amounts. Summaries still add amounts without conversion, as decided.

### Decisions Made
- **Stayed with Claude Haiku 5.5** — Gemini's free tier was considered but not chosen, because its terms allow free-tier inputs to be used to improve Google's products. Recorded in the Architecture document (decision 5).

---

## 01 November 2026 — Web App v1 Live on Vercel

### What Was Done
- Deployed the web app to Vercel (Hobby plan) from the `web/` folder: `https://hercules-eta-three.vercel.app`. Pushes to `main` now redeploy automatically.
- Created a Neon Postgres database (`hercules-db`, Free plan, Singapore region) through Vercel's Storage tab, applied the schema, and verified it with a read-only check against `db/schema.sql` (all tables, columns, indexes and foreign keys present).
- Set up Google sign-in in Google Cloud (project `hercules-513414`): an External consent screen named "Hercules" and an OAuth client ("Hercules web") with redirect URIs for the Vercel address and `localhost:3000`.
- Added the production settings in Vercel: `ANTHROPIC_API_KEY`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `DATABASE_URL` (from Neon).
- Signed in on the live site, then imported the CLI history: 229 records imported, 0 skipped, 0 invalid. History shows July and August correctly.
- Allowed the local dev server to be opened from a phone on the home network (`allowedDevOrigins` in `web/next.config.ts`), for trying the app on an iPhone before deployment.

### Decisions Made
- **Kept the generated Vercel address** (`hercules-eta-three.vercel.app`) rather than renaming it.
- **Google consent screen stays in Testing mode** — each invitee is added as a Google test user (limit 100) as well as to the Hercules allow-list. Publishing would require a home page, a privacy policy and, most likely, a custom domain, which is more than a family app needs for now.
- **Neon variables use the `DATABASE` prefix** — so the connection string arrives as `DATABASE_URL`, the name the app already expects.
- **Summary stays limited to this month and last month for v1** — imported July and August data is viewable in History; a month switcher for Summary was considered and deferred.

### Challenges
- Vercel asks for an authenticator code before deploying or redeploying, which the owner must enter; a first redeploy attempt silently did not go through because of this prompt.
- The project owner is not automatically a Google test user; the owner's own email had to be added to the test-user list before the first sign-in.

### Assumptions
- Vercel's Hobby plan terms suit a private, non-commercial family app (still to be confirmed by the owner).

---

## 02 November 2026 — Editable "Today" List on the Log Screen

### What Was Done
- Expenses in the "Today" list on the Log screen can now be tapped to open the same edit sheet as History, to edit or delete them (deletion still asks for confirmation and is a soft delete).
- Moved the edit sheet into a shared component used by both the Log and History screens.
- Updated the Specification to v0.8 (process flow step 8).
- Tested locally: saved an expense, edited its amount from the Today list (list refreshed with the "edited" tag), deleted it, and confirmed History's edit sheet still works.

### Decisions Made
- **Reuse History's edit sheet rather than editing inline** — one consistent way to edit an expense across the app, and no new code paths on the server.

---

## 02 November 2026 — First Family Member Invited

### What Was Done
- Invited the first family member: added as a Google test user in the Hercules Google Cloud project, and to the Hercules allow-list in the live Neon database.
- Confirmed with `npm run allow -- list` against Neon that the allow-list holds exactly two emails: the owner's (added 1 Nov) and the family member's (added 2 Nov).

### Challenges
- Google Cloud's "Add users" panel did not save the test user on the first click of Save (the same happened on 1 Nov); a second Save worked. Worth re-checking the test-user list after adding someone.

---

## 02 November 2026 — Today's Spend by Category on the Log Screen

### What Was Done
- Added a "Today by category" section below the Today list on the Log screen: today's total spend, then one row per category (largest first) with the number of expenses, the amount, and a bar, matching the Summary screen's style. It only appears once something has been logged today.
- Totals are worked out in the app from today's expenses, which the Log screen already loads, so no server changes were needed. They update straight away after saving, editing or deleting an expense.
- Updated the Specification to v0.9 (process flow step 8).
- Tested locally with three test expenses in two categories (totals correct, sorted largest first), then deleted one from the Today list and confirmed the totals updated. Test data removed afterwards.

### Decisions Made
- **Amounts are added without currency conversion** — the same rule as Summary, since the first version is SGD only.

---

## 02 November 2026 — Vercel Hobby Plan Confirmed

### What Was Done
- Confirmed in Vercel's billing settings that the team is on the Hobby plan (active), with no payment method on file and no paid add-ons, so no charges can arise.
- The owner reviewed the Hobby plan terms and confirmed they suit a private, non-commercial family app. Ticked on the Go-Live Checklist and marked as done in the Architecture document's follow-ups.

---

## 02 November 2026 — Faster Page Loads

### What Was Done
- Investigated slow navigation between screens and found two causes: the live server was running in Vercel's default US East region (`iad1`) while the Neon database is in Singapore, and each screen discarded its data when left, so every tab switch reloaded it.
- Measured the live site before the change: four test requests, made without signing in, each took 1.1–1.5 seconds.
- Added `web/vercel.json` to run the server in Singapore (`sin1`), next to the database. Confirmed on the live site after deployment: requests are now served from `sin1`. The same test, again made without signing in, took 0.06–0.88 seconds across five requests, compared with 1.1–1.5 seconds before. Signed-in requests have not been timed.
- Added an in-memory cache to the app. It loads this month's expenses and Summary when the app opens. Screens show the last-loaded data straight away and refresh it in the background. Any save, edit or delete reloads everything held.
- Updated the Architecture document to v0.2 (decisions 22 and 23) and the Specification to v0.10 (process flow step 8).
- Tested locally with an artificial delay on every request: tabs with loaded data opened within 60 ms despite a 1.5-second delay. Editing an expense updated History, Today and Summary, deleting it returned the totals to their previous values, and a failed background refresh left the existing data on screen. Type-check, lint and a production build all passed.

### Decisions Made
- **Keep cached data in memory only** — nothing stays on the device once the app closes or the user signs out. The trade-off is that cold starts are not sped up by the cache.
- **No server-side caching** — the allow-list is re-checked on every request so that removing someone takes effect immediately, and the region move is expected to remove most of the delay.
- **Show last-loaded data while refreshing** — a figure can look out of date for a moment after a change or an entry from another device, until the refresh finishes.

### Assumptions
- The first open after a quiet spell will still be slower, because Neon's free plan suspends an idle database and Vercel's server needs a moment to start. The Parse button's speed also depends on the model's response time.

---

## 02 November 2026 — Pie Chart on the Summary Screen

### What Was Done
- Added a "Share of spend" pie chart below the category list on the Summary screen, with a legend showing each category's name and percentage. It follows the selected month and uses the data Summary already loads, so no server changes were needed.
- Updated the Specification to v0.11 (process flow step 8).
- Ran the chart colours through a palette validator for colour-blind separation and contrast against the app's own backgrounds, in light and dark mode. All hard checks passed. Three light-mode colours are below 3:1 contrast against white, so the legend and the category list carry the labels.
- Tested locally with real data and with mocked summaries: none, one, two, six, seven and 14 categories, at 320 and 375 pixels wide. Fixed cut-off legend names, a "100%" label beside "<1%", an over-bright grey slice in dark mode and a label collision at 320 pixels. Type-check, lint and a production build all passed.

### Decisions Made
- **At most six slices** — with more than six categories, the largest five are shown and the rest are grouped as "Everything else", because 14 slices would be unreadable. The full list stays directly above the chart.
- **"Everything else" rather than "Other"** — "Other" is already a real category.
- **No chart for fewer than two categories** — a full circle adds nothing to the single row above it.
- **Colours follow rank, not category** — the largest category is always blue, so a category's colour can differ between months. Fixed colours were not used because 14 categories cannot have distinct colours without some looking alike.

---

## 02 November 2026 — Wider Layout and Light/Dark Toggle

### What Was Done
- Made the app moderately responsive. Below 768 pixels wide, the phone layout is unchanged apart from the toggle. From 768 pixels, the app grows to a maximum of 820 pixels wide, centred on the screen. Log shows Today and Today by Category side by side, Summary shows the category list beside a larger pie chart, and edit sheets become centred dialogs. The sign-in page keeps its narrower width.
- Added a light/dark toggle at the top right of the Log, History and Summary screens. It follows the device's setting until first used, then remembers the choice in that browser. A saved choice is applied before the page first draws, so dark mode doesn't flash white, and the phone's status bar colour is updated to match on the main screens.
- Updated the Architecture document to v0.3 (decisions 24 and 25).
- Tested locally at 375, 768 and 1280 pixels wide: no sideways scrolling and the expected columns and centred dialog. Tested the toggle in both directions, including a saved choice that differs from the device's setting and surviving a reload, with no hydration errors. Type-check, lint and a production build all passed. Not yet tried on a physical iPhone or iPad.

### Decisions Made
- **Keep the bottom tab bar at every width** — one way to navigate, and it suits a tablet. A top bar or sidebar would be a larger redesign than "moderately responsive" calls for.
- **Keep History in one column** — it is a single list, so two columns would add nothing.
- **Save the theme in the browser, not the database** — it is a display preference for each device, so it doesn't follow the user across devices. Once used, the toggle overrides the device's setting and there is no option in the app to return to following it.
- **No toggle on the sign-in page** — that page follows a saved choice or the device's setting.

---

## 02 November 2026 — Fixed Top Section on the Log Screen

### What Was Done
- The date, "Log an expense" heading, text input and Parse button now stay fixed at the top of the Log screen while the review card and lists scroll beneath them. The theme toggle, any error, the offline notice and the "Saved" message are in the same section, so they stay visible too.
- Pressing Parse now returns to the top of the screen, because the review card could otherwise open out of view when the list has been scrolled.
- Updated the Specification to v0.12 (process flow step 1).
- Tested locally with 25 mocked expenses and a mocked parse at phone and tablet widths, in light and dark mode: the section stays in place while scrolling, the toggle works when scrolled, and the review card opens in view. Type-check, lint and a production build all passed. Not yet tried on a physical iPhone, including with the on-screen keyboard open.

### Decisions Made
- **Log screen only** — History and Summary scroll as before, since they have no input to keep within reach.
- **The review card scrolls** — it is too tall to fix in place on a phone without leaving almost no room for anything else.
- **Not fixed on very short screens** — below 500 pixels tall, such as a phone held sideways, the section scrolls with the page, so it doesn't take up most of the screen.

---

## 02 November 2026 — Today's Total in the Log Screen's Fixed Section

### What Was Done
- Added a "Spent today" line directly below the text input on the Log screen, inside the fixed top section, so today's total stays visible while the list scrolls. It updates after saving, editing or deleting an expense, and uses the same reload as the Today list, so no server changes were needed.
- Updated the Specification to v0.13 (process flow step 1).
- Tested locally with no expenses and with 25 mocked expenses (24 dated today): the total counted only today's and matched the expected sum and the Today by Category total, and the line stayed in place while scrolling. Type-check, lint and a production build all passed.

### Decisions Made
- **Amounts are added without currency conversion** — the same rule as Summary and Today by Category, since the first version is SGD only.
- **Keep the total in Today by Category as well** — that heading scrolls away with the list, so the two serve different moments.

---

## 02 November 2026 — Pie Chart Shown for Every Month with Expenses

### What Was Done
- The owner asked for the pie chart on both month tabs in Summary. It had been hidden for months with only one category, which is why it could be missing from the current month. This reverses the earlier "no chart for fewer than two categories" decision.
- A month with one category now shows a full circle at 100%. A month with no expenses still shows only the "No expenses this month." message, as there is nothing to chart.
- Updated the Specification to v0.14 (process flow step 8).
- Tested locally on both month tabs with local data, and with mocked summaries of none, one and two categories. Type-check, lint and a production build all passed.

---

## 02 November 2026 — Categories Screen and Monthly Budgets

### What Was Done
- Added a fourth tab, Categories, listing the user's categories with their monthly budgets. Categories can be added and renamed, and each can have an optional monthly budget in SGD.
- Added a `monthly_budget` column to the `categories` table (`db/schema.sql`). The migration is safe to re-run and does not change existing data. It must be applied to Neon before this code is deployed.
- Summary now shows "x of budget" beside a category for the current month only, when that category has a budget. Previous months show the total alone.
- Categories now load through the in-memory cache, so changes reach the Log, History and Summary screens straight away.
- Updated the Charter to v0.6, the Project Plan to v0.7, the Architecture document to v0.4 (decisions 26 and 27; decision 17 superseded) and the Specification to v0.15.
- Tested locally: add, rename and budget changes through the screen; duplicate names regardless of capitals; blank names, line breaks and invalid budgets; "Other" keeping its name and last place; another user's category refused; renames carrying through History and Summary; 320 pixels and tablet widths. A real parse of "vet checkup for my dog" chose a newly added "Pets" category. Test data removed afterwards. Type-check, lint and a production build all passed.

### Decisions Made
- **Keep "Other" fixed** — the application falls back to it by name, so it can't be renamed and stays last. Its budget can still be set.
- **No deleting or retiring yet** — an older expense in a retired category would not open and save correctly in the edit sheet. To be handled as a separate change.
- **Store budgets as a column, not a table** — only the current amount is kept, so past months aren't compared against budgets. A table can replace it if budget history is needed.
- **Limit of 50 categories per user** — every category is sent to the language model with each parse, so the list needs an upper bound.

### Assumptions
- A category with a budget and no spend this month doesn't appear in Summary, because Summary lists only categories with spending.
- The bars in Summary still compare categories with each other rather than with their budgets.

---

## 02 November 2026 — Summary Bars Show Spend Against Budget

### What Was Done
- In the current month on Summary, a category with a budget now has a bar showing the share of its budget used, full at 100% or above. Categories without a budget, and all categories in the previous month, keep bars relative to the month's largest category.
- Updated the Specification to v0.16 (process flow step 8) and the wording of Architecture decision 27.
- Tested locally with mocked summaries: under, exactly at and over budget, no budget, and the previous month ignoring budgets. Type-check, lint and a production build all passed.

### Assumptions
- An over-budget bar looks the same as one exactly at budget; the "x of budget" text shows the difference.

---

## 02 November 2026 — Over-Budget Bars Turn Red

### What Was Done
- In the current month on Summary, a category's bar turns red once its spend is above its budget. A category exactly on budget stays in the normal colour. This replaces the earlier assumption that over-budget bars would look the same as bars exactly at budget.
- Updated the Specification to v0.17 (process flow step 8).
- Tested locally with mocked summaries in light and dark mode: over budget, one cent over, exactly on budget, under budget and no budget, with no red bars in the previous month. Type-check, lint and a production build all passed.

---

## 02 November 2026 — Fixed Top Section on the History Screen

### What Was Done
- The "History" heading, theme toggle and month switcher now stay fixed at the top of the History screen while the list scrolls, using the same fixed section as the Log screen. This changes the earlier decision to fix the top section on the Log screen only.
- Switching month now returns to the top of the list, because the new month would otherwise open partway down.
- Updated the Specification to v0.18 (process flow step 8). *Amended 7 November 2026: the step 8 sentence was placed in the v0.10 version history row by mistake instead of step 8; moved to step 8 and the v0.10 row restored in Specification v0.24.*
- Tested locally at phone and tablet widths with local data: the section stays in place while scrolling, the month buttons work and the toggle stays reachable when scrolled, and the edit sheet opens above the section. Log, Summary and Categories were rechecked. Type-check, lint and a production build all passed.

---

## 02 November 2026 — Fixed Top Section on the Summary Screen

### What Was Done
- The "Summary" heading, theme toggle and month selector now stay fixed at the top of the Summary screen while the content scrolls, using the same fixed section as Log and History.
- Switching month now returns to the top of the screen, as on History.
- Updated the Specification to v0.19 (process flow step 8). *Amended 7 November 2026: as with v0.18, the step 8 change was placed in the v0.10 version history row by mistake; corrected in Specification v0.24.*
- Tested locally on a short phone-sized screen with local data: the section stays in place while scrolling, switching month returns to the top, the toggle works, and the other tabs still have their toggle. Type-check, lint and a production build all passed.

---

## 02 November 2026 — Fixed Top Section on the Categories Screen

### What Was Done
- The "Categories" heading, its note, the theme toggle and the Add category button now stay fixed at the top while the list scrolls, so all four screens work the same way.
- Updated the Specification to v0.20 (Section 5.2).
- Tested locally on a short phone-sized screen: the section stays in place while scrolling, Add category and the category rows open their sheets above it, and every tab still has one toggle. Type-check, lint and a production build all passed.

---

## 07 November 2026 — Spending Pace Against Budget on Summary

### What Was Done
- Explored ways to show spending pace against budget, like a burn-up chart. A planning subagent compared three options, and mockups of each were drawn in `design/summary-pace-mockups.html`. The owner chose Option A and asked to drop the "too early to tell" step for the first days of the month, to keep things simpler.
- For the current month on Summary, each budgeted bar now has a marker at the amount expected by today (budget × day of month ÷ days in month, counting today), and a note beneath it: "Over budget by $X" (red, with an icon), "Budget used", "On pace" (within 5% of the budget either side of the expected amount) or "$X over/under pace", then the amount left and about how much a day remains.
- Tapping a budgeted category opens a burn-up chart: its running total, the budget spread evenly over the month (dashed), and today. Pointing at or dragging across the chart, or using the arrow keys, shows any day's spend and expected amount. A "Daily figures" table lists the same numbers. One chart opens at a time.
- Budgeted categories with no spending yet now appear at $0, and "Day 7 of 30" is shown under the month's total. The previous month is unchanged.
- The current month's figures are now worked out in the app from the month's expense list and categories, so the totals, bars and pace always agree. No server or database changes.
- Updated the Specification to v0.21 (process flow step 8) and the Architecture document to v0.5 (decision 28).
- Tested locally with sample budgets and expenses for 1–7 November: Budget used, Over budget, On pace, under pace and over pace wording, the expected-by-today markers, opening and closing charts, the tooltip by pointer and keyboard, the daily figures, the October tab without pace, and tablet width. Test data removed afterwards. Type-check, lint and a production build all passed.

### Decisions Made
- **No "too early to tell" period** — chosen by the owner for simplicity. In the first days of the month, a single expense can therefore show as over pace.
- **Red only for over budget** — spending early, such as rent on day 1, is not overspending, so over pace stays in the normal colour.
- **No month-end forecast** — it would be badly wrong early in the month and for one-off spends.
- **Charts only for budgeted categories** — categories without a budget have nothing to pace against.

### Assumptions
- Budget changes made on another device appear after the app reloads its data, for example after saving an expense or reopening the app.

---

## 07 November 2026 — Summary Lists Only Categories with Spending

### What Was Done
- On the owner's request, Summary no longer lists budgeted categories with no spending in the current month, to keep the page clean. This reverses the earlier choice to list them at $0. When nothing has been spent this month, Summary again shows "No expenses this month."
- Updated the Specification to v0.22 (process flow step 8).
- Tested locally with the owner's own local budgets and expenses: categories with spending appear with their pace notes, and budgeted categories with nothing spent are hidden. Type-check, lint and a production build all passed.

### Challenges
- During testing, the owner was also setting budgets in the same local app. A test change briefly overwrote and then cleared their local Groceries budget ($300); it was restored straight away. Live data was not affected.

---

## 07 November 2026 — Spending Pace Rules Documented

### What Was Done
- Added Section 4.1 to the Specification (now v0.23): the spending pace rules as an ordered table, showing which note wins, how each amount is calculated, the "about $Z/day" figure, the last day of the month, and that the on-pace band is 5% of the full monthly budget. It includes a worked example for 7 November. Process flow step 8 now points to it. Documentation only; the app is unchanged.

---

## 07 November 2026 — Documentation Corrections

### What Was Done
- Produced a readable guide to the Specification and Architecture, with screen mockups, as a private claude.ai artifact ("How Hercules Works"). Writing it surfaced five problems in the source documents, which the owner reviewed one by one before they were fixed.
- **Item 1:** the Specification's v0.10 version history row had wrongly absorbed the History and Summary pinned-header sentence intended for process flow step 8 (in v0.18 and v0.19). The row was restored, the sentence moved to step 8 (Specification v0.24), and the two original worklog entries amended.
- **Item 2:** "Last Reviewed" dates in both documents updated from 2 to 7 November 2026.
- **Item 3:** the Architecture system overview now lists all four screens, including Categories.
- **Item 4:** Architecture decision 8 now records that the Vercel Hobby plan terms were confirmed on 2 November 2026, instead of "to be checked on sign-up".
- **Item 5:** two features described in the Specification are not built in the web app: merchant suggestions from past entries, and the "Other" category's sub-label prompt. Both are now marked as not yet built (Specification v0.25). The sub-label column exists in the database but is always empty.
- Documentation only; the app is unchanged. Specification now v0.25, Architecture v0.6.

### Challenges
- The item 1 error came from an edit script that replaced the first occurrence of a phrase appearing twice in the document. Edits now check that the text being replaced occurs exactly once.

---

## 07 November 2026 — Readable Guide Added to the Repository

### What Was Done
- Added `Project Hercules - How Hercules Works.html`, a standalone copy of the readable guide to the Specification (v0.25) and Architecture (v0.6), with screen mockups. It opens directly in a browser. The same guide is also kept as a private claude.ai artifact.

### Assumptions
- The Markdown documents remain the source of truth. The guide is a snapshot and should be refreshed when either document changes significantly.

---

## 07 November 2026 — Document Integrity Check

### What Was Done
- Checked every project document against the others and against the app's code. Versions, limits (100 parses a day, 50 categories, 14 defaults, US$5 a month), the model, the server region, the layout breakpoints and the spending pace rules all agree.
- Fixed four contradictions:
  - The Charter's Expense data model listed "date and time" and "payment method", which the app doesn't have.
  - The Specification and Project Plan said the allow-list lives in "configuration or the database"; it is the `allowed_emails` table, managed with `npm run allow`.
  - The Project Plan still said the Vercel Hobby plan terms were "to be checked on sign-up".
  - The Specification and Architecture said expenses are edited "from History"; they can also be edited from the Log screen's Today list.
- Brought the Project Plan's feature list up to date with the pie chart and spending pace.
- Added two notes to `web/README.md`: apply schema changes to Neon before pushing code that relies on them, and keep the server and database in the same region (`vercel.json` uses `sin1`).
- Noted that the diagrams from July 2026 (flow diagram, Entity Relationship Diagram, Application Wireframes) and the October UI mockup are historical, pending a redraw.
- Charter now v0.7, Project Plan v0.8, Specification v0.26, Architecture v0.7. The readable guide's version references were updated to match. Documentation only; the app is unchanged.

---

## 07 November 2026 — Larger Burn-up Chart

### What Was Done
- The owner felt the burn-up chart on Summary wasted space at its sides. Mockups compared several options (`design/burnup-chart-mockups.html`): removing the y-axis, narrower margins, and a full-width layout with and without the amount beside today's dot, including how labels move near the end of a month that runs over budget. The owner chose the full-width layout with the amount kept beside the dot.
- The chart now runs to the edges of the open category, with no y-axis labels and small side margins, and is a little taller. On a 375-pixel phone, the plotted area grew from about 233 to 347 pixels wide (62% to 93% of the screen).
- Labels move to stay clear of each other: today's amount moves to the dot's left when it would run past the right edge, "Budget X" moves to the left end of its line late in the month once spending reaches 80% of the budget, and "Today" and the end dates align to the chart's edges.
- This also fixes an overlap in the previous chart, where today's amount could run into "Budget X" late in the month when spending was close to the budget.
- Updated the Specification to v0.27 (Section 4.1, burn-up chart layout).
- Tested locally with temporary expenses and simulated dates (days 22, 26, 28 and 30), plus today's real date with the tooltip showing. A check of every label against the other labels, the dots and both lines found no overlaps, and the chart filled the open panel exactly. Test data removed afterwards. Type-check, lint and a production build all passed.

### Assumptions
- Expenses dated later in the current month count towards the month's total and pace note, as before. This only arises if someone logs an expense with a future date.

---

## 07 November 2026 — Readable Guide Refreshed

### What Was Done
- Updated the readable guide (repository copy and the private claude.ai artifact) for Specification v0.27: its Summary mockup now shows the larger burn-up chart, drawn with the same layout and label rules as the app, and its document versions now read Specification v0.27 and Architecture v0.7.

---

## 07 November 2026 — Wider Layout on Larger Screens

### What Was Done
- The owner noticed wide empty bands either side of the app in a laptop browser. Mockups (`design/wide-layout-mockups.html`) compared the current 820-pixel limit with two wider options in a 1,440-pixel laptop window and on an iPad held sideways; the owner chose Option A.
- The app now widens to 920 pixels from 1,024-pixel windows (iPad held sideways, small laptops) and to 1,000 pixels from 1,280-pixel windows. Phones and upright iPads are unchanged, as are the two columns, the tab bar and the inner padding.
- In a 1,440-pixel window, the app now uses 69% of the width instead of 57%, and each empty band shrinks from 310 to 220 pixels. The burn-up chart grows with its column, and its text from about 11 to 14 pixels, which stays comfortable to read.
- Updated the Architecture document to v0.8 (decision 24) and the readable guide (repository copy and artifact).
- Tested locally at 375, 900, 1,024, 1,279, 1,280 and 1,440 pixels across all four tabs and the edit dialog: the expected widths at each step, no sideways scrolling, and the edit dialog still 480 pixels. Type-check and a production build passed.

### Decisions Made
- **Option A over the wider Option B** — Option B (up to 1,120 pixels, list column favoured) would have made the burn-up chart's text oversized unless the chart was rewritten to keep its labels a fixed size.
- **History and Categories use the full width too** — their rows are a little wider at 1,000 pixels but still read comfortably, so they weren't capped.

---

## 07 November 2026 — Second Document Integrity Check

### What Was Done
- Re-checked all project documents against each other, the readable guide and the code after the burn-up chart and wider layout changes. Versions, layout widths, chart rules and the guide all agreed.
- Fixed two wording issues in the Specification (now v0.28): the v0.27 entry said the chart has no side margins (it has small ones), and Section 4.1 now states that the "Today" label aligns left on the first day and right on the last two days of the month, as the code does. The readable guide now cites Specification v0.28. Documentation only.

---

## 07 November 2026 — Sample Data for Local Testing

### What Was Done
- Added `npm run sample -- add <email>` and `remove <email>` (`web/scripts/sample-data.mts`), which add 194 made-up expenses to the local database: full months for September and October 2026, and 1 to 7 November chosen so the Summary shows each pace state against the local budgets (Food & Dining and Transport over pace, Groceries on pace, Shopping under pace).
- Loaded the sample into the owner's local database alongside their existing entries, and checked the Summary screen. Re-running `add` adds nothing new. Documented in the web README.

### Decisions Made
- **Tagged, not separate** — sample rows use `source_ref = 'sample:<n>'`, the same column the CLI import uses, so they can be removed exactly without touching real entries, and no schema change is needed.
- **Local database only** — the script refuses to run unless `DATABASE_URL` points at the local machine, so sample data can't reach the live Neon database.
- **Fixed, repeatable data** — a seeded generator produces the same expenses every time, so results are predictable when testing.

---

## 08 November 2026 — Security Audit: Impossible Dates Refused

### What Was Done
- Ran a basic security audit of the web app. Access control, per-user data separation, query safety, input validation, secrets handling and the live site's sign-in checks were all sound; five low-risk improvements were listed, and the owner chose to fix the date handling first.
- Impossible dates such as 31 February, month 13 or year 0000 passed the format check and then failed in the database, giving a server error. The app now checks for a real calendar date in the years 2000 to 2099 when saving or editing an expense, when asking for a month's expenses or summary, and for the date sent with a parse request. These are refused with the usual "Please check the amount and fields." message. A parsed date that isn't real now falls back to today, as a badly formatted one already did.
- Updated the Specification to v0.29 (process step 7 and the `date` field).
- Tested against the local app with read-only or refused requests only: bad dates and months returned 400 on every route, and a normal month still loaded. Type-check, lint and a production build passed.

### Decisions Made
- **Years limited to 2000–2099** — wide enough for any real expense, and it rules out years the database can't store.
- **Correction to the audit** — the audit also listed very large category numbers as causing a server error. Testing showed they were already refused cleanly, so no change was needed there.

---

## 08 November 2026 — Retiring Categories

### What Was Done
- The owner asked to delete categories without losing them from past expenses, and whether each expense should also store a text copy of its category name. A planning subagent reviewed the impact across the code and documents; mockups (`design/category-retire-mockups.html`) showed each screen, and the owner approved the recommended design, with History left unmarked.
- **Retire and restore:** any category except "Other" can be retired from its edit sheet, after a confirmation that mentions its budget when it has one. Retired categories move to a collapsed "Retired" group at the bottom of the Categories screen, each with a Restore button. Adding a name that matches a retired category restores it instead of reporting "name in use"; the sheet says so beforehand, and whether a budget will apply. Retired categories can't be renamed until restored.
- **Past expenses:** History, the Today list and Summary keep showing a retired category's name. Its budget isn't tracked while retired, so this month's spending in it shows as a plain bar. An expense already in a retired category opens with "*name* (retired)" and saves normally; previously this case showed the wrong category and failed to save. No other expense can be put in a retired category, and the parser only sees active categories.
- Updated the Specification (v0.30), Architecture (v0.9, new decision 29, with decision 26's deferral struck through), Project Charter (v0.8), Project Plan (v0.9) and the readable guide (repository copy and artifact).
- Tested against the local app with temporary `zz-test-` categories and `[TEST]` expenses: 15 server checks (retire, refusing "Other", refusing new expenses in a retired category, editing an old one, moving it out but not back, refusing renames, restoring by re-adding and by the Restore route) and the screens themselves, then removed the test rows. The owner's local data was unchanged afterwards (14 active categories; November's 20 expenses still totalling $2,283.02). Type-check, lint and a production build passed.

### Decisions Made
- **Retire, not delete** — the row stays, using the existing `is_active` flag, so no database migration was needed. A permanent delete would fail anyway for any category an expense refers to, including deleted expenses.
- **No text copy of the category name on expenses** — categories are never removed, so the name can always be looked up. A copy would either keep old names after a rename, against decision 26, or need rewriting on every rename.
- **History not marked** — the owner chose to show retired categories in History as normal; only the edit sheet says "(retired)".

---

## 08 November 2026 — Confirmation Sheets, Undo and Unsaved Changes

### What Was Done
- While testing locally, the owner found Retire did nothing in the Claude app's built-in browser: it switches off the browser's own prompts and silently answers "Cancel". The same applied to deleting an expense. Earlier tests had missed it because they stood in for the prompt and answered "yes".
- Mockups (`design/confirmation-mockups.html`) covered four uses of an in-app confirmation sheet. The owner chose to build the first two now, with both a confirmation and Undo for deleting and retiring; duplicate and unusual-value warnings are left for later.
- **Confirmation sheet:** the app's own sheet slides up over the open screen (a centred dialog on wider screens). Delete expense shows which expense; Retire category explains what happens, with a budget paragraph when it has one.
- **Undo:** after deleting an expense or retiring a category, an "… · Undo" bar shows above the tab bar for about five seconds. Deleting now has an in-app way back, through a new `POST /api/expenses/[id]/restore` route.
- **Unsaved changes:** Edit expense, Edit category and Add category ask "Discard changes?" when closed with changes, by Cancel or by tapping outside. The Log screen's review card asks "Discard your edits?" only if a parsed detail was changed. Unchanged sheets close straight away.
- Updated the Specification (v0.31, new Section 4.2), Architecture (v0.10, decision 30) and the readable guide (repository copy and artifact).
- Tested in the local app with a temporary `zz-test-c` category and a `[TEST]` expense: delete with confirmation, Undo, the bar closing by itself after five seconds, retire with the budget paragraph, Undo and Restore, Cancel on each confirmation, discard checks with and without changes on all four sheets, and the centred dialog at 1,024 pixels. Two test parses were run. Test rows and parse records were then removed, and the owner's local expenses and categories were confirmed identical to a snapshot taken beforehand. Type-check, lint and a production build passed.

### Decisions Made
- **Both confirmation and Undo** for deleting and retiring — a delete is easy to tap by mistake, and Undo also covers a confirmation tapped through too quickly.
- **Only ask when something changed** — so the discard prompt keeps its meaning.
- **One Undo at a time** — a new action replaces the previous bar.

---

## 08 November 2026 — Refactoring Review and Quick Wins

### What Was Done
- Reviewed the codebase for refactoring opportunities. The main finding was that `components/hercules-app.tsx` has grown to over 1,000 lines; others were scattered date helpers, types defined twice, repeated sign-in boilerplate in the 11 server routes, and no automated tests. The owner chose to start with two quick wins.
- **Unused request removed:** the app requested the current month's Summary totals each time it opened and each time Summary loaded, but the current month is worked out on the device from this month's expenses, so the result was never used. It is no longer requested, saving a database query on every app open. The month summary also no longer returns budgets, which only the current month uses. Architecture decision 23 updated (v0.11).
- **Fragile query fixed:** restoring a category built part of its SQL by text-replacing a placeholder in a shared fragment. The fragment is now a small function that takes its parameter positions explicitly.
- Tested in the local app: on opening, only this month's expenses, the categories and last month's totals are requested; Summary shows the same figures as before for November ($2,283.02, −$1,224.48 vs October, same pace notes) and October ($3,507.50, +$348.60 vs September). Retire, restore, restore-by-re-adding and the duplicate-name check all behaved as before, using temporary `zz-test-` categories that were then removed; local data was confirmed identical to a snapshot taken beforehand. Type-check, lint and a production build passed.

---

## 08 November 2026 — Code Reorganised by Role

### What Was Done
- Split `web/components/hercules-app.tsx` (1,066 lines) by role, with no change to behaviour:
  - `components/screens/`: `log.tsx`, `history.tsx`, `summary.tsx`, `categories.tsx` (one file per screen).
  - `components/`: `confirm.tsx` (confirmation sheet and Undo bar), `expense-sheet.tsx` (expense row and edit sheet), `pace.tsx` (pace note and burn-up chart), `spend-pie.tsx`. `hercules-app.tsx` keeps only the shell and tab bar (59 lines).
  - `lib/types.ts`: `Category`, `Expense` and `SummaryRow`, defined once for the server and the screens (previously defined twice).
  - `lib/dates.ts`: all date checks, arithmetic and formatting, previously split across `lib/expenses.ts`, `lib/parser.ts` and the screen file, with the same date format written out in five places. The parser no longer imports the database module just to check a date.
  - `lib/pace.ts`: the spending pace maths, as plain functions that can be tested on their own.
  - `lib/client.ts`: fetching, the in-memory cache, the online check and money formatting.
- Architecture v0.12 records the layout as decision 31.
- Checked that every block of the old file appears unchanged in the new files, apart from the intended changes (shared types and date helpers, two renamed parameters). Clicked through every screen in the local app: Log, History (day headings, delete confirmation), Summary ($2,283.02, −$1,224.48 vs October, the same pace notes, pie chart and burn-up chart) and Categories (14 categories, discard and retire confirmations), all matching earlier results; local data confirmed unchanged. Type-check, lint and a production build passed.

---

## 08 November 2026 — "How Hercules Works" Rewritten as a User Guide

### What Was Done
- At the owner's request, rewrote `Project Hercules - How Hercules Works.html` (repository copy and the private claude.ai artifact) as a guide for people using the app, instead of a plain-language edition of the Specification and Architecture.
- New sections: getting started (signing in, adding to the home screen, light and dark mode), logging an expense, what to type (with examples), fixing and deleting (with Undo), History, Summary, spending pace in everyday terms, categories and budgets (including retiring and restoring), privacy, and quick answers to common problems.
- Kept the existing look and the app mockups; added mockups of the delete confirmation and the Undo bar. Removed the project material (principles, data model, AI boundary table, system diagram, decision record, costs, open questions and roadmap), which remains in the Specification and Architecture.
- Checked the guide's statements against the app: button labels, the 90-day sign-in, the 100-a-day parse limit, the pace notes, the 50-category limit, Discard keeping the typed text, and what is sent to Claude and Google.

### Decisions Made
- **Plain privacy section** — states plainly that the owner can reach the database to fix problems or recover deleted expenses, rather than implying no one can.

---

## 08 November 2026 — User Guide Published on GitHub Pages

### What Was Done
- Published the user guide at https://lionellam.github.io/hercules/ using GitHub Pages, at the owner's request.
- Added `.github/workflows/guide-pages.yml`, which copies `Project Hercules - How Hercules Works.html` to the site's `index.html` and deploys it whenever the guide changes on `main` (or when run by hand). Only the guide is published.
- Turned on GitHub Pages for the repository with GitHub Actions as the source.

### Decisions Made
- **Publish only the guide** — the repository is already public, but the site shows just the guide, under a short address, without renaming or copying the file in the repository.
- **Checked before publishing** — the guide contains no email addresses or link to the app; it names the owner by first name only.

---

## 08 November 2026 — README Links to the User Guide

### What Was Done
- Added a top-level `README.md`, which the repository had not had, so its GitHub front page now explains the project, links to the user guide on GitHub Pages, and lists the folders and project documents.
- Added the user guide link to `web/README.md`, with a note on how the page is published.

---

## 09 November 2026 — Search on History

### What Was Done
- The owner asked for a search field on History that filters with each keystroke, with an "×" to clear it and "No search results" when nothing matches. Mockups (`design/history-search-mockups.html`) compared searching the month shown with searching all months; the owner chose the month shown, with the field below the month switcher, the results-and-total line kept, and the search cleared when leaving History.
- History now has a search field below the month switcher, in the pinned top section. It filters the selected month's expenses on each keystroke, keeping the day groups and highlighting matching text. Each word must appear, in any order and regardless of capitals, in the merchant, original text, category, remarks or amount. A line above the list shows the number of results and their total; "No search results" names the month and the search text. The "×" (or Escape) clears it, and changing the month or leaving History clears it too.
- No server change: the month's expenses are already loaded for the list.
- Updated the Specification (v0.32, new Section 4.3), Architecture (v0.13, decision 32) and the user guide's History section.
- Tested in the local app by typing letter by letter: "g" (16 results) narrowing to "grab" (3 results, $69.80, all highlighted); "grab sushi" showing "No search results"; the × and Escape restoring all 20 expenses; "64.90" finding the one Shopee expense; "KUN ya" finding Ya Kun regardless of order and capitals; switching to October clearing the search; and leaving and returning to History starting fresh. Checked in light and dark mode. Searching only reads data, so nothing was changed. Type-check, lint and a production build passed.

### Decisions Made
- **Search the month shown, not all months** — instant on every keystroke with no server work; all-months search can be added later if needed.
- **Clear the search when the month changes** — the search belongs to the month selected, so each month starts with its full list.

---

## 09 November 2026 — No More Zooming In on Phone Fields

### What Was Done
- The owner noticed that on their phone, tapping some fields to edit them made the browser zoom in slightly, and they had to zoom back out by hand afterwards. This is Safari on iPhone zooming in on any text field whose text is smaller than 16 pixels; the fields on the review card, Edit expense and the category sheet (Category, Merchant, Date, Remarks, Name, Monthly budget) used 15 pixels.
- Those fields now use 16-pixel text on phone-sized screens (up to 767 pixels wide). Tablets and computers keep 15 pixels. The expense box (17px), the amount (34px) and History search (16px) were already large enough.
- Updated Architecture decision 24 (v0.14).
- Checked at phone width that every field on Log, History search, Edit expense and Edit category is now 16 pixels or larger, that the edit sheet still lays out cleanly, and that fields at 1,024 pixels are unchanged at 15 pixels. Production build passed. Safari's zoom itself can't be reproduced in the test browser, so the owner will confirm the fix on their phone.
- **Confirmed (9 November 2026):** after the deploy, the owner checked on their phone that tapping the edit fields no longer zooms the page.

### Decisions Made
- **Larger text rather than turning zoom off** — telling the browser not to zoom would also stop the auto-zoom, but on some phones it blocks pinch-to-zoom too, which hurts readability for anyone who needs larger text.

---

## 09 November 2026 — Test Plan for the Web App

### What Was Done
- Wrote `Project Hercules - Test Plan.md` (v1.0) at the owner's request: a complete, human-readable set of manual test cases for the web app, each with steps and the expected result, using the app's exact messages.
- Covers signing in and access, logging, the review card, fixing and deleting with Undo, unsaved changes, History and search, Summary, spending pace (with a worked example), the burn-up chart, categories and budgets, retiring and restoring, look and layout, phones, offline and limits, and database checks. Section 6 is a short check for the live app after each deploy; Section 7 is a results record to copy.
- Sets out where to test (the local app, with sample data), how to mark test data (`[TEST]` and `zz-test-`) and how to clean it up.
- Linked from the top-level README.

### Decisions Made
- **Local app for testing, live app only for a short smoke test** — keeps test data out of real spending, in line with how testing has been done throughout.

---

## 09 November 2026 — Clear Button on the Log Box

### What Was Done
- The owner asked about keeping a draft of the Log box's text between visits, and an "×" to clear it. Saving drafts was discussed (it would also keep text when switching tabs) but the owner chose to keep things simple and add only the "×". Mockups: `design/log-clear-mockups.html`.
- An "×" now appears at the top right of the Log screen's text box once there is text, and clears it in one tap without asking, leaving the cursor in the box. Long text wraps before reaching it. It matches the "×" in History search.
- Updated the Specification (v0.33, process step 1) and the user guide's Log section.
- Tested in the local app at phone width and at 1,024 pixels, in light and dark mode: no "×" when empty; typing shows it at the top right inside the box; tapping it empties the box, keeps the cursor there and dims Parse; typing again brings it back. No expenses were parsed or saved. Type-check, lint and a production build passed.

---

## 09 November 2026 — User Guide Mockups Brought Up to Date

### What Was Done
- The owner noticed the user guide's screen mockups no longer matched the app. Updated them in both copies (repository and artifact): the Log and review mockups now show the "×" in the text box, the three History mockups show the search field below the month, and a new mockup in the History section shows a search for "grab" with highlighted matches and the results-and-total line.

---

## 09 November 2026 — Settings Tab

### What Was Done
- The owner asked for a Settings page, with Categories moved into it and renamed. Mockups (`design/settings-mockups.html`) compared Settings as a short menu (Option A) with everything on one page (Option B). The owner chose Option A, named the page "Categories & budgets", and asked for no user guide link, and for the app's version and last update to be shown below the account section.
- **Tab bar:** Log, History, Summary and **Settings** (a gear), in place of Categories.
- **Settings:** Spending (**Categories & budgets**, with the number of categories and how many have a budget), Appearance (System, Light or Dark), Account (email address and Sign out), and the version with the date and time of the last update.
- **Categories & budgets** opens as its own page with "‹ Settings" to go back; it works exactly as the Categories tab did. Opening the Settings tab always starts on the list.
- **Appearance** replaces the sun or moon icon on every screen, and adds a System choice that follows the device (the saved choice is cleared). The phone's status-bar colour still follows the theme. **Sign out** moves from the bottom of Summary.
- **Version and last update** come from `web/package.json`, the short commit ID and the build time, fixed when the app is built (`web/next.config.ts`); on Vercel the commit comes from the deployment.
- Updated the Specification (v0.34, new Section 4.4), Architecture (v0.15, decision 33; decisions 25 and 26 updated), Project Plan (v0.10), Project Charter (v0.9), Test Plan (v1.1, new Section Q) and the user guide (new Settings section and mockup; tab bars and the categories mockup updated; theme icon removed from mockups).
- Tested in the local app at phone width and at 1,024 pixels: the four tabs; no theme icon on Log, History or Summary and no sign-out on Summary; the Settings list with "14 categories · 5 with a budget" and "Version 0.1.0 (6b31fbc)"; Categories & budgets opening and "‹ Settings" returning; Settings reopening on the list after switching tabs; Dark, Light and System each applying at once with the status-bar colour following; System following a dark device; and Dark kept after a reload. The test browser's theme was put back to System afterwards. No data was changed. Type-check, lint and a production build passed.

### Decisions Made
- **A menu rather than one long page** — keeps Settings tidy and leaves room for more settings later.
- **Theme choice only in Settings** — tidier screen headers, and a System option the old icon couldn't offer.

---

## 09 November 2026 — Sign-out Confirmation

### What Was Done
- The owner asked for a confirmation before signing out. Mockups (`design/signout-confirm-mockups.html`) showed the app's confirmation sheet with a dark or a red button; the owner chose red.
- Tapping **Sign out** in Settings now opens "Sign out?" ("You'll need to sign in with Google again to use Hercules on this device. Your expenses stay safe in your account.") with a red **Sign out** button and **Cancel**. Tapping outside the sheet also cancels.
- **Found while testing:** after signing out and back in on the same browser tab, the app reopened on the tab used before (Settings), because the framework keeps a page's state in memory across navigation. Expenses loaded before signing out could therefore stay in memory for whoever signed in next on the same tab, and briefly show before refreshing. Fixed: signing out now only clears the sign-in cookie and then fully reloads the page, and the app is tied to the person signed in, so a different sign-in always starts empty.
- Updated the Specification (v0.35; Section 4.2 table and Section 4.4, and "signing out" removed from the actions that don't ask), Architecture (v0.16; decisions 23 and 30), Test Plan (v1.2; A-05, A-09, A-10) and the user guide's Settings section.
- Tested in the local app: the sheet's text and red button; Cancel and tapping outside both keep you signed in; confirming signs out to the sign-in screen with the page's memory cleared (a marker set before signing out was gone); signing back in opened fresh on Log. Type-check passed.
- **Confirmed (9 November 2026):** after the deploy, the owner checked on their phone that Sign out shows the confirmation and works as expected.

---

## 09 November 2026 — User Guide: What and Why, and Mockups Refreshed

### What Was Done
- At the owner's request, added a "What Hercules is, and why" section at the start of the user guide, before Getting started: what the app is; why it exists (logging should take seconds, you stay in control, no subscription, private by design, budgets you can act on mid-month, and a real-world trial of CPMAI), drawn from the Project Charter's objectives and problem statement; and what it doesn't do (no bank sync or receipt reading, SGD totals, no shared budgets, no export yet).
- Brought the mockups up to date with the app: Summary now shows the comparison with last month ("+$412.60 vs October"); Settings shows the current version line; a new mockup shows the sign-out confirmation; and Categories & budgets shows the collapsed "Retired" row.
- Updated both copies (repository and artifact).

---

## 09 November 2026 — Version 1.0.0, Changelog and Tags

### What Was Done
- Discussed how to manage the app's version, which had stayed at 0.1.0 since the start although the app has been live since 1 November. The owner chose semantic versioning, starting at 1.0.0, with a changelog and Git tags.
- Set the web app's version to 1.0.0 (`web/package.json` and `package-lock.json`); Settings now shows "Version 1.0.0" with the commit and build time.
- Added `CHANGELOG.md` with a plain-English 1.0.0 entry covering everything built up to now, linked from the README.
- Recorded the rules in Architecture decision 34 (v0.17), the top-level README (Versions) and `web/README.md` (Releasing a new version).
- Tagged the release `v1.0.0`.

### Decisions Made
- **Semantic versioning** — major for a fundamental change or an irreversible data change, minor for a new feature, patch for a fix or small tweak, and no change for documents alone.
- **Start at 1.0.0 now** rather than counting back from go-live — simpler, and the worklog already records the history.
- **Bump in the same commit, tag after pushing** — the number and the code never disagree, and each tag marks exactly what was released.

---

## 09 November 2026 — Test Plan Integrity Check

### What Was Done
- Checked the Test Plan against the code, Specification v0.35 and Architecture v0.17. Every quoted message and the spending-pace arithmetic were correct, and every feature in the Specification has at least one test.
- Fixed six issues (Test Plan v1.3): S-02 still listed a Categories tab; B-07 referred to a non-existent M-07 (now L-01); A-09 and A-10 were out of order; the v1.2 history entry left out A-10; Q-08 now checks the version against `CHANGELOG.md`, with a new after-deploy check S-07; and the clean-up SQL now also removes test parse records, which count towards the daily limit. Documents only, so the app version stays at 1.0.0.

---

## 09 November 2026 — Version 1.1.0: Download Expenses as CSV

### What Was Done
- The owner asked for a way to download an expense report as a CSV file from Summary: month to date for the current month, and the whole of the previous month. Mockups (`design/export-csv-mockups.html`) compared a button beside the month's total (A), an icon in the heading (B) and a full-width button at the bottom (C), with a preview of the file. The owner chose A, all nine columns, and file names by month only.
- **Summary** now has a **CSV** button beside the month's total. It downloads the month selected, as `hercules-expenses-YYYY-MM.csv`, and a short message names the file.
- **The file** comes from a new server route, `GET /api/expenses/export?month=YYYY-MM`, so it downloads reliably on phones, including the home-screen app. It has one row per expense, oldest first, with Date, Category, Merchant, Amount, Currency, Remarks, What you typed, Edited and Logged at (Singapore time). Deleted expenses are left out. It is UTF-8 with a byte-order mark for Excel, text is quoted where needed, and text starting with `=`, `+`, `-` or `@` gets a leading apostrophe so a spreadsheet can't run it as a formula.
- Version **1.1.0** (a new feature), with a changelog entry.
- Updated the Specification (v0.36, new Section 4.5), Architecture (v0.18, decision 35), Project Plan (v0.11) and Charter (v0.10), which now record export as delivered early, the Test Plan (v1.4, new Section R) and the user guide (Summary section; "no export yet" removed).
- Tested in the local app: signed-out requests get 401 and no file; November's file has 20 rows totalling $2,283.02, matching the app; October's has 106 rows totalling $3,507.50, matching Summary; rows are oldest first; an empty month gives the header only; an invalid month is refused; the file starts with the byte-order mark; a temporary `[TEST]` expense with a comma, quotes, "é" and the remark `=SUM(1)` came out correctly quoted with the remark as text; once deleted it was left out. On screen, the button sits beside the total on phone and desktop, follows the month selected, and shows the message for three seconds (the actual download was blocked during testing, so nothing was saved to the computer). Settings shows "Version 1.1.0". The test expense was removed and local data confirmed identical to a snapshot. Type-check, lint and a production build passed.
- **Confirmed (9 November 2026):** after the deploy, the owner checked on their phone that the CSV download works.

---

## 09 November 2026 — User Guide Mockups for 1.1.0

### What Was Done
- Updated the user guide's mockups (repository copy and artifact) for version 1.1.0: the Summary mockup now shows the **CSV** button beside the total, with a note in its caption, and the Settings mockup shows "Version 1.1.0 (cdfd0e7)". Documents only, so the app version stays at 1.1.0.

---

## 09 November 2026 — Document Integrity Check (after 1.1.0)

### What Was Done
- Checked all project documents against each other and against the app at version 1.1.0. Versions, dates, history tables, the changelog, both READMEs, the user guide's text and the Go-Live Checklist were consistent.
- Fixed seven issues:
  1. Architecture (v0.19): the system overview still listed a Categories tab; it now lists Settings.
  2. User guide: the "Updated" date in its header still said 8 November.
  3. Specification (v0.37): the resolved "User/profile model" question still described the prototype's hardcoded profiles; it now records Google sign-in with an allow-list.
  4. Charter (v0.11) and Project Plan (v0.12): Phase 2 (Web App v1) is now marked complete — live since 1 November, released as 1.0.0.
  5. Project Plan: the feature list now includes History search, Settings, and confirmations with Undo; Phase 3 notes History search and the CSV download as delivered early.
  6. Specification: the "`raw_input` storage shape" question is marked resolved (a single table, as built).
  7. Test Plan (v1.5): new after-deploy check S-08 for the CSV download.
- Documents only, so the app version stays at 1.1.0.

---

## 09 November 2026 — User Guide: Owner Not Named

### What Was Done
- At the owner's request, removed their name from the user guide (repository copy and artifact). The three mentions now say "the app owner", matching the wording on the app's sign-in screen: whom to ask for an invitation, who can reach the database in the privacy section, and whom to ask about a deleted expense in Quick answers. Documents only, so the app version stays at 1.1.0.
- Also at the owner's request, removed the privacy line about the app owner being able to reach the database.
  *Clarified 10 November 2026: with this line removed and the Quick answers entry rewritten (below), only one mention remains: whom to ask for an invitation.*
- The guide no longer suggests that deleted expenses can be recovered: the privacy section drops "kept in the database so it can be recovered", and the Quick answers entry now says a deleted expense can only be brought back with Undo, in the few seconds after deleting. The owner doesn't want recovery offered as a feature, since it would mean manual work for them.
- The "No subscription" card no longer names a competitor: "Popular budgeting apps such as YNAB charge a recurring fee" became "Many budgeting apps charge a recurring fee", at the owner's request.

---

## 09 November 2026 — User Guide: Real Screenshots

### What Was Done
- At the owner's request, replaced the user guide's drawn mockups with real screenshots of the app (repository copy, GitHub Pages and the artifact).
- To keep real spending out of the public guide, the screenshots come from a demo account in the local app only (`demo@example.com`, a reserved example address), filled with the sample data (`npm run sample`), three expenses dated today, budgets on five categories, one edited expense and one retired category. One demo expense was deleted and restored with Undo for the Undo screenshot.
- Eleven screenshots at phone size in light mode, in `guide-images/`: Log, review card, delete confirmation, Undo bar, History, History search, Summary with a burn-up chart, Summary further down (a new picture showing pace notes and the pie chart), Settings, sign-out confirmation, and Categories & budgets with the Retired row. The dev server's badge was hidden before each capture, and a capture artefact at the top of the scrolled Summary image was painted out.
- The Pages workflow now also publishes `guide-images/` and runs when it changes. Both READMEs mention the folder; `web/README.md` notes where the screenshots come from.
- Documents only, so the app version stays at 1.1.0. The owner's local account and data were not touched; the test browser was signed back in to it afterwards.

---

## 10 November 2026 — Version 1.1.1: CSV Through the iPhone Share Sheet

### What Was Done
- The owner found that in Hercules opened from the iPhone home screen, tapping **CSV** left the app stuck on a download screen; the only way back was to close and reopen the app. A full-screen home-screen app has no browser buttons, so the download's preview replaced the app's window with nothing to go back with. Earlier testing used a desktop browser, which doesn't behave this way.
- Two fixes were offered: open the download in a separate window with a Done button (simpler), or use the iPhone share sheet (more native). The owner chose the share sheet.
- When Hercules is opened from the iPhone home screen and the phone can share files, **CSV** now opens the share sheet with the month's file (Save to Files, AirDrop, Mail and so on); closing it returns to Summary. Because the share sheet must open the instant the button is tapped, the file for the month shown is fetched in advance when Summary opens and whenever the month or its expenses change; if it isn't ready yet, a message asks to try again in a moment. Safari, Android and computers keep the normal download.
- Version **1.1.1** (a fix), with a changelog entry. Updated the Specification (v0.38, Section 4.5), Architecture (v0.20, decision 35), Test Plan (v1.6, new phone test R-10) and the user guide.
- Tested locally by making the test browser report itself as the iPhone home-screen app, with a stand-in that records what would be shared: the normal download is unchanged elsewhere (no file fetched in advance); in home-screen mode this month's file is prepared on opening Summary and shared as `hercules-expenses-2026-11.csv` (CSV, 20 rows), last month's as `hercules-expenses-2026-10.csv` (106 rows); closing the sheet shows no error; tapping before the file is ready shows the "Preparing" message and shares nothing. The real share sheet can't be shown in the test browser, so the owner will confirm on their phone (test R-10). Type-check, lint and a production build passed; no data was changed.
- **Confirmed (10 November 2026):** after the deploy, the owner checked on their phone that **CSV** opens the share sheet in the home-screen app and no longer gets stuck.

---

## 10 November 2026 — Version 1.1.2: Fewer Background CSV Requests

### What Was Done
- The owner asked whether preparing the CSV in the background on every Summary visit had a performance or compute cost. Measured locally, each preparation was 1.8 KB (this month) to 9 KB (last month) and took 11–23 ms on the server, with no AI involved, and only in the iPhone home-screen app. The cost was negligible, but there was waste: two fetches on the first visit (the expense list loading looked like a change), a fresh fetch on every visit, and files prepared that were rarely used. Options were to leave it, keep prepared files and refresh only after changes (B), or build the file on the phone (C, rejected because the file's rules would live in two places). The owner chose B.
- The app's data cache now has a change counter that goes up with every save, edit, delete or category change made in the app. Summary keeps prepared files in memory, keyed by month and that counter (up to six), so each month is fetched once and again only after a change; a sign-out reloads the page, which clears them. A change made on another device is included once the app is reopened.
- While planning, the first idea (refresh when the month's totals change) was replaced: for last month Summary only has category totals, so a change to a merchant or remark wouldn't have been noticed.
- Version **1.1.2** (an improvement to an existing feature), with a changelog entry. Updated the Specification (v0.39, Section 4.5) and Architecture (v0.21, decision 35).
- Tested locally in simulated home-screen mode, counting file requests: first visit 1; leaving and returning twice, still 1; switching to October 2; back to November, still 2; tapping CSV shared November's file at once; after retiring a temporary category in the app, returning to Summary fetched November afresh (3); leaving and returning again, still 3. In a normal browser no file was fetched in advance. The temporary category was removed and local data confirmed identical to a snapshot. Type-check, lint and a production build passed.
- **Confirmed (10 November 2026):** after the deploy, the owner checked on their phone that the share sheet still works with 1.1.2.

---

## 10 November 2026 — Document Integrity Check After 1.1.2

### What Was Done
- At the owner's request, checked the documents against versions 1.1.1 and 1.1.2. Version histories, `CHANGELOG.md`, `web/package.json`, the Git tags (v1.0.0 to v1.1.2, local and on GitHub), both READMEs and the user guide agreed. Four problems were found and fixed:
  1. Architecture (v0.22): decision 35's original reason said a file from the server downloads reliably in the home-screen app, which 1.1.1 showed to be wrong on iPhone. That sentence is now struck through and marked as superseded.
  2. Test Plan (v1.7): new phone test R-11 checks that the file prepared for the share sheet is refreshed after a change (the 1.1.2 behaviour), so an out-of-date file would be caught.
  3. Test Plan: after-deploy check S-08 now covers the home-screen app, where **CSV** opens the share sheet.
  4. Work log: the 9 November "User Guide: Owner Not Named" entry read as if three mentions of "the app owner" remained in the guide; a note now says only the invitation mention remains.
- Documents only, so the app version stays at 1.1.2.
- **Confirmed (10 November 2026):** the owner ran the new test R-11 on their phone and it passed: after logging a test expense, the file shared from Summary included it.

---

## 12 November 2026 — Version 1.1.3: Summary Total Stays in Place

### What Was Done
- At the owner's request, Summary's total now stays at the top while scrolling. The section that already stayed in place (heading and month switcher) now also holds "Spent so far this month" (or "Spent in [month]"), the total, the **CSV** button and, for this month, the day line ("Day 12 of 30 · Thu, 12 Nov"). The thin line under it moved down accordingly.
- Before building, mockups of the real app (local demo account) were shown at phone upright and sideways, iPad upright and sideways, and desktop sizes. The owner chose to:
  - leave a phone held sideways as it was, with nothing staying in place (the existing rule for screens under 500 pixels tall);
  - keep it in place on an iPad held sideways, which is tall enough;
  - remove the "+$… vs October" comparison line everywhere, to keep the top compact.
- With the comparison gone, Summary no longer requests the totals for the month before the one shown (for example September, when viewing October), saving one request.
- On a phone held upright, the fixed section takes about 31% of the screen (253 of 812 points). Shrinking it while scrolling was mentioned as a later option, not built.
- Version **1.1.3** (a small change to an existing screen), with a changelog entry. Updated the Specification (v0.40, process flow step 8), Test Plan (v1.8: H-01 and H-02 without the comparison, new H-10, M-03 covers a phone held sideways) and the user guide (the Summary text, a caption and both Summary screenshots, retaken from the demo account).
- Tested locally at 375×812, 812×375, 768×1024, 1024×768 and 1280×800, in light and dark mode, on this month and last month: the block stays at the top when scrolled, except on a phone held sideways; the comparison line no longer appears; **CSV** still links to the month shown. Type-check, lint and a production build passed. The demo account was allowed on the local app only while the mockups and screenshots were taken, then removed; the temporary mockup page was deleted. No data was changed.
- **Confirmed (12 November 2026):** after the deploy, the owner checked on their phone that Summary's total stays in place while scrolling.

---

## 12 November 2026 — Version 1.1.4: Smaller Summary Total

### What Was Done
- At the owner's request, made Summary's total smaller to save space in the section that stays at the top. Mockups on the demo account compared today's 38px total and 24px gap above it with 34px and 32px, each with a 16px gap. Measured on a phone held upright (812 points tall), the fixed section was 254, 241 and 238 points (31%, 30% and 29% of the screen). Most of the saving came from the smaller gap. The owner chose 32px.
- The total is now 32px (the "Summary" heading is 28px), with a 16px gap above "Spent so far this month". The **CSV** button is unchanged.
- Version **1.1.4** (a small tweak), with a changelog entry. The Specification and Test Plan don't state text sizes, so they're unchanged. The user guide's two Summary screenshots were retaken from the demo account.
- Checked locally at phone size: the total shows at 32px and the fixed section is 238 points. Lint and a production build passed. The demo account was allowed on the local app only for the mockups and screenshots, then removed; the temporary mockup page was deleted. No data was changed.
- **Confirmed (12 November 2026):** after the deploy, the owner checked on their phone that the smaller total works with 1.1.4.

---

## 12 November 2026 — Version 1.1.5: One Total on Log; Guide Back to Mockups

### What Was Done
- The owner noticed that on Log, the **Today by category** heading showed a total that repeated **Spent today** under the text box. Both add up the same list (today's expenses), so they always matched. The heading's total was removed; **Spent today** stays, as it's in the section fixed at the top and always visible. Each category row keeps its count, total and bar. An unused style for the old two-part heading was removed.
- At the owner's request, the user guide no longer uses screenshots. Its eleven pictures are drawn mockups in the page itself again, so a guide change is a text edit, with no demo account, local server or screenshots needed. The mockups from before 9 November were restored and brought up to date: no total beside Today by category, Summary's total, **CSV** and day line in the fixed section with no "vs October" line, the total a little smaller in proportion, a second Summary mockup for "Further down" (pace notes and the pie chart), and the current version in Settings. The `guide-images/` folder was deleted, and the Pages workflow and both READMEs updated.
- Version **1.1.5** (a small tweak), with a changelog entry. Test Plan v1.9 (B-10 expects no total in the heading). The Specification already described Today by category as a breakdown, so it's unchanged.
- Tested locally on the demo account with two temporary `[TEST]` expenses dated today: **Spent today** showed $15.70, and **Today by category** listed Food & Dining 12.50 and Transport 3.20 with no total in the heading. The two test expenses were then deleted from the local database (none left) and the demo account removed from the local allow-list. The guide was checked in a browser: all eleven mockups draw correctly. Type-check, lint and a production build passed.
- **Commit slip:** the first 1.1.5 commit (`520945a`) held only the deleted `guide-images/` files, because `git add` was given the already-deleted folder and staged nothing else. It was pushed and tagged before this was noticed. The rest of the change followed in `f2f7ca8`, and with the owner's approval the `v1.1.5` tag was moved to `f2f7ca8`. The guide's publishing run for the incomplete commit failed, so the live guide was never broken. Lesson: stage deletions with `git rm` on their own, and check what's staged before committing.
- **Confirmed (12 November 2026):** after the deploy, the owner checked on their phone that Log shows a single total with 1.1.5.

---

## 12 November 2026 — User Guide: Version-Free Settings Mockup

### What Was Done
- A document integrity check after 1.1.5 found no problems. It noted that the guide's Settings mockup showed "Version 1.1.5", which would look out of date after the next release. At the owner's request it now shows a placeholder, "Version X.Y.Z (abc1234)" and "Last updated DD Mon YYYY, HH:MM", so it never needs updating for a release.
- Documents only, so the app version stays at 1.1.5.
- **Confirmed (12 November 2026):** the owner checked that the guide on GitHub Pages shows the placeholder.

---

## 13 November 2026 — Version 1.2.0: Default Currency

### What Was Done
- The owner found that Haiku sometimes returned USD instead of SGD, most likely for a plain "$". The prompt said "default to SGD", but nothing in the code checked it, and the review card showed the currency as plain text, so it couldn't be corrected before saving.
- After discussion and mockups (`design/currency-mockups.html`), the owner chose:
  - a **Currency** row in Settings, opening a page of 20 currencies (SGD first, then by region), saved with the account;
  - the code beside the amount on the review card as a small button opening the phone's own list (option A, over a separate row);
  - budget labels and the code shown in lists following the default.
- The language model now returns a currency only when the text names one. The server decides the rest (`web/lib/currencies.ts`): a plain `$` means the default if it's a dollar currency, otherwise USD; a plain `¥` means the default if it's JPY or CNY, otherwise JPY; anything else unnamed is the default; and USD is only accepted when the text mentions US dollars. New column `users.default_currency` (default `SGD`), new route `/api/settings`. Amounts are still never converted.
- Version **1.2.0** (a new feature), with a changelog entry. Updated the Specification (v0.41, new Section 4.6), Architecture (v0.23, decision 36; decision 19 updated), Project Charter (v0.12), Test Plan (v1.10, new Section T) and the user guide (What to type, Settings, and the review and Settings mockups).
- Tested locally:
  - The currency rules on their own: 14 of 14 cases.
  - Real parses with the default SGD: "$12" and "$18.50" gave SGD, "4.50" SGD, "450 baht" THB, "USD 120" USD, "30 pesos MXN" MXN, "¥900" JPY, "25 euros" EUR.
  - With the default MYR on the demo account: "12" gave MYR, "$5" USD, "RM8" MYR, "S$3" SGD.
  - Settings showed the Currency row and page; choosing MYR saved straight away. An invalid code was refused.
  - On the review card, changing MYR to JPY saved a JPY expense marked "edited", shown as "JPY 12.00", while an MYR expense showed "8.00". Categories & budgets read "in MYR".
  - Type-check, lint and a production build passed.
  - At the owner's request, the edit sheet too, on the demo account: a saved SGD test expense opened from Today showed "SGD ▾" with the 20 currencies. Changed to EUR and saved, it was stored as EUR, marked "edited" and shown as "EUR 15.00". The CSV row read `15.00,EUR` with Edited `Yes`. The test expense was then deleted.
- **Totals follow the default too.** After the live database change, the owner chose to switch the dollar sign on totals now rather than later. Totals and money in sentences use a shared helper (`useMoney` in `web/components/currency.tsx`): "$" when the default is a dollar currency (SGD, HKD, TWD, AUD, NZD, USD or CAD), otherwise the code. It covers Spent today, the Summary total, pace notes, the burn-up chart's labels and tooltip, the History search total, the pie chart's labels and the retire confirmation. Specification, Architecture decision 36, Test Plan (new T-12), changelog and guide updated to match.
  - Tested on the demo account with a `[TEST]` SGD expense of 20.00. With SGD as the default, the Summary total read "$2,202.73", the pace note "Budget used · $0.00 left", the pie label "Rent: $1,800.00 (82%)" and the search total "$20.00", as before. With MYR they read "MYR 2,202.73", "MYR 112.27 under pace · MYR 395.60 left, about MYR 23.27/day", "Rent: MYR 1,800.00 (82%)" and "MYR 20.00", Spent today "MYR 20.00", and the SGD expense showed as "SGD 20.00" in History. Longer pace notes wrap onto a second line on a phone. The test expense was deleted, the demo default set back to SGD and the demo account removed from the local allow-list; the test browser was signed back in to the owner's account.
- **Test slip:** the first eight test parses ran on the owner's local account, because the test browser had been signed in to it since the last session. They saved nothing and changed no settings, but added eight entries to that account's local daily parse count; exactly those eight were deleted. Testing then moved to the demo account. Lesson: check which account the test browser is signed in to before every test run.
- Clean-up: the two test expenses and the demo account's test parses were deleted, its default set back to SGD, and the demo account removed from the local allow-list. The test browser was signed back in to the owner's local account. No `[TEST]` rows remain.
- **Live database:** `db/schema.sql` adds a column, so it was added to Neon before pushing. The owner signed in to Vercel and opened the database through the project's Storage tab. Neon first asked them to verify the email on the Neon account that the Vercel integration had created. In Neon's SQL Editor (project hercules-db, branch main, database neondb), the owner ran the same `ALTER TABLE users ADD COLUMN IF NOT EXISTS default_currency ...` statement as the migration: "Statement executed successfully". A read-only check then showed both live accounts with `default_currency` SGD. No other data was touched, and no connection string was copied anywhere.

---

## 13 November 2026 — Version 1.2.1: Totals Count the Default Currency Only

### What Was Done
- Right after 1.2.0, the owner raised that the effect of changing the default currency on totals hadn't been thought through. On review:
  - switching the default relabelled the existing totals (for example "$2,202.73" became "MYR 2,202.73") without converting anything;
  - every currency was added together at face value, so "SGD 20 + USD 120" counted as 140 in totals, budgets and pace;
  - budget amounts were simply read as the new currency;
  - after a switch, an expense could show "SGD 20.00" while the total containing it said MYR.
- Four options were set out: count only the default currency (A), convert at the exchange rate when saving (B), separate a fixed home currency from the parsing default (C), or just warn before switching (D). The owner chose A with D's warning, and, after mockups (`design/currency-totals-mockups.html`), the "Not included" line in Summary's fixed section (option 1) over a separate section lower down.
- Totals, Today by category, category bars, pace notes, the burn-up chart, the pie chart and the History search total now count only expenses in the default currency. Spending in other currencies is still saved and listed, and shown under the total, largest first: "Not included: USD 120.00 · THB 450.00". This appears under Spent today on Log, under the day line in Summary's fixed section, and under a History search's result count, only when there is such spending. Last month's Summary is now grouped by currency on the server (`monthSummary` returns one row per category and currency). Today by category is hidden on days with no spending in the default currency.
- Switching the default now asks first, with a confirmation sheet ("Switch to MYR?") explaining what changes. The Currency page's note now reads "Totals and budgets count only this currency."
- Version **1.2.1** (a fix to 1.2.0), with a changelog entry. Updated the Specification (v0.42, Section 4.6), Architecture (v0.24, decision 36), Test Plan (v1.11: T-03 confirms the switch, T-12 rewritten, new T-13 and T-14) and the user guide's currency text.
- Tested locally on the demo account (confirmed as the signed-in account first), with `[TEST]` expenses of SGD 10.00 and USD 120.00 today and USD 50.00 in October:
  - **Default SGD:** Spent today $10.00 with "Not included: USD 120.00"; Today by category listed only Food & Dining. The November total was $2,192.73 (the sample data's $2,182.73 plus the SGD 10.00) with "Not included: USD 120.00", and no Travel bar. October was $1,702.30 with "Not included: USD 50.00". A History search for "[TEST]" gave 2 results, $10.00, with "Not included: USD 120.00".
  - **Switching:** tapping MYR opened "Switch to MYR?" and saved nothing. Cancel kept SGD; confirming switched to MYR.
  - **Default MYR:** every total was MYR 0.00, with "Not included: SGD 2,192.73 · USD 120.00" (November), "SGD 1,702.30 · USD 50.00" (October) and "USD 120.00 · SGD 10.00" (today). Nothing was relabelled. This test found that the Today by category heading showed with nothing under it; it is now hidden in that case.
  - **Back to SGD:** through the same sheet, every figure returned exactly ($10.00, $2,192.73, $1,702.30).
  - Type-check, lint and a production build passed.
- Clean-up: the three test expenses were deleted (no `[TEST]` rows remain), the demo default is SGD, the demo account was removed from the local allow-list, and the test browser was signed back in to the owner's local account.
- No database change is needed for 1.2.1.

---

## 13 November 2026 — Version 1.2.2: Explaining "Not Included"

### What Was Done
- At the owner's request, a small circled **?** now sits at the end of every "Not included" line (Log, Summary and History search). Tapping it opens a dark bubble just below the line, with an arrow pointing at the **?**, reading "Your default currency is SGD. Expenses in other currencies are not included." (with the person's default currency). Tapping the **?** again, or anywhere else, closes it; it doesn't close on its own. The **?** is drawn 16 pixels across but has a 28-pixel tap area, and is announced as "Why aren't these included?".
- The wording went through three rounds of mockups (`design/not-included-tooltip-mockups.html`): "Expenses in other currencies are not included.", then "Default currency selected is [default currency]. …", then the owner's final, shorter "Your default currency is [SGD]. Expenses in other currencies are not included." An earlier idea of a longer explanation was set aside.
- Version **1.2.2** (a small improvement), with a changelog entry. Updated the Specification (v0.43, Section 4.6), Test Plan (v1.12, new T-15) and the user guide's currency text.
- Tested locally on the demo account (confirmed first) with a `[TEST]` USD 120.00 expense today. On Log, the bubble opened with the SGD text, closed when the **?** was tapped again, and closed when an empty area was tapped. On Summary it opened over the categories without changing the fixed section's height (256 points before and after). In a History search it showed the same text. Type-check, lint and a production build passed. The test expense was deleted, the demo account removed from the local allow-list, and the test browser signed back in to the owner's local account.
- **Confirmed (13 November 2026):** after the deploy, the owner checked on their phone that the "?" tooltip beside "Not included" works with 1.2.2.

---

## 13 November 2026 — Document Integrity Check After 1.2.2

### What Was Done
- At the owner's request, checked the documents against versions 1.2.0 to 1.2.2. Version histories, `CHANGELOG.md`, `web/package.json` and the Git tags agreed, Specification Section 4.6 and Test Plan Section T matched the app, and Architecture decisions 19 and 36 were current. Four places still described 1.2.0's adding of every currency into the totals, and were fixed:
  1. Specification (v0.44): process step 1 (Spent today), process step 8 (Today by category), Section 4.1's pace rules and the `currency` field now say totals count only the default currency (Section 4.6), instead of "added without currency conversion".
  2. Project Charter (v0.13): the currency non-goal said amounts in different currencies "are added as they are"; it now says other currencies are shown separately, not added in.
  3. User guide: "What it doesn't do" said "Totals are in Singapore dollars"; it now says totals are in your default currency and other currencies are shown separately.
  4. Test Plan (v1.13): Section T's note listed only some of the tests that change the default; it now lists T-03, T-05, T-06, T-09, T-10 and T-13.
- Documents only, so the app version stays at 1.2.2.
- **Publishing:** the guide change was pushed before the owner asked to preview it; the preview was shown afterwards. The first Pages run for this change then failed on a temporary GitHub error ("No artifacts named github-pages were found"), so the guide wasn't updated at first, although an earlier line here wrongly recorded it as confirmed. The owner noticed; the run was re-run on 13 November 2026 and succeeded, and the live page was checked to contain the new wording.
- **Confirmed (13 November 2026):** the owner checked that the guide on GitHub Pages shows the new "What it doesn't do" wording.

---

## 14 November 2026 — Version 1.2.3: Version Line at the Bottom of Settings

### What Was Done
- At the owner's request, the version and last-updated line in Settings now sits at the bottom of the screen, just above the tab bar, instead of directly under Sign out. A one-line style change: the line takes up the remaining space above it, and keeps its 28-pixel gap from Sign out on short screens, where the page scrolls.
- Version **1.2.3** (a small tweak), with a changelog entry.
- Checked locally on a full-height window and a 375 × 600 phone-sized one. No database change is needed.
- **Confirmed (14 November 2026):** after the deploy, the owner checked on their phone that the version line sits at the bottom of Settings with 1.2.3.

---

## 14 November 2026 — CLAUDE.md: The Working Routine in the Repository

### What Was Done
- The owner started working on Hercules from a second computer and asked where Claude kept its routine (document integrity checks, testing and so on), so the same care is taken there.
- Until now, the routine lived only in Claude's memory notes on the first computer and in the working conversation; neither carries over to another machine. A few rules were already written down (Architecture decision 34 on versioning, the schema rule in `web/README.md`), but nothing told a new session to follow them.
- Added `CLAUDE.md` at the repository root, which Claude Code reads at the start of every session in this folder, on any machine. It covers:
  - the ground rules (commit and push only when asked, fetch first, stage deletions separately, no secrets, the owner does production database changes, honest reporting);
  - the order of a change (discuss, mockups, documents before code, code, version and changelog, tests, worklog, screenshot, ask to commit, tag, phone confirmation);
  - database changes, including the Neon SQL Editor route;
  - testing on the demo account only, after checking which account is signed in, with full clean-up;
  - the user guide's content rules, preview before committing, and checking the Pages run;
  - what a document integrity check covers.
- The owner reviewed the draft before it was committed. It contains no email addresses other than the placeholders `demo@example.com` and `you@gmail.com`.
- Claude's memory notes on the first computer were trimmed so they point to `CLAUDE.md` instead of repeating it, to stop the two drifting apart.
- Documents only, so the app version stays at 1.2.3.

---

## 14 November 2026 — Document Integrity Check After 1.2.3

### What Was Done
- At the owner's request, checked the documents after 1.2.3 (made from the owner's second computer) and the new `CLAUDE.md`. Version histories, `CHANGELOG.md`, `web/package.json` and the Git tags (to v1.2.3) agreed, the live guide matched the repository, and `CLAUDE.md` was tracked and free of email addresses. Four gaps were found and fixed:
  1. Specification (v0.45): Section 4.4 still placed the version line simply "below Account"; it now sits at the bottom of Settings, just above the tab bar, as built in 1.2.3. (1.2.3 had updated the code, changelog and worklog, but not the Specification or Test Plan.)
  2. Test Plan (v1.14): Q-08 and S-07 now look for the version line at the bottom of Settings, and Q-08 also checks a short window.
  3. Project Plan (v0.13): the features now include the default currency, in parsing, totals and Settings; this was found in the previous check and left open.
  4. README: the "Project documents" table now lists `CLAUDE.md`.
- Documents only, so the app version stays at 1.2.3.

---

## 14 November 2026 — Version 1.2.4: Timing Each Parse

### What Was Done
- The owner finds parsing slow. Rather than guess at a fix, each parse now measures how long its steps take: the sign-in check, the daily-limit check, loading categories, the Claude call, and the total (Architecture decision 37). The timings go in a `Server-Timing` header on the parse response, visible in a browser's developer tools, and in one `parse timing` line in the server log, with the model used and the input and output tokens. The log line never includes the expense text, the parsed details, an email address or a user ID. Nothing in the app looks different.
- Options discussed with the owner first: whether "performance" meant speed or accuracy (the owner chose speed), and measuring before changing anything. A timing table in the database was set aside, as the logs and header are enough for a short investigation and keep no new data about people.
- Version **1.2.4** (a small tweak), with a changelog entry. Updated the Architecture (v0.25, decision 37 and a follow-up in Known Gaps) and the Test Plan (v1.15, new O-05). The Specification is unchanged, as nothing visible changed.
- **Confirmed (14 November 2026):** after the deploy, the owner checked on their phone that Settings shows Version 1.2.4.

### Testing
- Locally, on the demo account (confirmed before each run), with an Anthropic key in `.env.local` so parses reached Claude Haiku. Three `[TEST]` parses, none saved:
  - `auth=8 limit=7 categories=2 model=1466 total=1483` ms (first after a restart), 1,349 tokens in, 70 out
  - `auth=6 limit=1 categories=0 model=1019 total=1026` ms, 1,344 in, 63 out
  - `auth=17 limit=9 categories=1 model=1161 total=1188` ms, 1,341 in, 60 out
- Early sign: the Claude call is about 97% of each parse, and each prompt is about 1,340 tokens for a reply of about 65. These are local timings over the owner's home connection, not the live app's, so they only point the way.
- Checked that no log line contains the expense text, an email address or a user ID. Type-check, lint (the one known warning in `web/lib/client.ts`) and a production build passed.

### Slips and Lessons
- The first version of the log line used `model=` twice, once for the step's time and once for the model's name, and the header and log worked out the total separately, 1 ms apart. Both were caught in testing and fixed before committing: the name is now `using=`, and the total is worked out once.
- An earlier, separate local test (one parse, also before this change) took 2.8 seconds, most likely including the dev server compiling the parse route for the first time.

### Clean-up
- Deleted the demo account's three parse records; no `[TEST]` expenses exist. Removed the demo account from the local allow-list and signed the test browser back in to the owner's local account.

### Next
- After the deploy, the owner parses 10–15 everyday expenses on their phone, then reads the `parse timing` lines in Vercel's logs to choose what to speed up.

---

## 14 November 2026 — Follow-up: Database SSL Mode

### What Was Done
- After 1.2.4 went live, the owner shared Vercel's logs. Alongside the first live `parse timing` line (`auth=99 limit=22 categories=3 model=1499 total=1622` ms, so the Claude call was about 92% of the parse), each server start logs a red warning from `pg-connection-string`: SSL modes `prefer`, `require` and `verify-ca` are treated as `verify-full` for now, but pg 9 will make them weaker, so `require` will no longer check the database's certificate.
- The connection is fully secure today, and `web/package.json` allows only pg 8, so nothing is urgent. Added a follow-up to the Architecture's Known Gaps (v0.26): change `sslmode=require` to `sslmode=verify-full` in the live `DATABASE_URL`, before any upgrade to pg 9. That is a change to Vercel's settings, so it is for Lionel to make.
- The logs also show `[tls-profile] applied 'commercial/2025' …` lines. That text is not in the app's code or any installed package, so they most likely come from Vercel's own system; not confirmed. No action taken.
- Documents only, so the app version is unchanged.

---

## 14 November 2026 — Version 1.3.0: Review Card in a Sheet

### What Was Done
- The owner found that the review card after Parse didn't always look like it needed an answer: it sat in the page below the text box, looking like one more section. It now opens in the same bottom sheet used to edit a saved expense, over the darkened Log screen (a centred dialog on wider screens) (Architecture decision 38).
- Options and the owner's choices (mockups in `design/review-card-mockups.html`):
  - Round 1 offered a stronger card in place (A), the same with the rest of the screen faded (B, recommended), and a bottom sheet (C). The owner chose C.
  - Round 2 followed the owner's direction: keep today's wording ("Review before saving", the typed text in quotes, "Discard"); no new heading, hint or "Not saved yet" tag; keep the "›" on each line; two full-width buttons, **Save expense** and **Discard**; tapping outside does the same as Discard; "Discard your edits?" without its explanation text, keeping its red Discard.
  - The owner asked whether the drag handle in the mockups worked. It didn't (the app's sheets can't be dragged), so it was removed rather than suggest a gesture that does nothing. No animation for now; a slide-up for sheets is a follow-up in the Architecture's Known Gaps.
  - "Save expense" and the "›" are on the review sheet only; the edit sheet keeps **Save** and is unchanged.
- Version **1.3.0** (a change people will notice), with a changelog entry. Updated the Specification (v0.46, step 5 and Section 4.2), Architecture (v0.27, decision 38 and a Known Gaps follow-up), Test Plan (v1.16: B-01, C-03, C-04 and S-03 updated; new C-07 to C-11) and the user guide (review drawing, steps and the "Changed your mind?" note).
- Code: `ReviewCard` gains an `afterParse` option for the "›" and the stacked buttons; the Log screen puts it in the existing `sheet-backdrop` and `sheet`, with Discard and tapping outside sharing one handler.
- **Confirmed (14 November 2026):** after the deploy, the owner checked on their phone that Settings shows Version 1.3.0, and that after Parse the review card opens as a sheet and tapping outside closes it.

### Testing
- Locally on the demo account (confirmed before testing), three `[TEST]` parses:
  - C-07: on a 390 × 760 window, the sheet opened over the darkened Log screen with "REVIEW BEFORE SAVING", the typed text in quotes, "›" on each line, and full-width **Save expense** and **Discard**.
  - C-09: changed the merchant, tapped outside: "Discard your edits?" appeared with no explanation and a red Discard. **Keep reviewing** returned to the sheet with the change kept.
  - B-01: **Save expense** saved it, closed the sheet and emptied the box; it appeared under Today with an **edited** tag.
  - C-11: opening it from Today showed the edit sheet unchanged (**Save**, Cancel and Delete in one row, no "›").
  - C-08: a new parse, then tapping outside closed the sheet straight away, kept the text in the box, and saved nothing.
  - C-10: on a 1,024 × 760 window the review was a centred dialog (272 pixels either side); tapping outside closed it.
- Type-check, lint (the one known warning in `web/lib/client.ts`) and a production build passed.

### Slips and Lessons
- The first type-check failed on 308 duplicate files named like `routes.d 2.ts`, all inside `web/.next` (the build cache). The Documents folder is synced to iCloud, which appears to make these "… 2" copies while a build rewrites files quickly. None were found in the code, `node_modules` or `.pglite`. The cache was deleted and rebuilt cleanly. It happened again before the final build, this time inside Next.js's own build cache (`.next/cache/turbopack`), where the copies' names broke the production build ("Failed to open database … invalid digit found in string"). Deleting `.next` again fixed it. Keeping the build cache out of iCloud would stop this for good; that is for the owner to decide.

### Clean-up
- Deleted the `[TEST]` expense and the demo account's three parse records; no `[TEST]` rows remain. Removed the demo account from the local allow-list and signed the test browser back in to the owner's local account.

---

## 14 November 2026 — Version 1.3.1: Pencil and Calendar Icons

### What Was Done
- At the owner's request, the review sheet's "›" is replaced by a pencil beside Category, Merchant and Remarks and a calendar beside Date, and the edit sheet gets the same icons, so both sheets match (Architecture decision 38, updated). The owner also reported that on iPhone the date didn't sit flush right.
- Options and the owner's choices (mockups in `design/field-icons-mockups.html`): no pencil on the amount; a pencil on Category rather than a ▾ like the currency's.
- The cause of the iPhone date: the date box was set to align right, but Safari ignores that for date boxes. A Safari-specific rule now aligns the date right. The browser's own date icon showed on computers but not in Safari on iPhone, so it is hidden and the app draws its own calendar; tapping the date or the calendar opens the date picker, and tapping a pencil puts the cursor in that field.
- Version **1.3.1** (an improvement and a fix), with a changelog entry. Updated the Specification (v0.47, step 5), Architecture (v0.28, decision 38), Test Plan (v1.17: C-07 and C-11 updated; new C-12, the date on iPhone) and the user guide (review drawing and step 3).
- **Confirmed (14 November 2026):** after the deploy, the owner checked on their phone that Settings shows Version 1.3.1; that after Parse the review sheet shows pencils beside Category, Merchant and Remarks and a calendar beside the date; that the date sits flush right and tapping it opens the date picker; and that a saved expense's edit sheet shows the same icons.

### Testing
- Locally on the demo account (confirmed before testing), on a 390 × 760 window, one `[TEST]` parse:
  - C-07: pencils on Category, Merchant and Remarks, a calendar on Date, none on the amount; all four icons 20 pixels from the sheet's right edge; the browser's own date icon gone.
  - Tapping the Merchant and Remarks pencils put the cursor in those fields. Tapping the calendar raised no errors, but whether the picker opened couldn't be seen, as screenshots don't show the browser's picker.
  - C-11: after **Save expense**, opening it from Today showed the edit sheet with the same icons, aligned the same way, and its Delete, Cancel and Save row.
  - Changing the date by typing couldn't be tested: the test tool's typing didn't change a plain, unstyled date box either, so this is a limit of the tool rather than of the change.
- **Not tested here:** C-12 (the date on iPhone), as the browser pane isn't Safari. To be checked by the owner on their phone.
- Type-check, lint (the one known warning in `web/lib/client.ts`) and a production build passed.

### Slips and Lessons
- In 1.3.0, the style rule added for the guide's review drawing ("›" with a 5-pixel margin) used the class name `chev`, which the guide's Settings drawing already used, so its two "›" marks moved 5 pixels on the published guide. Found while making this change; the rule is removed and the Settings drawing is as it was before 1.3.0. Lesson: check a new class name isn't already used in the page.
- iCloud's "… 2" copies in `web/.next` came back a third time (42 files) and broke type-checking; `.next` was deleted again.

---

## 14 November 2026 — Architecture Accuracy Review

### What Was Done
- The owner spotted that decision 38 still said the review sheet "adds a '›' to each line", which 1.3.1 replaced, and asked for the Architecture document to be reviewed for accuracy. Each claim was checked against the code, the database schema and `web/vercel.json`.
- Eight fixes, applied at the owner's request (Architecture v0.29):
  1. Decision 38: the "›" wording struck through and marked superseded by the 1.3.1 update; the edit sheet keeps **Save** and has the same icons.
  2. Decision 33: notes that Settings has a Currency row (since 1.2.0) and the version line sits at the bottom (since 1.2.3).
  3. Decision 30: the confirmation sheet is also used before switching the default currency.
  4. Decision 31: `pace.ts` is used by the screens only (it was listed as shared); `currencies.ts` and `csv.ts` added; the review card and currency picker added to the shared pieces.
  5. Decision 16: Categories now sits inside the Settings tab, rather than being its own tab.
  6. Decision 25: the reason "One tap on every main screen" struck through and marked superseded by decision 33.
  7. System overview: the database box lists every table, adding `allowed_emails` and `parse_events`.
  8. Decision 24: centred dialogs on wider screens apply to both sheets, not only editing.
- Checked and found correct: the Singapore region, the 100-parses-a-day limit, the 20 currencies and the US-dollar rule, the screen-width steps, the five-second Undo, the CSV route, what the app loads and reloads (decision 23), the model name and the parse-timing details. Not checkable from the code: the Haiku prices in decision 5, as recorded when that decision was made.
- Documents only, so the app version is unchanged.

### Slips and Lessons
- The decision 38 wording was left in place when 1.3.1 added its update note at the end, so the decision contradicted itself. Lesson: when a later update changes part of a decision, strike through the old part in the same edit, as the document's purpose asks.

---

## 14 November 2026 — Specification Accuracy Review

### What Was Done
- After the Architecture review, the owner asked for the same review of the Specification. Each claim was checked against the code and the database schema.
- Six fixes, applied at the owner's request (Specification v0.48):
  1. Section 4.2: confirmation sheets appear at the bottom of the screen; they don't slide up, as the app has no animations.
  2. Section 4.2: switching the default currency added to the table of confirmations.
  3. Step 4: when the name doesn't match, the application falls back to the category named "Other", not the `is_other` flag, matching Section 5.2 and the code.
  4. Section 6: the AI boundary lists remarks and the currency (only when the text names one) among the model's output.
  5. Step 8: the pie chart's "Everything else" slice shows a count, for example "Everything else (3)".
  6. Section 5.2: the `sort_order` column added to Category.
- Checked and found correct: the review and edit sheets (step 5), History search (4.3), Settings (4.4), the default-currency rules (4.6), the CSV file and its message (4.5), the date range, the 50-category limit with names compared regardless of capitals, the 100-parses-a-day limit, the 14 starter categories, the wording of the Delete, Retire, Discard changes and Sign out confirmations, the ±5% "On pace" band, and the User and Expense fields.
- Documents only, so the app version is unchanged.

---

## 14 November 2026 — Test Plan Accuracy Review

### What Was Done
- At the owner's request, the Test Plan was reviewed for accuracy, as the Architecture and Specification had been. Every on-screen message it quotes was checked against the code, along with its steps and figures.
- Three fixes, applied at the owner's request (Test Plan v1.18):
  1. M-04: sheets appear at the bottom of the screen (the app has no animations, so they don't slide up), and the review sheet is included.
  2. M-05: the review sheet is included among the centred dialogs on wider screens.
  3. C-12: tagged **[Phone]**, as it needs a real iPhone.
- Checked and found correct: every quoted message (sign-in, uninvited account, amount and date errors, empty month, search, budgets, category limits and names, retiring, offline, daily limit, stale screen, "Not signed in", Undo, Daily figures and the currency switch), Settings and the version line, the spending-pace worked example, the 90-day sign-in, the Retired group's Show/Hide, the note on Other, the month arrows, the CSV columns, and that `poc/TEST_PLAN.md` exists.
- Documents only, so the app version is unchanged.

---

## 14 November 2026 — Project Plan Accuracy Review

### What Was Done
- At the owner's request, the Project Plan was reviewed for accuracy, as the Architecture, Specification and Test Plan had been.
- Three fixes, applied at the owner's request (Project Plan v0.14):
  1. Phase 3 no longer says the monthly CSV download was delivered early. It is listed under Phase 4 only, matching the Architecture (v0.18 and Known Gaps) and the Project Charter (v0.10). The Phase 3 mention came in with the integrity check after 1.1.0.
  2. Phase 2's "inline confirmation card" keeps its wording, with a note that since 1.3.0 it is a sheet over the Log screen.
  3. The Settings feature lists appearance as System, Light or Dark, not just light or dark.
- The Invited Family Member persona's goal to "see at a glance how this month compares to last" was raised, as Summary doesn't compare the two months' totals (it shows each month on its own). The owner chose to leave it as it is: it describes a need, not a promise.
- Noted for the Project Charter's review: its Phase 3 line says category management was delivered early, while the Project Plan and Architecture place it under Phase 4.
- Checked and found correct: the features (sign-in and allow-list, parsing with the default currency, edits, soft delete with Undo, History search, totals in the default currency only, budgets and pace, retiring categories, the CSV, the PWA, Vercel and Neon), the cost limits, the risks, Phase 2's dates and the CLI personas.
- Documents only, so the app version is unchanged.

---

## 14 November 2026 — Project Charter Accuracy Review

### What Was Done
- At the owner's request, the Project Charter was reviewed for accuracy, the last of the project documents after the Architecture, Specification, Test Plan and Project Plan.
- Three fixes, applied at the owner's request (Project Charter v0.14):
  1. Milestones: Phase 3 had said category management was delivered early, though the Charter's own v0.6 row, the Project Plan and the Architecture place it under Phase 4. Phase 3 now lists monthly budgets, spending pace and History search as delivered early; Phase 4 lists category management (including retiring and restoring) and the monthly CSV download, matching the Charter's v0.8 and v0.10 rows.
  2. Data model: the User entry includes the default currency, delivered in 1.2.0 (the Charter's v0.12 row) but not added there.
  3. The header's Last Reviewed date updated to 14 November 2026.
- Checked and found correct: the overview and objectives, the goals and non-goals (including the currency wording and the CSV marked delivered early), the core user flow, the architecture summary, the Expense, Budget and Category entries, the success criteria, the risks, and Phases 1 and 2.
- Documents only, so the app version is unchanged.

---

## 14 November 2026 — User Guide Accuracy Review

### What Was Done
- At the owner's request, the user guide was reviewed for accuracy against the app, its text and all 11 drawings, and against its content rules.
- Four fixes, applied at the owner's request:
  1. Categories & budgets: budgets are set in the default currency (Singapore dollars unless changed), not always Singapore dollars.
  2. What to type: a plain "$" means the default only if it is a dollar currency (such as SGD or AUD), otherwise US dollars.
  3. Summary: the pie's smaller slices are grouped as "Everything else" with a count, such as "Everything else (3)", matching the app and the guide's own drawing.
  4. Your privacy: apart from keeping you signed in, the only thing saved on the device is the light or dark choice.
- The quick answer that the app is slow after a quiet spell because the database wakes up couldn't be confirmed from the code (it fits Neon's free tier pausing when idle, while parse timings so far point to the Claude call). The owner chose to keep it as it is.
- Checked and found correct: the content rules (the owner isn't named, no competitor apps, no hint of recovering deleted expenses beyond Undo, the Updated date), that the live page matched the repository before these fixes, and the text and drawings for sign-in, logging and the review sheet, the currency rules, editing and deleting, History search, Summary, spending pace, Settings, categories and privacy.
- The guide's Updated date was already 14 November 2026. Documents only, so the app version is unchanged.

---

## 15 November 2026 — Version 1.3.2: Sheets Slide Up and Down

### What Was Done
- The owner asked for the review and edit sheets to move when they appear and disappear, instead of appearing suddenly, as a cue to what needs attention, mainly on phones. This was already a follow-up in Architecture's Known Gaps.
- Proposed, and agreed after an animated mockup (`design/sheet-animation-mockups.html`, with Faster, Proposed and Slower speeds and a Reduce Motion option):
  - on phones, sheets slide up from the bottom in 0.3 seconds as the background fades in, easing to a stop, and slide back down in 0.2 seconds as it fades out, however they close;
  - on wider screens, the centred dialog fades in while growing from 97% to full size, and reverses on closing;
  - the same for every confirmation sheet ("Discard your edits?", "Delete this expense?", "Retire …?", "Sign out?", "Switch to …?"); the owner chose to include them;
  - with Reduce Motion on, sheets only fade.
- Built with CSS animations of movement and fading only. A small shared helper (`useLeave` in `web/components/confirm.tsx`) lets each sheet play its closing movement before it is removed; the review sheet, the expense and category edit sheets and the confirmation sheet use it. A confirmation now removes itself after confirming, so the currency switch no longer closes it directly.
- Version **1.3.2** (a small tweak), with a changelog entry. Updated the Specification (v0.49, step 5 and Section 4.2), Architecture (v0.30, decision 38; the Known Gaps item marked done) and Test Plan (v1.19: C-07 and M-04 updated; new C-13 to C-16).
- Tested locally on the demo account (confirmed first), at phone size unless stated:
  - **Edit sheet:** 80 ms after opening it was partway up (267 pixels below its resting place) with the background at 18%, and settled fully by 0.4 seconds. Cancel slid it down (64 pixels down after 80 ms, background fading, taps blocked), and it was removed after about 0.2 seconds.
  - **Delete:** "Delete this expense?" slid up over the edit sheet; after **Delete expense**, both started sliding down together about 30 ms later and were gone by about 0.25 seconds, then the Undo bar appeared; Undo restored the expense.
  - **Discard changes:** after changing the merchant, tapping outside slid "Discard changes?" up while the edit sheet stayed still; **Keep editing** slid only the confirmation away and kept the change; **Save** slid the edit sheet away and the change was saved.
  - **Review sheet:** after a real parse of `[TEST] lunch 5.50` it slid up; **Discard** slid it down, kept the typed text and re-enabled Parse.
  - **Wider window (1,024 pixels):** the sign-out confirmation grew in from 97% while fading in, and shrank out on **Cancel**, without signing out.
  - **Reduce Motion:** the rule is in place, but the test browser can't switch that setting on; test C-16 is for the owner's phone.
  - Type-check, lint and a production build passed.
- Clean-up: the test expense and the test parse were deleted (no `[TEST]` rows remain), the demo account was removed from the local allow-list, and the test browser was signed back in to the owner's local account.
- **Confirmed (15 November 2026):** after the deploy, the owner checked on their phone that the sheets slide up and down with 1.3.2, and that with Reduce Motion on they only fade (test C-16).

---

## 15 November 2026 — Version 1.3.3: CSV Button Outlined

### What Was Done
- The owner asked for better contrast on Summary's **CSV** button. Its label was already easy to read (about 16:1); the weak part was the button itself, whose pale grey fill stood out from the page by only 1.1:1 in light appearance and 1.19:1 in dark, against the 3:1 guideline for a control's edge.
- Options were shown in a mockup (`design/csv-contrast-mockups.html`), each in light and dark: A, the current pale fill; B, an outline with no fill (3.25:1 light, 3.67:1 dark); C, a darker fill (1.27:1 and 1.7:1, still under 3:1); D, a solid dark button like Parse and Save (17.7:1, but it competed with the total and made downloading look like the main action). The owner chose **B**.
- Slip: the first version of the mockup drew its phone frames with a script, which the preview doesn't run, so the owner saw an empty page. It was rewritten as plain HTML. Lesson: write mockups as static HTML.
- Built with a new `--edge` colour token (`#8e8e96` light, `#71717a` dark) and a 1.5-pixel inset outline on `.csv-button`; nothing else on the screen moves. The user guide's Summary drawing now shows the outlined button too (its Updated date is now 15 November 2026).
- Version **1.3.3** (a small tweak), with a changelog entry. Updated the Specification (v0.50, Section 4.5), Architecture (v0.31, decision 35 update) and Test Plan (v1.20, R-01 checks the outline in light and dark).
- Tested locally on the demo account (confirmed first): on Summary the button had no fill and its outline was `#71717a` in dark and `#8e8e96` in light, with the label in the text colour; **CSV** still returned the month's file (CSV, 18 lines); Settings showed Version 1.3.3. The guide's Summary drawing was checked in a local preview. Type-check, lint (the one known warning) and a production build passed.
- Clean-up: no test data was created (no `[TEST]` rows exist); the demo account was removed from the local allow-list, and the test browser was signed back in to the owner's local account.
- **Confirmed (15 November 2026):** after the deploy, the owner checked on their phone that the CSV button on Summary shows its outline with 1.3.3.

---

## 15 November 2026 — Document Integrity Check After 1.3.3

### What Was Done
- At the owner's request, checked the documents after 1.3.2 (sheet animation) and 1.3.3 (outlined CSV button). No problems were found:
  1. Each document's version header matches the last row of its Version History: Specification 0.50, Architecture 0.31, Test Plan 1.20, Charter 0.14, Project Plan 0.14; Last Reviewed dates are current.
  2. `web/package.json` (1.3.3), `CHANGELOG.md` and the Git tags agree; every changelog version has a tag, and the local and GitHub tags match.
  3. No wording from before the sheet animation remains (Architecture's "no animation" is struck through with its update note). The outlined CSV button is in Specification 4.5, Architecture decision 35 and Test Plan R-01. The Charter and Project Plan don't go to that level of detail, so they needed no change.
  4. The user guide follows its content rules, is dated 15 November 2026, and the live Pages copy is identical to the repository.
  5. Both READMEs are accurate, and this worklog is dated.
- Noted, not a fault: the Go-Live Checklist (last updated 2 November 2026) still has three open items for the owner: reporting anything odd, inviting family and friends, and an optional review of Architecture's decisions.
- Documents only, so the app version stays at 1.3.3.

---

## 16 November 2026 — Version 1.4.0: Experimental Features Page

### What Was Done
- The owner asked for a page in Settings listing experimental features with switches, to try features in the real app without rebuilding and redeploying each time they're turned on or off.
- Mockups (`design/experimental-features-mockups.html`): A, an "Experimental" section in Settings, or B, a row hidden until the version line is tapped five times; C, the page with one row and switch per feature (with a "New" label and **Turn all off**), and D, the page with nothing to try. The owner chose **A** and **D**, with the page shown to **everyone** signed in (owner-only was recommended) and switches remembered **on the device** (on the account was recommended).
- Built as chosen: the Experimental section between Appearance and Account, with a row reading "None right now" (or, once features are listed, "1 of 3 on" and so on), opening a page with "‹ Settings", a note that features may change or be removed and that switches apply on this device only, and either one row with a switch per feature or "Nothing to try right now". The list of features lives in `web/lib/experiments.ts` and starts empty; a feature's code checks `useExperiment("its-id")`. Switches are saved in local storage (`hercules-experiments`); every feature is off until switched on, and a saved switch for a feature no longer listed is ignored. The "New" label and **Turn all off** from mockup C weren't built, as only D was chosen for the page; they can be added later.
- Documents: Specification v0.51 (Section 4.4 and new Section 4.7), Architecture v0.32 (new decision 39; decision 33 noted), Test Plan v1.21 (Q-02 updated; new Q-09, and Q-10 for when a feature is listed), Project Plan v0.15 (Settings feature). The user guide describes the page, its Settings drawings show the new section, and its privacy line now says experimental switches are also saved on the device (Updated 16 November 2026).
- Version **1.4.0** (a new feature), with a changelog entry. No database change.
- Tested locally on the demo account (confirmed first), at phone size:
  - With a temporary `zz-test` feature added to the list (not committed): the Settings row read "0 of 1 on"; switching it on saved `{"zz-test":true}` on the device; after a reload the row read "1 of 1 on" and the switch was still on; switching it off cleared the saved value. The switch was checked in dark and light (off: light grey; on: the app's main colour).
  - With the list empty again, as shipped: the row reads "None right now", the page shows "Nothing to try right now", "‹ Settings" returns to the list, and leaving for Log and coming back to Settings shows the list. Settings showed Version 1.4.0.
  - The user guide's Settings section and drawings were checked in a local preview.
  - Type-check, lint (the one known warning) and a production build passed.
- Clean-up: no expenses or parses were created; the temporary test feature was removed (the list is empty); the demo account was removed from the local allow-list, and the test browser was signed out, as it was before the test.
- **Confirmed (16 November 2026):** after the deploy, the owner checked on their phone that Settings shows the Experimental section and the Experimental features page works with 1.4.0 ("Nothing to try right now").

---

## 16 November 2026 — Version 1.4.1: Loading Placeholders

### What Was Done
- The owner noticed that after a quiet spell the Log screen's list takes a while to appear, and asked for a loading indicator. While loading, Log showed "Nothing logged yet today." even when expenses were on their way, History showed "Loading…", and Summary showed a total of $0.00.
- Mockups (`design/log-loading-mockups.html`): A, placeholder rows with a shimmer; B, a spinner with "Loading today's expenses…"; C, a thin moving line; and an add-on note when loading is slow. The owner chose **A with the slow-start note**, and to include **History and Summary**, whose placeholders were then mocked up and approved.
- Built: shared placeholders in `web/components/loading.tsx`. Log shows three placeholder rows and a short bar for "Spent today"; History, two placeholder day headings with rows (also when moving to a month not yet loaded); Summary, a bar for the total and four placeholder category bars. Empty messages and totals appear only once the data has arrived. After 3 seconds, "Taking a little longer than usual. Hercules is starting up after a quiet spell." appears under the placeholders. The shimmer stops with Reduce Motion. Later refreshes keep showing the current data, as before.
- Documents: Specification v0.52 (process flow step 8), Architecture v0.33 (decision 23 update), Test Plan v1.22 (new M-07 and M-08). The user guide's quick answer on the app being slow after a while now mentions the placeholders and note.
- Version **1.4.1** (an improvement), with a changelog entry. No database change.
- Tested locally on the demo account (confirmed first), at phone size, with a temporary 5-second delay added to the expenses and summary routes (removed afterwards; the routes are unchanged):
  - **Log:** placeholders showed straight away, the note appeared after about 3 seconds, and when the data arrived the placeholders were replaced; "Nothing logged yet today." appeared only then (the demo account had nothing today).
  - **Summary:** a bar in place of the total and four placeholder category bars, then the real total ($2,182.73) and 7 category bars, with no placeholders left.
  - **History:** moving to October showed two placeholder day headings with four rows, and no "Loading…".
  - Checked in dark and light. Without the delay, Settings showed Version 1.4.1 and the data loaded as before.
  - Type-check, lint (the one known warning) and a production build passed.
- Clean-up: no expenses or parses were created; the temporary delay was removed; the demo account was removed from the local allow-list, and the test browser was signed out, as it was before the test.
- **Confirmed (16 November 2026):** after the deploy, the owner checked on their phone that the loading placeholders work with 1.4.1.

---

## 16 November 2026 — Document Integrity Check After 1.4.1

### What Was Done
- At the owner's request, checked the documents after 1.4.0 (experimental features page) and 1.4.1 (loading placeholders). Version histories, `CHANGELOG.md`, `web/package.json` and the Git tags (to v1.4.1) agreed; both changes were in the Specification, Architecture, Test Plan and (for 1.4.0) the Project Plan; no document still described the old loading states; the user guide followed its content rules and the live copy matched the repository. Two gaps were found and fixed:
  1. Architecture (v0.34): decision 23 said "Nothing is stored on the device", meaning expense data, though the appearance choice (decision 33) and experimental switches (decision 39) are kept there. It now says no expenses or other account data are stored on the device, and names the two exceptions.
  2. `web/README.md`: a new "Experimental features" section explains how to add a feature behind a switch and remove it later; the steps were only in a code comment.
- Documents only, so the app version stays at 1.4.1.

---

## 16 November 2026 — User Guide Edited by the Owner

### What Was Done
- The owner hand-edited the user guide and asked for their wording to be kept as written:
  - The title and heading now read "How Hercules smart expense tracker works", with a new opening paragraph describing Hercules as an expense tracker that uses a large language model to read expenses typed in everyday language.
  - "Why it exists" is now "Unique selling points", with three cards (Logging your expenses should be easy; No subscription; Budgets you can act on). The "Who it's for" line and the "You stay in control", "Private by design" and "A test of a method" cards were removed.
  - The Summary section's introduction and list were rewritten more briefly.
- Checked against the guide's content rules before committing (no names, no other apps, nothing on recovering deleted expenses). Documents only, so the app version stays at 1.4.1.
- **Further owner edits (16 November 2026):** the owner then reworded the opening paragraph, the "What it is, and why" introduction, the three cards ("No subscription" became "Negligible cost", "Budgets you can act on" became "Actionable budgets"), Getting started and the first steps of logging an expense, removed "What it doesn't do", and added a footnote that another language model can be used for parsing. A typo ("constrast") was fixed at the owner's request. Noted to the owner, and left as written: the Negligible cost card and the footnote speak to someone running their own copy of Hercules, and the tip for "This account hasn't been invited" was removed.
- **More owner edits (16 November 2026):** the owner shortened Getting started (no "link you were sent"; the paragraph on staying signed in, the four tabs and wider screens removed), renamed "Logging an expense" to "How to record an expense", rewrote the Log and review captions (the review caption is now "Human in the loop"), and removed the six tips after the logging steps (saving, Discard, clearing the box, Spent today, offline, the 100-a-day limit). Kept as written; "Human in the loop" was noted to the owner as a possibly technical term for a general reader.
- **Owner edits and drawing heights (16 November 2026):** the owner renamed "What it is, and why" to "What Hercules is, and what makes it different" and reworded the first logging step, the "What to type" introduction and the Categories and Remarks notes. At the owner's request, each pair of phone drawings was made the same height (Delete and Undo, History and Searching, the two Summary drawings, Settings and Signing out, matching the taller of each), and the Contents list was updated to match the renamed headings. Noted to the owner and left as written: the first logging step refers to a "Log your expense" text box, while the screen's heading is "Log an expense".
- **Privacy section removed (17 November 2026):** at the owner's request, the user guide's "Your privacy" section and its Contents line were removed. It had covered who can see expenses, that typed text goes to Claude (Anthropic) and isn't used for training, what Google shares at sign-in, and what's kept on the device. The owner was told this was the only place in the guide covering these points, and chose to remove it as it was; no other document or link depended on it.

---

## 20 November 2026 — Version 1.5.0: Intelligent Merchant Selection (Experimental)

### What Was Done
- The owner asked for parsing to "learn" the merchant names used in the current month, so variants such as "ntuc", "NTUC" or "fairprice" come back as "NTUC FairPrice". Added as the first experimental feature, **Intelligent Merchant Selection** ("Infer merchant names from current month's expenses."), off until switched on, on each device.
- How it works (Architecture decision 40): with the switch on, the Log screen's parse request carries `knownMerchants: true`; the server reads the distinct merchants on the person's expenses dated in the current month and adds them to the prompt, with the rule to return a listed name exactly when the text clearly refers to it, and otherwise the merchant as written. Parse timing adds a `merchants` step and logs `merchants_sent` (a count, never the names).
- Documents: Specification v0.53 (step 3, Sections 4.7, 5.1, 5.3 and 6), Architecture v0.35 (new decision 40; decision 39 updated), Test Plan v1.23 (new B-15 to B-17; Q-09 applies only when no feature is listed). The Charter and Project Plan are unchanged, as the feature is experimental. Mockups: `design/known-merchants-mockups.html`.

### Options and the Owner's Choices
- Names differing only in capitals or spaces count as one, keeping the spelling used most (chosen over a plain "select distinct", which would offer a badly typed name back as valid).
- At most the 50 most-used merchants.
- No visible change on the review sheet (chosen over a note saying a name was matched).
- The owner renamed the switch from the proposed "Remember this month's merchants" to "Intelligent Merchant Selection", with their own description.
- Only the current month is used, as the owner specified; early in a month there may be nothing to match.

### Tests (local, demo account)
- Added four `[TEST]` Groceries expenses dated 20 November: "NTUC FairPrice" twice, "ntuc  fairprice" and "Cold Storage". The merchant query returned 12 names for the month (including the sample data's), with "NTUC FairPrice" as one name with 3 uses: the grouping worked.
- With the switch on: "[TEST] ntuc 45.20" and "[TEST] fairprice 12" both came back as "NTUC FairPrice"; "[TEST] don don donki 18.90" came back as "Don Don Donki". With it off: "[TEST] ntuc 45.20" came back as "NTUC" (B-15 to B-17).
- "[TEST] sheng siong 18.90" came back as "Sheng Siong", but that name is already in the demo's sample data, so it wasn't a test of a new merchant; "Don Don Donki" was used instead.
- The server log showed `merchants=17ms … merchants_sent=12` with the switch on and no merchants step with it off; no names were logged. About 210 more input tokens per parse with 12 names (1,540 against 1,327).
- In the app on a phone-sized screen: the Experimental features page lists the switch; switched on, Parse of "[TEST] ntuc 45.20" showed Merchant "NTUC FairPrice" on an otherwise unchanged review sheet (discarded, not saved).
- Type-check and lint (the one known warning) passed. The production build passed, after a first run stopped on Next.js's security-advisory reminder (the same command passed on the next run, and the build before the change passed too).

### Slips and Lessons
- The mockup showed a "New" tag and a "Turn all off" button on the Experimental features page, copied from an earlier mockup option that wasn't chosen for 1.4.0. The real page has neither. The mockup now matches the app, with a note saying so. Lesson: mock up from the app as built, not from earlier mockups.

### Clean-up
- Deleted the 4 `[TEST]` expenses and the 6 parse entries the tests created; no `[TEST]` rows remain in any account. Reset the experimental switch in the test browser, removed the demo account from the local allow-list, and signed the test browser back in to the owner's account, as it was before.
- **Confirmed (20 November 2026):** after the deploy, the owner checked on their phone that Intelligent Merchant Selection works with 1.5.0.

---

## 20 November 2026 — Document Integrity Check After 1.5.0

### What Was Done
- At the owner's request, checked the documents after 1.5.0 (Intelligent Merchant Selection) and the user guide edits since 16 November. Version headers matched their last Version History rows; `web/package.json`, `CHANGELOG.md` and the Git tags (to v1.5.0, local and on GitHub) agreed; the worklog was dated. The user guide was unchanged since the privacy section's removal, its last Pages run succeeded and the live copy matched the repository. The owner decided the guide doesn't need to mention the experimental feature. The Charter and Project Plan were still accurate.
- Four fixes, applied at the owner's request:
  1. Architecture (v0.36), decision 37: notes the `merchants` timing step and the `merchants_sent` count added in 1.5.0, and that names are never logged.
  2. Architecture, decision 4: notes that with Intelligent Merchant Selection on, this month's merchant names are sent to the model with each entry too (decision 40).
  3. Test Plan (v1.24), Q-10: no longer marked "[when a feature is listed]", now that one always is; it uses Intelligent Merchant Selection, with "1 of 1 on" and "0 of 1 on", and checks merchants come back as typed when it's off.
  4. `web/README.md`: the experimental features steps now say how to tell the server a switch is on (a flag in the request only when it's on, as with `knownMerchants`).
- Documents only, so the app version stays at 1.5.0.

---

## 20 November 2026 — Experimental Features Code: Revisit Later

### What Was Done
- The owner asked whether the experimental features code needs refactoring to stay easy to find and maintain. With one feature touching about six places, it doesn't yet. Two small improvements were proposed: type-checked feature ids (so a mistyped id, or a check left behind after a feature is removed, fails the type check) and one searchable comment at every place a feature touches. The owner chose to revisit this later, so it's recorded in the Architecture's Known Gaps and Follow-ups (v0.37), with when to revisit it: several experiments at once, or one needing its own screens or several server routes.
- Documents only, so the app version stays at 1.5.0.

---

## 20 November 2026 — Security Review, and Version 1.5.1: Security Headers and Next.js 16.4.6

### What Was Done
- At the owner's request, reviewed the whole app for security problems. Sound: every API route checks the signed-in person and re-checks the allow-list on each request; every query is limited to that person's rows, with values passed as parameters; request bodies are validated; no unsafe HTML (the one inline script is the fixed theme snippet); CSV cells that could run as formulas are neutralised; the dev sign-in is off in production builds; no secrets in the repository or its history; the parse log holds timings and counts only. On the live app, signed-out requests to list expenses, download a CSV, delete an expense and parse were all refused (401).
- Four findings were reported. The owner chose to fix the first two:
  1. Next.js 16.4.3 had a moderate advisory (seven issues; most in features Hercules doesn't use). Updated `next` and `eslint-config-next` to 16.4.6, pinned exactly. `npm audit` for the app's runtime packages now reports none.
  2. Apart from HSTS (added by Vercel), no security headers were sent. Added `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: same-origin` to every response, in `web/next.config.ts`.
  - Set aside by the owner: the daily parse limit's count and record are two steps, so simultaneous requests could slightly exceed it; Google sign-in doesn't check `email_verified`. Both are recorded in Architecture decision 41.
- Documents: Architecture v0.38 (new decision 41), Test Plan v1.25 (new A-11 and S-09). Version 1.5.1 (a patch).

### Tests (local)
- The sign-in page and a signed-out API route (`/api/settings`, 401) both carried the four headers.
- A page on another local address that tried to show Hercules in a frame got an empty frame.
- On the demo account: Log, History, Summary and Settings all loaded, Settings showed "Version 1.5.1", and there were no console errors. The sign-in page's theme script still ran.
- Type-check and lint (the one known warning) passed. The production build passed first time, without the Next.js security reminder that 1.5.0's build showed.
- Noted, not changed: `npm audit` still reports moderate advisories in the lint tools' `@typescript-eslint` packages. They are development tools only and aren't part of the deployed app.

### Clean-up
- No expenses or parses were created. Removed the demo account from the local allow-list and signed the test browser back in to the owner's account, as it was before.
- **After the deploy (20 November 2026):** the live sign-in page sent all four new headers, as well as HSTS, about 50 seconds after the push (S-09).
- **Confirmed (20 November 2026):** after the deploy, the owner checked on their phone that the app works as before with 1.5.1.

---

## 20 November 2026 — Document Integrity Check After 1.5.1

### What Was Done
- At the owner's request, checked the documents after the Known Gaps follow-up and 1.5.1. Version headers matched their last Version History rows; `web/package.json`, `CHANGELOG.md` and the Git tags (to v1.5.1, local and on GitHub) agreed; the worklog was dated. No document mentioned the old Next.js version or the missing headers. The user guide was unchanged and the live copy matched the repository; 1.5.1 changes nothing a reader sees, so the guide needs no update.
- One fix, applied at the owner's request: Project Charter (v0.15), section 8, marks "Security risks — how do we protect user data and API keys adequately?" as addressed by the security review and 1.5.1 (Architecture decision 41), and the line on sending expense text to Anthropic now also mentions the merchant names sent while Intelligent Merchant Selection is on.
- Documents only, so the app version stays at 1.5.1.

---

## 21 November 2026 — Version 1.5.2: Code Tidy-up

### What Was Done
- The owner asked whether the code needs refactoring to stay readable and maintainable. It doesn't broadly (about 3,200 lines, consistently laid out). Four small tidy-ups were proposed; the owner chose these three, with no change in behaviour:
  1. One shared id check, `routeId` in `web/lib/route-id.ts`, used by the four routes with an id in the address (an expense or a category, and their restore routes), replacing two helpers and two inline copies.
  2. The parse timing helper moved from the parse route to `web/lib/timing.ts`, so the route reads as its steps (90 lines down to 53).
  3. The screens' `api()` helper kept only its own `Content-Type` header and dropped any headers a caller passed; it now keeps them (nothing passed headers, so nothing changed for users).
  - Not chosen: splitting `web/lib/expenses.ts` (still easy to find things in at about 220 lines). The experimental features tidy-up stays in Known Gaps.
- Documents: Architecture v0.39 (decision 37 notes the timing helper's new file). No Specification or Test Plan change, as nothing behaves differently. Version 1.5.2 (a patch).

### Tests (local, demo account)
- Expense routes: edit, delete, restore and delete again all succeeded. Bad ids (`abc`, `0`, `-1`, `1.5`, and one that doesn't exist) gave the same answers as before: 400 for an edit with an invalid id, otherwise 404.
- Category routes: a `zz-test-` category was added, renamed with a budget, retired, restored and retired again. Bad ids (`abc`, `0`, `1.5`) gave 400, as before.
- Parsed and saved "[TEST] kopi at Ya Kun 2.40" through the app: saved as Ya Kun, SGD 2.40, Food & Dining. The server's parse timing line had the same format as before.
- Type-check and lint (the one known warning) passed; the production build passed.

### Clean-up
- Deleted the 2 `[TEST]` expenses, the `zz-test-` category and the 1 parse entry the tests created; none remain in any account. Removed the demo account from the local allow-list and signed the test browser back in to the owner's account, as it was before.
- **Confirmed (21 November 2026):** after the deploy, the owner checked on their phone that the app works as before with 1.5.2.

---

## 21 November 2026 — Screens at a Glance

### What Was Done
- The owner asked for a page of drawn mockups (not screenshots), like the user guide's, showing every screen in Hercules with a short caption on what's happening. It's for giving people a feel for the app, taking screenshots to share, and as material for promotion or other documents. It doesn't replace the user guide.
- Added `Project Hercules - Screens at a Glance.html`: 32 screens in nine sections (signing in, logging an expense, fixing and deleting, History, Summary, Settings, Categories & budgets, Currency, Experimental features). Each screen is numbered (for example 2.4) so it can be referred to. Two switches at the top redraw every screen in light or dark and hide the captions for clean screenshots. It uses the guide's styles, and its wording was checked against the app's code (for example the confirmation sheets, the currency list order and the empty states).
- Published beside the guide at `screens.html` (the owner's choice, over a private claude.ai link or keeping it local): `.github/workflows/guide-pages.yml` now copies it into the site and runs when it changes. README and CLAUDE.md mention it; the document integrity check now covers it.
- Follows the guide's content rules: the owner isn't named, no competitor apps, nothing on recovering deleted expenses beyond Undo, and only the placeholder `you@gmail.com`.
- Documents only, so the app version stays at 1.5.2.

### Checks
- Previewed in the browser pane at desktop width (three screens to a row), in dark and at phone width (one to a row, no sideways scrolling). No errors from the page itself.

### Slips
- The first draft had three details the app doesn't show, caught while previewing and fixed before showing the owner: a highlight on a newly saved row, the currency list in the wrong order, and text left in the Log box after saving a foreign-currency expense. Lesson: check each drawing against the code, not memory.

---

## 21 November 2026 — GitHub Pages Home Page

### What Was Done
- The owner asked for the user guide to have its own page, `userguide.html`, at the same level as `screens.html`. Options set out: a small home page at `/hercules/` linking to both (recommended), a redirect from `/hercules/` to the guide, or nothing there (old links would break). The owner chose the home page, mockup first.
- Mockup `design/pages-home-mockups.html`: the name Hercules, one line on what it does, and two cards with small drawings of the app, "User guide" and "Screens at a glance". The owner's changes: no link to the app itself (it's invite-only), and no footer line, as it added nothing for the reader.
- Added `Project Hercules - Home Page.html` (the approved mockup without its light/dark preview switch). It follows the device's light or dark setting.
- `.github/workflows/guide-pages.yml` now publishes the home page as `index.html`, the guide as `userguide.html` and the screens as `screens.html`. Links updated in both READMEs and in the Screens page's footer; CLAUDE.md describes the three pages. Old links to `/hercules/` now reach the home page, one tap from the guide.
- Documents: Test Plan v1.26 (S-06 now checks the home page and its two cards). Documents only, so the app version stays at 1.5.2.
- **Follow-up (21 November 2026):** at the owner's request, the home page's opening line was replaced with the user guide's opening paragraph ("Hercules is an intelligent expense tracker…"), as more appealing to new readers.

### Checks
- The mockup was previewed in the browser pane on a wide screen, in dark and at phone width, with no sideways scrolling. Two fixes after the first look: the guide card's drawing moved up so the review card shows, and the Screens card's drawings were moved in on phones so neither is cut off.

---

## 21 November 2026 — Version 1.5.3: Log Text Kept Across Tabs

### What Was Done
- The owner noticed that text typed on the Log screen was lost on switching to another tab and back, and that the offline message ("Your text is kept — parse it when you're back online.") promised more than the app did.
- Options set out: hold the text in the app's memory (A), in session storage (B, unreliable in the iPhone home-screen app once closed), in local storage (C, also survives reopening the app), or in a cookie (not recommended: sent to the server with every request). Local storage was recommended as the fullest fix. The owner chose A, to keep what is retained to a minimum; surviving a closed app isn't needed for a small quality-of-life change.
- The typed text is now held by the app rather than the Log screen (`web/components/hercules-app.tsx`, passed to `web/components/screens/log.tsx`), so it's still there after switching tabs, online or offline. It clears with the ×, after saving, on closing or reloading the app, and on signing out (which reloads the page). Nothing is written to the device.
- The offline message is now the owner's wording: "You're offline. Parsing of expenses is not available. Please try again later." It explains that Parse needs the internet, as it sends the text to the cloud model.
- The owner agreed to skip the mockup, as the only visible change was wording they gave exactly.
- Documents: Specification v0.54 (step 1 and Section 8), Architecture v0.40 (decision 23 update), Test Plan v1.27 (new B-18; O-01 updated). Screens at a Glance screen 2.8 redrawn with the new message and caption. The user guide doesn't mention the offline message, so it's unchanged. Version 1.5.3 (patch) with a CHANGELOG entry.

### Checks
- Tested locally on the demo account (confirmed first). B-18: `[TEST] kopi 1.80` typed without parsing was still in the box after History → Log; after ×, the box stayed empty after switching tabs; after a reload, the box was empty. O-01 (offline simulated in the browser): the new message showed, the text was still there after History → Log, and Parse was dimmed; back online, the message went and Parse worked again. The browser's local storage held only the theme choice, and session storage was empty.
- Type-check, lint (the one known warning) and a production build passed.
- Not tested: an actual airplane-mode check on a phone.

### Slips
- While updating the Test Plan, the new Version History row was first placed after test S-06 (its wording matched the anchor used), and was moved into the Version History table before testing. Lesson: anchor on a line that appears only once.

### Clean-up
- No expenses were saved and nothing was parsed, so there were no `[TEST]` rows or parse entries to delete. The demo account was removed from the local allow-list, and the test browser was signed back in to the owner's local account.
- **Confirmed (21 November 2026):** after the deploy, the owner checked on their phone that typed text on the Log screen stays when switching tabs and back with 1.5.3, and that the new offline message shows.

---

## 21 November 2026 — Document Integrity Check After 1.5.3

### What Was Done
- At the owner's request, checked the documents after 1.5.2, Screens at a Glance, the GitHub Pages home page, 1.5.3 and the owner's wording in Architecture decision 23. No fixes were needed.
- Version headers matched their last Version History rows (Specification 0.54, Architecture 0.40, Test Plan 1.27, Charter 0.15, Project Plan 0.15; the Go-Live Checklist has only a "Last updated" date and is unchanged). `web/package.json`, `CHANGELOG.md` and the Git tags (to v1.5.3, local and on GitHub) agreed.
- No wording was left from before 1.5.3: the old offline message appears only in the worklog and mockups, and decision 15 and the Specification's out-of-scope list match the app. No document links to the guide's old address.
- The home page, user guide and Screens at a Glance follow the content rules (the owner's GitHub username appears only in the guide's web address), and the live copies of all three matched the repository. The guide doesn't mention the offline message or switching tabs, so 1.5.3 needs no guide update.
- Both READMEs link to `userguide.html` and `screens.html`; the worklog is dated.
- Documents only, so the app version stays at 1.5.3.

---

## 21 November 2026 — Screens at a Glance: Background Switch

### What Was Done
- At the owner's request, Screens at a Glance has a third switch, **Background** (Light or Dark), beside **Screens** and **Captions**, so screenshots can show a light or dark phone on either a light or dark page. It starts as the device's own light or dark setting. Documents only, so the app version stays at 1.5.3.

### Checks
- Previewed in the browser pane: a dark page with light screens and a light page with dark screens both drew correctly, the switch showed which option was on, and the page didn't scroll sideways at a narrow width.

---

## 21 November 2026 — Screens at a Glance: Owner's Captions

### What Was Done
- The owner rewrote all 32 captions in a Word document (column "Proposed Rewrite"), and asked for them to replace the page's captions. The bold follows the document: each caption's first sentence, and the names of sections and controls shown in the drawing (for example **Parse**, **Review before saving** and **CSV**), which the owner bolded to point readers to them in the picture. CLAUDE.md now records this, so later captions follow it; 2.7's note on currency conversion is on its own line. The owner's wording is kept; only curly apostrophes were made straight to match the rest of the page, and one double space removed. Documents only, so the app version stays at 1.5.3.

### Checks
- All 32 captions were replaced, one each. Previewed in the browser pane at desktop width: the longer captions fit under their phones, and the page doesn't scroll sideways.

### Slips
- The first pass bolded only each caption's first sentence and missed the other bold words in the document (2.1, 2.2, 2.4, 2.5, 2.6, 5.1 and 5.4). The owner spotted it; the captions were reapplied using the document's own bold. Lesson: carry over a document's formatting as well as its words.

---

## 21 November 2026 — Home Page: Source Code Card

### What Was Done
- The owner asked for the GitHub Pages home page to link to the GitHub repository as well. Mockup `design/pages-home-github-mockups.html` showed two layouts: a third card the same size as the other two, with a drawing of the repository's files (A), or a slimmer card across the width under the two (B, recommended to keep the guide and screens in front). The owner chose A.
- `Project Hercules - Home Page.html` now has three cards in a row on wide screens: User guide, Screens at a glance, and **Source code** ("How Hercules is built: the app's code, with its specification, design decisions and test plan." → View on GitHub). The cards are a little shorter, and the Screens card's drawings moved in to fit. On tablets the first two sit side by side with the third across the width beneath; on phones they stack.
- Documents: Test Plan v1.28 (S-06 checks the third card). README and CLAUDE.md describe the third card. Documents only, so the app version stays at 1.5.3.

### Checks
- Previewed in the browser pane at desktop width (three in a row), tablet width (768 pixels) and phone width (375 pixels), in dark, with no sideways scrolling. At tablet width the third card first sat alone beside an empty space; it now spans the row.

---

## 21 November 2026 — GitHub Pages: Owner's Wording, and "App Screens"

### What Was Done
- The owner shortened the wording on two GitHub Pages files: the home page's three card descriptions ("How to use Hercules.", "Every screen in Hercules.", "Application source code and documentation.") and Screens at a Glance's title, heading, intro and the Settings, Currency and Experimental features section intros. The page is now titled "Hercules Smart Expense Tracker — App Screens".
- Reviewed with the owner before committing; their choices:
  1. The small label above the screens page heading reads "HERCULES · APP SCREENS", to match the new heading (it still said "SCREENS AT A GLANCE").
  2. The home page card is titled "App screens", so the card and the page it opens share a name.
  3. An em dash in the new title and heading ("Tracker — App Screens"), the style used elsewhere, instead of a hyphen.
  4. The user guide's tab title and heading are fully capitalised, "How Hercules Smart Expense Tracker Works", to match the screens page. This reverses the 16 November change to a lowercase "works", at the owner's request. The guide's Updated date is now 21 November 2026.
  5. The README names the page "App screens" / "App Screens" in its three mentions.
- Left as they are: the file name `Project Hercules - Screens at a Glance.html` and its published address `screens.html` (renaming would break links and the Pages workflow), and internal records (CLAUDE.md, the worklog, design mockups).
- Pages and documents only, so the app version stays at 1.5.3.

### Checks
- Previewed the home page, App Screens and the user guide locally: the card titles and descriptions, the screens page's tab title, label, heading and intro, and the guide's tab title, heading and Updated date all read as intended.

### Follow-up
- The Test Plan's S-06 still says the second card opens "Screens at a Glance"; update it to "App Screens" at the next document integrity check.

---

## 21 November 2026 — GitHub Pages Home Page: Links Line Up at the Bottom of Each Card

### What Was Done
- At the owner's request, the green link in each of the home page's three cards ("Read the guide", "See the screens", "View on GitHub") now sits at the bottom of its card. Before, each link followed its description, so the Source code card's two-line description put its link lower than the others. The text area now fills the card and the link is pushed to its bottom, with the same 12-pixel minimum gap above it as before.
- A small visible change: the local preview was reviewed with the owner in place of a separate mockup page.
- Pages only, so the app version stays at 1.5.3.

### Checks
- Locally, each link ends 23 pixels from the bottom of its card at 1,280 pixels wide (all three level), 800 pixels (two cards in a row, then the third across the row) and 390 pixels (one per row), with no sideways scrolling and no errors.

---

## 21 November 2026 — Version 1.5.4: Intelligent Merchant Selection Keeps New Merchants

### What Was Done
- The owner found that, with the experimental **Intelligent Merchant Selection** switched on, "Groceries from Sheng Siong at $7" came back with no merchant. Sheng Siong was a new merchant, not on the month's list.
- Reproduced by calling the app's parser and the language model directly from a script in Claude's scratch folder (nothing saved, no account used), with made-up lists of known merchants. With 4 to 15 known merchants, Sheng Siong was always kept; with 20 it was dropped in 4 of 6 runs; with 30 or 50, in every run. "Lunch at Fish Soup Stall $6" was mostly kept, so the wording of the text matters as well as the list's length. B-16 didn't catch it because only one merchant was saved when it was run.
- Cause: the rule told the model to use a listed name when the text matches, "otherwise follow the merchant instruction below as usual". With a long list, the model treated the list as the only merchants allowed and returned none.
- The fix, in `merchantRule` in `web/lib/parser.ts` only: the list is introduced as not complete and for matching spellings only; a merchant not on the list is named as it would be without the list; and the model must never return no merchant just because it isn't listed.
- Documents: Architecture 0.41 (decision 40 updated; a Known Gaps follow-up for shared words) and Test Plan 1.29 (new B-19). The Specification already describes this behaviour ("returns the merchant as written, or none, as when the switch is off"), so it is unchanged.
- CLAUDE.md has a new **Experimental features** section, at the owner's request: changes to an experimental feature stay inside that feature's own code, the switch-off path is proved unchanged before committing, and tests use realistic sizes.
- Version 1.5.4 (a fix), with a CHANGELOG entry.

### Options Considered
1. **Return a new merchant exactly as typed.** Fixed the bug, but lost the tidying the model does with the switch off ("dintaifung" stayed "dintaifung"). The owner set it aside.
2. **Hybrid (chosen by the owner):** keep "not a complete list" and "never no merchant", and name a new merchant as without the list, so it is tidied ("Din Tai Fung").
3. A version that first found the merchant as typed and then checked the list was tried and dropped: it made matching worse ("yakun" stayed "yakun" in up to all 20 runs).
4. Widening the list to last month's merchants was discussed and set aside by the owner before the bug was found.

### Tests
- Hybrid against the earlier rule, 10 runs per case with 20 and 50 known merchants: new merchants (Sheng Siong in two wordings, Prime Supermarket, Fish Soup Stall) were kept in every run, against as few as 0 of 10 before; untidy new merchants were tidied ("dintaifung" → "Din Tai Fung", "sheng siong" → "Sheng Siong") in every run; known names (ntuc, fairprice, yakun, toastbox, oldchangkee) matched in every run, as before; "Bus fare $2" had no merchant in every run.
- B-19 on the final code, 10 runs each: with 50 known merchants, Sheng Siong, Prime Supermarket and Din Tai Fung kept every time, "ntuc" → "NTUC FairPrice", "Bus fare" no merchant. With the switch off, the same as before ("ntuc" → "NTUC").
- **Switch-off path unchanged:** the full prompt with the switch off, built from the code before and after the change, is identical character for character (5 inputs). The only lines changed are the two inside `merchantRule`, which is added only when the switch is on and there are merchants this month. The parse route is the only caller of the parser.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not run: an end-to-end parse in the app on the demo account. The parse route and Log screen are unchanged; only the prompt text changed, and that was tested directly against the model.

### Known Gap
- A different business that shares a word with a listed merchant can still be given the listed name: "ntuc health dental 80" came back as "NTUC FairPrice" in every run with both the earlier and the new rule, and "cold stone ice cream" as "Cold Storage" in 1 of 10 runs with the new rule. Left as a separate follow-up at the owner's request (Architecture Known Gaps).

### Slips
- In one round, "dintaifung" was counted as a failure for the new rule with 20 known merchants, but Din Tai Fung wasn't on that list, so returning it as typed was what that rule asked for. Spotted before reporting; later rounds left Din Tai Fung off the list on purpose. Lesson: check each expected answer against the list actually used.

### Clean-up
- The test scripts and trial copies of the parser are in Claude's scratch folder only; nothing was added to the repository and no data was saved.
- **Confirmed (21 November 2026):** after the deploy, the owner checked on their phone that, with Intelligent Merchant Selection switched on, a new merchant such as "Groceries from Sheng Siong at $7" now comes back in the review sheet with 1.5.4.

---

## 22 November 2026 — Expense Flow Diagram, Published, and a Way Home From Every Page

### What Was Done
- **A swimlane diagram of logging an expense**, made with the owner over several rounds, now published to GitHub Pages as `flow.html` from `Project Hercules - Expense Flow.html`. Five lanes: Person, the app's client side (in the phone's browser) and server side (on Vercel), grouped as "Hercules app", and the database and Claude, grouped as "Services Hercules uses". Fourteen steps in two bands, Parse and Save; every request from the server side to the database or Claude is drawn with its reply and the number of queries; amber notes show where the flow can stop and purple dashed notes show what Intelligent Merchant Selection adds; a "What can go wrong" table under the diagram gives each stopping point and its exact message.
- **The home page has a fourth card, Expense flow** ("Follow one expense through Hercules, step by step."), with a small drawn swimlane. The four cards are two by two on computers and tablets and one column on phones.
- **Every published page now starts with "← Hercules home"**, linking back to the home page: the user guide (its Updated date is now 22 November 2026), App Screens and Expense flow.
- The Pages workflow publishes the fourth page. Architecture 0.42 links the diagram from Section 2; Test Plan 1.30 updates S-06 (four cards, the home links, and the "App Screens" name noted as a follow-up on 21 November); README and CLAUDE.md list the page, and the document integrity check now covers it.
- CLAUDE.md records that this page is deliberately technical, so the general-reader rule doesn't apply to it while the other content rules do, and that it must be updated when the logging flow changes.
- Pages and documents only, so the app version stays at 1.5.4.

### The Owner's Choices
- **Wording:** the owner preferred the original, technical version to a plainer "Version B" (deleted), with ambiguous lines rewritten: the daily-limit step, the categories step, and the introduction, which now describes the diagram itself.
- **Client and server sides:** the owner pointed out that "Hercules app" and "Hercules server" were both the app; the lanes became Client side and Server side under one "Hercules app" heading (option A of three).
- **Requests and replies:** the owner pointed out that the database doesn't start anything; the server-side steps now show each request and its reply.
- **Clutter:** after an integrity review found 4 inaccuracies and 5 missing cases, the owner chose to keep the main notes on the cards and add the detail as a table; they undid a change that shortened the notes to one line, to keep them readable with their context.
- **Experimental feature:** steps 6 and 7 separate what happens with Intelligent Merchant Selection on from the normal flow.
- **Where to file it:** published, linked from a new home page card, rather than kept in the repository only. Two by two (option A) chosen over four across; mockup in `design/pages-home-flow-mockups.html`.

### Checks
- Every step, query count and message in the diagram was checked against the code (the parse and expense routes, `currentUser`, `claimParse`, `getCategories`, `monthMerchants`, `createExpense`, the Log screen and review sheet).
- Previewed locally: the home page at 1,280 pixels (two by two, each card's link 23 pixels from its bottom edge) and 390 pixels (one column, no sideways scrolling); the "← Hercules home" link at the top of the guide, App Screens and Expense flow, in the accent colour, pointing to the site's home (`./`).
- Not yet checked: the live pages, which follow the push.

---

## 22 November 2026 — User Guide on Narrow Screens: Contents Below the Heading

### What Was Done
- At the owner's request, on narrow screens (960 pixels wide or less) the user guide's Contents box now comes after the heading area, below the "Works on / Updated" line, instead of above everything. The horizontal rule that separated the heading from the guide now sits below Contents, so it separates Contents from the guide.
- How: the heading area (home link, label, title, introduction, "Works on / Updated") moved from inside `<main>` to just before the Contents `<nav>`, and grid placement puts Contents in the left column beside the heading and guide on wide screens, and stacks heading, Contents, guide on narrow ones. On narrow screens the heading's bottom border is removed and the guide gets a top border instead. Screen readers now meet the title before the contents. No text changed.
- A small visible change: reviewed with the owner in the local preview in place of a separate mockup page. Pages only, so the app version stays at 1.5.4.

### Checks
- Wide (1,280 pixels): every measured position matches the page before the change (heading and Contents at y=40, first section at y=482, page height 10,952 pixels), and Contents still stays in view while scrolling. Removing the heading's bottom margin on wide screens was needed for this: as a separate grid item its 8-pixel margin no longer merged with the first section heading's.
- Narrow (800 and 390 pixels): heading, then Contents 28 pixels below "Works on / Updated", then the rule 28 pixels below Contents, then the guide. No sideways scrolling and no errors.

---

## 22 November 2026 — GitHub Pages: One Light / Dark Switch on All Four Pages

### What Was Done
- The owner noticed the four GitHub Pages handled light and dark differently: the home page and user guide had no switch (they only followed the device), App Screens had a "Background" control in its bar, and Expense Flow had a switch beside its legend. All four now have the same **Light / Dark** switch, working like Expense Flow's.
- Options discussed with the owner, and their choices (mockups in `design/theme-switch-mockups.html`):
  - Placement, desktop and phone: the right of the top row, beside "← Hercules home" (option A), rather than inside each page's heading area or a floating button. On the home page, which has no way home, it sits alone at the top right. On the user guide's wide layout the row sits in the reading column, clear of Contents.
  - The choice is remembered: Expense Flow's switch reset on every reload, which would feel broken with a switch on every page. A choice is now kept in the browser under `hercules-pages-theme` and applied before the page is drawn, so it carries across all four pages; with none saved, the device's setting applies. Only the light or dark choice is stored.
  - App Screens' drawing control, which switches the drawings between the app's light and dark themes, is renamed from "Screens" to **App theme**, so it isn't confused with the page switch. Its "Background" control is removed. Captions stays.
- One look for the switch, Expense Flow's (selected option in the soft accent colour), with the same markup and script on each page. Expense Flow's old switch, its styles and script are removed.
- Documents: Test Plan v1.31 (new S-10). CLAUDE.md records the standard switch so new pages get it. Pages only, so the app version stays at 1.5.4.

### Checks
- Locally: with nothing saved, the switch shows the device's setting (dark here) and stores nothing. Choosing Light on the home page was remembered; the user guide, App Screens and Expense Flow opened in Light with the switch on the same row as "← Hercules home"; Light held after reloading Expense Flow; choosing Dark there carried back to the home page. On App Screens, **App theme** changed only the drawings, not the page or the saved choice.
- At 360 pixels wide, the top row fits on all four pages with no sideways scrolling. No errors.
- Clean-up: the saved choice was removed from the test browser.

---

## 22 November 2026 — Expense Flow: Owner's Wording in the Parse Steps, and "Allow-List" Throughout

### What Was Done
- The owner reworded the first steps of "1 · Parse" on the Expense Flow page: "Type out your expense in natural language" (tap the **Parse** button), the client sending "the typed-out text", a shorter "Check the sign-in" ("Reads the sign-in sent with the request."), "Check the account" querying whether the email is on the allow-list, and "Check the input text and the daily limit".
- Reviewed with the owner before committing; their choices:
  1. The client step's title is "Send the text input to the server side", an instruction like the other step titles (it had become "Sends…").
  2. One term, "allow-list" (hyphenated, as in Architecture decision 2 and the Specification), instead of "whitelisted" alongside "allow list". The page's other mentions of "invited" (the "What can go wrong" table's rows 4 and 12, and the account check when saving) also say "on the allow-list" now.
  3. The sign-in check keeps the owner's shorter text, without the line on why it needs no database (it's protected by the app's secret key).
- Pages only, so the app version stays at 1.5.4.

### Checks
- Locally, the diagram draws with no errors; the page says "allow-list" six times and no longer says "whitelist" or "invited".

---

## 22 November 2026 — Expense Flow: "Queries" for the Database Throughout

### What Was Done
- The owner asked whether "asks the database" should become "requests", balancing everyday language against technical terms. Discussed first: "request" already means two other things on the page (what the phone sends to the server, and the call to Claude, labelled "1 request"), so "requests from the database" would overload it, while "queries" is the precise word, matches step 4 ("Queries the database…") and the "1 query" / "2 queries" labels beside each database box, and suits the one deliberately technical page. The owner chose "queries" for all four database mentions:
  - Step 5: "Then queries the database for how many times this person has tapped Parse…"
  - Step 6: "Queries the database for the person's expense categories…"
  - Step 6's experimental note: "Also queries the merchant names on this month's expenses…"
  - Save the expense: "Queries the database to check whether the chosen category belongs to the person…"
- "Ask Claude to read the expense" keeps "ask": Claude is a language model you put a question to, and its box already says "1 request".
- Pages only, so the app version stays at 1.5.4.

### Checks
- Locally, the diagram draws with no errors; "queries the database" appears four times and "asks the database" no longer does.

---

## 22 November 2026 — Expense Flow: Step 8 Says What It Checks

### What Was Done
- The owner found step 8, "Fill in and check the result", ambiguous: fill in what, where the default currency comes from, and what process it is. Checked against the code and explained: it is the server's own code checking and completing Claude's answer before replying (no AI, no database query). The currency comes from `resolveCurrency` (a plain "$" counts as the default if that's a dollar currency, otherwise US dollars; USD is only kept if the text says US dollars); the default currency is the `users.default_currency` column, already read with the account in step 4; an impossible date becomes today; the category is matched by name to the categories read in step 6, otherwise Other. The merchant, amount and remarks pass through unchanged: with Intelligent Merchant Selection on, the merchant's spelling is settled by Claude in step 7, not checked by the server.
- Rewritten with the owner, who chose the first sentence and to keep it simple (no "$" detail, no separate "Then replies" ending): title **"Check and complete Claude's answer"**; text "The server-side application checks Claude's answer before responding to the client. Currency: … Date: … Category: … The merchant, amount and remarks are passed on as Claude gave them."
- Pages only, so the app version stays at 1.5.4.

### Checks
- Locally, the diagram draws with no errors, step 8 shows the new title and text, and its "step 4" and "step 6" references are "Check the account" and "Read the categories". Nothing else used the old title.

---

## 22 November 2026 — User Guide and App Screens: Owner's Wording

### What Was Done
- The owner rewrote parts of the user guide (How Hercules Works) directly in the page:
  - Sections renamed: "What to type" → **"Natural language inputs"**, "Fixing and deleting" → **"Editing and deleting expense records"** (Contents updated to match).
  - Recording, editing, deleting, History, Summary and Spending pace text reworded to name the screens, cards, buttons and the notification toast; several captions rewritten.
  - Removed: the note about the app asking before discarding unsaved changes, the detail on how History search narrows and clears, and the list of spreadsheet apps that open the CSV.
- On App Screens, the owner renamed "Signing in" → **"Signing in to Hercules"** and "Fixing and deleting" → **"Editing and deleting expense records"**, and rewrote the intros for sections 1–3 (sign-in now explains the allow-list).
- Pages only, so the app version stays at 1.5.4.

### Checks
- No email addresses in the changes; the guide's "Updated" date is 22 November 2026.

---

## 22 November 2026 — User Guide and App Screens: Wording Fixes

### What Was Done
- User guide, deleting: "dialog will asks you to confirm the deletion" → "dialog asks you to confirm by tapping **Delete expense**". This names the dialog's confirm button (`expense-sheet.tsx` `confirmLabel="Delete expense"`), so it matches the Undo caption; the card's own button stays **Delete** (`review-card.tsx`).
- App Screens, sign-in intro: "whitelisted beforehand, i.e., added to an allow-list" → "added to an allow-list beforehand", matching "allow-list" on Expense Flow.
- Pages only, so the app version stays at 1.5.4.

---

## 22 November 2026 — GitHub Pages: Owner's Wording, and "Application Screens"

### What Was Done
- The owner edited three GitHub Pages files:
  - **Home page:** heading "Hercules" → **"Project Hercules"**; the intro says "powered by AI" instead of "a large language model" (the user guide's intro too).
  - **User guide:** the deleting paragraph walks through each tap; the early-payment callout, and the Searching, Summary, Settings and sign-out captions are reworded; the quick answer "Claude picked the wrong category or date" → "The AI returned the wrong category or date" (tense fixed with the owner).
  - **App Screens → Application Screens:** label and heading renamed; the footer drops "Drawings of Hercules, not screenshots".
- At the owner's request, the rename was carried everywhere the page is named: its tab title, the home page card ("Application screens") and comment, the README (three mentions), CLAUDE.md (two), and the Test Plan's S-06 and S-10 (Test Plan 1.32). Past worklog entries, earlier version-history rows and the design mockups keep the old name, as records. The guide's "History and Summary app screens" means the app's screens, not this page, so it stays.
- Pages only, so the app version stays at 1.5.4.

### Checks
- No email addresses in the changes; outside past records, "App Screens" no longer appears.

---

## 22 November 2026 — User Guide: Quick Answers Removed

### What Was Done
- At the owner's request, the user guide's **Quick answers** section is deleted: its heading, all its questions and answers, its Contents entry, and the three `dl.faq` style rules only it used. (The owner first commented it out, then chose to delete it, since commented-out text still shows in the public page source.) The guide now ends after "Categories & budgets".
- Nothing else linked to `#faq`. Pages only, so the app version stays at 1.5.4.

---

## 22 November 2026 — 1.5.5: Vercel Builds Only When the App Changes

### What Was Done
- The owner asked whether the app's "Last updated" date matched the changelog. It didn't: the changelog's newest version, 1.5.4, is dated 21 November, but Settings showed about 4:13 pm on 22 November with the short code `141efc8` (removing the guide's Quick answers), not the 1.5.4 commit `e2aea21`. "Last updated" is the build time (`NEXT_PUBLIC_APP_BUILT_AT` in `web/next.config.ts`), and Vercel was rebuilding on every push to `main`: each of the day's GitHub Pages pushes (`75d2b04`, `c8b44d8`, `141efc8` and others) shows a successful Vercel deploy of the unchanged app. Worked out from GitHub's commit statuses; the live app itself wasn't opened.
- Options set out: (1) skip builds when nothing under `web/` changed (recommended); (2) show the release date instead of the build time; (3) leave it. **The owner chose 1.**
- `web/vercel.json` gets an ignored build step: `git diff --quiet ${VERCEL_GIT_PREVIOUS_SHA:-HEAD^} HEAD -- .` (run in `web/`, comparing with the last successful deploy, or the previous commit if Vercel gives none). No change under `web/` → skipped; a change, or a comparison that can't be made → builds.
- Documents: Architecture 0.43 (new decision 42), Specification 0.55 ("Last updated" doesn't change for document updates), Test Plan 1.33 (new S-11).
- A patch release, **1.5.5** (`npm version patch`), with a changelog entry. This commit changes `web/`, so it builds, and Settings will then show 1.5.5 dated 22 November, matching the changelog.

### Checks
- The rule, run locally in `web/` against real commits: 1.5.4 → `141efc8` (documents only) exit 0, skip; `75d2b04` → `c8b44d8` exit 0, skip; the 1.5.4 release commit against its parent exit 1, build; an unknown commit exit 128, build.
- `npx tsc --noEmit` passed, `npx eslint .` gave the one known warning, `npm run build` passed.
- Not tested: Vercel's own run of the step, which can only be seen after pushing (S-11 at the next documents-only push). No screenshot, as nothing on screen changes apart from the version line.

### Slip
- The first local build failed: the local `node_modules` still had Next.js 16.4.3, although `package.json` pins 16.4.6 since 1.5.1 (probably installed on another machine), and Next's security reminder ended the build with an error. `npm ci` brought it to 16.4.6 and the build passed. Lesson: after pulling a dependency change, run `npm ci` in `web/`.
- **Confirmed (22 November 2026):** after the deploy, the owner checked on their phone that Settings shows version **1.5.5**, short code **368d6aa** and "Last updated" at the 1.5.5 release time on 22 Nov 2026. After the documents-only push `6853273`, which Vercel reported as "Canceled by Ignored Build Step", all three were unchanged, so S-07 and S-11 passed.

---

## 22 November 2026 — Document Integrity Check After 1.5.5

### What Was Done
- At the owner's request, checked the documents after everything since the last check (1.5.3): Screens at a Glance's switch and captions, the home page cards, 1.5.4, the Expense Flow diagram and its wording, the shared Light / Dark switch, the owner's guide and Application Screens wording, the rename to Application Screens, the removal of Quick answers, and 1.5.5.
- Version headers matched their last Version History rows (Specification 0.55, Architecture 0.43, Test Plan 1.33, Charter 0.15, Project Plan 0.15; the Go-Live Checklist has only a "Last updated" date and is unchanged). `web/package.json` (1.5.5), `CHANGELOG.md` (24 entries) and the Git tags (24, local and on GitHub; v1.5.4 and v1.5.5 on the same commits in both) agreed. 1.5.5 appears in Architecture decision 42, the Specification's Settings section and Test Plan S-11.
- No old wording left in current documents ("Fixing and deleting", "What to type", "Quick answers", "whitelist", "App Screens" appear only in past records). The note in the 21 November entry, that S-06 still said "Screens at a Glance", is resolved.
- The guide, Application Screens and Expense Flow follow the content rules (the owner's GitHub username appears only in web addresses; no competitor apps; deleted expenses come back only with Undo; only the `you@gmail.com` placeholder). The guide's "Updated" date is 22 November 2026. The live home page, guide, screens and flow pages matched the repository. The README links all three pages; the worklog is dated.
- Fixes, approved by the owner:
  1. CLAUDE.md, integrity check step 5: "Screens at a Glance" → "Application Screens" (the two mentions of the file name stay).
  2. Expense Flow: label and code comment "1.5.4" → "1.5.5" (the flow itself didn't change in 1.5.5).
  3. User guide: the style comment no longer mentions quick answers.
  4. CLAUDE.md (Database changes): "every push to `main` deploys" → "every push to `main` that changes `web/` deploys", since 1.5.5. The same fix to `web/README.md` (Schema changes) is made but held locally, by the owner's choice: it's inside `web/`, so pushing it would rebuild the unchanged app and move Settings' "Last updated" and short code again. It goes out with the next app release.
- Documents only, so the app version stays at 1.5.5. Nothing under `web/` is pushed, so this push is the first check of S-11: Vercel should skip the build.

---

## 22 November 2026 — User Guide: Pictures of Editing an Expense

### What Was Done
- The owner asked for pictures after the first paragraph of "Editing and deleting expense records", so readers can see the **Edit expense** card. Mockup `design/guide-edit-expense-mockups.html` showed the guide with two options: one picture of the Edit expense card (A), or two side by side, History with the tapped expense outlined, then the Edit expense card (B, recommended, as it follows the paragraph's steps and matches the delete pictures below). The owner chose B.
- The Edit expense card is drawn from the app's own card (`review-card.tsx`, `expense-sheet.tsx`): the original text, the amount with the currency picker, Category, Merchant, Date and Remarks, and **Delete**, **Cancel** and **Save**.
- Captions are the owner's: "**Tap an expense item** in the **Log** or **History** screens to open it in the **Edit expense** card. Expenses you've changed show an **edited** tag." and "**Edit expense.** Change any field, then tap on the **Save** button. Tap on the **Delete** button to delete the expense item." (the full stop bold, at the owner's request, as in the guide's other captions).
- Three style rules added for the pictures (the red Delete button, the gap before Cancel and Save, and the outline on the tapped expense). The guide's "Updated" date was already 22 November 2026.
- Documents only, so the app version stays at 1.5.5. The held `web/README.md` fix stays out of this commit, so Vercel shouldn't rebuild.

### Checks
- Previewed locally at 1,280 pixels (side by side) and 375 pixels (stacked), in dark, with no sideways scrolling.

---

## 22 November 2026 — Home Page and User Guide: Intro Paragraphs Use the Full Width

### What Was Done
- The owner asked why the home page's intro paragraph ("Hercules is an intelligent…") didn't use the width of the content area. It was capped at about 54 characters per line (`.lede { max-width: 54ch; }`), a reading-length rule from when the page was built. Options: use the full width (recommended, as it's only a few lines and would line up with the cards), match Application Screens' 64 characters, or leave it. **The owner chose the full width**; the cap is removed.
- The owner asked for the same on the user guide. There the intro fell under the cap on every paragraph and list item (`p, li { max-width: 68ch; }`). Options: the intro only (recommended), or every paragraph (body text would then run to about 110 characters a line). **The owner chose the intro only**: `.lede` gets `max-width: none`; body text keeps its 68-character cap.
- Documents only, so the app version stays at 1.5.5. The held `web/README.md` fix stays out of this commit, so Vercel shouldn't rebuild.

### Checks
- At 1,280 pixels: the home page intro spans exactly the cards' width (two lines instead of four); the guide's intro spans exactly the reading column beside Contents (three lines instead of four), and body paragraphs are unchanged. At 375 pixels neither page changes or scrolls sideways.

---

## 22 November 2026 — 1.5.6: Intelligent Merchant Selection Uses Last Month Too

### What Was Done
- The owner revisited a follow-up: widening Intelligent Merchant Selection's list to last month's merchants (discussed and set aside during 1.5.4). Reason: early in a month the list is short or empty, so on 1 December "ntuc" would no longer match "NTUC FairPrice".
- Options set out: (1) this month and last month by calendar (recommended), or the last 60 days; (2) the 50 used most across both months (recommended), or this month's names first. **The owner chose both recommendations**, and the Settings description "Infer merchant names from this month's and last month's expenses."
- Mockup `design/merchant-two-months-mockups.html` (Settings → Experimental features, now and proposed), approved by the owner.
- Documents: Specification 0.56 (step 3, Sections 4.7, 5.1 and 6), Architecture 0.44 (decision 40 updated), Test Plan 1.34 (new B-20), Charter 0.16 (the privacy constraint), Expense Flow (three mentions, and its label now 1.5.6), and Application Screens' drawing of the description.
- Code, inside the feature's own code: `monthMerchants` in `web/lib/expenses.ts` now reads from the first day of last month to the end of this month (same grouping, ranking and cap of 50; `shiftDays` added to that file's imports); the list's heading in `merchantRule` says "used this month or last month"; the description in `web/lib/experiments.ts`. The parse route is unchanged.
- Version **1.5.6** (patch), with a changelog entry. The `web/README.md` wording fix held from the integrity check goes out with it.

### Tests
- **Switch-off path unchanged:** the full prompt with the switch off, built from the code before and after, is identical character for character (5 inputs). With the switch on, the only line that differs is the list's heading.
- **The query**, on the local database with labelled rows on the demo account: for November it returned this month's and October's merchants, with "ZzTest Mart" from October and "zztest   mart " from November grouped as one, and left out September, a deleted expense and December; for October it included September; for January 2027 it included December 2026 (the turn of the year).
- **Against the language model**, 50 known merchants, 5 runs each: "ntuc" → NTUC FairPrice and "yakun" → Ya Kun every time; Sheng Siong and Din Tai Fung (not listed) kept every time; "Bus fare $2" no merchant every time. "swensens" (not listed) came back as "Swensen's"; with the switch off it came back as "Swensens" 4 times and "Swensen's" once, so that's the usual tidying, not a forced match. B-20's expected result allows either spelling. The known gap is unchanged: "ntuc health dental 80" → NTUC FairPrice in 5 of 5, as in 1.5.4.
- **B-20 in the local app**, signed in as demo@example.com (confirmed through `/api/auth/session` first): with "NTUC FairPrice" saved in October and "Swensens" in September, parsing "ntuc 45.20" on 22 November returned NTUC FairPrice and "swensens 9" returned "Swensen's"; the parse timing log showed `merchants_sent=1` (September not sent). The Experimental features page shows the new description, on two lines.
- `npx tsc --noEmit` passed, `npx eslint .` gave the one known warning, `npm run build` passed.

### Clean-up
- Deleted the 2 test expenses and 2 parse entries the tests created; no `[TEST]` rows remain; the demo account's default currency is unchanged (SGD); removed demo@example.com from the local allow-list; signed the test browser out (it was signed out before); stopped the local database and dev server. The test scripts were temporary files, deleted after each run.
- **Confirmed (22 November 2026):** after the deploy, the owner checked on their phone that Settings shows version **1.5.6**, short code **1898ab9** and "Last updated" on 22 Nov 2026; that Experimental features reads "Infer merchant names from this month's and last month's expenses."; and, with Intelligent Merchant Selection on, that a merchant used in October but not yet in November came back in the review card with its listed name, discarded without saving (B-20 on real data).

---

## 23 November 2026 — Application Screens: White Screenshot View

### What Was Done
- At the owner's request, every drawing on Application Screens can open in a **white screenshot view**: the phone alone on a pure white background (`#FFFFFF`), sized to the window, with no caption or shadow, in the current **App theme**. It's for screenshots of app screens on white for presentation decks and other promotional documents.
- Each phone has an expand button at its top right: shown on hover on a computer, always on touch screens. The view has a close button, next/previous arrows and the screen number; all three, and the mouse pointer, fade after 2 seconds without movement and come back when the mouse moves. Esc closes (focus returns to the button), and the arrow keys step through all 32 screens. On screens 600px wide or less, the arrows sit below the phone instead of beside it.
- The phone is the page's own drawing, copied into the view and scaled to fit, so it stays sharp at any size. A new drawing gets the button automatically.
- Documents: CLAUDE.md (Application Screens) and Test Plan 1.35 (new S-12). Pages only, so the app version stays at 1.5.6.

### Options Considered
- The owner chose the recommended option in each case: an expand button rather than clicking the phone itself; controls that fade rather than always showing; fitted to the window rather than actual size; next/previous rather than one screen at a time; no shadow. After the mockup (`design/screens-white-view-mockups.html`), the owner asked for the arrows to sit below the phone on narrow screens, as they overlapped its edges.

### Checks
- Previewed locally: 32 expand buttons; the view's background is white with the page in light and in dark; after 2 seconds the controls and pointer are hidden; → and Esc work; a dark phone on white with App theme Dark; at 390px wide the button shows without hovering and the arrows sit below the phone, with no sideways scrolling; no console errors.
- **Confirmed (23 November 2026):** after the deploy, the owner checked on their phone that Application Screens' white screenshot view opens each drawing alone on white, with the arrows below the phone.

---

## 23 November 2026 — Application Screens: Every Phone the Same Size

### What Was Done
- The owner noticed that the phones changed size when stepping through the white screenshot view. The drawings were all 300 pixels wide but 562 to 603 pixels tall (21 at 562; 4.1–4.3 at 566; 2.4–2.6, 5.1–5.3 and 6.1–6.2 at 599–603), and the view fits each one to the window's height, so the shorter ones were enlarged up to about 7% more.
- Every phone now has the same height, the tallest drawing's 603 pixels (`min-height` on `.phone`). The extra space goes to the screen's content, and the tab bar stays at the bottom, so the screens look like one device on the page and come out the same size in the white view.
- Documents: CLAUDE.md (the height, and to raise it if a drawing grows taller) and Test Plan 1.36 (S-12: the same size as you step through). Pages only; the app version stays at 1.5.6.

### Options Considered
1. One zoom level for every screen in the white view only: the same width in screenshots, but the shorter phones still shorter. Set aside.
2. Every phone the same height, on the page and in the view (chosen by the owner, recommended). Tried first in the browser on the live page, without changing it: every tab bar stayed at the bottom.

### Checks
- Previewed locally at 1,280 pixels: all 32 phones 300 × 603; no tab bar away from the bottom of its phone; the white view's zoom identical for screens 1.1, 2.4, 5.1 and 6.1 (1.343 at 1,280 × 900).
- At 390 pixels wide, 31 phones are 358 × 603. 5.1 (Summary with the pace chart) is 636 tall there, because its chart grows with the drawing's width; this was already so before the change, and the white view always draws it at 300 wide, so it matches the others there.
- **Confirmed (23 November 2026):** after the deploy, the owner checked on their phone that every Application Screens phone is the same size, including when stepping through the white screenshot view.

---

## 23 November 2026 — User Guide: Every Phone the Same Size

### What Was Done
- After Application Screens' phones were made one height, the owner asked whether the user guide matched. It didn't: its 13 drawings were all 300 pixels wide but 488 to 601 pixels tall (each side-by-side pair already matched; the pairs and the single Categories & budgets drawing differed).
- At the owner's choice (option B, over leaving the guide as it was), every guide phone now has the same 603-pixel height as Application Screens (`min-height` on `.phone`, which is now a column so its screen takes the extra space; the pair-only rule that did this was folded in). Only the height changes: no wording, items or captions. The guide's Updated date is 23 November 2026.
- CLAUDE.md (the user guide section) records that both pages' phones share the height. Pages only; the app version stays at 1.5.6.

### Checks
- Compared the guide before and after, locally at 1,280 pixels: all 13 phones went to 603 tall (488, 515, 542, 553, 565, 575 and 601 before); every phone's text is identical; in each phone, every text item stayed at the same distance from the top, apart from those fixed to the bottom (the review sheet and other bottom sheets), which moved down with it; every tab bar sits at the bottom of its phone.
- At 390 pixels wide, all 13 are 358 × 603, with no sideways scrolling.
- **Confirmed (23 November 2026):** after the deploy, the owner checked on their phone that the user guide's phones are all the same size.

---

## 23 November 2026 — User Guide: Pictures Copied From Application Screens

### What Was Done
- The owner noticed the guide's pictures were missing details, such as the tab bar. Compared with Application Screens: 5 of the guide's 13 drawings had no tab bar where the app shows one (History, Searching, Summary, Share of spend, Categories & budgets), and one had only the History tab. The guide's drawings were simplified sketches drawn separately, early on.
- At the owner's choice (option A, over loading the drawings live from `screens.html`), every guide picture is now a copy of the matching Application Screens drawing: Log 2.2, Review before saving 2.4, Tap an expense item 4.1, Edit expense 3.1, Delete confirmation 3.3, Undo toast 3.4, History 4.1, Searching 4.2, Summary 5.1, Share of spend 5.3, Settings 6.1, Sign out 6.2, Categories & budgets 7.1. The guide takes Application Screens' drawing styles, icons and tab-bar script in place of its own; each phone carries `data-screen` naming its source. The guide's text and captions are unchanged.
- CLAUDE.md: the guide's pictures are copies of Application Screens drawings (update the copy when the source changes; new guide pictures are drawn on Application Screens first), and the document integrity check now compares each `data-screen` picture with its source. Mockup: `design/guide-app-drawings-mockups.html`. Pages only; the app version stays at 1.5.6.

### Differences From the Old Pictures
- "Tap an expense item" and "History" now show the same picture (4.1); the old one marked a tapped expense.
- Settings shows Experimental features "1 of 1 on" (6.1) instead of "None right now"; no caption refers to it.

### Checks
- Locally at 1,280 pixels: each of the 13 pictures identical to its Application Screens drawing (every text item's position, size and colour inside the phone); all 300 × 603; the 9 screens with a tab bar show all four tabs with the right one highlighted, and the 4 with a sheet or confirmation have none, as on Application Screens.
- The guide's text and captions outside the pictures are identical to before, character for character. The page's Light / Dark switch, the way home and Contents still work; no console errors.
- At 390 pixels wide: 12 pictures 358 × 603 and Summary (5.1) 358 × 636, as on Application Screens; no sideways scrolling.
- **Confirmed (23 November 2026):** after the deploy, the owner checked on their phone that the user guide's pictures match Application Screens, with their tab bars.

---

## 23 November 2026 — Version 1.5.7: Sign-in Screen Without the Note Under the Button

### What Was Done
- At the owner's request, the sign-in screen no longer shows the line under **Sign in with Google** ("Invite only. Your expenses are private to your account."). It went from `web/app/signin/page.tsx` with its now-unused `.fine` style; the "hasn't been invited" notice still shows when it applies.
- Application Screens 1.1 and 1.2 drop the same line, so the drawings match the app (the user guide has no sign-in picture).
- Test Plan 1.37 (A-01: no line under the button). The Specification never described the line, so it is unchanged. Version 1.5.7 (a small change), with a CHANGELOG entry.
- A removal only, so the updated drawings and the local sign-in page served as the preview instead of a separate mockup.

### Checks
- Locally at 390 pixels: `/signin` shows the logo, name, tagline and **Sign in with Google**, with no line under it; with `?error=AccessDenied`, the "hasn't been invited" notice above the button, and still no line.
- Application Screens 1.1 and 1.2 no longer contain the line; all 32 phones are still 603 tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not run on the demo account: the change is to the signed-out screen, which needs no account.
- **Confirmed (23 November 2026):** after the deploy, the owner checked on their phone that the sign-in screen no longer shows the line under **Sign in with Google** with 1.5.7.

## 24 November 2026 — Version 1.6.0: Hercules's Own Picture

### What Was Done
- At the owner's request, Hercules has an identity: the owner's ship picture (a sailing ship drawn in fine lines, with stars above and the sea below) is the app icon and is on the sign-in screen, in place of the black square with an "H".
- **Icons:** fixed image files cut from the picture (kept as supplied in `design/logo-ship-source.webp`), all a close-up of the ship (a 776-pixel square from the 1,024-pixel picture): `web/app/icon.png` (64 pixels, rounded corners, the browser tab), `web/app/apple-icon.png` (180, iPhone home screen) and `web/public/pwa-icon-192.png` and `pwa-icon-512.png`, now named in the manifest. The code that drew the "H" (`web/lib/app-icon.tsx`, `web/app/icon.tsx`, `web/app/apple-icon.tsx` and the `/pwa-icon/[size]` route) is removed.
- **Sign-in screen:** the whole picture, `web/public/hercules-ship.png` (540 pixels), shown at 180 pixels through Next.js's `Image` on a white card with rounded corners (`.signin-art`), with an empty `alt` as it is decoration. The name and tagline start higher (`.brand` margin 10vh instead of 18vh) to make room.
- **Application Screens** 1.1 and 1.2 draw the sign-in screen with the same picture (embedded in the page, as only the page itself is published), on its white card; the drawing's top padding is 56 pixels instead of 92, like the app. The user guide has no sign-in picture.
- Documents: Specification 0.57 (new Section 4.8), Architecture 0.45 (new decision 43), Test Plan 1.40 (A-01 and N-01 updated; new A-12, M-09 and S-13). Version 1.6.0 (a new feature), with a CHANGELOG entry.

### Options and the Owner's Choices
- Mockups in `design/app-logo-mockups.html`. An archer picture was tried first; the owner chose the ship instead.
- Icon: the whole picture, or a close-up of the ship. The owner chose the close-up, which still reads as a ship at 32 pixels and below, where the whole picture shrinks to a small brown shape.
- Sign-in: a small tile in place of the "H", or a large picture. The owner chose the large picture. For the dark theme, a see-through version (the white background removed) was tried: its dark blues and fine lines faded into the dark screen, so the owner chose the white card.

### Checks
- Locally, signed out (no account needed): `/signin` at 375 and 390 pixels wide shows the ship above "Hercules" and the tagline, with **Sign in with Google** at the bottom. Light: the card can't be seen against the white. Dark: a white card with rounded corners. With `?error=AccessDenied`, the "hasn't been invited" notice shows above the button and nothing overlaps. At 1,280 pixels, dark, the screen stays centred.
- The page links `/icon.png` (64×64) and `/apple-icon.png` (180×180); the manifest names `/pwa-icon-192.png` and `/pwa-icon-512.png`. All four and `/hercules-ship.png` return 200 as `image/png`; the old `/pwa-icon/192` returns 404.
- Application Screens 1.1 and 1.2 show the ship in both App themes (a white card on Dark); all 32 phones are still 603 tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed (after clearing stale route types for the removed `/pwa-icon` route from `web/.next/dev`).
- Not tested here: the icon on a real phone's home screen. Phones keep the icon Hercules was added with, so checking it needs Hercules removed from the home screen and added again (Test Plan S-13).
- **Confirmed (24 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.6.0; that after signing out, the sign-in screen shows the ship picture above "Hercules"; and that after Hercules was removed from the home screen and added again, its icon is the ship.

---

## 25 November 2026 — Version 1.6.1: Sign Out Centred, and Pencils on the Category Sheet

### What Was Done
- At the owner's request, two small changes to make the app easier to use with one hand and to show what can be changed.
- **Sign out centred:** the red **Sign out** row in Settings keeps its full width, so the whole row can still be tapped, but its text is now centred (`.settings-row.center` in `web/app/globals.css`), within reach of either thumb.
- **Pencils on the category sheet:** the Edit category and Add category sheets show a pencil to the right of the Name and Monthly budget values, the same icon as on the review and edit expense sheets (`PencilIcon` is now exported from `web/components/review-card.tsx` and used in `web/components/screens/categories.tsx`). Each pencil is a label for its box, so tapping it puts the cursor there. The Name of the built-in "Other" category has no pencil, as it can't be renamed; its budget keeps one.
- **Application Screens:** 6.1 (Settings) shows Sign out centred; 7.2 (Add category) and 7.3 (Edit category) are redrawn as the app's rows, with the pencils, instead of a label above a grey box, so they match the app. The user guide's copy of 6.1 gets the same change.
- Documents: Specification 0.58 (Sections 4.4 and 5.2), Architecture 0.46 (decisions 33 and 38 updated), Test Plan 1.41 (Q-07 and K-08 updated; new K-09). Version 1.6.1 (a small tweak), with a CHANGELOG entry.

### Options and the Owner's Choices
- Mockups in `design/signout-category-pencil-mockups.html`.
- Sign out: the same row with its text centred (A), or a centred outlined red button (B). The owner chose A: a full-width target that keeps the Settings row style. B was a smaller target in a style Settings doesn't use elsewhere.
- The owner agreed to leave the pencil off the Name of "Other".

### Checks
- On the demo account (confirmed with `/api/auth/session`), at 375 pixels wide:
  - Settings: the Sign out row spans 20 to 355 pixels and its text is centred at 187.5, the row's centre, in the dark theme; the red text and confirmation are unchanged.
  - Edit category (Groceries): pencils beside Name and Monthly budget; tapping the budget pencil focused the budget box and the name pencil the name box. Checked in dark and light.
  - Other: no pencil beside Name; the budget has one. Add category: pencils beside both.
  - Each sheet was closed with Cancel, with nothing changed, so no data was created.
- Application Screens and the user guide previewed locally: Sign out is centred in both drawings of 6.1; 7.2 and 7.3 show the pencils.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed (after clearing stale route types for the `/pwa-icon` route, removed in 1.6.0, from `web/.next/dev`).
- Not tested here: a real phone, and the keyboard opening when a pencil is tapped there (Test Plan K-09).
- **Confirmed (25 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.6.1, that **Sign out** is centred in its row, and that the Edit category and Add category cards show the pencils, with none on the Name of "Other".

### Clean-up
- The local database wasn't running, so it was started with `npm run db:local` for the tests. The demo account was removed from the allow-list afterwards, and the test browser was signed out, as it was before. No test data was created.

---

## 25 November 2026 — Version 1.6.2: Nudging People to Set Budgets

### What Was Done
- At the owner's request, the first step in nudging people to set budgets rather than leave them blank, as budgets are what let Hercules show spending against a plan. More changes to lead people to this page are planned.
- **Under the Categories & budgets heading:** "Manage your expense categories and category budgets." in place of "Monthly budgets are optional and in SGD." The currency still shows on the budget box ("Monthly budget (SGD)"), so the page no longer needs `useHomeCurrency` (removed from `CategoriesScreen` in `web/components/screens/categories.tsx`).
- **Empty budget box:** "Set amount" in place of "Optional", on both Edit category and Add category. The Remarks box on the expense cards keeps "Optional".
- **Application Screens** 7.1 and 7.4 and the user guide's copy of 7.1 show the new line under the heading.
- Documents: Specification 0.59 (Sections 4.6 and 5.2), Test Plan 1.42 (K-01, K-03 and T-10). No Architecture change, as no design decision changed. Version 1.6.2 (a small tweak), with a CHANGELOG entry.

### Options and the Owner's Choices
- Mockups in `design/budget-nudge-wording-mockups.html`.
- The owner first asked for "Set budget amount". Measured at phone widths, it would only just fit on a 375-pixel-wide phone and be cut off ("Set budget amou") on a 360-pixel one, because the "Monthly budget (SGD)" label doesn't shrink. Letting the label wrap, or a shorter placeholder, were offered; the owner chose "Set amount".
- The user guide's caption under Categories & budgets still says "Budgets are optional." I suggested a change to match the nudge; the owner hasn't decided, so it is unchanged.

### Checks
- On the demo account (confirmed with `/api/auth/session`), light theme:
  - At 375 pixels: the line under the heading reads "Manage your expense categories and category budgets." (two lines). Entertainment, which has no budget, shows "Set amount" in full in its budget box; Add category shows the same.
  - At 360 pixels: "Set amount" (87 pixels) fits its 124-pixel box.
  - Each sheet was closed with Cancel, so no data was created. Saving a category without a budget (K-03) was not run, to avoid leaving a test category.
- Application Screens (32 phones) and the user guide (13) previewed locally: the new line shows, and every phone is still 603 tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (25 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.6.2, that Categories & budgets reads "Manage your expense categories and category budgets." under its heading, and that a category without a budget shows "Set amount" in its budget box.

### Clean-up
- The demo account was removed from the allow-list and the test browser signed out, as it was before. No test data was created.

---

## 25 November 2026 — Version 1.7.0: Summary Bars Only Against a Budget

### What Was Done
- At the owner's request: on Summary, a category without a budget had a bar drawn relative to the month's largest category, which looked like a share of a budget used and could mislead. Bars are now drawn only where there is a budget to measure against, and categories without one point people to setting a budget, part of the wider nudge towards budgets.
- **This month, no budget:** the row shows the category's name, number of expenses and amount, with no bar and no "of", and below it "Budget not set for this category" with an "i" in a circle. The whole line is a button (`BudgetNotSet` in `web/components/screens/summary.tsx`) that opens a bubble styled like the "Not included" one: "The budget for this category can be set in Settings › Categories & budgets." and a **Set a budget for [category]** link. Tapping elsewhere closes it.
- **The link** opens the existing Edit category card over Summary (`CategorySheet`, now exported from `web/components/screens/categories.tsx`; Summary now receives `online` and `onChanged` from `web/components/hercules-app.tsx`). It slides up as the app's cards do, with nothing selected. After Save, the row gets its bar, "of", marker and pace note.
- **Retired this month, and past months:** name, number and amount only. Past months have no bars because past budgets aren't recorded.
- **Application Screens:** 5.1 shows Shopping with "Budget not set for this category" in place of its relative bar, with a sentence in its caption; 5.4 (October) has no bars. The user guide's copy of 5.1 matches, and its Summary list has a new "No budget yet?" item. The new line made 5.1 10 pixels taller, so, following the rule in `CLAUDE.md`, every phone on both pages is now 613 pixels tall (was 603), and `CLAUDE.md` says so.
- Documents: Specification 0.60 (step 8 and Section 4.1), Architecture 0.47 (new decision 44), Test Plan 1.43 (H-02 and H-05 updated; new H-11 to H-14). Version 1.7.0 (a new feature), with a CHANGELOG entry.

### Options and the Owner's Choices
- Mockups in `design/summary-no-budget-mockups.html`, adjusted over three rounds.
- Where the link goes: Settings › Categories & budgets with the card on top (A), or the card over Summary (B). The owner chose B, so saving shows the result at once; the bubble still says where budgets live.
- The owner first had the cursor placed in the budget box when the card opens, then chose to have the card simply slide up with nothing selected.
- Past months: keep the relative bars, or names and amounts only. The owner chose names and amounts only.
- Retired categories: names and amounts only (suggested, accepted). The whole "Budget not set" line opens the bubble (suggested, accepted). Link wording: "Set a budget for [category]".

### Checks
- On the demo account (confirmed with `/api/auth/session`), at 375 pixels wide, with a `zz-test-nobudget` category (no budget) and one `[TEST]` expense of 42.00 in it, created through the API:
  - This month: the three categories without a budget (Utilities, Entertainment and the test category) show no bar, no "of" and the "Budget not set" line; the five with budgets are unchanged.
  - Tapping the words (not the "i") opened the bubble, with its arrow under the "i" and the "i" dark; tapping elsewhere closed it; tapping the "i" opened it again.
  - **Set a budget for zz-test-nobudget** slid up its Edit category card with nothing focused (the page body had focus). Cancel closed it. Opened again, a budget of 100 saved: the card closed and the row showed a bar, "of 100.00", the marker and "$41.33 under pace · $58.00 left, about $11.60/day", correct for day 25 of 30.
  - After the test category was retired, its row showed only "zz-test-nobudget 1 42.00".
  - October: all 9 categories showed name, number and amount only, with no bars, lines or pace notes.
  - The bubble checked in light and dark.
- Application Screens (32 phones) and the user guide (13) previewed: every phone is 613 tall, and the guide's 5.1 is identical to Application Screens' 5.1.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not tested here: a real phone, and wider screens (tablet and computer), where Summary shows the pie chart beside the list.
- **Publishing the Pages:** the guide-pages run failed twice at the deploy step ("No artifacts named github-pages were found"), although the upload step had succeeded about a second earlier; GitHub's status page showed no problems. It was a timing problem on GitHub's side, so the run was re-run as `CLAUDE.md` says; the third attempt succeeded, and the live user guide and Application Screens matched the repository.
- **Afterwards:** at the owner's request, H-12's expected result was shortened to leave out what the user doesn't need telling (Test Plan 1.44). The owner chose to keep the phones at 613 pixels rather than shorten drawing 5.1.
- **Confirmed (25 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.7.0, that on Summary a category without a budget shows "Budget not set for this category" with no bar, and that its bubble's link slides up the category's Edit category card.

### Clean-up
- Deleted the `[TEST]` expense and the `zz-test-nobudget` category the tests created, directly in the local database; none remain. No parse entries were created. The demo account was removed from the allow-list and the test browser signed out, as it was before.

---

## 26 November 2026 — Version 1.8.0: A Yellow Budget Nudge, and Clear Buttons on the Cards

### What Was Done
- At the owner's request, two usability changes.
- **Yellow "Budget not set" line:** on Summary, the line sits in a soft yellow pill (`.no-budget-line` in `web/app/globals.css`), with new theme colours `--nudge-bg` and `--nudge-text` (pale yellow with dark amber text in light; deep amber with light yellow text in dark). Its bubble is unchanged.
- **Clear buttons:** while the amount, Merchant or Remarks (review and edit expense cards), or a category's Name or Monthly budget (category card) is being typed in and isn't empty, a round grey × (`.field-clear`, drawn like the Log screen's clear button) shows at its right, replacing the pencil. Tapping it empties the field and keeps the cursor there with the keyboard open: the × prevents the press from taking focus, then focuses the field again. Built as `EditOrClear` and `useFocusedField` in `web/components/review-card.tsx`, used by both cards. Category, Date and the Name of "Other" have no ×.
- **Application Screens** 5.1 and the user guide's copy show the yellow pill, drawn to fit the 613-pixel phones. The clear button appears only while typing, so no drawing shows it.
- Documents: Specification 0.61 (step 5, Sections 4.1 and 5.2), Architecture 0.48 (decisions 38 and 44 updated), Test Plan 1.45 (H-05 updated; new C-17, C-18 and K-10). Version 1.8.0 (a new feature), with a CHANGELOG entry.

### Options and the Owner's Choices
- Mockups in `design/highlight-and-clear-mockups.html`. The mockups didn't show at first, because the side panel opened the file from disk; they were then opened through the local preview server.
- Yellow: a pill (A), a full-width strip (B) or yellow text only (C). The owner chose A.
- Other icons: the only other one is the "?" beside "Not included". The owner chose to leave it grey, keeping yellow for things the person can act on.
- Clear button: only in the field being typed in (A), or on every filled field (B). The owner chose A, which included the amount.

### Checks
- On the demo account (confirmed with `/api/auth/session`), at 375 pixels wide, with a `zz-test-clear` category (budget 50) and a `[TEST]` expense in it, created through the API. Taps were real clicks, not scripted, so focus behaved as it would for a person:
  - Edit expense: before tapping, no ×. Tapping Merchant put the cursor there and turned its pencil into a ×; tapping the × emptied it ("—" showing), kept the cursor in it, and brought the pencil back; typing brought the × back. The amount showed a × at its right, and clearing it left "0.00" showing with the cursor in it. Remarks behaved the same ("Optional"). Category and Date never showed a ×. Cancel and **Discard changes** left the saved expense unchanged.
  - Category card: Name and Monthly budget each cleared the same way (the budget showing "Set amount"), and Save was disabled with the name empty. Discarded; the category kept its name and budget of 50. "Other"'s Name can't be focused and has no icon.
  - Summary: the "Budget not set" lines (Utilities, Entertainment) showed pale yellow (254, 243, 199) with dark amber text in light, and deep amber (59, 47, 18) with light yellow text in dark; the bubble's arrow sat exactly under the "i".
- Application Screens (32 phones) and the user guide (13) previewed: every phone is 613 tall (the first pill drawing made 5.1 taller, so its spacing was tightened), and the guide's 5.1 is identical to Application Screens' 5.1.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not tested here: a real phone, where the keyboard staying open after tapping the × matters most (Test Plan C-17).
- **Confirmed (28 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.8.0, that the "Budget not set for this category" line on Summary sits in a yellow pill, and that tapping a field's × empties it with the keyboard staying open.

### Clean-up
- Deleted the `[TEST]` expense and the `zz-test-clear` category, directly in the local database; none remain. No parse entries were created. The demo account was removed from the allow-list and the test browser signed out, as it was before.

---

## 28 November 2026 — Document Review: Wording for Each Audience

### What Was Done
- At the owner's request, a review of the documents changed in 1.6.1 to 1.8.0, so that each reads well for its own audience, keeping the nuance and cutting padding. Each passage was also checked against the app's code, which turned up places where the documents no longer matched the app.
- **Specification 0.62:**
  - Retiring a category (Section 5.2) is set out in short labelled parts: what changes, what stays the same, where retired categories are listed, and how to bring one back. Three points that were only implied are now stated: adding a retired name again keeps the original spelling; an empty budget box then leaves it with no budget; and the 50-category limit can stop a restore.
  - Fixed: retired categories on Summary were described as having a bar, out of date since 1.7.0; past months and retired categories also show the number of expenses.
  - Plainer wording for categories without a budget (Section 4.1), and Settings (Section 4.4) described as it is now, without references to earlier versions.
- **Architecture 0.49:** the clear button moved out of decision 38 ("Review after Parse in a sheet"), where it was hard to find, into a new decision 45, with its behaviour in plain words and the technical detail in brackets. Decision 44 includes the number of expenses and explains more plainly why past months have no bars.
- **Test Plan 1.46:**
  - L-08 expected a bar for a retired category, out of date since 1.7.0. It was fixed, and H-13, which repeated it, was removed, so the old H-14 is now H-13.
  - L-10 checks the original spelling and an empty budget.
  - K-10 opens Other and checks the keyboard.
  - C-17 also clears a field on the review sheet.
  - Clearer steps or results in Q-07, H-05, H-11 and H-12.
- Documents only, so the app version is unchanged.

### Options and the Owner's Choices
- **Audiences:** the Specification, Architecture and Test Plan are for the project team (technical managers, business analysts, designers and developers) and are the most heavily used, so their wording was reshaped. The user guide and Application Screens are for the public; the owner prefers to change them by hand, or by giving exact instructions, so they were left unchanged.
- **The CHANGELOG and worklog** were reviewed too, but the owner chose to leave past entries as they are: they are the paper trail of what changed, and good enough as written.
- **Retiring a category:** the structured version was chosen over running prose. Splitting the Specification's long steps 5 and 8 into labelled paragraphs was offered and left for later.
- **Presenting changes:** the owner found the proposals hard to review at first. A commit, a pull request and then a fresh start from the Test Plan followed, and nothing from those reached `main`. Each change was then shown as **Now** and **Proposed**, which worked better.

---

## 28 November 2026 — Document Integrity Check After 1.8.0

### What Was Done
- At the owner's request, checked the documents after everything since the last check (1.5.5): versions 1.5.6 to 1.8.0 and the document review.
- **Versions:** each version header matched the last row of its Version History: Specification 0.62, Architecture 0.49, Test Plan 1.46, Charter 0.16 and Project Plan 0.15. The Go-Live Checklist has only a "Last updated" date and is unchanged. `web/package.json` (1.8.0), `CHANGELOG.md` (31 entries) and the Git tags (31, local and on GitHub, with v1.5.6 to v1.8.0 on the same commits in both) agreed.
- **Old wording:** none left in current documents ("optional and in SGD", "largest category", "plain bar", "603", the "H" square). Summary's bars, pace and "Budget not set" line are described the same way in the Specification, Architecture and Test Plan, and the Charter and Project Plan feature lists are still accurate.
- **Pages:** all 13 user guide pictures are identical to their Application Screens drawings. The guide, Application Screens and Expense Flow follow the content rules: the owner isn't named, the GitHub username appears only in web addresses, no competitor apps are named, a deleted expense comes back only with Undo, and the only email address is the `you@gmail.com` placeholder. Before the fixes, the live home page, guide, screens and flow pages matched the repository, and the last publish had succeeded. The READMEs link all three pages, and the worklog is dated.
- **Fixes, approved by the owner:**
  1. **Expense Flow:** the label and code comment "version 1.5.6" became "version 1.8.0". The flow itself didn't change in 1.5.7 to 1.8.0.
  2. **Budgets described as optional on the public pages:** the facts were right, but the wording worked against the nudge towards setting budgets. Claude proposed each change, and the owner reviewed them one by one and reworded A and B:
     - **A. User guide, caption under Categories & budgets:** "Budgets are optional. … Retired categories wait under **Retired** at the bottom." became "Give a category a budget to track your spending more effectively. … Retired categories are moved to the **Retired** section at the bottom of the list of categories."
     - **B. Application Screens, introduction to section 7:** "Your own list of categories, each with an optional monthly budget." became "Configure your expense categories and monthly category budgets."
     - **C. Caption 7.1:** "…rename it or assign an optional monthly budget cap." became "…rename it or set its monthly budget."
     - **D. Caption 7.2:** "Set a name and optional budget." became "Set a name and a monthly budget."
     - **E.** The guide's "Updated" date became 28 November 2026.
- The owner reviewed the changes in a local preview before committing. Documents only, so the app version stays at 1.8.0.

---

## 28 November 2026 — Version 1.9.0: Today by Category Against a Daily Budget

### What Was Done
- At the owner's request: on the Log screen, the bars under **Today by category** showed each category's share of today's spending, measured against the day's largest category. That could mislead, or at best said little. Each budgeted category's bar now shows today's spending against **today's budget** for it.
- **Today's budget** = (monthly budget − spent in the category this month before today) ÷ days left in the month, counting today. It uses spending before today only, so it stays the same all day (`todayRows` in `web/lib/pace.ts`).
- **What each row shows:**
  - Within today's budget: the bar filled to the share used, and "5.00 of 16.67".
  - Over today's budget, with the month still within budget: a full amber bar and "Daily budget exceeded".
  - Over the monthly budget, counting today: a full red bar, the amount alone and "Monthly budget exceeded".
  - No budget: the "Budget not set" pill, bubble and link from Summary. It is now shared in `web/components/budget-not-set.tsx`, and the link opens the Edit category card over the Log screen.
  - Retired: the amount only.
- **New colour tokens:** `--warn` and `--warn-text` for each theme in `web/app/globals.css`: amber `#d97706` for the bar and `#b45309` for the note in the light theme; `#f59e0b` and `#fbbf24` in the dark theme. Summary is unchanged.
- **Application Screens and the user guide:** drawings 2.2, 2.3 and 2.5 show the new rows, with Food & Dining at "30.00 of 16.67" (34.50 in 2.5), amber, with "Daily budget exceeded", and Transport at "2.10 of 5.00". On 7 November, with 24 days left, a $150 Transport budget allows at most $6.25 a day, so the MRT fare in every drawing of that day changed from 9.50 to 2.10: 2.2, 2.3, 2.5, 2.7, 2.8, 3.3, 3.4 and 4.1, and the guide's copies of 2.2, 3.3, 3.4 and 4.1. Spent today in those drawings became $32.10 (was $39.50), and $36.60 in 2.5 (was $44.00). No captions changed.
- Documents: Specification 0.63 (new Section 4.9; step 8), Architecture 0.50 (new decision 46; decision 44's colour rule), Test Plan 1.47 (new B-20 to B-26), Project Plan 0.16 (Budget Tracking). Version 1.9.0 (a new feature), with a CHANGELOG entry.

### Options and the Owner's Choices
- The owner made the decisions one at a time, with Claude keeping a list of those still open.
- **How today's budget is worked out:** counting today and fixed for the day (chosen), or the monthly budget ÷ days in the month (set aside, as it ignores pace). Claude set out how Summary's "about $X/day" differs: it divides what's left after today's spending by the days after today. Making Summary count today, and adding "from tomorrow" to Summary's figure (mockup `design/summary-per-day-wording-mockups.html`), were discussed. The owner chose to leave Summary unchanged for now.
- **The notes:** plain text, without the suggested "i" and bubble.
- **Colours:** amber rather than the suggested yellow for "Daily budget exceeded", so yellow keeps one meaning (the "Budget not set" pill), and the same red as Summary.
- **The drawings:** the old amounts would have shown both categories amber. Of the options offered, the owner chose to lower the MRT fare so one row is amber and one isn't, and to change it in every drawing of that day rather than only the three Log drawings.
- Mockups: `design/log-daily-budget-mockups.html`.

### Checks
- The new maths was run separately against the Specification's worked example, with identical results, plus three edge cases: a budget used up before today shows red, a future-dated expense is ignored, and on the last day today's budget is whatever is left.
- On the demo account (confirmed with `/api/auth/session`), on 28 November (day 28 of 30, so 3 days left), with five `zz-test-` categories and `[TEST]` expenses created through the API:
  - `zz-test-shop` (budget 300, 200 before today, 45.90 today): "45.90 of 33.33", full amber bar, "Daily budget exceeded".
  - `zz-test-ent` (budget 100, 90 before, 38 today): "38.00", full red bar, "Monthly budget exceeded".
  - `zz-test-exact` (budget 30, 10 today): "10.00 of 10.00", full bar in the usual colour.
  - `zz-test-food` (budget 500, 400 before, 5 today): "5.00 of 33.33", 15% bar. After another 1.00 today, "6.00 of 33.33": today's budget stayed the same.
  - `zz-test-nobudget`: the pill. Real taps opened the bubble, and the link slid up its Edit category card with no box selected; after a budget of 100 was saved, the row read "12.50 of 33.33" with a bar. Once retired, it showed the amount only.
  - Checked at phone size in the light and dark themes. Summary was unchanged: for example `zz-test-shop` showed "$34.10 under pace" there, which is expected, since it was under pace for the month but over today's share.
- Application Screens (32 phones) and the user guide (13) previewed locally. Every phone is still 613 pixels tall: the new note line first made 2.5 5 pixels taller, so the drawn note's spacing was tightened. All 13 guide pictures are identical to their Application Screens drawings.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not tested here: a real phone, and the first day of a month.
- **Confirmed (28 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.9.0, and that the bars under **Today by category** on the Log screen show today's spending against today's budget.

### Clean-up
- Deleted the 9 `[TEST]` expenses and the 5 `zz-test-` categories, directly in the local database; none remain. No parse entries were created. The demo account was removed from the allow-list, and the test browser was signed out, as it was before.

---

## 28 November 2026 — Version 1.10.0: Loading Screen (Experimental)

### What Was Done
- At the owner's request: a loading screen showing the ship picture and "Hercules" on white while the app starts, until the Log screen's figures have arrived. It is an experimental feature, **Loading Screen** ("Show the app loading screen while the app starts."), off until switched on, on each device.
- **How it works:**
  - The screen is part of the home page's first HTML (`LoadingScreen` in the new `web/components/loading-screen.tsx`, placed in `web/app/page.tsx` outside the part that waits for the sign-in check), and is hidden by CSS unless `data-splash` is set on the page's root element.
  - The script in the page head (`web/app/layout.tsx`), which already applied the Appearance choice before drawing, now also reads the switch from `hercules-experiments` in local storage and sets that flag. So the switch is known before anything is drawn, and with it on "Loading…" never shows first.
  - The app reports when this month's expenses and the categories have first arrived (or failed, which leaves an empty list); the screen then fades out over 0.3 seconds, after at least half a second on screen. Going offline makes it give way at once.
  - "Still loading..." at 3 seconds and giving way at 10 seconds are CSS animations, so they work even before the app's script has started. With Reduce Motion, the fade is skipped.
  - The picture is a CSS background from a new 320-pixel copy, `web/public/hercules-ship-320.jpg` (33 KB, the sign-in picture on white). The first build used an image element, and testing showed the browser downloaded it even with the switch off and the screen hidden, so it was changed to a background, which is fetched only when shown.
  - The switch is listed in `web/lib/experiments.ts` (id `loading-screen`).
- Documents: Specification 0.64 (new Section 4.10; Section 4.7 and step 8), Architecture 0.51 (new decision 47, updated after testing to describe the background picture; decision 39), Test Plan 1.48 (new M-10 to M-18; M-07 and Q-10 updated). Version 1.10.0 (a new feature), with a CHANGELOG entry.
- **The Experimental features page's note** now reads, in the owner's words: "These features are experimental, and may be turned on to improve your experience with the app. Changes are applied only to this device." The old note said switching takes effect straight away, which isn't so for Loading Screen (it shows from the next opening). Changed in `web/components/experiments.tsx`, Specification Section 4.7, Test Plan Q-09 and Application Screens 9.1.
- **Public pages**, each change proposed separately and approved by the owner:
  - Application Screens 9.1: a second row, **Loading Screen** with its description, switched on (chosen over a mock with it off).
  - Application Screens, new drawing 9.3: the white loading screen with the picture and "Hercules", with the caption "**Experimental Feature - Loading Screen.** Shows the app logo while the app starts, then fades to the **Log** screen once your expenses have loaded." (the owner changed "Hercules ship" to "app logo", and chose this plain version over one showing "Still loading..."). It stays white in the page's dark App theme, as the app does.
  - The Settings drawing 6.1 and its copy in the user guide: "1 of 1 on" became "2 of 2 on".
  - The user guide's Experimental features line, in the owner's words: "allows you to experiment with features that are still being tested. These features offer a way to improve your experience with the app, while these features are still being worked on." Claude had suggested leaving it unchanged.

### Options and the Owner's Choices
- Discussed first, then mocked up in `design/loading-screen-mockups.html`.
- **Dark mode:** always white (Option A, the owner's choice) rather than a dark screen with the picture on a white card (Option B, recommended by Claude).
- **Timing:** at least half a second on screen; after 3 seconds, "Still loading..." (the owner's wording, in place of the Log screen's longer slow-start note); giving way after 10 seconds, or when loading fails or the device goes offline.
- **Experimental:** the owner chose to make it an experimental feature, and wrote the switch's description. The grey placeholders stay, behind the loading screen and everywhere else.
- **Left out:** Apple's launch pictures for the home-screen app's blank moment before the page arrives.
- The owner asked where the switch is kept: in the browser's local storage on that device, not the cache. On iPhone, the home-screen app and Safari keep separate storage.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with one `[TEST]` expense of 12.40 today:
  - **Switch off:** after a reload, the loading screen was hidden (`display: none`), the ship picture wasn't downloaded, and the Log screen loaded with its figures. Settings read "0 of 2 on". The "Loading…" line itself was too quick to see locally.
  - **Switch on** (tapped on the Experimental features page): Settings read "1 of 2 on". A quick reload showed the screen, which faded and was removed, leaving the Log screen with $12.40 and Today by category filled in.
  - **Slow load** (the expenses route slowed by 5 seconds, temporarily): the ship and "Hercules" on white; "Still loading..." at 3 seconds; then a filled-in Log screen. The browser pane was in dark mode: the loading screen stayed white, and the Log screen after it was dark.
  - **Very slow** (15 seconds): the screen was still showing at 9.2 seconds and gone by 11.2, leaving the grey placeholders and "Taking a little longer than usual…"; the figures arrived at about 16 seconds.
  - **Failure** (the route returning an error, temporarily): it gave way within 1.7 seconds of the reload, and the Log screen showed what it shows with the switch off.
  - **Offline** (an `offline` event during a slow load): it gave way at once.
  - **Tabs:** switching to History, Summary, Settings and back to Log didn't show it.
  - **Sizes:** at 1,280 × 800 it filled the window, with the picture and name centred at phone size; at phone size it matched the mockup.
  - **Sign-in:** after signing out, the sign-in screen showed without it; after signing in, the loading screen showed, then the Log screen.
- **Not tested:** Reduce Motion (the browser pane can't switch it on; the rule was checked as loaded), and a real phone, including the home-screen app.
- **The switch-off path** (CLAUDE.md, Experimental features): two parts run with the switch off, the head script and the hidden screen in the page. The script only adds a check of the saved switches, each in its own `try`, and the screen is `display: none`, with no picture downloaded. With the switch off, the Log screen and placeholders loaded as before.
- The temporary changes to the expenses route were removed, and checked: the route has no changes.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed (the note's rewording was checked with `npx tsc --noEmit` again).
- Application Screens and the user guide previewed locally: all 33 phones are 613 pixels tall, and all 13 guide pictures are identical to their Application Screens drawings.
- **Confirmed (28 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.10.0, and that with **Loading Screen** switched on, opening the app shows the white screen with the app logo before the Log screen.

### Clean-up
- Deleted the `[TEST]` expense directly in the local database; none remain. No categories or parse entries were created. The test browser's switch was reset (no switches saved, as before), the demo account was signed out and removed from the allow-list, and the test browser was left signed out, as it was before.

---

## 28 November 2026 — Version 1.10.1: A "!" Before Budget-Exceeded Notes

### What Was Done
- At the owner's request: on the Log screen, under **Today by category**, **Daily budget exceeded** (amber) and **Monthly budget exceeded** (red) now start with a "!" in a small filled circle of the note's own colour, with the "!" in the screen's background colour. Screen readers skip it, since the note says the same thing (`WarnMark` in `web/components/screens/log.tsx`, `.warn-mark` in `web/app/globals.css`).
- Documents: Specification 0.65 (Section 4.9), Architecture 0.52 (decision 46), Test Plan 1.49 (B-22 and B-23). Version 1.10.1 (a small tweak), with a CHANGELOG entry.
- **Public pages**, proposed and approved by the owner: Application Screens drawings 2.2, 2.3 and 2.5, and the user guide's copy of 2.2, show the same "!" before "Daily budget exceeded", drawn to scale. These are the only drawings with an exceeded note. No captions changed.

### Options and the Owner's Choices
- Mocked up in `design/budget-exceeded-mark-mockups.html`, in the dark and light themes: A, a bold "!"; B, "!" in an outlined circle like the "i" on "Budget not set"; C, "!" in a filled circle (recommended). The owner chose C, which reads as a warning and can't be mistaken for the tappable "i".
- Summary's "Over budget by $X" is unchanged; the request covered the Log screen only.

### Checks
- On the demo account (confirmed with `/api/auth/session`), on 28 November (3 days left), with `zz-test-daily` (budget 300, 200 before today, 45 today) and `zz-test-over` (budget 100, 90 before, 38 today): "45.00 of 33.33" with an amber bar and "! Daily budget exceeded"; "38.00" with a red bar and "! Monthly budget exceeded". In the dark theme the circles were amber (#fbbf24) and red (#f87171) with a dark "!"; in the light theme amber (#b45309) and red (#b91c1c) with a white "!". Both marks are hidden from screen readers.
- Application Screens and the user guide previewed locally: all 33 phones are 613 pixels tall, and all 13 guide pictures are identical to their Application Screens drawings.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not tested here: a real phone.
- **Confirmed (28 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.10.1, and that the budget-exceeded notes under **Today by category** on the Log screen start with the filled "!".

### Clean-up
- Deleted the 4 `[TEST]` expenses and the 2 `zz-test-` categories directly in the local database; none remain. No parse entries were created. The demo account was signed out and removed from the allow-list, and the test browser was left signed out, as it was before. The preview copies of the public pages were deleted.

---

## 28 November 2026 — Version 1.10.2: What's Left of Today's Budget

### What Was Done
- At the owner's request: on the Log screen, under **Today by category**, a category within today's budget now shows what's left of it under its bar, worded as on Summary: "**Daily budget** · $28.43 left", with the label in the usual text colour and the rest in grey. At exactly today's budget it reads "**Daily budget used** · $0.00 left". The amount follows the default currency, as on Summary. The owner's reason: it tells the user what the bar is about (today's budget for that category). The exceeded notes are unchanged.
- Code: `TodayByCategory` in `web/components/screens/log.tsx`, reusing Summary's `.pace` style.
- Documents: Specification 0.66 (Section 4.9 and its worked example), Architecture 0.53 (decision 46), Test Plan 1.50. Version 1.10.2 (a small tweak), with a CHANGELOG entry.
- **Public pages**, proposed and approved by the owner: Application Screens drawings 2.2, 2.3 and 2.5, and the user guide's copy of 2.2, show "**Daily budget** · $2.90 left" under Transport (2.10 of 5.00). In 2.5 the new line made the phone 627 pixels tall; the space at the bottom of its content, above the tab bar, was trimmed from 16 to 2 pixels for that drawing only, so it is 613 again. No captions changed.
- **Test Plan numbering slip, fixed:** the Today by category tests added in 1.9.0 (Test Plan 1.47) were numbered B-20 to B-26, but B-20 was already Intelligent Merchant Selection's last-month test (Test Plan 1.34). They are now B-21 to B-27, after that test, with their cross-references updated. Earlier Version History rows and worklog entries keep the old numbers, as written at the time. Lesson: check the last ID in a section before numbering new tests.

### Options and the Owner's Choices
- Mocked up in `design/log-daily-budget-left-mockups.html`. For spending exactly today's budget: "Daily budget used · $0.00 left" (A, recommended, matching Summary's "Budget used") or "Daily budget · $0.00 left" (B). The owner chose A.

### Checks
- On the demo account (confirmed with `/api/auth/session`), on 28 November (3 days left), with four `zz-test-` categories: `zz-test-ok` (budget 300, 200 before today, 8 today) read "8.00 of 33.33" and "Daily budget · $25.33 left"; after another 1.00, "9.00 of 33.33" and "$24.33 left". `zz-test-exact` (budget 30, 10 today) read "10.00 of 10.00" and "Daily budget used · $0.00 left". `zz-test-daily` and `zz-test-over` showed the exceeded notes as before. Checked in the dark and light themes; the label is in the text colour (#18181b in light) and the rest grey (#71717a).
- Application Screens and the user guide previewed locally: all 33 phones are 613 pixels tall with nothing cut off, and all 13 guide pictures are identical to their Application Screens drawings.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Not tested here: a real phone, and a default currency other than SGD.
- **Confirmed (28 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.10.2, and that a category within today's budget under **Today by category** on the Log screen shows "Daily budget · $X left" under its bar.

### Clean-up
- Deleted the 8 `[TEST]` expenses and the 4 `zz-test-` categories directly in the local database; none remain. No parse entries were created. The demo account was signed out and removed from the allow-list, and the test browser was left signed out, as it was before. The preview copies of the public pages were deleted.

---

## 29 November 2026 — Document Integrity Check After 1.10.2

### What Was Checked
- Changes since the last check (commit 55d8ba5): versions 1.9.0, 1.10.0, 1.10.1 and 1.10.2, and their Confirmed lines.
- Version headers against the last Version History row: Specification 0.66, Architecture 0.53, Test Plan 1.50, Charter 0.16 and Project Plan 0.16 all matched. The Go-Live Checklist has no version, only "Last updated: 2 November 2026", unchanged since go-live.
- `web/package.json` (1.10.2), the newest CHANGELOG entry (1.10.2) and the tags v1.9.0 to v1.10.2, locally and on GitHub, agreed.
- The Specification, Architecture, Test Plan, Charter and Project Plan describe the daily budget bars, the "!" notes, "Daily budget · $X left" and the experimental loading screen as they are now. The Charter's privacy note needs no change, since the loading screen sends nothing.
- No test number or decision number is used twice (the second "A-01" is the blank template row in the Results Record).
- All 13 user guide pictures are identical to their Application Screens drawings; no public page names the owner or a competitor app; the four live Pages matched the repository.

### Findings and Fixes (all four applied at the owner's request)
1. The Expense Flow page still said "VERSION 1.8.0" (and "(version 1.8.0)" in a code comment); now 1.10.2. The flow itself was still accurate: nothing from 1.9.0 to 1.10.2 changed how an expense is logged.
2. `web/README.md`'s steps for experimental features only described checking a switch with `useExperiment`; a sentence now says that a feature needed before the app starts, as Loading Screen is, is read by the page-head script in `app/layout.tsx`, using the same id.
3. Specification Section 4.8 (the ship picture) didn't mention the loading screen; it now has a bullet for it (Specification 0.67).
4. `CLAUDE.md`'s rules for experimental features now name Loading Screen's own code (`web/components/loading-screen.tsx`, the `.splash` styles, and the switch check in the page-head script), alongside Intelligent Merchant Selection's.
- Documents only, so the app version doesn't change.


---

## 29 November 2026 — Version 1.11.0: Press Enter to Parse

### What Was Done
- At the owner's request: in the Log screen's text box, pressing **Enter** does the same as tapping **Parse**, on a computer or a phone. It follows the same rule as the button (text present, online, no parse running, no review card open) and otherwise does nothing.
- **Shift + Enter** starts a new line on a computer. The box stays multi-line, so pasted text with line breaks is kept.
- On a phone, the keyboard's Enter key is labelled **Go** (`enterKeyHint="go"`). When Enter parses, the box loses focus, so a phone keyboard closes before the review card opens.
- While an input method is composing a word (Chinese, Japanese, Korean), Enter confirms the word and doesn't parse (`isComposing`, or key code 229 on Safari).
- Code: `web/components/screens/log.tsx`. The button and Enter share one condition, `canParse`.
- Documents: Specification 0.68 (step 1), Architecture 0.54 (new decision 48), Test Plan 1.51 (new B-28 to B-31, numbered after B-27). Version 1.11.0 (a new feature), with a CHANGELOG entry.
- **Public pages**, each proposed separately and approved by the owner:
  - User guide, "How to record an expense" step 2: "**Tap Parse,** or press Enter (**Go** on a phone keyboard)." The guide's "Updated" date became 29 November 2026.
  - Expense Flow: step 1 adds "or press Enter (**Go** on a phone keyboard)"; the No internet row adds "and Enter does nothing"; the version label became 1.11.0.
  - Application Screens caption 2.2: left as it is, at the owner's choice.

### Options and the Owner's Choices
- The phone key's label: **Go** (chosen, as recommended), Send, or leaving Return.
- New lines: Shift + Enter on a computer (chosen, as recommended), or none at all.
- No mockup page: the only visible change is the label on the phone's own keyboard, which a mockup can't show accurately. The owner agreed.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with real key presses in the browser pane: Enter on an empty box did nothing; "[TEST] lunch", Shift + Enter, "5.50" gave two lines with no parse; Enter then parsed them together into a 5.50 Food & Dining review card, with no extra line added and the box no longer focused; Enter with the review card open did nothing; the card was discarded, nothing saved.
- A simulated Enter while composing (both `isComposing` and key code 229) was left alone and didn't parse. The box carries `enterkeyhint="go"`.
- Not tested here: offline (the browser pane can't go offline; Enter uses the same condition as the button, which is disabled offline), and a real phone's keyboard label.
- The Expense Flow page previewed locally: the new text fits in step 1's box, with no console errors.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (29 November 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.11.0, and that tapping the keyboard's **Go** key in the Log screen's text box parses the expense, as **Parse** does.

### Clean-up
- Deleted the 1 parse entry the test created; no `[TEST]` expenses or `zz-test-` categories exist. The demo account was signed out and removed from the allow-list, and the test browser was left signed out, as it was before. The Expense Flow preview copy was deleted.

---

## 29 November 2026 — User Guide: Today by Category

### What Was Done
- At the owner's request, after discussing whether the user guide should explain the Log screen's bars: since 1.9.0 they measure **today's budget**, which the guide didn't mention, while it explained Summary's bars in detail under **Spending pace**.
- **User guide:** a new section, **Today by category**, after "How to record an expense", with an entry in Contents. It says what the bar shows; what today's budget is (what's left of the month's budget, shared over the days left including today, set at the start of the day); a table of the five notes (**Daily budget** · $X left, **Daily budget used** · $0.00 left, the amber "! Daily budget exceeded", the red "! Monthly budget exceeded", and "Budget not set for this category"), each with what it means; a picture; and a callout on why it differs from Summary's "about $X/day". A new `--amber` colour, with a lighter shade for the guide's dark theme, colours the amber note.
- **Application Screens:** new drawing **2.9**, "**Today by category.** Each bar shows how much of the category's budget for today you've used, with a note under it saying where you stand." It shows one row of each kind on 7 November, using budgets from the other drawings (Entertainment 120.00 over its 100 budget; Food & Dining 34.50 of 16.67; Groceries 12.50 of 12.50; Health & Medical with no budget; Transport 2.10 of 5.00, $2.90 left). The guide's picture is a copy of it (`data-screen="2.9"`), with the same caption.
- Documents only, so the app version doesn't change.

### Options and the Owner's Choices
- Option A, a section of its own with a table (recommended), or Option B, one sentence in "How to record an expense". The owner chose A, then asked for a picture of the app in the section. It replaced a line pointing to the Log picture above. The owner kept the same caption for 2.9 on Application Screens.

### Checks
- Previewed locally: Application Screens has 34 phones, all 613 pixels tall with nothing cut off; the guide's 14 pictures are identical to their Application Screens drawings. The new section was checked in the guide's dark theme.
- The preview copies were deleted.

---

## 29 November 2026 — User Guide: Today by Category Reworded

### What Was Done
- At the owner's request, the guide's **Today by category** section was reworded to read more easily for someone new to it. Each change was proposed as Now / Proposed, and the owner approved all six:
  1. The opening paragraph: "Under **Today**, the Log screen lists each category you've spent in today…"
  2. Today's budget: explained as how much can be spent today and still stay on track, with a worked example ("if you have $100 left and 5 days to go, today's budget is $20"), and a separate paragraph on it being worked out once at the start of the day.
  3. The table's lead-in: "The line under each bar tells you how you're doing:"
  4. The table's five meanings, in shorter words (for example "You can still spend $X today.").
  5. The picture's caption, also on Application Screens 2.9: "**Today by category.** Each bar shows how much of today's budget you've used in that category. The line under it tells you how you're doing."
  6. The callout: "**Why doesn't this match Summary's "about $X/day"?** They answer different questions…"
- The heading, the Contents entry, the picture and the note names in the table (which match the app) are unchanged. Documents only, so the app version doesn't change.

### Checks
- Previewed locally; the caption is identical on the guide and Application Screens 2.9. The preview copy was deleted.

---

## 29 November 2026 — User Guide: Tracking Daily Budgets (Owner's Wording)

### What Was Done
- The owner supplied their own wording for the start of the guide's Today by category section, and Claude applied it as written:
  - The heading, and its Contents entry, became **Tracking daily budgets** (was "Today by category"); the link target is unchanged.
  - The three paragraphs before the table were replaced with the owner's: the **Today by Category** section on the **Log** screen groups the day's spending by category, with each budgeted bar showing how much of **today's budget** has been consumed; the daily budget is the monthly budget remaining at the start of the day divided by the days remaining, including the current day; spending less today gives a little more each day after, and spending more a little less.
  - Removed with them: the "$100 left and 5 days to go" example, and the line that today's budget doesn't drop as you spend (the callout still says it stays the same all day).
- Kept as they were: the table and its lead-in, the picture and its caption (Application Screens 2.9), and the callout.
- Straight apostrophes were used to match the rest of the guide. Documents only, so the app version doesn't change.

### Checks
- Previewed locally; the preview copy was deleted.

---

## 29 November 2026 — User Guide: Tracking Daily Budgets, Minor Edit

### What Was Done
- Two small edits by the owner to the guide's **Tracking daily budgets** section, applied as written:
  1. The first paragraph ends at "…how much of **today's budget** you've consumed." (", against the budget calculated for the day" removed).
  2. The second paragraph starts "**Today's budget** is calculated by dividing…" (was "The daily budget is calculated…"), matching the term used in the first paragraph.
- Documents only, so the app version doesn't change.

---

## 29 November 2026 — User Guide: Summary, Minor Edits

### What Was Done
- Edits by the owner to the guide's **Summary** list, applied as written:
  1. "**The total** amount spent so far in the current month." ("amount" added).
  2. "**No budget yet?**" now ends "…to set one without leaving the Summary screen." (was "without leaving Summary"), followed on a new line by: "Note: The budget for each expense category can also be configured at **Settings → Categories & budgets**."
- The rest of the list already matched the owner's text. Documents only, so the app version doesn't change.

---

## 29 November 2026 — User Guide: Summary, Bold Screen Name

### What Was Done
- At the owner's request, "Summary" in the guide's **No budget yet?** line is now bold ("…without leaving the **Summary** screen."), as screen names are elsewhere in the guide. Documents only, so the app version doesn't change.

---

## 29 November 2026 — Pages Publish: Fresh Run After Failed Re-runs

### What Happened
- The Pages publish for commit f891568 (the bold "Summary") failed at the deploy step with GitHub's temporary error, "No artifacts named github-pages were found". Two re-runs of the same run failed the same way, while GitHub's status page reported no problems. A fresh run started with `gh workflow run guide-pages.yml` succeeded first time, and the live user guide was checked against the repository: it matches.
- At the owner's request, `CLAUDE.md` now says to start a fresh run when re-runs keep failing this way.

---

## 6 December 2026 — Version 1.12.0: Glossy Theme (Experimental)

### What Was Done
- At the owner's request: an experimental user interface inspired by early-2000s glossy desktop software. It's a third experimental feature, **Glossy Theme** ("Show the app in a glossy, early-2000s desktop style."), off until switched on, on each device.
- **The look:** blue gel buttons and selected segments; white gel for secondary buttons, red gel for delete and sign out; rounded gel budget bars with still stripes (blue, amber, red); a pinstripe background; content in white panels with soft shadows; a glossy top band and tab bar; inset text boxes; glossy cards and confirmations; gel switches; a dark glossy undo capsule. Light only, whatever the Appearance setting, including the status bar.
- **How it's built** (Architecture decision 49):
  - A separate stylesheet, `web/app/glossy.css`, where every rule applies only under `:root[data-glossy]`.
  - The page-head script sets `data-glossy` before the first paint, on the app itself and not on the sign-in page. `GlossySync` (`web/components/theme.tsx`) keeps it in step when the switch changes, so it applies at once. `ThemeColorSync` treats it as light.
  - Gel surfaces are layered backgrounds, so the shine always sits under the text.
- **Markup that also runs with the switch off** (option A, agreed by the owner): each Settings group, the Categories list and the Retired group are wrapped in `.panel-group`, which is `display: contents` with the switch off; each History row carries a class, `h-row`, so a day can be drawn as one panel.
- Documents: Specification 0.69 (new Section 4.11; Section 4.7), Architecture 0.55 (new decision 49, corrected after building to describe `display: contents` and `h-row`; decision 39), Test Plan 1.52 (new M-19 to M-26; Q-10). Version 1.12.0 (a new feature), with a CHANGELOG entry.
- **Public pages**, each change proposed separately and approved by the owner:
  - Application Screens 9.1: a third row, **Glossy Theme** with its description, switched off (so the drawing keeps the normal look).
  - The Settings drawing 6.1 and its copy in the user guide: "2 of 2 on" became "2 of 3 on". The guide's "Updated" date became 6 December 2026.
  - Application Screens, new drawing **9.4**: the Log screen with the Glossy Theme on (pinstripes, glossy top band, inset text box with typed text and a blue gel **Parse**, a Today by category panel with red, amber and blue gel bars, the glossy tab bar), captioned "**Experimental Feature - Glossy Theme.** Gives the app a glossy, early-2000s look, with shiny buttons and bars, pinstripes and soft panels." It uses a compact copy of the glossy styles scoped to that drawing, and stays light in the page's dark App theme. A first draft with the Today list was 746 pixels tall, so the list was left out to keep it at 613; typed text was added because the app lights up **Parse** only when there's text.

### Options and the Owner's Choices
- Discussed first: an experimental switch (chosen), light only (chosen), no Apple names, logos or icons, everything drawn new.
- Mocked up in `design/glossy-theme-mockups.html`: Log, Summary and Settings as **Now**, **Light touch** (gel buttons, bars and segments only) and **Full**; the owner chose **Full**. A second round showed History, Categories, the review card, the delete confirmation and the burn-up chart, Now against Full.
- Settings and Categories panels: option A (wrappers, chosen) or B (no panels there).

### Checks
- **The switch-off look is unchanged**, as `CLAUDE.md` asks for code that also runs with the switch off:
  - Every element's position, size, colours, borders, shadows and text was hashed per screen, in light and dark, on the original code (the changes set aside with `git stash` and the page freshly reloaded), then again with the changes and the switch off.
  - Log, History, Summary, Categories & budgets, Currency and Settings (leaving out its "x of y on" count) matched exactly in both themes.
  - The only differences were the expected ones: the count ("0 of 3 on") and the Experimental features page's new row.
  - A first attempt at the baseline was wrong: taken just after signing in, it included the sign-in page's elements still hidden in the page. It was redone as above.
- **With the switch on**, on the demo account (confirmed with `/api/auth/session`), with `zz-test-` categories and `[TEST]` expenses:
  - It applied at once when tapped, and stayed on after a reload.
  - Log showed blue, amber and red gel bars with their notes ("Daily budget · $14.23 left" in blue).
  - Summary showed gel bars with the pace marker, a blue gel month, a glossy **CSV**, and the pie chart in its own panel.
  - History showed one panel per day. A first version of its selectors nested `:has()`, which browsers ignore, so the panels didn't close at the bottom; it was rewritten and checked.
  - Settings and Categories showed their panels; Restore was a white gel button.
  - An expense's edit card showed the inset details box and gel buttons. **Delete expense** was a red gel button, the dark undo capsule appeared, and **Undo** restored the expense.
  - With Appearance set to Dark, the app stayed light, with the status-bar colour white. Switching the theme off turned it dark at once.
  - The sign-in page stayed in its normal look with the switch on.
  - A 1,280-pixel window showed the two-column layout in panels.
- Not tested here: a real phone, the home-screen app, and the review card after Parse (it uses the same styles as the edit card).
- Application Screens and the user guide previewed locally: all 35 phones are 613 pixels tall, and the guide's 14 pictures are identical to their Application Screens drawings.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings showed version 1.12.0, and that switching **Glossy Theme** on gave the app its glossy look. The one problem they found, the tab bar's grey band at the bottom on iPhone, was fixed in 1.12.1.

### Clean-up
- Deleted the 7 `[TEST]` expenses and 4 `zz-test-` categories directly in the local database; none remain. The demo account's sample expenses were already there before this session and were left alone. The test browser's saved switches and Appearance choice were cleared (none were saved before); the demo account was signed out and removed from the allow-list, and the test browser was left signed out.

---

## 6 December 2026 — Version 1.12.1: Glossy Tab Bar on iPhone

### What Was Done
- The owner reported, with a screenshot from their phone, that the Glossy Theme's tab bar looked off at the bottom.
- **Cause:** the bar's gel shine was split at the middle of the whole bar (50%). On an iPhone without a home button, the bar also covers the strip behind the swipe-up line (`env(safe-area-inset-bottom)`, about 34 pixels), so the split fell just under the labels, and the darker half filled that strip as a separate grey band. The browser used for testing has no such strip, so 1.12.0's checks didn't show it.
- **Fix** (`web/app/glossy.css`): the split is now at a fixed distance from the top, behind the middle of the icons, and below the labels the bar is one even light grey down to the edge. Only the Glossy Theme's tab bar changed.
- Mocked up first, with the strip simulated (`design/glossy-tabbar-fix-mockups.html`), Now against Fixed; the owner chose the fix. Version 1.12.1 (a fix), with a CHANGELOG entry. The Specification and Architecture already describe "a glossy light-grey bar", so they're unchanged; Application Screens 9.4 has no bottom strip and is unchanged.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with the Glossy Theme switched on and the iPhone's strip simulated (the tab bar's bottom padding set to 44 pixels in the page): the shine split sits behind the icons, and the strip below the labels is one even grey.
- Not tested here: a real iPhone.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.12.1, and that with **Glossy Theme** on, the tab bar's shine sits behind the icons with no separate grey band at the bottom.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.

### Clean-up
- No test data was created. The test browser's switch was cleared; the demo account was signed out and removed from the allow-list, and the test browser was left signed out.

---

## 6 December 2026 — Version 1.13.0: Glass Theme (Experimental)

### What Was Done
- At the owner's request, after feasibility mockups (`design/glass-history-mockups.html`, then every screen in `design/glass-theme-mockups.html`): a fourth experimental feature, **Glass Theme** ("Show the app with frosted glass surfaces."), off until switched on, on each device.
- **The look:**
  - Frosted, see-through surfaces over a soft, colourful backdrop.
  - The heading block floats, inset and rounded, and the content scrolls under it. The tab bar is a floating capsule with the current tab lit.
  - Content sits in see-through cards; History draws each day as a card.
  - Main and red actions are solid capsules; other buttons are glass.
  - Segments are a glass track with a lit thumb, and switches are capsules.
  - Bars sit on a glass track and glow.
  - Cards that slide up are floating glass sheets; confirmations are a glass dialog in the middle of the screen; the undo bar is a glass pill.
  - It follows Appearance, in light or dark.
- **How it's built** (Architecture decision 50):
  - A separate stylesheet, `web/app/glass.css`, whose rules apply only under `:root[data-glass]`. The page-head script sets `data-glass` before drawing, on the app and not on the sign-in page; `GlassSync` keeps it in step. `GlossySync` and `GlassSync` now share one helper.
  - The frosted blur is only on floating surfaces; the content cards have none, for smooth scrolling.
  - The backdrop is a fixed layer behind the app.
  - Surfaces turn solid where the browser reports Reduce Transparency, and are drawn more solid where blur isn't supported.
  - No new markup: it reuses the Glossy Theme's containers.
- **Only one theme at a time** (option A): each theme lists the other in a new `excludes` field in `web/lib/experiments.ts`, and switching one on removes the other's saved switch (`setSwitch` in `web/components/experiments.tsx`). If both were somehow saved, the head script applies Glass only.
- Documents: Specification 0.70 (new Section 4.12; Sections 4.7 and 4.11), Architecture 0.56 (new decision 50; decisions 39 and 49), Test Plan 1.53 (new M-27 to M-35; Q-10). Version 1.13.0 (a new feature), with a CHANGELOG entry.
- **Public pages**, each change proposed separately and approved by the owner:
  - Application Screens 9.1: a fourth row, **Glass Theme** with its description, switched off (so the drawing keeps the normal look).
  - The Settings drawing 6.1 and its copy in the user guide: "2 of 3 on" became "2 of 4 on".
  - Application Screens, new drawing **9.5**: the Log screen with the Glass Theme on, in light (a floating glass heading block over the colourful backdrop, a glass text box with typed text and a solid blue **Parse**, a see-through Today by category card with red, amber and blue bars, a floating capsule tab bar), captioned "**Experimental Feature - Glass Theme.** Gives the app frosted, see-through surfaces that float over your expenses, in light or dark." It uses a compact copy of the glass styles scoped to that drawing, and stays light in the page's dark App theme.

### Options and the Owner's Choices
- The owner accepted every recommendation:
  - the name and description;
  - following Appearance;
  - option A (switching one theme on switches the other off) over letting Glass win;
  - blur only on floating surfaces;
  - the floating layout by styles alone;
  - a fixed backdrop;
  - Reduce Transparency and fallbacks;
  - every in-app screen, with sign-in and the loading screen unchanged.

### Checks
- **The switch-off look is unchanged:**
  - Each screen's elements were hashed (position, size, colours, borders, shadows, text, position type) in light and dark, on the code before the change (a fresh page), then again with the new stylesheet loaded and the switch off.
  - Log, History, Summary, Settings (leaving out its count), Categories & budgets and Currency matched exactly, in both themes.
- **With the switch on,** on the demo account (confirmed with `/api/auth/session`), with three `zz-test-` categories and five `[TEST]` expenses:
  - Switching Glossy on and then Glass on left only Glass on: Glossy's switch flipped off, and the saved switches held only `glass-theme`.
  - Log: the content scrolled under the floating heading block, blurred; the last row cleared the capsule tab bar; the bars were amber, red and blue, with "Daily budget · $15.00 left".
  - History: one card per day. In dark, an expense's edit card was a floating glass sheet. Its inner card first drew a solid background over the glass; that was fixed and checked. **Delete expense** was a solid red capsule in a glass dialog, the undo pill appeared, and **Undo** restored the expense.
  - Summary in dark: the bars, pace marker and pie chart showed correctly.
  - Settings in light: the cards, the lit Appearance thumb and "1 of 4 on" showed correctly.
  - It stayed on after a reload. The sign-in page had no glass and no backdrop.
  - A 1,280-pixel window showed the two columns and a centred capsule tab bar.
- Application Screens and the user guide previewed locally: all 36 phones are 613 pixels tall, and the guide's 14 pictures are identical to their Application Screens drawings.
- **Not tested here:**
  - a real phone (readability, Reduce Transparency, smooth scrolling: M-33 and M-34);
  - the home-screen app;
  - the review card after Parse, which uses the same styles as the edit card.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.13.0, and that switching **Glass Theme** on gives the app its frosted-glass look, with the content scrolling under the floating heading block and tab bar.

### Clean-up
- Deleted the 5 `[TEST]` expenses and 3 `zz-test-` categories directly in the local database; none remain. No parse entries were created. The demo account's existing sample expenses were left alone. The test browser's switches and Appearance choice were cleared; the demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Version 1.13.1: Glass Theme Top Band

### What Was Done
- At the owner's request, after a screenshot from their device: with the Glass Theme on, the top of each screen was a floating glass island, inset from the edges with a border all round. It's now a full-width frosted band, flush with the top and sides as in the normal look, with no outside border or rounded corners, and a fine line and soft shadow along its bottom edge. The content still scrolls under it, blurred. The cards and the capsule tab bar are unchanged.
- Code: one rule in `web/app/glass.css` (the band keeps the normal look's size and padding). Only the Glass Theme changed.
- Documents: Specification 0.71 (Section 4.12, "Top of each screen"), Architecture 0.57 (decision 50), Test Plan 1.54 (M-27 and M-28). Version 1.13.1, with a CHANGELOG entry.
- **Public pages**, proposed and approved by the owner: Application Screens drawing 9.5 shows the top section as a full-width band, flush with the top and sides of the phone with a fine line along its bottom edge, instead of an inset island. Caption unchanged; the phone stays 613 pixels tall.

### Options and the Owner's Choices
- Mocked up in `design/glass-top-band-mockups.html`: the Log page (phone in dark and light, and a computer window in dark as in the owner's screenshot), then the Settings page on a phone in dark and light, each as Now (island) against Proposed (band). The owner chose the band on every screen.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with the Glass Theme on: the band measured the full 375-pixel width, flush with the top (no top border, no rounded corners, a 1-pixel bottom line). Log in dark and Settings in dark and light looked as mocked up.
- Only a rule scoped to the Glass Theme changed, so the look with the switch off is untouched.
- Not tested here: a real phone.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that, with **Glass Theme** on, the top of each screen is a full-width frosted band, flush with the top and sides, with the content sliding under it.

### Clean-up
- No test data was created. The test browser's switch was cleared; the demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Version 1.13.2: Glass Top Band Across Wide Windows

### What Was Done
- The owner asked that, on wider screens, the Glass Theme's frosted top band span the entire window. On a tablet or computer the app's column is capped (820 to 1,000 pixels) and centred, and the band stopped at that column's edges.
- **Fix** (`web/app/glass.css`): the band reaches out to the window's edges with negative side margins of `50% - 50vw` and pads back in by the same amount, so its contents still line up with the centred column; sideways overflow is clipped on the page body while the theme is on, so a scrollbar's width never causes sideways scrolling. Only the Glass Theme changed.
- Documents: Specification 0.72 (Section 4.12), Architecture 0.58 (decision 50), Test Plan 1.55 (M-27). Version 1.13.2 (a fix), with a CHANGELOG entry. No mockup: the owner described the change exactly. Application Screens 9.5 is a phone, so it's unchanged.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with the Glass Theme on, measured on Log and Settings: at 1,280 pixels the band ran from 0 to 1,280 with the title at 172, lined up with the content column (172); at 600 pixels, 0 to 600 with both at 80; at 375 pixels, 0 to 375 with both at 20, as before. The page's width equalled the window's at every size, so nothing scrolled sideways.
- Not tested here: a real tablet, or a browser with a scrollbar that takes up width (Windows).
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.13.2 and the Glass Theme's top band still spans the screen as before. The wider-window change itself is for tablets and computers, so a phone doesn't show it.

### Clean-up
- No test data was created. The test browser's switch was cleared; the demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Version 1.13.3: Glossy Bars Across Wide Windows

### What Was Done
- The owner asked for the same treatment as 1.13.2 for the Glossy Theme. On a tablet or computer, its top band and its tab bar (a full bar, unlike the Glass Theme's floating capsule) stopped at the edges of the app's centred column.
- **Fix** (`web/app/glossy.css`): both bars reach out to the window's edges with negative side margins of `50% - 50vw` and pad back in by the same amount, so the title and the tabs stay over the centred column; sideways overflow is clipped on the page body while the theme is on. Only the Glossy Theme changed.
- **Found and fixed while updating the Test Plan:** M-19 (Glossy Theme) still expected the Settings count "1 of 3 on"; since the fourth feature (Glass Theme, 1.13.0) it reads "1 of 4 on". Test Plan 1.53 had updated Q-10 and M-27 but missed M-19. Lesson: when the number of experimental features changes, search the Test Plan for every "x of y on".
- Documents: Specification 0.73 (Section 4.11, top band and tab bar rows), Architecture 0.59 (decision 49), Test Plan 1.56 (M-19). Version 1.13.3 (a fix), with a CHANGELOG entry. Application Screens 9.4 is a phone, so it's unchanged.

### Options and the Owner's Choices
- Option A (both bars across the window, recommended and chosen) or B (only the top band). No mockup: the change was described exactly.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with the Glossy Theme on, measured on Log: at 1,280 pixels both bars ran from 0 to 1,280, the title (172) lined up with the content column (172), and the tabs stayed over the app's column (140 to 1,140), where they were before; at 600 pixels both bars ran 0 to 600, the title at 80 and the tabs over the 480-pixel column (60 to 540); at 375 pixels both bars ran 0 to 375, the title at 20, as before. The page's width equalled the window's at every size.
- Not tested here: a real tablet, or a browser with a scrollbar that takes up width.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.13.3 and that, with **Glossy Theme** on, the top band and tab bar look as before. The full-width bars themselves are for tablets and computers, so a phone doesn't show them.

### Clean-up
- No test data was created. The test browser's switch was cleared; the demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Version 1.13.4: No Sideways Shift with Always-Visible Scroll Bars

### What Was Done
- The owner noticed, on a MacBook Pro in Firefox and Safari (not on an iPad Air or a MacBook Air), that the row of tab buttons shifted slightly when moving between screens, in the normal look and both themes.
- **Cause:** that Mac shows scroll bars all the time (System Settings → Appearance → Show scroll bars set to "Always", or "Automatically" with a mouse plugged in). Such scroll bars take about 15 pixels of the page's width when a screen is long enough to scroll, and none when it isn't, so the centred content and tab bar moved by about 7 pixels between the two. Overlay scroll bars, as on the other two devices, take no width.
- **Reproduced** in the browser pane by giving it a 15-pixel always-visible scroll bar: on Settings (the one screen that scrolled with the test data) the tab buttons and title sat 7 pixels left of where they were on Log, History and Summary.
- **Fix** (`web/app/globals.css`): the page always reserves the scroll bar's space (`scrollbar-gutter: stable`), falling back to always drawing the scroll bar's track (`overflow-y: scroll`) in browsers without that setting.
- Documents: Specification 0.74 (step 8), Architecture 0.60 (decision 24), Test Plan 1.57 (new M-36). Version 1.13.4 (a fix), with a CHANGELOG entry.

### Checks
- In the simulation, the fallback (`overflow-y: scroll`) put the tab buttons and title in the same place on all four tabs (133 and 165 pixels).
- The main fix couldn't be proven there: the pane's browser treats its scroll bars as overlay ones underneath the simulated styling, so it didn't reserve the space. It needs the owner's MacBook Pro to confirm (M-36).
- With overlay scroll bars (the pane's own), the per-screen style hashes of Log, History, Summary, Settings (without its count), Categories & budgets and Currency, in light and dark, matched this morning's baseline exactly, so phones, iPads and other Macs see no change.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their MacBook Pro, which shows scroll bars all the time, that the tab buttons no longer shift when moving between screens that scroll and screens that don't.

### Clean-up
- No test data was created; the simulation's styles were removed. The demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Document Integrity Check After 1.13.4

### What Was Checked
- Changes since the last check (commit 67cab16): versions 1.11.0 to 1.13.4, the user guide's Today by category / Tracking daily budgets and Summary edits, and the `CLAUDE.md` Pages note.
- Version headers against the last Version History row: Specification 0.74, Architecture 0.60, Test Plan 1.57, Charter 0.16 and Project Plan 0.16 all matched.
- `web/package.json` (1.13.4), the newest CHANGELOG entry (1.13.4) and the tags v1.11.0 to v1.13.4, locally and on GitHub, agreed.
- The Specification, Architecture and Test Plan describe Enter to parse, both themes (one at a time, the bands, the full-width bars) and the scroll bar fix; the Charter and Project Plan describe experimental features generally, which is still accurate.
- No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings (36 phones); no public page names the owner, a competitor app, or Apple's names for its styles; the four live Pages matched the repository; every release since the last check has a Confirmed line.

### Findings and Fixes (all four applied at the owner's request)
1. Test Plan M-10 (Loading screen) still expected the Settings count "1 of 2 on"; now "1 of 4 on" (Test Plan 1.58). It was missed in 1.13.3, when M-19 was fixed and the lesson recorded but the search wasn't wide enough; every count now says "of 4".
2. The Expense Flow page said "VERSION 1.11.0" (and in a code comment); now 1.13.4. The flow itself was still accurate.
3. `web/README.md`'s steps for experimental features now mention the `excludes` field.
4. `CLAUDE.md`'s rules for experimental features now name the two themes' own code, and note that the shared containers they rely on (`.panel-group`, `h-row`) run with the switches off and need the before-and-after proof.
- Documents only, so the app version doesn't change.

---

## 6 December 2026 — Version 1.13.5: Glass Confirmations at the Bottom on Phones

### What Was Done
- The owner asked whether, in the Glass Theme on a phone, the delete confirmation shouldn't slide up from the bottom rather than sit in the middle, and pointed out that it isn't only that confirmation. All six confirmations use the same card (delete an expense, discard changes, discard the review card's edits, retire a category, sign out, switch the default currency).
- **Cause:** 1.13.0 drew Glass Theme confirmations as a dialog in the middle on every device (Claude's design choice, not the owner's). On a phone that also cut their slide-up animation short, so they rose from the bottom and stopped in the middle.
- **Fix** (`web/app/glass.css`): on phones, confirmations are a floating glass card at the bottom, inset 8 pixels from the edges and bottom with rounded corners, sliding up as in the normal look; from 768 pixels wide they stay in the middle, as in the normal look. Only the Glass Theme changed.
- Documents: Specification 0.75 (Section 4.12, "Confirmations"), Architecture 0.61 (decision 50), Test Plan 1.59 (M-31). Version 1.13.5, with a CHANGELOG entry. No mockup, at the owner's choice. No public drawing shows a Glass Theme confirmation, so the public pages are unchanged.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with the Glass Theme on, using **Sign out?** in Settings (cancelled each time): at 375 × 812 the card ran from 8 to 367 pixels across with an 8-pixel gap at the bottom; at 1,280 × 800 it was 400 pixels wide and centred, with 276 pixels above and below.
- Not tested here: a real phone.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.13.5 and that, with **Glass Theme** on, confirmations slide up and stay at the bottom of the screen as a glass card.

### Clean-up
- No test data was created. The test browser's switch was cleared; the demo account was signed out and removed from the allow-list.

---

## 6 December 2026 — Version 1.13.6: "Monthly Budget Used" on the Log Screen

### What Was Done
- The owner found, with a screenshot, that a category whose monthly budget was used up exactly showed "Daily budget exceeded" under Today by category, while Summary said "Budget used". Family Obligations had a $600 budget, nothing spent before 5 December, and $600 spent that day: not over the month's budget, so not red, but more than that day's $22.22, so amber.
- **Fix:** a new state, `used`, in `todayRows` (`web/lib/pace.ts`): when the month's spending, counting today, equals the monthly budget to the cent, it comes before the daily states. The row shows a full bar in the usual colour, the amount alone and "**Monthly budget used** · $0.00 left" (`web/components/screens/log.tsx`). Over the budget, even by a cent, is still red with "Monthly budget exceeded".
- Documents: Specification 0.76 (Section 4.9: a new table row and the order of the rules, with the owner's example), Architecture 0.62 (decision 46), Test Plan 1.60 (new B-32). Version 1.13.6 (a fix), with a CHANGELOG entry.
- **Public pages**, proposed and approved by the owner: the user guide's "Tracking daily budgets" table of notes has a new row between "Daily budget exceeded" and "Monthly budget exceeded": "**Monthly budget used** · $0.00 left" — "You've spent exactly the whole month's budget for this category." No drawing shows this state. The guide's "Updated" date was already 6 December 2026.

### Options and the Owner's Choices
- "Monthly budget used" (B, recommended and chosen) over Summary's exact "Budget used" (A), to say which budget is used, beside "Monthly budget exceeded". The owner confirmed first that going over the budget still shows the red bar.

### Checks
- On the demo account (confirmed with `/api/auth/session`), on 6 December, with three `zz-test-` categories: $600.00 today of a $600 budget showed a full usual-colour bar, "600.00" and "Monthly budget used · $0.00 left"; $200.00 earlier this month plus $100.00 today of a $300 budget showed the same (although today was far over its daily budget); $600.01 today of a $600 budget showed the red bar and "Monthly budget exceeded".
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.13.6 and that a category whose monthly budget is used up exactly shows "Monthly budget used · $0.00 left" under Today by category, instead of "Daily budget exceeded".

### Clean-up
- Deleted the 4 `[TEST]` expenses and 3 `zz-test-` categories directly in the local database; none remain. The demo account was signed out and removed from the allow-list.


---

## 6 December 2026 — Mockups: a High-Contrast Mono Theme (Parked for Review)

### What Was Done
- The owner asked for a high-contrast, minimalist theme, sending a screenshot of the Summary screen drawn that way as the example: black and white, a monospaced face, thin outlined boxes, and segmented bars.
- Mockups in `design/mono-theme-mockups.html` draw it on every main screen, using the app's own wording:
  - Log: typing, Review before saving, Saved.
  - History: a month, and a search.
  - Summary: the month, and a category opened with its chart.
  - Settings, Categories & budgets, and Experimental features.
  - Edit expense, Delete this expense?, and Edit category.
  - Sign-in, and Sign out?
- A green-phosphor CRT variant (VT323 font, glow, scan lines, warnings in inverse video) was also drawn. It is kept on the page behind a switch.
- **Wider screens** were added to the same page, using the app's existing layout for 768px and wider:
  - Summary in two columns, with Share of spend as a pie in white and greys.
  - Log in two columns.
  - Edit expense as a centred dialog over History.
  - The black and the band lines span the whole window; the content keeps to the centred column.

### Options and the Owner's Choices
- Mono was chosen over Green CRT, as easier on the eyes.
- The owner parked the theme for review later. Nothing was built, and no other document was changed.

### Open Questions for When It Resumes
- Add it as a fifth experimental theme (Mono Theme), with its own stylesheet like Glossy and Glass?
- Dark only, or a light version too?
- Keep the ship in the header?
- On sign-in, use Google's own dark button instead of the plain white "G" drawn in the mockup?
- Share of spend on wide screens: the four smallest slices are dark greys that are hard to tell apart (the legend gives each percentage). Keep the grey pie, give small slices hatched patterns, or replace the pie with one segmented bar per category?

---

## 6 December 2026 — Version 1.14.0: the Mono Theme (Experimental)

### What Was Done
- Built the Mono Theme from the parked mockups (`design/mono-theme-mockups.html`) as the fifth experimental feature, **Mono Theme** ("Show the app in high-contrast black and white."), with its own layer of styles like Glossy and Glass (Architecture decision 51).
- New files: `web/app/mono.css` (every rule scoped to `html:root[data-mono]`) and `web/public/hercules-ship-mono.png` (the ship as white lines on black, made from `hercules-ship.png`).
- Changed: `web/lib/experiments.ts` (the new entry; Glossy, Glass and Mono each exclude the other two), `web/components/theme.tsx` (`MonoSync`, and a black meta theme-color while Mono is on), `web/components/hercules-app.tsx` (renders `MonoSync`), and `web/app/layout.tsx` (loads JetBrains Mono with `preload: false`, imports `mono.css`, and the page-head script sets `data-mono` before the first paint on `/` and `/signin`).
- What it looks like: white on black in JetBrains Mono; "HERCULES" and the white-line ship in the top band; outlined boxes, buttons and fields; segmented bars; a words-only tab bar with a line over the chosen tab; search matches inverted; sheets and confirmations black with a white edge.
- Documents: Specification 0.77 (new section 4.13, and 4.7, 4.8, 4.11 and 4.12), Architecture 0.63 (decision 51; notes on 49 and 50), Test Plan 1.61 (M-37 to M-45; M-10, M-19, M-27, M-30 and Q-10 now "of 5"), Application Screens (new 9.6, and Mono in the Experimental features drawing), How Hercules Works (Settings picture "of 5"), the CHANGELOG, and this repository's CLAUDE.md (the Mono files under the experimental-features rule).

### Options and the Owner's Choices
- Dark only: Mono stays black whatever Appearance is set to. No light version.
- The ship is kept in the header, next to "HERCULES".
- Sign-in uses Google's own dark button with the colour G, in Google's usual font, rather than the plain white "G" in the mockup.
- Share of spend keeps the coloured pie the other themes use (the mockup's grey pie is not used).
- Unlike Glossy and Glass, Mono also applies on the sign-in screen, so it doesn't flash white before and after signing in.

### Differences From the Mockups
- An over-budget bar is coloured all the way across, rather than white up to the budget and red beyond: the split can't be drawn from the stylesheet alone without changing code that runs with the switch off.
- Over today's budget is amber, as without the theme, and over the monthly budget is red. The mockups used red for both; the owner asked for the amber the other themes use.
- The tab bar shows words only (the icons are hidden).
- Fields on the cards (Edit expense, Edit category) stay as rows divided by grey lines, as without the theme; only the Log box and History's search are outlined.
- The loading screen stays white, in the app's usual font (Specification 4.10).

### Switch-Off Proof
- A SHA-256 of the computed styles of every element on each screen, with Mono off, before the change (`git stash -u`) and after, on the demo account at 390 × 844. The `<html>` class name was set to the old value for both, since the new font class is added to it whether or not the switch is on.
- Dark: Log 5bccf490ddab276b, History f45278da390fcbaa, Summary ceb2f21730bceca7, Settings ae2c7537a12b2fe5, Categories 77d773b10a34f33b. Light: Log a0b2094b3a62ae59, History 57c6fae670d0f248, Summary 3b35844c6d142af8, Settings 6a3e454700d21e90, Categories 1f1a156d768cc9db. Sign-in (dark, signed out): faa647f7ce85ce27. All matched exactly.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with sample data, three `[TEST]` expenses and three `zz-test-` categories:
  - Switching Mono on applies it at once; Settings reads "1 of 5 on". Turning on Glass, then Glossy, then Mono leaves only the last one on.
  - Log: segmented bars, white within budget, red notes and bars over budget. History: matches inverted. Summary: the month underlined, the pie in colour, the chart white and grey.
  - Appearance set to Light: still black, meta theme-color #000000 (Appearance put back to System afterwards).
  - Edit expense, Delete this expense? (solid red), and the undo bar; Undo brought the expense back.
  - At 1280 wide: the top band and tab bar span the window; the content keeps to the 1000px column.
  - Signed out: the white-line ship, HERCULES, and Google's dark button. Signing back in keeps Mono. Reloading shows Mono from the first paint; the loading screen stays white.
- Fixed during testing: Google's button kept the app's usual font; the local sign-in button no longer wraps or runs off the screen; the loading screen keeps the usual font; the Specification and Test Plan wording on fields and green figures was corrected.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (6 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.14.0; that switching Mono Theme on turns the app black at once, and that Glass and Mono switch each other off; that Log shows HERCULES and the white ship, segmented bars, amber for over today's budget and red for over the monthly budget; that History's search matches show black on white; that Summary's pie keeps its colours; that with Appearance set to Light the app and status bar stay black; that Delete's confirmation slides up with a solid red button and Undo brings the expense back; that the sign-in screen is black with the white ship and Google's dark button, and Mono stays on after signing back in; that reopening shows the white loading screen, then Mono with no flash; and that with the switch off the app looks as before.

### Clean-up
- Removed the sample data (`npm run sample -- remove`), deleted the 3 `[TEST]` expenses and 3 `zz-test-` categories in the local database (none remain), and removed the demo account from the allow-list. The test browser is signed out, as it started, with the experimental switches cleared.

---
## 7 December 2026 — Version 1.14.1: Even Glossy Pinstripes on Long Screens

### What Was Done
- The owner noticed, on an iPad and an iPhone with the Glossy Theme on, that the pinstripe background was missing in whole horizontal bands on History, with a long month of expenses, and showed in others.
- **Cause:** the pinstripes were one repeating gradient covering the whole page. On a tall page, Safari (on both the iPad and the iPhone) drew that page-high pattern unevenly, losing whole bands of stripes; short patterns, such as the stripes on the budget bars, were fine.
- **Option proposed and chosen by the owner:** draw one 4-pixel tile (2 pixels white, 2 grey) and repeat it down the page (`web/app/glossy.css`), so the stripes no longer depend on the page's length. Same colours and stripe widths.
- Documents: Specification 0.78 (Section 4.11), Architecture 0.64 (decision 49), Test Plan 1.62 (new M-46). Version 1.14.1 (a fix), with a CHANGELOG entry.

### Checks
- The fault couldn't be reproduced in the browser pane, which uses a different engine from Safari, so the fix needs the owner's iPad and iPhone to confirm (M-46).
- In the pane, the old and new backgrounds side by side on a 30,000-pixel page looked the same at 25,000 pixels down.
- On the demo account with 60 `[TEST]` expenses, History in the Glossy Theme was 4,184 pixels tall, and the stripes were even from top to bottom; the body's background was the new 4-pixel tile.
- The change is one rule inside `glossy.css`, scoped to `:root[data-glossy]`, so the look with the switch off, and in the Glass and Mono themes, can't change.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.14.1 and that, with the Glossy Theme on, the pinstripe background is even all the way down a long month on History.

### Clean-up
- The 60 `[TEST]` expenses were deleted (none remain), the Glossy switch was cleared from the test browser, the demo account was signed out and removed from the allow-list, and the temporary comparison page was deleted.

---
## 7 December 2026 — Version 1.14.2: History's Days as Outlined Boxes in the Mono Theme

### What Was Done
- The owner asked for History's expenses, in the Mono Theme, to be grouped by day with a border around each day, as the Glossy and Glass themes do. Before, each day's heading and expenses sat straight on the black page.
- **Mockup** (`design/mono-history-days-mockups.html`): Now, Proposed and Proposed while searching, with the owner's own expenses. Each day is one thin grey outlined box, the same box Mono uses on Log, Summary and Settings: no fill, rounded corners, the day's heading inside at the top, a line between expenses and none under the last. The owner chose the proposed design.
- **Code** (`web/app/mono.css` only): each day is drawn from its rows (`h-row`), as the Glossy and Glass day panels are: side lines on every row, the top line on a row with a heading, the bottom line on the last row of a day.
- Documents: Specification 0.79 (Section 4.13), Architecture 0.65 (decision 51), Test Plan 1.63 (new M-47). Version 1.14.2 (a small change), with a CHANGELOG entry. Application Screens is unchanged: its Mono drawing (9.6) shows Log.

### Checks
- On the demo account with 10 `[TEST]` expenses over four days, in a phone-sized window: each day was one outlined box with its heading inside, a line between expenses and none under the last; a day with one expense was a single box.
- Searching "grab": "3 results" and the total above, then one box for each of the three days, with the matches shown in reverse.
- In a window 1,280 pixels wide, the boxes filled the centred column.
- The new rules are inside `mono.css`, scoped to `:root[data-mono]`, so the look with the switch off, and in the Glossy and Glass themes, can't change; the History markup wasn't touched.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.14.2 and that, with the Mono Theme on, each day on History is its own outlined box.
- **Slip:** the mockup first drew no phones, because a variable named `top` clashed with the browser's own `window.top`, the same slip as in an earlier mockup; it was renamed. Lesson: don't name mockup variables `top`, `name`, `parent` or `self`.

### Clean-up
- The 10 `[TEST]` expenses were deleted (none remain), the Mono switch was cleared from the test browser, the demo account was signed out and removed from the allow-list, and the window size was reset.

---
## 7 December 2026 — Version 1.15.0: the Date Below "Log an Expense"

### What Was Done
- The owner asked for a mockup, in every look, of the Log screen with today's date below the **Log an expense** heading instead of above it.
- **Mockup** (`design/log-date-below-heading-mockups.html`): Now beside Proposed for the normal look in light and dark, the Glossy Theme, the Glass Theme in light and dark, and the Mono Theme, drawn with Application Screens' own drawing styles. The owner chose the proposed order.
- **Code:** in `web/components/screens/log.tsx` the heading and the date swap places (the date keeps its `sub` style: grey, 14 pixels, 4 pixels below the heading). In `web/app/mono.css`, the date sits 6 pixels under the "LOG AN EXPENSE" label, with 16 pixels before the text box. The Glossy and Glass themes need no change.
- Documents: Specification 0.80 (Section 4, step 1; Section 4.13), Test Plan 1.64 (A-02, new M-48). The Architecture is unchanged, as no decision is affected. Version 1.15.0 (a visible change in every look), with a CHANGELOG entry.
- Application Screens (the Log drawings 2.1 to 2.9 and 9.4 to 9.6) and their copies in the user guide still show the date above the heading; changes to them are to be itemised for the owner separately.

### Checks
- On the demo account at phone size, Log showed **Log an expense** first and "Monday, 7 December" just below it in all six looks: normal light and dark, Glossy, Glass light and dark, and Mono (HERCULES, then the label, then the date).
- This change touches markup that runs in every look, by design; no other screen has a date under its heading, and no style depended on the old order.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.15.0 and that, on Log, today's date sits just below **Log an expense**.

### Clean-up
- No test data was created. The test browser's Appearance and experimental switches were cleared, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 7 December 2026 — Application Screens and User Guide: the Date Below "Log an Expense"

### What Was Done
- To match version 1.15.0, the Log drawings show **Log an expense** first, with the date in grey just below it. The owner approved the change as itemised, after a preview.
- Application Screens: the 13 Log drawings (2.1 to 2.9, 9.2, 9.4, 9.5 and 9.6). In 9.6 (Mono), **HERCULES** comes first, then the "LOG AN EXPENSE" label, then the date. The drawing styles gained a small gap under the heading (`.m h5 + .sub`), and Mono's date spacing now follows its label.
- User guide: the 3 Log pictures (2.2, 2.4 and 2.9), with the same gap; "Updated" set to 7 December 2026.
- Captions and the guide's wording are unchanged.

### Checks
- Previewed locally in the browser pane: sections 2 and 9 of Application Screens, and the guide's Today by category picture.
- The guide's pictures 2.2, 2.4 and 2.9 are identical to their Application Screens drawings.

---
## 7 December 2026 — Version 1.15.1: Matching Headings in the Mono Theme

### What Was Done
- The owner noticed that in the Mono Theme the Settings heading was larger than the others: Log, History and Summary had small grey labels in capitals, while Settings had a bold white heading. They asked for the three to match Settings.
- **Mockup** (`design/mono-headings-mockups.html`): the top of Log, History, Summary and Settings, now and proposed. The owner chose the proposed headings.
- **Code** (`web/app/mono.css` only): the rule that turned those three headings into labels was removed, so every heading is bold, white and 20 pixels. On Log, the date keeps its usual small gap below the heading.
- Documents: Specification 0.81 (Section 4.13), Architecture 0.66 (decision 51), Test Plan 1.65 (M-37, M-48). Version 1.15.1 (a small change), with a CHANGELOG entry.
- Application Screens 9.6 still shows the "LOG AN EXPENSE" label; that change is to be itemised for the owner separately.

### Checks
- On the demo account at phone size with Mono on, the headings of Log, History, Summary and Settings were all 20 pixels, bold, white and as written, each starting 78 pixels from the top on History, Summary and Settings; on Log the date sat just below the heading.
- The change is inside `mono.css`, so the normal look and the other themes can't change.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that, with the Mono Theme on, the headings on Log, History and Summary are bold and white, the same as on Settings.

### Clean-up
- No test data was created. The Mono switch was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 7 December 2026 — Version 1.15.2: No Empty Panel on Summary in the Themes

### What Was Done
- The owner noticed, in the Mono Theme, an empty rounded outline above "No expenses this month." on Summary, and asked whether it was a bug.
- **Cause:** in a month with no expenses, Summary's categories column is left empty (the pie column isn't drawn at all, and the message sits outside both). The normal look gives an empty column no box, so nothing shows; the Glossy, Glass and Mono themes draw each column as a panel, card or box, so the empty one showed as a thin empty strip.
- **Fix** (one rule in each of `web/app/glossy.css`, `glass.css` and `mono.css`): a column with nothing in it (`.columns > div:empty`) isn't drawn. A column with anything in it, including the loading placeholders, is drawn as before. The owner approved it as a separate version after 1.15.1.
- Documents: Specification 0.82 (Sections 4.11 to 4.13), Architecture 0.67 (decision 49), Test Plan 1.66 (new M-49). Version 1.15.2 (a fix), with a CHANGELOG entry.

### Checks
- Before the fix, on the demo account with no expenses this month, Summary's first column was empty (no child nodes) and drawn 14 pixels tall with a 1-pixel border in all three themes.
- After it, the column was hidden (`display: none`, 0 pixels) in Glossy, Glass and Mono, with only "No expenses this month." below the total.
- With one `[TEST]` expense, the Mono categories box showed as usual (97 pixels, outlined), with the Share of spend box below it.
- The rules are inside the three theme stylesheets, so the normal look can't change.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.15.2 and that, in the themes, Summary in a month with no expenses shows no empty panel above "No expenses this month."

### Clean-up
- The `[TEST]` expense was deleted (none remain), the theme switch was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 7 December 2026 — Application Screens: the Mono Heading

### What Was Done
- To match version 1.15.1, drawing 9.6 (Mono Theme) on Application Screens shows **Log an expense** in bold white, instead of a small grey "LOG AN EXPENSE" label, with the date in grey below it. The owner approved the change as itemised, after a preview.
- The drawing's heading is 16 pixels, the app's 20 at the drawings' scale. The caption is unchanged; the user guide has no copy of this drawing.

### Checks
- Previewed locally in the browser pane, beside drawings 9.4 and 9.5.

---
## 7 December 2026 — Version 1.16.0: Mono Without the Ship and Name, and One Sign-in Screen

### What Was Done
- The owner asked, for the Mono Theme: (1) to remove the ship and "HERCULES" above each heading, and (2) to keep the sign-in screen the same whatever theme is on.
- **Mockup** (`design/mono-no-brand-signin-mockups.html`): the top of Log, History, Summary and Settings with and without the ship and name, and the sign-in screen as now in Mono beside the usual screen in light and dark. The owner chose both changes, having been told that with Appearance set to Light, signing out of Mono goes from a black screen to a white one.
- **Code:**
  - `web/app/mono.css`: the rule drawing the ship and name (`.pinned-top::before`) and all the sign-in rules are removed, with the Google button colours they used.
  - `web/app/layout.tsx`: the page-head script sets `data-mono` only on the app's page, as for the other themes.
  - `web/public/hercules-ship-mono.png` is deleted; nothing else used it.
  - `CLAUDE.md` no longer lists the sign-in check or the picture as part of Mono's own code.
- Documents: Specification 0.83 (Sections 4.8 and 4.13), Architecture 0.68 (decision 51), Test Plan 1.67 (M-37, M-42, M-45, M-48). Version 1.16.0 (where the theme applies changes), with a CHANGELOG entry.
- Application Screens 9.6 still shows the ship and name; that change is to be itemised for the owner separately.

### Checks
- With Mono saved in the test browser, the sign-in page had no `data-mono` and the usual look (Inter, the colour ship on its white card, Google's button), in dark as the pane's device is set.
- Signed in on the demo account at phone size: Mono applied, with nothing drawn above the heading; the headings of Log, History, Summary and Settings each started 32 pixels from the top.
- Signing out with the app's own **Sign out** button, with Mono on, landed on the usual sign-in screen with no `data-mono`, and the usual light and dark status-bar colours.
- With the switch off nothing changes: the removed rules applied only under `data-mono`, and the sign-in page never had it with the switch off.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (7 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.0, that with the Mono Theme on each screen starts with its own heading, with no ship or name above it, and that the sign-in screen has its usual look.

### Clean-up
- No test data was created. The Mono switch was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 7 December 2026 — Application Screens: Mono Without the Ship and Name

### What Was Done
- To match version 1.16.0, drawing 9.6 (Mono Theme) on Application Screens no longer shows the small ship and **HERCULES** above the heading: it starts with **Log an expense** and the date below it. The owner approved the change as itemised, after a preview.
- The embedded white-line ship picture and its styles were removed from the page (about 2.7 KB). The caption is unchanged; no public page draws the Mono sign-in screen, and the user guide has no copy of this drawing.

### Checks
- Previewed locally in the browser pane, beside drawings 9.4 and 9.5.

---
## 7 December 2026 — Document Integrity Check After 1.16.0

### What Was Checked
- Changes since the last check (commit b520207): versions 1.13.5 to 1.16.0, and the Application Screens and user guide updates that went with them.
- Version headers against the last Version History row: Specification 0.83, Architecture 0.68, Test Plan 1.67, Charter 0.16 and Project Plan 0.16 all matched.
- `web/package.json` (1.16.0), the newest CHANGELOG entry (1.16.0) and the tags v1.13.0 to v1.16.0, locally and on GitHub, agreed.
- Every experimental-feature count in the Test Plan says "of 5"; the Specification lists all five features and the one-theme-at-a-time rule; the Charter and Project Plan describe experimental features generally, which is still accurate.
- No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings; no public page names the owner, a competitor app, or Apple's names for its styles (the only hits were the `-apple-system` font name and the site's own address); the four live Pages matched the repository; `WORKLOG.md` is dated; every release since the last check has a Confirmed line.

### Findings and Fixes (all three applied at the owner's request)
1. The Specification's Settings example (Section 4.4) read "1 of 3 on"; now "1 of 5 on" (Specification 0.84).
2. The Expense Flow page said "VERSION 1.13.4" (and in a code comment); now 1.16.0. The flow itself was still accurate.
3. Architecture decision 51 still described the Mono sign-in screen and the ship and name above each heading as current, with only the 1.16.0 note at the end saying otherwise; those passages are now marked "until 1.16.0" (Architecture 0.69). A slip from the 1.15.1 edit, a sentence starting with a small "every", was corrected at the same time.
- Documents only, so the app version doesn't change.

---
## 8 December 2026 — Version 1.16.1: Empty Screens

### What Was Done
- The owner asked to see how Log (nothing logged today), History (no expenses in the month) and Summary (no expenses this month or last) look when empty, in every look.
- **First mockup** (`design/empty-states-mockups.html`, pictures in `design/empty-states/`): screenshots of the app at 1.16.0 in the six looks (normal light and dark, Glossy, Glass light and dark, Mono), taken on the demo account. November's Summary was shown empty by giving that screen an empty answer for November in the test browser, without changing any data. Five things were noted: Log's message sat inside a panel in the three themes while History's and Summary's didn't; "No expenses this month." on last month's Summary could be read as this month; CSV stays active for an empty month; no prompt to log a first expense; History keeps its search field in an empty month. The recommendation was to fix the first two and leave the rest.
- **The owner's choice:** on Log, drop the **TODAY** heading when nothing is logged and don't put the line in a panel; name the month as proposed; leave the other three alone for now. The mockup was redone as Now and Proposed rows for each look, the Proposed shots being the real screens with the changes made in the test browser only. The owner approved it.
- **Code:**
  - `web/components/screens/log.tsx`: once today's expenses are known and there are none, the screen shows `<p className="sub empty">Nothing logged yet today.</p>` in place of the whole `.columns` group (the TODAY heading and list, and Today by category, which is hidden on such a day anyway). It's the same element History and Summary use, and being outside `.columns` the themes draw no panel round it, so no theme stylesheet changed. While loading, and once something is logged, the group shows as before.
  - `web/components/screens/history.tsx` and `summary.tsx`: "No expenses in {month}." using `monthLabel(month, { month: "long" })`.
- Documents: Specification 0.85 (Section 4, step 8; Sections 4.11 to 4.13), Architecture 0.70 (new decision 52), Test Plan 1.68 (F-03, M-07, M-49; new B-33, H-14, M-50). Version 1.16.1 (a small change), with a CHANGELOG entry.
- Application Screens drawing 4.1 still shows TODAY above "Nothing logged yet today."; that change is to be itemised for the owner separately.

### Checks
- On the demo account at phone size, in all six looks (normal light and dark, Glossy, Glass light and dark, Mono), a script checked each empty message: Log, History (December) and Summary (December) each showed one `p.sub.empty` line, outside `.columns`, with no bordered box round it, 24 pixels below the line under the top of the screen, and no TODAY heading on Log. The text read "Nothing logged yet today." and "No expenses in December.".
- Summary for November, given an empty answer for November in the test browser as in the mockup, read "No expenses in November.".
- After saving a `[TEST]` expense dated today, Log showed the **TODAY** heading with the expense under it, and Today by category, in their boxes (checked in Mono).
- With the switch off nothing theme-specific changed: no stylesheet was touched, and the normal look was checked in light and dark above.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (8 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.1, that with nothing logged today Log shows only "Nothing logged yet today.", with no TODAY heading or panel, and that History and Summary name the month in a month with no expenses.

### Clean-up
- The one `[TEST]` expense was deleted (0 remaining). The theme and experiment settings were cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 8 December 2026 — Document Integrity Check After 1.16.1

### What Was Checked
- Changes since the last check (commit c4ff997): version 1.16.1 (empty screens) and its Confirmed line.
- Version headers against the last Version History row: Specification 0.85, Architecture 0.70, Test Plan 1.68, Charter 0.16 and Project Plan 0.16 all matched. The Charter and Project Plan needed no change, as 1.16.1 doesn't change scope.
- `web/package.json` (1.16.1), the newest CHANGELOG entry (1.16.1) and the tag v1.16.1, locally and on GitHub, agreed.
- "No expenses this month." is left only in the CHANGELOG, the worklog, design mockups and a past-tense remark in decision 49; the Specification and Test Plan describe the new messages throughout. No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings (the guide has no copy of drawing 2.1); no public page names the owner, a competitor app, or Apple's names for its styles (the only hits were the site's own address); the four live Pages matched the repository; the READMEs are current; `WORKLOG.md` is dated; 1.16.1 has a Confirmed line.

### Findings and Fixes (both applied at the owner's request)
1. Application Screens drawing 2.1 showed **TODAY** above "Nothing logged yet today."; the heading is removed, as in the app since 1.16.1. With the heading gone, the line's space above (`.m .empty`) was raised from 8 to 20 pixels, the app's 24 pixels at the drawing's scale, so it sits as far below the line under Spent today as in the app. The caption is unchanged. The owner saw a preview before committing.
2. The Expense Flow page said "VERSION 1.16.0" (and in a code comment); now 1.16.1. The flow itself was still accurate.
- Documents only, so the app version doesn't change.

---
## 9 December 2026 — Version 1.16.2: More See-through Glass

### What Was Done
- The owner asked where the Glass Theme's colour accents come from: the four colour patches fixed behind the app (`--g-backdrop`), part of the theme since 1.13.0 so the frosted surfaces have something to show through.
- **Mockups**, as screenshots of the real app with values changed in the test browser only, because the glass effect can't be drawn faithfully. The owner asked about this, and accepted the reason:
  - `design/glass-no-patches-mockups.html`: Log without the patches, in light and dark. Not taken further, and not committed.
  - `design/glass-transparency-mockups.html`: patches kept and the glass more see-through in two steps, "a bit more" and "noticeably more", on Log and then on History with a full month (October, 92 expenses), in light and dark. The input box was found to use the stronger value it shares with the sheets, so the mock lowered it on its own. The owner chose **a bit more**.
- **Code** (`web/app/glass.css` only, the theme's own code): `--g-card` 62% to 40% (dark 42%), `--g-float` 50% to 32% (dark 52% to 34%), and a new `--g-input` for the Log box, 50% (dark 55%), in place of `--g-strong`, which stays at 72% (dark 76%) for the sheets and confirmations. The Reduce Transparency and no-blur fallbacks turn `--g-input` solid too. The blur is unchanged.
- Documents: Specification 0.86 (Section 4.12), Architecture 0.71 (decision 50), Test Plan 1.69 (new M-51). Version 1.16.2 (a small change), with a CHANGELOG entry.

### Checks
- On the demo account at phone size, with Glass on in light: the top band and tab bar 32%, the cards 40%, the Log box 50%; the edit sheet and the delete confirmation 72%. In dark: 34%, 42%, 55%, and the edit sheet 76%. Settings showed version 1.16.2.
- With the switch off nothing changes: only `glass.css` changed, and every rule in it needs `data-glass`. Checked with it off: no `data-glass`, and the top band, panels and Log box had the normal look's solid colours.
- The fallbacks weren't tried on a device with Reduce Transparency on; `--g-input` was added to both fallback rules, read in the stylesheet.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (9 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.2 and that, with the Glass Theme on, the glass is more see-through, showing more of the colours behind it.

### Clean-up
- The one `[TEST]` expense was deleted (0 remaining); the delete confirmation was cancelled, not used. The theme and experiment settings were cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 9 December 2026 — Document Integrity Check After 1.16.2

### What Was Checked
- Changes since the last check (commit a4064c0): version 1.16.2 (more see-through glass) and its Confirmed line.
- Version headers against the last Version History row: Specification 0.86, Architecture 0.71, Test Plan 1.69, Charter 0.16 and Project Plan 0.16 all matched. The Charter and Project Plan needed no change, as 1.16.2 doesn't change scope.
- `web/package.json` (1.16.2), the newest CHANGELOG entry (1.16.2) and the tag v1.16.2, locally and on GitHub, agreed.
- The Specification describes the new glass; the only "62%" left is in decision 50's dated update note. No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings (the guide has no copy of drawing 9.5); the content rules hold; the four live Pages matched the repository; the READMEs are current; `WORKLOG.md` is dated; 1.16.2 has a Confirmed line.

### Findings and Fixes (both applied at the owner's request)
1. Application Screens drawing 9.5 (Glass Theme) still used the old glass values; now the app's: top band 50% to 32%, Log box 72% to 50%, cards 62% to 40%, tab bar 50% to 32%. The caption is unchanged. The owner saw a preview, old and new, before committing. A slip in the findings: they said the drawing had no colour patches behind it; it has, and the Log box now picks up their blue and pink, as in the app.
2. The Expense Flow page said "VERSION 1.16.1" (and in a code comment); now 1.16.2. The flow itself was still accurate.
- Documents only, so the app version doesn't change.

---
## 10 December 2026 — Version 1.16.3: Mono Month Tabs Across the Full Width

### What Was Done
- The owner noticed that in the Mono Theme, Summary's two months sat at the left, each only as wide as its word, while in the usual look they share the full width. Nothing in the documents gave a reason for the narrower tabs.
- **Mockups** (`design/mono-month-tabs-mockups.html`), drawn in HTML at the phone's own width, dark only as Mono is: the usual look for reference, Mono now, each month taking half the width, and the same with a thin grey line under both months. The owner chose **each month taking half the width**, without the line.
- **Code** (`web/app/mono.css` only, the theme's own code): Summary's month buttons lose `flex: none` and the 22-pixel gap, so they take the usual look's `flex: 1`; each word is centred in its half and the chosen month's underline runs under the whole half. Appearance's outlined segments in Settings are unchanged.
- Documents: Specification 0.87 (Section 4.13), Architecture 0.72 (decision 51), Test Plan 1.70 (new M-52). Version 1.16.3 (a small change), with a CHANGELOG entry.

### Checks
- On the demo account at phone size (375 wide) with Mono on: the months span 20 to 355, split at 188, the same edges as the box below; the underline runs under the whole chosen half. Tapping November moved the underline and showed November's figures. In a 1,280-pixel window the months split the centred column (172 to 1,108) evenly, in line with the boxes.
- With the switch off nothing changes: every rule in `mono.css` needs `data-mono`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.3 and that, with the Mono Theme on, Summary's two months share the full width.

### Clean-up
- No expenses were added. The theme setting was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Version 1.16.4: Mono Months Drawn Like Appearance

### What Was Done
- The owner noticed that in the Mono Theme, Summary's months (underlined words) and Settings' **Appearance** (outlined segments, the chosen one solid white) look different, though without the theme they share one style. Drawing Appearance as underlined words was recommended; the owner asked to see it the other way round.
- **Mockup** (`design/mono-month-segments-mockups.html`), drawn in HTML: Summary now, Summary with Appearance's outlined segments, and Settings for reference. The owner chose **Summary drawn like Appearance**.
- **Code** (`web/app/mono.css` only): Summary's underline rules are removed, and Appearance's rules now apply to every segmented control (`.seg` in place of `.seg:not(.pinned-top .seg)`); Summary keeps only its 12-pixel space above. The halves from 1.16.3 stay.
- Documents: Specification 0.88 (Section 4.13), Architecture 0.73 (decision 51), Test Plan 1.71 (M-52 updated). Version 1.16.4 (a small change), with a CHANGELOG entry.

### Checks
- On the demo account at phone size with Mono on: Summary's months span 20 to 355, in line with the box below, with a grey outline; tapping November turned it solid white with black text. Settings' Appearance still has its grey outline and lines, the chosen option solid white. In a 1,280-pixel window the months fill the centred column (172 to 1,108).
- With Mono off, Summary's months have the usual look (grey track, 12-pixel corners, no outline).
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.4 and that, with the Mono Theme on, Summary's months look like Appearance: outlined, the chosen one solid white.

### Clean-up
- No expenses were added. The theme setting was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Version 1.16.5: Appearance's Outline Complete in Mono and Glass

### What Was Done
- The owner noticed on their phone that in the Mono Theme, the outline around **Appearance** in Settings had no bottom edge. Cause: each theme drops the bottom line from the last item in a Settings box (`.panel-group > :last-child`), and Appearance's buttons are that last item. The rule is more specific than the outline's, so it removed the outline's bottom edge. In Mono this began with 1.16.4, when the outline's rule lost the extra weight of `:not(.pinned-top .seg)` (a slip in that version's testing: one reading hinted at it and wasn't followed up). Checked in the test browser before fixing: Glass had the same fault since 1.13.0; Glossy and the normal look have no outline there, so weren't affected; Summary's months weren't affected in any look.
- **Code** (`web/app/mono.css` and `web/app/glass.css`, the themes' own code): the rule is now `.panel-group > :last-child:not(.seg)`. No mockup, as this restores the intended look.
- Documents: Architecture 0.74 (decisions 50 and 51), Test Plan 1.72 (new M-53). The Specification already describes a complete outline, so it doesn't change. Version 1.16.5 (a fix), with a CHANGELOG entry.

### Checks
- On the demo account at phone size, Appearance's outline is 1 pixel on all four sides with Mono on, and with Glass on in light and in dark (before the fix: the bottom was 0 in Mono and Glass). The other Settings boxes still have no line under their last row. The fault didn't depend on the screen's width, so a wide window wasn't checked again.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.5 and that Appearance's outline has its bottom edge with the Mono Theme on, and with the Glass Theme on in light and dark.

### Clean-up
- No expenses were added. The theme, Appearance and experiment settings were cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Document Integrity Check After 1.16.5

### What Was Checked
- Changes since the last check (commit f62c6d1): versions 1.16.3 (Mono month tabs across the full width), 1.16.4 (Mono months drawn like Appearance) and 1.16.5 (Appearance's outline complete in Mono and Glass), each with its Confirmed line.
- Version headers against the last Version History row: Specification 0.88, Architecture 0.74 and Test Plan 1.72 all matched, each last reviewed 10 December. The Charter (0.16) and Project Plan (0.16) needed no change, as none of the three versions changes scope.
- `web/package.json` (1.16.5), the newest CHANGELOG entry (1.16.5) and the tags v1.16.3 to v1.16.5, locally and on GitHub, agreed.
- No document still describes Mono's months as underlined. No test or decision number is used twice (the second "A-01" is the Results Record template).
- Application Screens' Glass and Mono drawings (9.5, 9.6) show Log only, with no segmented controls, so none changes. All 14 guide pictures are identical to their Application Screens drawings; the content rules hold; the four live Pages matched the repository; the READMEs are current; `WORKLOG.md` is dated.

### Findings and Fixes (applied at the owner's request)
1. The Expense Flow page said "VERSION 1.16.2" (and in a code comment); now 1.16.5. The flow itself was still accurate, since the three versions changed only styles. The owner saw a preview before committing.
- Documents only, so the app version doesn't change.

---
## 10 December 2026 — Version 1.16.6: Softer Gel Buttons in the Glossy Theme

### What Was Done
- The owner shared an example of glossy buttons (a grey Cancel and a sky-blue Okay) and asked for the Glossy Theme's buttons to resemble it more closely, for all buttons. Compared with the theme's buttons: a softer, paler body glowing lighter at the bottom instead of a saturated blue split sharply in half; a rounded shine instead of a square-cornered one; dark text instead of white; a fine edge, darker along the bottom; a softer, wider shadow.
- **Mockup** (`design/glossy-buttons-mockups.html`), drawn in HTML at the app's sizes: sample buttons, then Log, the review card, Summary and History, Settings, and a delete confirmation, each now and proposed. The owner chose the proposed version: all five changes on every button, the colour roles kept (blue, grey, red), the switches taking the new blue and the budget bars keeping their strong colours.
- **Code** (`web/app/glossy.css` only, the theme's own code): new `--btn-blue`, `--btn-red` and `--btn-grey`; the main, red and grey buttons, CSV, the month arrows and the chosen segment share a rounded shine drawn by a `::before` behind the text (`isolation: isolate`, `z-index: -1`); dark text (navy, dark red, charcoal); edges darker along the bottom; soft shadows with a coloured glow under blue and red. Switches that are on use `--btn-blue`. The bars keep `--gel-*`.
- Text contrast against the bodies: navy on blue 5.2 to 1, dark red on red 5.3, charcoal on grey 8.7 (white on the old blue was 3.3).
- Documents: Specification 0.89 (Section 4.11), Architecture 0.75 (decision 49), Test Plan 1.73 (new M-54). Version 1.16.6 (a small change to an experimental look), with a CHANGELOG entry.

### Checks
- On the demo account at phone size with Glossy on: **Parse**; the review card's **Save expense** and **Discard** (the card was discarded, nothing saved); Summary's chosen month and **CSV**; History's month arrows; Settings' Appearance; the **Sign out** confirmation (cancelled); the Experimental features switches; **Add category**; a category card's **Retire**, **Cancel** and **Save** (cancelled). A greyed-out **Parse** is paler as before.
- Found and fixed while testing: the shared rule's `border: 1px solid` outranked each colour's edge colour, so the edges took the text colour. The shared rules now use `:where()`, so they add no weight; the edges were then as designed.
- With the switch off nothing changes: every rule in `glossy.css` needs `data-glossy`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.6 and that, with the Glossy Theme on, the buttons have the softer gel look.
- Not changed here: Application Screens drawing 9.4 (Glossy Theme) still shows the old buttons; left for the next document integrity check, as the public pages are owner-led.

### Clean-up
- No expenses were added. The theme setting was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Version 1.16.7: Glossy Bars in the Buttons' Colours, with a Full-length Shine

### What Was Done
- The owner noticed that in the Glossy Theme, full budget bars had no shine at their far left and right. Cause: the bars used the shine the buttons had before 1.16.6, a strip 88% of the bar's length, centred, which left 6% of each end bare (about 20 pixels on a full bar on a phone).
- **Code** (`web/app/glossy.css` only): a new `--bar-shine` runs the bar's whole length, 3 pixels in from each end, and the bar's rounding trims it round. Blue, amber and red bars all use it. The old `--shine`, unused since 1.16.6, is removed. No mockup for this part, as it restores the intended look.
- The owner then asked for the bars to match the buttons' colour intensity. **Mockup** (`design/glossy-bars-mockups.html`), drawn in HTML: Summary and Log's Today by category, now and with the bars in the buttons' colours (a soft amber made to match), a fine darker edge and slightly stronger stripes. The owner asked for both the buttons and bars to be raised a little in tone; a third drawing, a step deeper, did that, and the owner chose it.
- **Code** (`web/app/glossy.css`): `--btn-blue` and `--btn-red` a step deeper and a new `--btn-amber`, with shared edge colours (`--blue-edge`, `--blue-base` and the like) for the buttons' borders, the bars' inset outline and the on switches. Button text darker to suit: navy `#152c57` (4.9 to 1), dark red `#4d0f0c` (4.8 to 1). The bars use these in place of `--gel-blue`, `--gel-amber` and `--gel-red`, which are removed; their stripes go from 22% to 34% white. The notes under the bars keep their strong amber and red.
- Documents: Specification 0.90 (Section 4.11), Architecture 0.76 (decision 49), Test Plan 1.74 (new M-55, M-54 updated). Version 1.16.7 (a fix and a small change to an experimental look), with a CHANGELOG entry.

### Checks
- On the demo account with Glossy on, with three `[TEST]` expenses for today: on Summary at phone size, Rent at its budget (a full blue bar), Shopping over budget (a full red bar) and Food & Dining with a little spent (a short blue bar) each shine to their rounded ends; the pace marker sits on top as before. On Log's Today by category, the same, plus Food & Dining over today's budget (an amber bar). In a 1,280-pixel window the bars shine end to end too.
- After the colour change, again with `[TEST]` expenses: on Summary, blue (full, part-full with the pace marker, short) and red bars in the new colours with their edges; on Log, blue, red and two amber bars; **Parse**, the chosen month and the **Sign out** confirmation's red button (cancelled) in the deeper tone, with their darker text and edges.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.7 and that, with the Glossy Theme on, the buttons and budget bars share the deeper gel colours and the bars shine to their ends.

### Clean-up
- The `[TEST]` expenses were deleted after each round (three, then four; 0 remaining). The theme setting was cleared from the test browser, the window size was reset, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Document Integrity Check After 1.16.7

### What Was Checked
- Changes since the last check (commit 0b8a92e): versions 1.16.6 (softer gel buttons in the Glossy Theme) and 1.16.7 (the bars in the buttons' colours, a step deeper, with a full-length shine), each with its Confirmed line.
- Version headers against the last Version History row: Specification 0.90, Architecture 0.76 and Test Plan 1.74 all matched, each last reviewed 10 December. The Charter (0.16) and Project Plan (0.16) needed no change.
- `web/package.json` (1.16.7), the newest CHANGELOG entry (1.16.7) and the tags v1.16.6 and v1.16.7, locally and on GitHub, agreed.
- No document still describes the old Glossy buttons or bars, other than finding 3; the "88%" left in Architecture decision 49 is inside its dated update note. No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings (the guide has no copy of drawing 9.4); the content rules hold; the four live Pages matched the repository; the READMEs are current; `WORKLOG.md` is dated.

### Findings and Fixes (all applied at the owner's request)
1. Application Screens drawing 9.4 (Glossy Theme) still drew the old look: a strong blue **Parse** with white text, and strong bars with a shine 88% of their length. Now the app's 1.16.7 values: **Parse** a deeper sky-blue pill with navy text, a rounded shine, a fine edge darker along the bottom and a soft shadow; the bars (red, amber, blue) in the same colours with a fine edge, stronger stripes and a shine end to end. The caption still fits, so it is unchanged. The owner saw a preview before committing.
2. The Expense Flow page said "VERSION 1.16.5" (and in a code comment); now 1.16.7. The flow itself was still accurate.
3. Test Plan M-23 (Glossy buttons) said **Cancel** is "a white gel pill"; since 1.16.6 it is light grey, with dark text on the blue and red buttons. Reworded, pointing to M-54. Test Plan 1.75.
- Documents only, so the app version doesn't change.

---
## 10 December 2026 — Version 1.16.8: The Themes Listed in One Place

### What Was Done
- The owner asked whether the themes sit as independently as possible from the rest of the app. Their looks did (each a stylesheet applying only under its own attribute), but each theme was also named by hand in four places: the page-head script, its own sync component, the status-bar colour and the list of switches each turns off. Recommended a single list; the owner agreed. No mockup, as nothing on screen changes.
- **Code:** new `web/lib/themes.ts` lists the three themes (switch id, name, description, root attribute, and a status-bar colour for Glossy and Mono, whose looks are fixed). `lib/experiments.ts` builds the theme switches from it, each excluding all the others; the head script in `app/layout.tsx` takes the list as data and sets the attribute of the last saved theme in it; one `ThemeSync` in `components/theme.tsx` replaces `GlossySync`, `GlassSync` and `MonoSync`; the status-bar colour reads the list. `components/experiments.tsx` gains `useExperiments()` for code that weighs several switches. The stylesheet imports and Mono's font stay in `app/layout.tsx`. A stale comment saying Mono applied on the sign-in page went with the old entries.
- **Found while testing, and fixed:** with more than one theme saved (possible only by editing storage by hand, as the switches never save two), the head script applied one, but once the app started each old sync component set its own attribute, so all of them ended up on. `ThemeSync` now applies only one, by the same rule as the head script.
- Documents: Architecture 0.77 (new decision 53), Test Plan 1.76 (new M-56). The Specification describes nothing that changed, so it doesn't change. Version 1.16.8, with a CHANGELOG entry.

### Checks
- On the demo account: the served page-head script carries the list in order (glossy, glass, mono). After a reload with each theme saved: Glossy set only `data-glossy` and a white status bar; Glass with Appearance dark set only `data-glass` and the dark status bar; Mono with Appearance light set only `data-mono` and a black status bar. With all three saved, only `data-mono` (before the fix: all three).
- In Settings → Experimental features, the five switches are in the same order. Switching Glossy, then Mono, then Glass on flipped the others off each time, set only that theme's attribute at once, with the status bar white, black, then following Appearance; switching Glass off left no attribute.
- The sign-in page sets no theme attribute with a theme saved.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.16.8, that each theme switches on and off as before, turning the others off, and that on reopening the app the theme shows from the start, with no flash of the classic look.

### Clean-up
- No expenses were added. The theme, Appearance and experiment settings were cleared from the test browser, and the demo account was signed out and removed from the allow-list.

---
## 10 December 2026 — Document Integrity Check After 1.16.8

### What Was Checked
- Changes since the last check (commit d64c5b0): version 1.16.8 (the themes listed in one place) and its Confirmed line.
- Version headers against the last Version History row: Specification 0.90, Architecture 0.77, Test Plan 1.76, Charter 0.16 and Project Plan 0.16 all matched.
- `web/package.json` (1.16.8), the newest CHANGELOG entry (1.16.8) and the tag v1.16.8, locally and on GitHub, agreed.
- No document or README should still name the replaced sync components or the old way of adding a theme, other than findings 1 and 2. No test or decision number is used twice (the second "A-01" is the Results Record template).
- All 14 guide pictures are identical to their Application Screens drawings; the four live Pages matched the repository; `WORKLOG.md` is dated.

### Findings and Fixes (all applied at the owner's request)
1. Architecture decisions 50 and 51 still said `GlassSync` and `MonoSync` keep the theme in step; since 1.16.8 it is `ThemeSync`. Each gains a short dated note pointing to decision 53; the original wording stays. Architecture 0.78.
2. `web/README.md` (Experimental features) used "the Glossy and Glass themes" as its example of features listed in each other's `excludes`; themes are no longer added there. The example goes, and a new line says how to add a theme: an entry in `lib/themes.ts`, its stylesheet, and its import in `app/layout.tsx`.
3. The Expense Flow page said "VERSION 1.16.7" (and in a code comment); now 1.16.8. The flow itself was still accurate. The owner saw a preview before committing.
- Documents only, so the app version doesn't change.

---

## 10 December 2026 — Version 1.17.0: Daily Budget Alerts (Experimental)

### What Was Done
- The owner asked for a simple experimental alert when a category's daily budget is nearly used (75%) and when it's exceeded: a switch under Experimental features and a toast at the top of the screen. Its purpose: Today by category is pushed below the screen as today's list grows, so the alert nudges the user back to it.
- Mockups in `design/budget-alerts-mockups.html`: three looks (a card with the category's bar, a solid bar like the undo bar, a tinted strip), three wordings, the switch, and then the chosen design in light, dark and Mono, the bar compared with Today by category's, and tap to go there.
- Built as the experimental feature **Daily Budget Alerts** (id `budget-alerts`, Architecture decision 54, Specification 4.14):
  - `web/lib/budget-alerts.ts`: the rules. `alertFor` compares this month's expenses before and after a change using `todayRows`, so the alert measures what Today by category shows. Levels: nearing (75% or more of today's budget), over today's budget, over the monthly budget. Only today's new or changed expenses in the default currency raise one, and only to a level higher than before the change and than any shown today.
  - `web/components/budget-alerts.tsx`: the toast, rendered once by the app shell (`web/components/hercules-app.tsx`). With the switch off it renders nothing. It reacts only when the cache's change count has moved (a save, edit or delete in the app), not to a list fetched because a screen opened. The levels shown today are kept on the device (`hercules-budget-alerts`). Tapping it switches to Log, scrolls to the category's row, focuses it and flashes it.
  - `web/components/screens/log.tsx`: Today by category's bar moved into `TodayBar` (and `WarnMark` exported) so the toast shows the very same bar. The rows' markup is unchanged.
  - Styles: `.budget-alert*` in `web/app/globals.css`, plus each theme's version in `glossy.css`, `glass.css` and `mono.css`.
  - `web/lib/experiments.ts`: the new entry, after Loading Screen and before the themes.
- Documents: Specification 0.91 (new 4.14; 4.4 and 4.7), Architecture 0.79 (decision 54), Test Plan 1.77 (new Section U, U-01 to U-11; M-10, M-19, M-27, M-30 and Q-10 now "of 6"), Application Screens (new 9.7; Daily Budget Alerts in 9.1; Settings "2 of 6 on"), How Hercules Works (Settings picture "2 of 6 on"), the Expense Flow page's version, the CHANGELOG, and this repository's CLAUDE.md (the feature's files under the experimental-features rule).

### Options and the Owner's Choices
- Look A: a card in the screen's own colours, with the category's bar (not a fixed 75%: the bar from Today by category at the moment of saving, in its colours).
- Wording 1: "[Category] is nearing today's budget" with "$X of $Y · $Z left"; "[Category] is over today's budget" with "$X of $Y · $Z over".
- A third alert in red when the month goes over: "[Category] is over this month's budget", "$X of $Y this month · $Z over", matching the row's "Monthly budget exceeded".
- The name "Daily Budget Alerts", described as "Show an alert when a category nears or goes over today's budget."
- Tap to go there, with a short highlight on the row.

### Behaviour Settled While Building
- An expense brought back with Undo counts as a change, as it adds the spending back to today, so it can raise an alert. Found in testing and put to the owner, who chose to keep it.
- A category whose month is spent exactly ("Monthly budget used") gets no alert.
- The alert stays about 5 seconds; × or a swipe up closes it sooner.

### Switch-Off Proof
- A SHA-256 of the computed styles and text of every element in the page body (leaving out script and style tags, whose text the development server changes on each load), on the demo account at 390 × 844, walking Log, History, Summary, Settings and Categories & budgets, before the change (`git stash -u`) and after, with the new switch off. Settings' "of 6 on" was read as "of 5 on" for the comparison, the one intended change. Repeated runs gave identical hashes.
- Light: Log 5dfcf8de0c2e435a, History 0513ca66610d4c08, Summary 15814ce9382694a4, Settings e6e9fd725c1947e1, Categories 71525651166e0ab7. Dark: Log b34da661a8e9720e, History b84d6cb7a8e6d3d5, Summary d3e9e9b83bb3447a, Settings 6d6c4035d33e495a, Categories 72fa3de9929cf180. With Mono, Glass and Glossy on in turn, every screen also matched. Today by category had rows within budget, over today's budget and over the monthly budget, so `TodayBar` was compared in every state. All matched.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with sample data, `zz-test-` categories and `[TEST]` expenses:
  - The switch is listed after Loading Screen and takes effect at once.
  - Editing in History to 80% of a $10.00 daily budget: "nearing", "$8.00 of $10.00 · $2.00 left", ring and an 80% bar. To 12.00: "over today's budget", amber. A month taken to $101.00 of $100.00: "over this month's budget", red.
  - Saving from Log (parsed `[TEST]` text, one parse): "nearing" straight after "Saved", with Today by category below the screen.
  - Tapping: from History it switched to Log; on Log it scrolled to the row, flashed it and moved the focus to it.
  - Quiet when expected: the same level again the same day, a delete, and screens opening. A category going from nearing to over shows "over".
  - × and a swipe up close it; it leaves by itself after about 5 seconds.
  - Light, dark, Mono (black card, white outline, segmented bar, grey flash with white outline), Glass (frosted) and Glossy (glossy panel, gel bar). At 1,280 wide it sits centred, 456 pixels wide.
- Not checked in the test browser: Reduce Motion (the fade and jump are in the styles and code); to check on the phone.
- Removed stray "… 2" copies of generated files in the git-ignored `web/.next` folder (from 6 December), which stopped `tsc` from running.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Also in this release, at the owner's request: CLAUDE.md's experimental-features rule names the themes' files as they are since 1.16.8 (`web/lib/themes.ts`, read by `ThemeSync` and the page-head script) instead of the old `GlossySync`, `GlassSync` and `MonoSync`.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.17.0 and "… of 6 on"; that **Daily Budget Alerts** is listed after Loading Screen and switches on; that a save taking a category to 75% or more of today's budget shows "nearing today's budget" with a bar matching Today by category; that tapping it, with Today by category below the screen, scrolls to the row and flashes it; that going over today's budget shows the amber alert and going over the month the red one; that the same level isn't repeated; that × and a swipe up close it; that Mono, Glass and Glossy each draw it in their own style; that with Reduce Motion on it fades and jumps straight to the row; and that with the switch off the app looks and works as before.

### Clean-up
- Removed the sample data, deleted the 8 `[TEST]` expenses, the 6 `zz-test-` categories and the one test parse record in the local database (none remain), and removed the demo account from the allow-list. The test browser is signed out, as it started, with no switches saved.

---

## 10 December 2026 — Version 1.17.1: Daily Budget Alerts Every Time

### What Was Done
- The owner asked what "no repeats" meant (each alert at most once a day per category, only when a category went further), then chose to have an alert after every save into a category that's nearing or over.
- `web/lib/budget-alerts.ts`: `alertFor` no longer compares with the level before the change or with alerts already shown. Each category with a new or changed expense dated today raises the alert for where it now stands; the furthest wins.
- `web/components/budget-alerts.tsx`: the once-a-day record is gone, and the old `hercules-budget-alerts` entry is removed from the device when the feature runs. Each alert gets a number, used as its key, so one that replaces another slides in afresh and restarts its 5 seconds.
- Decided without asking, as it follows from "every time you save": an edit counts as a save, so editing today's expense down while the category is still nearing or over shows the alert again. Deleting never alerts; Undo still does (the owner's earlier choice).
- The look didn't change, so no new mockups; the behaviour notes and one caption on `design/budget-alerts-mockups.html` were updated.
- Documents: Specification 0.92 (4.14 and 4.7), Architecture 0.80 (a dated note on decision 54), Test Plan 1.78 (U-05), the Expense Flow page's version, and the CHANGELOG.

### Switch-Off Proof
- Only the feature's own files changed (`web/lib/budget-alerts.ts`, `web/components/budget-alerts.tsx`). With the switch off, the component renders nothing, both its effects return before doing anything, and `alertFor` isn't called.
- Checked on the demo account with the switch off: edits taking a category to 80% and over showed no alert and drew no alert area, and a planted `hercules-budget-alerts` entry was left untouched. Switching on removed it.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with `zz-test-` categories and `[TEST]` expenses, with the switch on:
  - Edits of a $10.00-a-day category: 8.00 → "nearing" ($2.00 left); 8.50 → "nearing" again ($1.50 left); 12.00 → "over today's budget"; 11.00 (lower, still over) → "over" again; 5.00 → nothing new.
  - Saving `[TEST] snack $4` from Log (one parse) → "nearing", "$9.00 of $10.00 · $1.00 left", bar at 90%.
  - Nothing for a category without a budget, for a delete, or for switching screens. Nothing kept on the device.
  - A second save while an alert was showing replaced it with a new one that slid in; only one alert at a time.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.17.1; that a second save keeping a category between 75% and 100% shows "nearing" again with the new figures; that each save over today's budget shows the amber alert again; that editing an expense down but still over shows it again, and below 75% shows nothing; that a quick second save replaces the alert, with only one on screen; that deleting, switching screens and saving into a category without a budget show nothing; and that tapping an alert still goes to the row and flashes it.
- The "… 2" copies in the git-ignored `web/.next` folder came back (dated 6 December, as before), and two appeared in `web/.pglite`. This looks like a file-sync service copying older versions; the `.next` copies were removed again so `tsc` could run, and `.pglite` was left alone. Raised with the owner.

### Clean-up
- Deleted the 3 `[TEST]` expenses, the 2 `zz-test-` categories and the one test parse record in the local database (none remain), and removed the demo account from the allow-list. The test browser is signed out, as it started, with no switches saved.

---

## 10 December 2026 — Version 1.17.2: Daily Budget Alerts, a Clearer Bar

### What Was Done
- The owner found the alert's bar hard to read: its unfilled part used the app's palest grey (`--soft`, #f4f4f5 in light, #27272a in dark), barely visible on the white card and almost the same as the dark card (#232326).
- Mockups in `design/budget-alert-track-mockups.html`: today's bar and three darker tracks in light and dark. The owner chose B, a mid grey.
- `web/app/globals.css`: the toast sets `--alert-track` (#c8c8c8 in light, #555558 in dark, in both dark rules), and `.budget-alert-text .track` uses it. Done through a variable on the toast so the themes' own track rules, which are more specific, still apply: Mono, Glass and Glossy are unchanged.
- Documents: Specification 0.93 (4.14 Look), the 9.7 drawing on Application Screens (light and dark), the Expense Flow page's version and the CHANGELOG. The user guide has no copy of the drawing.

### Switch-Off Proof
- The change is in rules that match only inside `.budget-alert`, which isn't drawn with the switch off; no other style or code changed. Today by category's track measured the same with the switch off and on (#f4f4f5).

### Checks
- On the demo account (confirmed with `/api/auth/session`), with `zz-test-` categories and `[TEST]` expenses, the alert's track measured: light #c8c8c8; dark chosen in the app #555558; dark from the device setting #555558; Mono #262626, Glass rgba(120,120,128,.12) in light and rgba(255,255,255,.1) in dark, and Glossy's gradient, each the same as the theme's Today by category track. Today by category itself kept #f4f4f5 in light and #27272a in dark.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed (after removing the returning "… 2" copies in `web/.next` again).
- **Confirmed (10 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.17.2; that in light the alert bar's unfilled part is a clear mid grey, making it easy to see how much is left; that in dark it's a lighter grey that stands out from the card; that Today by category's bars on Log look as before; and that with Mono, Glass or Glossy on, the alert's bar still looks like that theme's bars.

### Clean-up
- Deleted the 2 `[TEST]` expenses and the 2 `zz-test-` categories in the local database (none remain), and removed the demo account from the allow-list. The test browser is signed out, with no switches or theme saved.

---
## 11 December 2026 — Version 1.17.3: A Clearer Bar Track in the Classic Theme

### What Was Done
- The owner found the classic theme's bars on Log (Today by category) and Summary hard to read in light and dark, and asked for the mid grey given to the Daily Budget Alerts bar in 1.17.2. The unfilled part used `--soft` (#f4f4f5 on white, #27272a on #18181b); an opened Summary category's track used `--line`, which in dark is the same #27272a as the opened box, so it vanished.
- Recommended one track colour for every classic bar, with the loading placeholders kept pale and the themes unchanged. Mockups in `design/classic-track-mockups.html` (today's bars beside the mid grey, Log and Summary, light and dark, with an opened category); the owner chose the proposal.
- **Code:** `web/app/globals.css` gains the token `--track` (#c8c8c8 light, #555558 in both dark rules); `.track` and `.cat.open .track` use it; the toast's own `--alert-track` from 1.17.2 goes, as the toast now uses the shared token. `components/loading.tsx` marks the placeholder bars `track sk-track`, which keep `--soft`.
- **Documents:** Specification 0.94 (Sections 4.1, 4.9, 4.14), Architecture 0.81 (new decision 55), Test Plan 1.79 (new M-57). Version 1.17.3, with a CHANGELOG entry.
- **Public pages (owner-led, shown before committing):** the Application Screens drawings and the user guide's pictures draw the classic tracks with a new `--m-track` (the same greys), for opened categories too; drawing 9.7's own toast-track rules go, as it now uses the shared grey. The Expense Flow page's version is now 1.17.3. All 14 guide pictures are still identical to their drawings.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with two `[TEST]` expenses today in Food & Dining and Transport: in light, Log's Today by category tracks measured #c8c8c8; on Summary every track, including the opened category's, #c8c8c8 on the #f4f4f5 box, with the pace marker's ring unchanged. In dark, all tracks #555558, the opened one on the #27272a box.
- A placeholder bar (`track sk-track`) measured `--soft` (#27272a in dark). A toast's track measured #c8c8c8 in light and #555558 in dark. With Glossy, Glass or Mono on, the tracks measured each theme's own (Glossy's gradient, Glass rgba(255,255,255,.1) in dark, Mono #262626), the same for the placeholder and the toast.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.17.3; that in light and dark the unfilled part of the bars on Log and Summary is a clear grey, including inside an opened Summary category; and that with Glossy, Glass or Mono on, the bars look as before.

### Clean-up
- Deleted the 2 `[TEST]` expenses (none remain); the demo account was signed out and removed from the allow-list; the test browser has no theme or switches saved.

---
## 11 December 2026 — Version 1.18.0: Bars That Fill Up

### What Was Done
- The owner asked for Today by category's bars on Log, and the Daily Budget Alerts toast's bar, to show themselves filling up, but only within today's budget and when crossing into "Daily budget exceeded". Recommended: play it only when the bar's figures go up while it's on screen (not on opening the app); a crossing bar fills to the end in the usual colour, then turns amber, with the note fading in; the toast's bar (and ring) fill just after it slides in; nothing with Reduce Motion; the same in every theme; no switch, a minor version.
- Mockups in `design/bar-fill-animation-mockups.html`: three saves (within, crossing, already over), each with the toast over the Log card, with Play buttons and light and dark. The owner chose the proposal.
- **Code:** `components/screens/log.tsx`: `TodayBar` remembers the row it last drew and, when the change is from within today's budget to a longer bar or to exceeded, plays the animation on the drawn element before paint (`playGrow`): old length and colour, then the `grow` class and the new length; a crossing bar takes its amber class after 0.6 s and the row's note gets `after-fill`; `grow` is taken off once finished. Optional `from` and `delay` props let the toast start from the row before the change. `lib/budget-alerts.ts`: `Alert` gains `before`. `components/budget-alerts.tsx`: the toast passes `from` and a 400 ms delay, and the ring fills from the old share. `app/globals.css`: `.fill.grow`, `.day-note.after-fill`, the ring's transition, and Reduce Motion turning them off.
- **Found while testing, and fixed:** after a bar grew, it kept `grow`, so a later shorter bar would also have animated; `grow` is now removed once the animation finishes.
- **Documents:** Specification 0.95 (Sections 4.9, 4.14), Architecture 0.82 (new decision 56), Test Plan 1.80 (new M-58 and U-12). Version 1.18.0, with a CHANGELOG entry. The Expense Flow page's version is now 1.18.0. The Application Screens drawings and the guide's pictures are still pictures, so they don't change.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with Daily Budget Alerts on and one `[TEST]` expense in Transport (today's budget $9.52), edited in the app, sampling the fill's width every 50 to 60 ms:
  - $2 → $5 (within): the Log bar grew 92 → 230 px over about 0.6 s; no toast (below 75%).
  - $5 → $8 (nearing): the Log bar grew 231 → 370 px; the toast's bar held at its old length until it had slid in, then grew 189 → 303 px, and its ring with it.
  - $8 → $12 (crossing): the Log bar filled to the end in the usual colour, then turned amber, and "Daily budget exceeded" faded in (opacity 0 → 1); the toast's bar did the same just after.
  - $12 → $14 (already over): nothing moved. $14 → $3 and $5 → $4 (shorter): drawn at once. Reopening the app: no animation, and no `grow` left on the bar.
  - With Reduce Motion (simulated): $4 → $6.50 was drawn at once. With Mono on, the bar grew and ended at the right length, without `grow`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.18.0; that a save within today's budget makes the bar grow; that a save crossing it fills the bar, turns it amber and fades in "Daily budget exceeded"; that with Daily Budget Alerts on the toast's bar fills just after it appears; and that a bar already over doesn't move.

### Clean-up
- Deleted the `[TEST]` expense (none remain); the demo account was signed out and removed from the allow-list; the test browser has no theme, Appearance or switches saved.

---
## 11 December 2026 — Version 1.18.1: A Category's First Expense of the Day Fills Too

### What Was Done
- The owner asked for the 1.18.0 animation to cover a category's first log of the day, filling from the starting position. In 1.18.0 a new row had nothing to grow from, so it appeared at its length. Recommended: a row that's new to a Log screen that has already drawn today's rows fills from empty, by the same rules (within, or to the end then amber); rows there when the screen opens still just appear; the toast fills from empty too. A patch version.
- Mockup: scenario 4 added to `design/bar-fill-animation-mockups.html` (a first Food & Dining expense, its row appearing above Transport with an empty bar, and the toast); scenarios 1 to 3 marked as built in 1.18.0. The owner chose the proposal.
- **Code:** `components/screens/log.tsx`: the Log screen keeps `drawn`, the categories it last drew a row for, set in a layout effect after each drawing once this month's expenses have arrived (null before). A `TodayBar` drawn for the first time whose category isn't in `drawn` starts from `emptyRow` (nothing spent, within budget); its layout effect runs before the screen's, so `drawn` still holds the rows from before the change. `components/budget-alerts.tsx`: the toast starts from `emptyRow` when there was no row before the change, for its bar and ring.
- **Documents:** Specification 0.96 (Sections 4.9, 4.14), Architecture 0.83 (an update note in decision 56), Test Plan 1.81 (M-58 step h, U-12 step c). Version 1.18.1, with a CHANGELOG entry. The Expense Flow page's version is now 1.18.1.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with Daily Budget Alerts on and one `[TEST]` expense, edited in the app, sampling every 60 ms:
  - Opening the Log screen with a Transport row: drawn at once (no `grow`).
  - Moving it to Food & Dining at $20 (today's budget $23.81), Food & Dining's first expense of the day: the new row's bar grew 0 → 370 px; the toast's bar (0 → 302 px) and ring filled from empty just after it slid in.
  - Deleting it (Today by category disappeared) and tapping Undo, as the day's first expense: Today by category reappeared and the bar filled from empty.
  - Moving it to Groceries at $40, over today's budget in one go: the new bar filled to the end in the usual colour, then turned amber, and "Daily budget exceeded" faded in; the toast's bar did the same.
  - Reopening the app: the Groceries bar drawn at once, full amber.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their iPad and phone that a category's first expense of the day makes its new row appear with an empty bar that fills up (or fills and turns amber when over today's budget); that with Daily Budget Alerts on, the toast for it fills from empty; and that bars already there when the app opens don't move.

### Clean-up
- Deleted the `[TEST]` expense (none remain); the demo account was signed out and removed from the allow-list; the test browser has no theme, Appearance or switches saved.

---
## 11 December 2026 — Version 1.18.2: Crossing the Monthly Budget Fills, Then Turns Red

### What Was Done
- The owner asked for an animation when a save takes a category over its monthly budget from below it: the bar filling up, then turning red. From amber to red (already over today's budget) there should be none. Recommended: from within today's budget, fill to the end in the usual colour, then red, with "Monthly budget exceeded" fading in; a first expense of the day doing it in one go fills from empty; from "Monthly budget used" (already full) it turns red at once, like amber to red; the toast the same. A patch version.
- Mockup: scenarios 5 (within today's budget, then over the month) and 6 (amber to red, no animation) added to `design/bar-fill-animation-mockups.html`; scenario 4 marked as built in 1.18.1. A small fault in the mockup's script (scenario 6 has no "left" amounts) was fixed while checking. The owner chose the proposal.
- **Code:** `components/screens/log.tsx`: `grows` also accepts a change from within today's budget to `over`; `playGrow` treats it as a crossing, giving the red class once full and fading in the row's `.day-note.over`. From `warn` or `used` to `over` is still drawn at once.
- **Documents:** Specification 0.97 (Sections 4.9, 4.14), Architecture 0.84 (an update note in decision 56), Test Plan 1.82 (M-58 steps i and j, U-12 step d). Version 1.18.2, with a CHANGELOG entry. The Expense Flow page's version is now 1.18.2.

### Checks
- On the demo account (confirmed with `/api/auth/session`), with Daily Budget Alerts on, a `[TEST]` Transport expense of $190 on 1 December (so $10 of the $200 budget left, today's budget $0.48) and a `[TEST]` expense of $0.40 today, edited in the app, sampling every 60 ms:
  - $0.40 → $15 (within today's budget to over the month): the bar filled to the end in the usual colour, then turned red, and "Monthly budget exceeded" faded in (opacity 0 → 1); the toast "Transport is over this month's budget" filled its bar, then turned red, just after it slid in.
  - $15 → $0.40 (shorter): drawn at once. $0.40 → $5 (crossing today's budget): filled, then amber, as in 1.18.0.
  - $5 → $15 (amber to red): drawn at once, red, with the note already shown; the toast's bar full and red from the start.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.18.2; that a save taking a category from within today's budget to over its monthly budget fills the bar, turns it red and fades in "Monthly budget exceeded", with the toast doing the same; and that from amber to red the bar just turns red, with no animation.

### Clean-up
- Deleted the 2 `[TEST]` expenses (none remain); the demo account was signed out and removed from the allow-list; the test browser has no theme, Appearance or switches saved.

---
## 11 December 2026 — Version 1.18.3: Review Card Button Spacing

### What Was Done
- The owner found **Save expense** and **Discard** on the review card too close together (Glass, dark, in their screenshot) and suggested the delete confirmation as the reference. The review card stacked them 4 px apart (`.actions.stacked`); a confirmation uses 8 px (`.confirm-actions`). Where Discard is a capsule (Glass, Glossy) the two nearly touched. Recommended the confirmation's 8 px in every theme, keeping the 14 px above the buttons; the Edit expense card (side by side, already 8 px) unchanged. A patch version.
- Mockups in `design/review-buttons-spacing-mockups.html`: today's 4 px beside 8 px, with the confirmation alongside, in Glass (dark), Glossy, Mono and classic. The owner chose the proposal.
- **Code:** `web/app/globals.css`: `.actions.stacked` gap 4 px → 8 px. No theme sets its own gap there.
- **Documents:** Specification 0.98 (step 5), Test Plan 1.83 (new M-59). Version 1.18.3, with a CHANGELOG entry. The Expense Flow page's version is now 1.18.3. The Architecture describes nothing that changed. The Application Screens drawing 2.4 and its guide copy draw Discard as plain text, as in the classic theme, at a smaller scale, so they stay as they are.

### Checks
- On the demo account (confirmed with `/api/auth/session`), one Parse of "[TEST] coffee $3" opened the review card; the gap between the two buttons measured 8 px with no theme, Glossy, Glass and Mono, the same as the confirmation. The card was then discarded, so nothing was saved (no `[TEST]` rows in the local database).
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their iPad and phone that Settings shows version 1.18.3, and that after Parse **Save expense** and **Discard** sit as far apart as the buttons in the delete confirmation, in Glass and Glossy too.

### Clean-up
- The text box was cleared, the demo account was signed out and removed from the allow-list, and the test browser has no theme, Appearance or switches saved. Nothing to delete, as nothing was saved.

---
## 11 December 2026 — Test Plan: M-59 Removed

### What Was Done
- The owner asked whether M-59 (the review card's button spacing, added with 1.18.3) is functionally significant to a human tester. It isn't: 4 against 8 px can't be judged reliably by eye, and it changes nothing a tester can do; C-07 already checks that both buttons are there and work. Removed M-59; the 8 px stays recorded in Specification step 5 and beside the rule in `web/app/globals.css`.
- M-54 (Glossy buttons) named the review card's second button **Cancel**; after Parse it is **Discard**. Corrected.
- Test Plan 1.84. The 1.83 row and the 1.18.3 entry above are left as written.
- **Found while doing this:** the Specification, Architecture and Test Plan still showed "Last Reviewed: 10 December 2026", though each was changed on 11 December (from 1.17.3 on). All three now say 11 December 2026; a header date only, so the Specification and Architecture versions don't change.
- **Audit for testers, pass 1** (asked for by the owner: are the plan's language and instructions useful to a human tester, given that exact values still come down to judgement). Folded into Test Plan 1.84:
  - Section 2 names three window sizes (phone width, tablet width, wide window) and a **[Developer]** mark for checks that need developer tools, server output, the database or a command line: A-11, B-17, B-20, D-08, O-05, T-11, S-09 and Section P.
  - Pixel widths in checks replaced by those sizes. M-05 and U-10 describe the layout instead of measuring it.
  - Switch counts no longer quote a total. "1 of 5 on" in M-37 and M-39 had gone stale with six switches.
  - M-54, M-55, M-57, U-11 and U-12 no longer compare with an earlier release. Comparisons within a test (C-02, E-03, T-13 and the like) stay, as they make sense on their own.
  - M-56 removed: it checked the 1.16.8 behind-the-scenes change, and other checks already cover what it saw.
  - "Normal look" and "usual look" are now the classic theme.
  - Previewed for the owner in `design/test-plan-audit-pass1-preview.html` before committing.
- Pass 2 (rewriting the look checks around the drawings, splitting the longest checks and grouping Section M by theme) is still to come.
- Documents only, so the app version doesn't change.

---
## 11 December 2026 — Test Plan: Audit for Testers, Pass 2

### What Was Done
- Test Plan 1.85. Section M is now grouped by subject: layout in every look, loading, budget bars, then Glossy, Glass and Mono. The IDs are kept, so earlier entries still point to the right checks. A note at its top explains how to judge a look: compare it with the drawing on Application Screens. It passes if it clearly has that look, reads easily, and nothing is cut off or missing; small differences in shade, size or spacing don't fail it.
- The look checks (M-19, M-22–M-25, M-27, M-31, M-35, M-37, M-40, M-41, M-45, M-47, M-51 and M-52) now describe what a tester can judge, pointing to drawings 9.4–9.6, instead of listing design detail. M-25, M-35 and M-45 no longer ask for screenshots from before each theme. M-54 is folded into M-23 (buttons), and M-55 into M-22 (bars).
- The long checks are split: M-58 into M-58 (within today's budget), M-60 (first expense of the day), M-61 (the monthly budget) and M-62 (Reduce Motion and themes); U-12 into U-12 and U-13 (the monthly budget); S-12's phone part into S-14; C-17's review-sheet part into C-18. B-19 is marked **[Developer]**.
- Previewed for the owner in `design/test-plan-audit-pass2-preview.html`, which is not committed. Documents only, so the app version doesn't change.

---
## 11 December 2026 — Specification: Accuracy and Structure Review

### What Was Done
- The owner asked whether the Specification needs an audit like the Test Plan's. Unlike the Test Plan, it's the place for exact values, so detail stays; the review looked at accuracy and structure instead. Specification 0.99:
  - **Accuracy:** the title and Purpose now cover the whole app, not just logging an expense, and say how the Specification relates to the Architecture and the Test Plan. Section 8 listed budget alerts as out of scope, which contradicted Section 4.14 (Daily Budget Alerts) and the daily budgets in 4.9; now corrected. Section 9 pointed to redrawing the July 2026 diagrams and building a backlog; it now points to the Expense Flow page, Application Screens and the Project Plan's feature breakdown, and notes the Entity Relationship Diagram hasn't been redrawn. The open questions (multi-item entries, low-confidence parsing, `was_edited` detail) are still open: the parser handles neither of the first two.
  - **Structure:** steps 5 and 8 of Section 4 had grown to about 2,000 and 4,600 characters. Their content now sits in new Sections 4.15 (the review card), 4.16 (History and Summary) and 4.17 (empty screens, loading and fixed tops), with short lead-ins; the steps keep a sentence each and point there. Six references to "step 5" or "step 8" are updated. The sections are added after 4.14 so existing section numbers stay the same.
  - **Wording:** "normal look" and "usual look" are now the classic theme.
- Previewed for the owner in `design/spec-review-preview.html`, which is not committed. Documents only, so the app version doesn't change.

---
## 11 December 2026 — Architecture: Accuracy Review

### What Was Done
- The owner asked for the same accuracy check on the Architecture. Architecture 0.85:
  - The title and Purpose covered only the first version ("Web App v1", Phase 2, which the Project Plan marks complete); they now cover every release.
  - The overview drawing showed only "Phone (PWA, Safari)"; it now shows phone, tablet or computer, as a home-screen app or in a browser. Its five database tables match `web/db/schema.sql`.
  - Decision 4 said Intelligent Merchant Selection sends the current month's merchant names; a dated update now says last month's are sent too since 1.5.6, as decision 40 records. Added as an update rather than a rewrite, in keeping with the decision record.
  - Section 5 said budget alerts were still to come; it now says daily budgets (decision 46) and the experimental Daily Budget Alerts (decision 54) were delivered early. The experiments tidy-up item said it wasn't needed "with one feature"; it now says there are six and that `useExperiment` still accepts any id, so the tidy-up is due for a decision.
  - "Normal look" (7 times, decisions 47–52) is now the classic theme.
- Left alone: the long decisions (up to about 5,500 characters), since their dated updates keep the reasons traceable. Still open and accurate: the `sslmode` change (the owner's, in Vercel), the "ntuc health dental" merchant mix-up, and the parse-speed decision waiting on timings.
- Previewed for the owner in `design/arch-review-preview.html`, which is not committed. Documents only, so the app version doesn't change.

---
## 11 December 2026 — Project Charter and Project Plan: Accuracy Review

### What Was Done
- The owner asked whether the Charter and Project Plan need the same check. Both were largely accurate, being higher-level; a small pass fixed the gaps:
  - **Project Charter 0.17:** Phase 3 notes daily budgets on the Log screen and the experimental Daily Budget Alerts, delivered early. The data model now points to Specification Section 5 for the full schema, instead of "project repo / design doc".
  - **Project Plan 0.17:** Budget Tracking includes Daily Budget Alerts. A new Experimental features line names all six switches (Intelligent Merchant Selection, Loading Screen, Daily Budget Alerts, and the Glossy, Glass and Mono themes). Phase 3 notes the same early deliveries as the Charter. The privacy risk now includes the merchant names sent by Intelligent Merchant Selection, matching the Charter.
- Raised with the owner, not acted on: both documents set a success criterion of manual correction in under 10% of parses, which has never been measured. The `was_edited` flag on each expense would give the figure, but only through a read-only count over the owner's real expenses, so only if asked.
- Previewed for the owner in `design/charter-plan-preview.html`, which is not committed. Documents only, so the app version doesn't change.

---
## 11 December 2026 — Document Integrity Check After the Document Reviews

### What Was Checked
- Changes since the last check (commit bf6a1c9): versions 1.17.0–1.18.3 and today's reviews of the Test Plan (1.84, 1.85), Specification (0.99), Architecture (0.85), Project Charter (0.17) and Project Plan (0.17).
- Version headers against the last Version History row, all five matching and dated 11 December 2026, rows in order with none repeated.
- `web/package.json`, the newest CHANGELOG entry and the tag v1.18.3, locally and on GitHub, agreed; 1.17.0–1.18.3 each have a CHANGELOG entry, a tag, a worklog entry and a Confirmed line.
- References: every test ID the Test Plan mentions exists, with none used twice among its 278 checks (the second "A-01" is the Results Record template); every "Section 4.x" reference in the Specification, Architecture and Test Plan exists, including the new 4.15–4.17; decisions 1–56 have no gaps or repeats, and every decision cited in the five documents exists.
- No "normal look", "usual look", stale switch count or removed check number left in any document, README or public page.
- All 14 guide pictures are identical to their Application Screens drawings; the public pages follow the content rules; the Expense Flow shows 1.18.3; the four live Pages matched the repository; `WORKLOG.md` is dated.

### Findings and Fixes (applied at the owner's request)
1. `CLAUDE.md`, step 3 of the routine: the Test Plan guidance now adds today's principles. Add a check only for what a tester can see or do and judge; exact design values go in the Specification; for a look, say what to judge and which drawing to compare with; use the Test Plan's named window sizes and marks instead of pixel widths.
2. `README.md`: the Specification's description now matches its new Purpose ("logging an expense, every screen and feature, the spending pace rules and the data model"), instead of naming only the "Log an Expense" flow.
- Documents only, so the app version doesn't change.

---

## 11 December 2026 — Specification 1.00–1.03 and a Document Integrity Check

### Specification Edits (1.00–1.02)
- 1.00: the owner rewrote the openings of the experimental features' sections (4.10 to 4.14) in plainer words. Each now says the feature is off by default and takes effect only on that device and browser, then what it does. The switches' Settings descriptions stay listed in Section 4.7.
- 1.01: Daily Budget Alerts' "Every time" rule split into three plainer bullets: an alert after each save into a category that's nearing or over, only the most important alert, and no alert when the month's budget is spent exactly.
- 1.02: the owner's plainer bullet labels and tap wording in 4.14, with two fixes: tapping anywhere except × goes to the row, and the screen scrolls until the row is in view.

### What Was Checked
- Changes since the last check (commit b0bb01a): the Specification only, 0.99 to 1.02.
- Version headers against the last Version History row in all five documents: matching, in order, none repeated. `web/package.json`, the newest CHANGELOG entry and the tag v1.18.3 agree, locally and on GitHub.
- Wording removed from the Specification isn't referred to by any other document. The switch descriptions are still in 4.7, Mono's colours in its table and Glass's backdrop in its table.
- The guide and Application Screens are unchanged since the last check, so the 14 guide pictures still match their drawings. The four live Pages match the repository; the Expense Flow shows 1.18.3. The README's description of the Specification is still accurate.

### Findings and Fixes (applied at the owner's request)
1. The new openings of 4.11 to 4.13 had dropped "Only the look changes", which the Test Plan relies on (M-23), and 4.10 had dropped "With it off, nothing changes". Each now says so in one sentence after "With … turned on" (Specification 1.03).
2. This worklog's "Last updated" line now reads 11 December 2026.
3. The Specification edits 1.00–1.02 are recorded above.
- Documents only, so the app version doesn't change.

---

## 11 December 2026 — Version 1.18.4: Documents-Only Pushes Skipped Again on Vercel

### What Was Found
- Asked whether a deploy had failed recently, the commit checks on GitHub showed Vercel's deploys failing for the last three pushes (`7cdf8a7`, `3b0b4f5`, `0ee85c9`), all documents only. The pushes before them were skipped by the ignored build step as intended. Production stayed on 1.18.3 (`819c3ac`), the last successful deploy, and kept responding.
- Cause: Vercel copies only the latest 10 commits. The ignored build step (Architecture decision 42) compares `web/` with the last successful deploy; `7cdf8a7` was the 10th commit after 1.18.3, so 1.18.3 was no longer in the copy, `git diff` stopped with an error (exit 128) instead of answering "skip" (0) or "build" (1), and the deploy failed. `74ea449`, the 9th, was still skipped. Reproduced on a 10-commit copy of the repository. The Vercel logs weren't read (the Vercel CLI wasn't allowed in the session); the owner can confirm with `npx vercel inspect dpl_3S1tUmBN5jTnXL5p13LjR59tqJ51 --logs`.
- Without a fix, the next app release would have failed in the same way.

### What Was Done
- `web/vercel.json`: the ignored build step first fetches the full history (`git fetch -q --unshallow`), then, if the last deploy's commit still isn't there, answers "build" (`exit 1`); otherwise it compares as before.
- Version 1.18.4 (a fix under `web/`, so this push builds and redeploys the unchanged app). Architecture 0.86 (decision 42 update), Test Plan 1.86 (S-11 also covers a push more than 10 commits after the last app change), the Expense Flow's version and the CHANGELOG.

### Checks
- On a 10-commit copy: the old step exits 128 for a documents-only push. The new step: documents-only push with 1.18.3 out of reach, 0 (skip); app changed since the given deploy, 1 (build); history that can't be fetched, 1 (build); no previous deploy given, 0; full repository, 0.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- After the push: Vercel built and deployed 1.18.4 (`bb855f7`), its first successful deploy since 1.18.3; the next documents-only push should show as skipped (S-11).
- **Confirmed (11 December 2026):** after the deploy, the owner checked on their phone that Settings shows version 1.18.4 with today's "Last updated", and that logging, editing and deleting a `[TEST]` expense work as before.

---

## 12 December 2026 — Version 1.19.0: the Redmond Theme (Experimental)

### What Was Done
- The owner asked for mockups of the app in a Windows 98 style (`design/classic-desktop-theme-mockups.html`, committed and pushed as `26edf2f`), then asked for it as an experimental theme. Seven points were settled with the owner first: the name (first "Classic Desktop Theme", then **Redmond Theme**) ("Show the app in a late-1990s desktop style."); it follows Appearance (grey in light, the period's high-contrast black in dark); "Saved" and History's result count stay where they are (no status bar); the title bar is made from each screen's heading; History gets no column headers; the sign-in screen keeps its usual look; and Verdana stands in on phones, which lack Tahoma.
- `web/app/redmond.css`, whose rules apply only under `:root[data-redmond]`, an entry in `web/lib/themes.ts` (id `redmond-theme`, attribute `redmond`, no fixed status-bar colour) and its import in `web/app/layout.tsx`. No screen's code changed. A 16-pixel ship icon for the title bar, `web/public/hercules-ship-16.png`, cut from `design/logo-ship-source.webp` with the near-white made clear.
- With Daily Budget Alerts on, the alert is a pale yellow balloon tip with a tail, above the tab bar, rising rather than dropping in from the top.
- Specification 1.04 (new Section 4.18; Sections 4.7, 4.11 to 4.14), Architecture 0.87 (decision 57; the experiments tidy-up item counts seven), Test Plan 1.87 (M-63 to M-71; U-09), Application Screens (new drawing 9.8, and the switch on drawing 9.1), the Expense Flow's version, `CLAUDE.md` (the theme's files) and the CHANGELOG.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses and four test budgets: every tab, Categories & budgets, Currency and Experimental features, on a phone-sized screen in light and dark, and Summary in a 1,280-pixel window; the edit card, **Delete this expense?**, an opened category's chart, and the Daily Budget Alerts balloon after editing a `[TEST]` expense. Switching Mono on turned this theme off, and switching this theme back on turned Mono off.
- **Switch-off look unchanged:** with the switch off, a fingerprint of every element's computed style (including `::before` and `::after`) on Log, History, Summary and Settings, in light and dark, on a 375-pixel screen, was identical with the new code and with it set aside (`git stash`), eight of eight.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out (`/api/auth/session` empty) with its switches cleared, and `npm run allow -- remove demo@example.com` run.
- After the rename to Redmond Theme: every rule in `web/app/redmond.css` checked to start with `html:root[data-redmond]`, the switch shown as **Redmond Theme** and the look applied on the local app, and `npx tsc --noEmit`, `npx eslint .` and `npm run build` passed again.

### Assumptions and Notes
- The theme was built under the working name "Classic Desktop Theme", then renamed **Redmond Theme** by the owner before release, to keep it apart from "the classic theme", the documents' name for the app's own look (Specification 0.99). Its id, attribute and stylesheet follow the new name (`redmond-theme`, `data-redmond`, `web/app/redmond.css`); the mockup page keeps its file name.
- The mockup's status bar, column headers, × buttons on the dialogs and Welcome window on the sign-in screen weren't built, as agreed; the mockup page notes this.

---

## 12 December 2026 — Version 1.19.1: Redmond Theme's Taskbar on Wide Screens

### What Was Found
- After the 1.19.0 release, the owner sent a screenshot from a computer's browser: the taskbar stopped short of the window's bottom and sides, leaving gaps of the teal desktop below and beside it, and its buttons started at the app's left edge instead of being centred.
- Cause: the taskbar was stretched from the app's centred column out to the window's edges with a sum of the window's width (`100vw`) and the column's. On a computer whose browser keeps room for a scroll bar (`scrollbar-gutter: stable`, in `globals.css`), `100vw` and the page's width differ, so the sum came out wrong; and the bar stayed part of the page's flow, not the window's bottom edge.

### What Was Done
- `web/app/redmond.css`, wide screens only: the taskbar is fixed to the bottom of the window, from its left edge to its right, with the buttons centred; the app window leaves 44 pixels at its bottom so nothing is hidden behind it. The strip kept for a scroll bar can't be covered by any element, so its bottom 40 pixels are painted as the taskbar on the page's own background. Phones are unchanged.
- Version 1.19.1. Specification 1.05 (Section 4.18, tablets and computers), Test Plan 1.88 (M-70), the Expense Flow's version and the CHANGELOG.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses, the theme on, in a 1,280 by 800 window: the taskbar's bottom at 800 (the window's bottom), its left at 0, running into the scroll-bar strip at the right, and the buttons centred (their middle at 632.5, the middle of the page's 1,265 pixels); at the end of History, the last item ends at 707.5, above the taskbar's top at 760. Cards and confirmations still open above it (their layers are 10 and 20, the taskbar's 5).
- The same in **Dark** (black desktop, black taskbar). While the app is loading, no taskbar band is drawn.
- Every rule in `web/app/redmond.css` still starts with `html:root[data-redmond]`, so the look with the switch off is unchanged (the 1.19.0 proof stands).
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.

---

## 12 December 2026 — Version 1.19.2: Redmond Theme's Window Keeps Its Place When Scrolling

### What Was Found
- The owner noticed on a computer that scrolling History, the only page long enough to scroll there, took the whole window up to the top edge of the screen, losing the band of desktop above it, so it no longer looked like a window. Cause: the page scrolls as a whole and the title bar, kept in view at the very top (`top: 0`), followed it.

### What Was Done
- `web/app/redmond.css`, wide screens only: a 16-pixel band of desktop is fixed across the top of the screen, hiding what scrolls under it, and the title bar stays in view just below it (`top: 16px`), drawing the window's top and side edges itself, since the window's own top edge scrolls away. Unscrolled, the page is laid out exactly as before. Only the look changed: History, Summary and Settings still scroll the whole page, as without the theme.
- Version 1.19.2. Specification 1.06 (Section 4.18), Test Plan 1.89 (M-70), the Expense Flow's version and the CHANGELOG.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses, the theme on, in a 1,024 by 600 window: at the end of History (scrolled 321 pixels), the title bar's top stays at 16, under the desktop band, the same as unscrolled. Unscrolled, the window, the section at the top and the title bar line up as in 1.19.1 (16 from the top; the title bar 3 pixels in from the window's edge).
- Every rule in `web/app/redmond.css` still starts with `html:root[data-redmond]`, so the look with the switch off is unchanged.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.

---

## 12 December 2026 — Version 1.19.3: Redmond Theme's Taskbar as Wide as the Window

### What Was Done
- After 1.19.1, the owner viewed the app as a full-screen web app on a laptop and decided that desktop showing to the left and right of the taskbar would suit wider screens better than a bar from edge to edge. In the same screenshot (Firefox), the strip kept for a scroll bar at the right showed white below the taskbar, so the painted band from 1.19.1 hadn't worked in that browser.
- `web/app/redmond.css`, wide screens only: the taskbar stays fixed and flush along the bottom of the screen but is as wide as the app window (820, 920 or 1,000 pixels, as the window is), centred under it, with the window's side edges carried down its ends. The band painted into the scroll-bar strip (1.19.1) is removed; the page's background is plain desktop again. Phones are unchanged.
- Version 1.19.3. Specification 1.07 (Section 4.18), Test Plan 1.90 (M-70), the Expense Flow's version and the CHANGELOG.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses and the theme on: the taskbar's left and right matched the window's at 1,280 pixels wide (132.5 to 1,132.5), 1,024 (44.5 to 964.5) and 800 (0 to 785, where the window fills the page), with its bottom at the screen's bottom each time.
- Every rule in `web/app/redmond.css` still starts with `html:root[data-redmond]`, so the look with the switch off is unchanged.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked on their MacBook that the Redmond Theme's taskbar lines up with the app window.

---

## 12 December 2026 — Version 1.19.4: Redmond Theme's Expense Card Boxes Line Up

### What Was Found
- The owner sent a screenshot of the expense card with the Date box longer than the others. Cause: each box fills the row from the end of its label, and "Date" is the shortest label. Without the theme this doesn't show, as the fields have no box. The Category box also had the browser's own rounded corners.

### What Was Done
- `web/app/redmond.css`: one label width (78 pixels) on the expense card, and square corners on every card field. The width fits the longest label, "Merchant", in Verdana (70 pixels), the phones' font.
- The category card keeps its boxes as they were. Lining them up was tried and dropped: the long "Monthly budget (SGD)" label would leave the Name box 139 pixels on a phone instead of 273, too short for names such as "Professional Development".
- Version 1.19.4. Specification 1.08 (Section 4.18), Test Plan 1.91 (M-68), the Expense Flow's version and the CHANGELOG.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses and the theme on: the four boxes start at the same place and are the same length on a 375-pixel screen (233 pixels, in light and dark) and in a 1,280-pixel window (338 pixels). The Date box is still 2 pixels taller than the others, as before.
- The only new rule starts with `html:root[data-redmond]`, so the look with the switch off is unchanged.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked that the Redmond Theme's expense card boxes line up.

---

## 12 December 2026 — Version 1.19.5: the Date at the Right in Safari on a Mac

### What Was Found
- The owner sent a screenshot of the edit sheet on a computer, with the date at the left of its row, though it sits at the right on their iPhone. A test page with the app's own rules showed it at the right in Chrome and Firefox and at the left only in the Mac's Safari engine. Safari ignores `text-align` on date boxes; the rule added in 1.3.1 (`::-webkit-date-and-time-value`) works only on iPhone, as Safari on a Mac builds its date box differently. It wasn't caused by the Redmond Theme.

### What Was Done
- The owner chose the fix from a mockup (`design/mac-date-alignment-mockups.html`). `web/app/globals.css`: with a mouse or trackpad (`hover: hover` and `pointer: fine`), the date box is only as wide as the date and is pushed to the right. Trade-off, as shown on the mockup: the empty space beside the date no longer opens the date picker; the date and its calendar still do. Phones keep the full-width box.
- `web/app/redmond.css`: the Redmond Theme keeps its full-length Date box.
- Two other ways were tried on the test page and made no difference in Safari: aligning the date's inner part (`::-webkit-datetime-edit`) with `text-align` or with flex.
- Version 1.19.5. Specification 1.09 (Section 4.15), Architecture 0.88 (decision 38), Test Plan 1.92 (new C-19), the Expense Flow's version and the CHANGELOG.

### Checks
- The local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses, run in the Mac's Safari engine (WebKit, in a small test program rather than Safari itself): on the edit sheet, the date's box ends level with Merchant's in the normal look (light and dark) and in the Glass, Glossy and Mono themes; with the Redmond Theme it is the same length as Merchant's.
- In the built-in browser (Chromium): the same in a 1,280-pixel window, and on a phone-sized touch screen the date box still fills its row.
- Not checked: opening the date picker by clicking in Safari, and the review sheet after Parse, which uses the same card.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the test browser signed out with its switches cleared, `npm run allow -- remove demo@example.com` run, and the test program deleted.
- **Confirmed (12 December 2026):** after the deploy, the owner checked on their MacBook and iPhone that the date is right-aligned. They later confirmed that the date picker opens.

---

## 12 December 2026 — Version 1.19.6: One Calendar Beside the Date in Firefox

### What Was Found
- The owner asked why the date on the edit sheet showed two calendars in Firefox. One is the app's (since 1.3.1); the other is Firefox's own, built into its date box. The app hides the browser's calendar with a rule that Firefox ignores, and Firefox has no equivalent. It shows with the rules from before 1.19.5 too. Both had been visible in the test page for 1.19.5 and weren't raised then.

### What Was Done
- The owner chose hiding Firefox's calendar over hiding the app's. `web/app/globals.css`: in Firefox on a computer only (`@supports (-moz-appearance: none)`, with a mouse or trackpad), the last 22 pixels of the date box are clipped off, and the box is moved 26 pixels right so the date lines up with the other values. The sizes come from measuring Firefox 162.
- `web/app/redmond.css`: with the Redmond Theme, clipping would cut off the end of the white box, so there Firefox's calendar stays, inside the box, and the app's is hidden with its space kept.
- Version 1.19.6. Specification 1.10 (Sections 4.15 and 4.18), Architecture 0.89 (decision 38), Test Plan 1.93 (C-19), the Expense Flow's version and the CHANGELOG.

### Checks
- The local app in Firefox 162 (run without a window, with a temporary profile), signed in as the demo account (confirmed with `/api/auth/session`), with a `[TEST]` expense's edit sheet open: one calendar, and the date lined up with the other values, in the normal look (light and dark), Glass (dark), Glossy and Mono, and in a 600-pixel window, where the text is larger. With the Redmond Theme, the Date box is the same length as Merchant's, with one calendar inside it. The date and the app's calendar are each still what a click there lands on.
- Chrome's engine and the Mac's Safari engine both report that they don't know `-moz-appearance`, so they skip the new rules.
- Not checked: the date picker opening from a click in Firefox, the Redmond Theme in dark, and the review sheet after Parse, which uses the same card.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed, with the Firefox-only rules present in the built stylesheet.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the temporary Firefox profile and test scripts deleted, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked in Firefox that the date shows one calendar and that the date picker opens.

---

## 12 December 2026 — Version 1.19.7: Redmond Theme's Calendar Outside the Box in Firefox

### What Was Done
- The owner asked for the Redmond Theme's calendar to be outside the Date box in Firefox, as in the other themes. 1.19.6 had left Firefox's own calendar inside the box there and hidden the app's.
- `web/app/redmond.css`, Firefox on a computer only: Firefox's calendar is clipped off as in the normal look, and the app's shows beside the box. The box runs 22 pixels past its end so that only the extra is cut off, and its right edge, lost with the clip, is drawn again.
- Version 1.19.7. Specification 1.11 (Section 4.18), Architecture 0.90 (decision 38), Test Plan 1.94 (C-19), the Expense Flow's version and the CHANGELOG.

### Checks
- The local app in Firefox 162 (run without a window, with a temporary profile), signed in as the demo account (confirmed with `/api/auth/session`), with a `[TEST]` expense's edit sheet open and the Redmond Theme on, in light and dark and in a 600-pixel window: one calendar, outside the box and in line with the pencils, and the Date box starts and ends level with Merchant's. A click on the date, the end of the box or the calendar lands on the date or the calendar. The Glass Theme (dark) is as in 1.19.6.
- The new rules start with `html:root[data-redmond]` and apply only in Firefox, so the look with the switch off and in other browsers is unchanged.
- Not checked: the date picker opening from a click in Firefox with the Redmond Theme on.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (8) deleted and the four test budgets cleared on the local database, the temporary Firefox profile and test scripts deleted, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked in Firefox that the Redmond Theme's calendar is outside the Date box and that the date picker opens.

---

## 12 December 2026 — Version 1.19.8: Choosing a Day Closes the Date Picker in Safari on a Mac

### What Was Found
- The owner asked whether the calendar beside the date can be clicked in Safari, and reported that choosing a date there doesn't close the date picker. The calendar does open the picker, on both the review and edit sheets. A test page in the Mac's Safari engine showed the same fault: Safari leaves its picker open after a day is chosen. It also showed that clicking the calendar opened the picker without putting the cursor in the date field, and the picker then stayed open even after clicking another field.

### What Was Done
- The owner agreed the fix; no mockup, as nothing looks different. `web/components/review-card.tsx`, in Safari on a Mac only: choosing a day takes the cursor out of the date field, which closes the picker, and clicking the calendar puts the cursor in the field first.
- The first idea was to keep track of whether the last change was typed, so that typing wouldn't close the picker. It wasn't needed: Safari sends its `change` event when a day is chosen, not for each key typed.
- Version 1.19.8. Specification 1.12 (Section 4.15), Architecture 0.91 (decision 38), Test Plan 1.95 (C-19), the Expense Flow's version and the CHANGELOG.

### Checks
- The local app, signed in as the demo account (confirmed with `/api/auth/session`), run in the Mac's Safari engine (WebKit, in a small test program rather than Safari itself), on both the edit sheet and the review sheet after Parse: the date and the calendar each open the picker; it stays open while moving to the next month and closes when a day is chosen, with the new date in the field; clicking Merchant closes it; typing in the date, or using the arrow keys, leaves it open, and choosing a day after that closes it.
- Known limit: choosing the day already set leaves the picker open until a click elsewhere, as Safari tells the app nothing then.
- In the built-in browser (Chromium), a change to the date leaves the cursor in the field, so the new code doesn't run there.
- Not checked: Safari itself, Firefox, and an iPhone or iPad.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Slip: the first run on the review sheet tested the edit sheet again, as the test program hadn't closed it. The output showed the wrong card title, and the test was run again on the right sheet.
- Clean-up: the `[TEST]` expense and the test's parse entry deleted from the local database, with no `[TEST]` rows left, the test browser signed out, the test programs deleted, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked in Safari on their Mac that choosing a day closes the date picker.

---

## 12 December 2026 — Version 1.19.9: Redmond Theme's Confirmation Buttons Stay on One Line

### What Was Found
- The owner sent a screenshot from their iPhone, with the Redmond Theme on: in "Discard changes?", the **Discard changes** label wrapped onto two lines in its button. iPhones don't have Tahoma, so the theme uses Verdana there, which is wider: the label needs 138 pixels, and the button had room for 130. The checks recorded for 1.19.0 used a phone-sized window on the local app and included "Delete this expense?" but not this dialog, and don't mention testing with Verdana. The other themes stack these buttons at full width, so they have room.

### What Was Done
- The owner agreed the recommended fix: less space at the sides of the two buttons (10 pixels instead of 20), and labels that never wrap, with the buttons stacking if a phone is too narrow for both. Set aside: shortening the label to "Discard" (different wording), stacking the buttons always (loses the message-box look) and smaller text (harder to read). No mockup, as the buttons keep their size and place.
- `web/app/redmond.css` only.
- Version 1.19.9. Specification 1.13 (Section 4.18), Test Plan 1.96 (new M-72), the Expense Flow's version and the CHANGELOG. Architecture not changed: no decision is affected.

### Checks
- The local app in the built-in browser (Chromium), signed in as the demo account (confirmed with `/api/auth/session`), with the Redmond Theme on and its font set to Verdana, as on an iPhone. With the old rule put back, "Discard changes" wrapped at every phone width tried, as in the screenshot, and "Delete expense" and "Retire category" did at 375 pixels and narrower. With the new rule, "Discard changes?" shows each label on one line in a 440-pixel window (light and dark) and a 320-pixel one (light).
- The label pairs of all six kinds of confirmation, put in turn into that dialog at eight widths from 320 to 440 pixels: every label on one line, inside its button, with the two buttons side by side. At 320 pixels the longer label's button is a little wider than the other. No width tried needed them to stack.
- The changed rules start with `html:root[data-redmond]`, so the look with the switch off and the other themes are unchanged.
- Not checked: an iPhone itself, and a phone narrower than 320 pixels, where the buttons would stack.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Lesson: check the Redmond Theme's text with Verdana as well as Tahoma, since phones use the wider one.
- Clean-up: the `[TEST]` expense deleted from the local database, with no `[TEST]` rows left, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.
- **Confirmed (12 December 2026):** after the deploy, the owner checked on their iPhone that the confirmation button labels stay on one line.

---

## 12 December 2026 — Document Integrity Check After 1.19.9

### What Was Found
- Covered everything since the last check: 1.18.4 and 1.19.0 to 1.19.9. The app version, CHANGELOG and tags agree; Architecture decisions and Test Plan IDs have no gaps or duplicates; the 14 guide pictures match their Application Screens drawings; and the four live pages matched the repository. Five things to fix, agreed by the owner:
  1. The version headers of the Specification, Architecture and Test Plan were behind their Version History. A slip in 1.19.8 and 1.19.9, where the history rows were added but the headers weren't changed.
  2. The Project Plan named three themes, without the Redmond Theme.
  3. The Specification's Settings example read "1 of 6 on"; there are seven switches since 1.19.0.
  4. The Settings drawing in the user guide and on Application Screens read "2 of 6 on".
  5. Some Test Plan checks and Architecture decision 53 still assumed three themes.

### What Was Done
- Specification 1.14, Architecture 0.92, Test Plan 1.97 and Project Plan 0.18, with their headers corrected. Both drawings read "2 of 7 on", and the guide's "Updated" date is today's.
- Documents only, so the app version stays at 1.19.9.
- Lesson: when adding a Version History row, change the version header in the same edit.

### Checks
- M-48, M-49 and M-50 run with the Redmond Theme first, on the local app in a phone-sized window, signed in as the demo account (confirmed with `/api/auth/session`): the date is below the title bar on Log; with no expenses, Log, Summary and History show their plain line with no box around it; with a `[TEST]` expense, Summary shows its category in a group box. Log and Summary were empty in light only, and History in both light and dark. Settings read "1 of 7 on" with the theme on.
- After the edits: each version header matches its last history row, and the guide pictures still match their drawings.
- Clean-up: the `[TEST]` expense deleted from the local database, with no `[TEST]` rows left, the test browser signed out with its switches cleared, and `npm run allow -- remove demo@example.com` run.

---

## 12 December 2026 — Application Screens: Experimental Features in Switch Order

### What Was Done
- The owner asked for the experimental features' drawings on Application Screens to follow the order of their switches in the app; Daily Budget Alerts was out of place, after the Mono Theme (drawing 9.7), as it was drawn after the first three themes.
- `Project Hercules - Screens at a Glance.html`: Daily Budget Alerts is now 9.4, after Loading Screen, and the Glossy, Glass and Mono themes move to 9.5, 9.6 and 9.7. The Redmond Theme stays at 9.8. The drawings and captions are otherwise unchanged.
- Test Plan 1.98: its references to those drawings updated. Earlier worklog, CHANGELOG and Version History entries keep the numbers of their day.
- Documents only, so the app version stays at 1.19.9.

### Checks
- The drawings' order matches the Experimental features drawing (9.1), which lists the switches as the app does. No links elsewhere in the repository point at these drawings' anchors. The guide's 14 pictures still match their drawings.

---

## 12 December 2026 — Application Screens: Daily Budget Alerts' Caption

- The owner rewrote the caption of drawing 9.4 by hand, then chose a plainer version of two phrases: "an alert" for "an alert toast", and "that category" for "the category row item". Only the caption changed; the guide's 14 pictures still match their drawings.
- Documents only, so the app version stays at 1.19.9.

---

## 13 December 2026 — Version 1.20.0: the Brushed Metal Theme (Experimental)

### What Was Done
- The owner explored a brushed metal look in Claude Design: the Log screen in light, dark and a wide window, then Summary, History (with its edit card and **Delete this expense?**) and Settings. Their comments were applied: no notch on the review card, each History day one plate holding its date, and **Sign out** as the confirmations' steel Cancel with dark red lettering. The mockups were committed and pushed to `design/metal-theme-mockups.html` (`9ebddc1` to `61b2e78`). The owner then asked for it as an experimental theme, **Brushed Metal Theme** ("Show the app in brushed metal, with metal buttons."), following Appearance, and chose four points: build every screen, then review them all; the grain painted into backgrounds behind the content, not laid over it; anodised blue main buttons; and the usual documents only.
- `web/app/metal.css`, whose rules apply only under `:root[data-metal]`, an entry in `web/lib/themes.ts` (id `metal-theme`, attribute `metal`) and its import in `web/app/layout.tsx`. No screen's code changed. Brushed aluminium in light and graphite in dark. The grain (fine lines and a stretched noise) is drawn in the backgrounds of a fixed layer behind the app, the top band, the tab bar and the sheets; the plates are see-through, so it shows through them without anything over the scrolling content. Plates built from rows (History's days, a card's fields) use one even tone, so the rows don't band. The fields' placeholders, such as Remarks' "Optional", use the theme's muted colour, so they read on graphite.
- Specification 1.15 (new Section 4.19; Sections 4.4, 4.7, 4.11 to 4.14 and 4.18), Architecture 0.93 (decision 58; decision 53 updated; the experiments tidy-up item counts eight), Test Plan 1.99 (M-73 to M-82; M-48 to M-50, M-57 and U-09), Project Plan 0.19, Application Screens (the switch on drawing 9.1 and "2 of 8 on"), the user guide ("2 of 8 on"), the Expense Flow's version, `CLAUDE.md` (the theme's files) and the CHANGELOG. Drawing 9.1 grows to 794 pixels with the extra switch, and the drawings beside it stretch to match; nothing is cut off.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with `[TEST]` expenses: every tab, Categories & budgets (with a category's card), Currency and Experimental features, on a phone-sized screen in light and dark; the review card after Parse; the edit card and **Delete this expense?**; the Undo bar (and Undo, which restored the expense); an opened category's chart; and the Daily Budget Alerts plate after saving a `[TEST]` expense, in both modes. In a 1,280 by 800 window, in both modes: the band and tab bar reach the window's edges with no sideways scrolling, and the edit card is centred. Switching Glass on turned this theme off.
- **Switch-off look unchanged:** with the switch off, a fingerprint of every element's computed style (including `::before` and `::after`) on Log, History, Summary and Settings, in light and dark, on a 375-pixel screen, was identical with the new code (73 theme rules loaded, none matching) and with it set aside (`git stash`), eight of eight, each from a fresh page load. Every selector in `web/app/metal.css` starts with `html:root[data-metal]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning, and `npm run build` passed.
- Clean-up: the `[TEST]` expenses (18) deleted on the local database (`[TEST]` rows: 0), the test browser signed out (`/api/auth/session` empty) with its switches and Appearance cleared, `npm run allow -- remove demo@example.com` run, and the local servers stopped.

### Assumptions and Notes
- The mockup page keeps the version it was built on (1.19.9); it's a record of the exploration.
- Smooth scrolling on a phone (M-81) still needs the owner's check on an iPhone after release.
- **Confirmed (13 December 2026):** after the deploy, the owner checked the Brushed Metal Theme on their iPhone, including smooth scrolling (M-81).

---

## 13 December 2026 — Application Screens: Brushed Metal Theme Drawing

- At the owner's request, Application Screens has a new drawing 9.9, **Experimental Feature - Brushed Metal Theme**: the Log screen as in the app's `metal.css`, in aluminium (light) whatever the page's theme, like 9.5 to 9.8. Caption: "Gives the app a brushed metal look, with raised plates, anodised blue buttons and bars in milled grooves, in aluminium or graphite."
- Test Plan 2.00: the Brushed Metal Theme section now points to drawing 9.9, as the other themes' sections point to theirs.
- Checked by rendering the page: 9.9 sits beside 9.8, at the same 613-pixel height as the other drawings, with the grain, plate, anodised Parse, grooved bars and pressed-in Log tab. The user guide has no theme drawings, so it's unchanged.
- The owner asked why some drawings were so tall. Drawing 9.1 (Experimental features) had grown with each experimental release, one switch at a time, to about 790 pixels against the page's 613, and 9.2 and 9.3 stretched to match because they share its row; 2.4 to 2.6 were 3 pixels taller because 2.5 was. At the owner's choice, 9.1 is now cut off at the common height, its list running under the tab bar as on a phone before you scroll (from partway through Mono Theme; each theme has its own drawing, 9.5 to 9.9), so it no longer grows as switches are added. 2.5 takes 4 pixels from the space above **Today by category**. All 40 drawings were measured at 613 pixels with the page 1,500, 1,400, 1,000 and 390 pixels wide.
- Documents only, so the app version stays at 1.20.0.

---

## 13 December 2026 — Document Integrity Check After 1.20.0

### What Was Checked
- The 11 commits since the last check (`1caeee7`): the Application Screens caption and switch-order changes, the Brushed Metal mockups, version 1.20.0, its iPhone confirmation, and drawing 9.9 with 9.1 and 2.5 back to the common height.
- Version headers matched their last Version History rows (Specification 1.15, Architecture 0.93, Test Plan 2.00, Charter 0.17, Project Plan 0.19). `web/package.json`, its lock file and the CHANGELOG all read 1.20.0, and the v1.20.0 tag, local and on GitHub, is on the last app commit (`ec2e96e`).
- The documents describe the app as it is: every "one theme at a time" line in the Specification (4.7, 4.11 to 4.13, 4.18, 4.19) names all five themes, the Test Plan's theme checks and M-57 include Brushed Metal, Architecture decisions 53 and 58 and the tidy-up item ("eight") are current, the Project Plan lists five looks, both Settings drawings read "2 of 8 on", and the Expense Flow shows 1.20.0. The Charter has no list of themes.
- The 14 user guide pictures were identical to their Application Screens drawings. The public pages broke no content rule, and the live home page, guide, screens and flow pages matched the repository. The READMEs were current and the worklog dated.

### What Was Found and Fixed
1. **The v1.20.0 tag was a plain tag**, made without `-a`, unlike v1.19.8 and v1.19.9. With the owner's go-ahead it was replaced by an annotated tag, "Version 1.20.0", on the same commit, and pushed over the old one; GitHub shows it as a tag object pointing to `ec2e96e`.
2. **`CLAUDE.md` still said to raise the phone height** when a drawing grows taller, as did the comment above `.phone` on Application Screens and in the guide. Since drawing 9.1 was cut off today, they say to trim a drawing that grows taller, or cut off a list longer than the screen with the `cut` class, and not to raise the height.
3. **The Brushed Metal mockup page** (`design/metal-theme-mockups.html`) still called the theme "not decided". It now opens with a line saying it was built as the experimental Brushed Metal Theme in 1.20.0 (Specification 4.19, Architecture decision 58, drawing 9.9), and keeps the rest as the record of the exploration.
4. **The guide's copy of the drawing styles had drifted from Application Screens.** Its sign-in and empty-Log styles had older spacing, it kept the old letter logo's style, and it lacked the styles for the ship picture, the loading screen, the Daily Budget Alerts toast and the cut-off list. None of the guide's pictures uses them, so readers saw nothing wrong, but a copy of drawing 1.1, 2.1, 9.1, 9.3 or 9.4 would have looked different from Application Screens (the sign-in screen and the loading screen without the ship). The guide's styles now match Application Screens' (apart from its white view and the theme drawings), and the letter logo's style is removed.

### Checks
- The five drawings 1.1, 2.1, 9.1, 9.3 and 9.4, rendered with the guide's styles and with Application Screens', gave identical images.
- The whole guide, rendered before and after the change, gave identical images in light and in dark, so its readers see no change.

### Assumptions and Notes
- **Lesson:** the check compared the guide's pictures' HTML with their drawings', which can't catch a missing or older style. Step 5 of the check in `CLAUDE.md` now also compares the guide's drawing styles with Application Screens', and the guide section says to copy a changed drawing style to the guide too.
- **Lesson:** tag a release with `git tag -a vX.Y.Z -m "Version X.Y.Z"`, as the routine says; v1.20.0 was first made without `-a`.
- Documents only, so the app version stays at 1.20.0.

---

## 13 December 2026 — Document Integrity Check After the 1.20.0 Check's Fixes

- Since the last check, one commit: its own fixes (`58d80c8`). All six steps run again; nothing found.
- Version headers matched their last Version History rows (Specification 1.15, Architecture 0.93, Test Plan 2.00, Charter 0.17, Project Plan 0.19). `web/package.json`, its lock file and the CHANGELOG read 1.20.0; the v1.20.0 tag is annotated, local and on GitHub, on the last app commit (`ec2e96e`); the Expense Flow shows 1.20.0.
- No theme list or switch count left from before Brushed Metal, and no note left saying to raise the phone height.
- The 14 user guide pictures were identical to their Application Screens drawings, and, with the check's new step, the guide's drawing styles matched Application Screens' with none missing or extra. The public pages broke no content rule; the guide's "Updated" date is 13 December 2026; the live home page, guide, screens and flow pages matched the repository.
- The READMEs' links all lead to files that exist, and the worklog is dated.
- Documents only, so the app version stays at 1.20.0.

---

## 13 December 2026 — User Guide: Natural Language Inputs Before Tracking Daily Budgets

- At the owner's request, the user guide's **Natural language inputs** section now comes before **Tracking daily budgets**, straight after **How to record an expense**, in both the contents list and the page: how to word an expense follows how to record one, and the daily budgets follow from the expenses recorded. The two sections moved whole, with no wording changed; neither refers to the other's position, and their links (`#writing`, `#today`) are unchanged.
- Checked by rendering the guide: the contents list and the page's headings run About, Getting started, How to record an expense, Natural language inputs, Tracking daily budgets, Editing and deleting. The page has the same characters as before, only reordered. The guide's "Updated" date is already 13 December 2026.
- Documents only, so the app version stays at 1.20.0.

---

## 13 December 2026 — Version 1.20.1: Brushed Metal Theme, Solid Plates

### What Was Done
- The owner noticed that with the Brushed Metal Theme on, the plates holding lists (Log's Today and Today by category, History's days, the Settings groups) and the fields on the review and edit cards were partly see-through, so the brushed background showed through them. They asked whether these could be more solid while keeping the brushed metal look.
- Options, drawn in `design/metal-solid-plates-mockups.html` with the app's own stylesheets and markup (Log, Review before saving, History, Edit expense, in light and dark): **Now** (as released); **A. Satin**, solid, smooth metal a shade lighter than the background with only a faint grain; **B. Brushed**, solid metal with the background's full grain, a sheen and a machined edge. I recommended A: it reads best in both modes, and B's strong grain behind grey text was busy in graphite even at half strength. **The owner chose A.**
- `web/app/metal.css` only: `--m-plate` and `--m-plate-flat` are now solid (aluminium `#f7f8f9`→`#eceef0` and `#f0f2f4`; graphite `#5b5f65`→`#4f5359` and `#55595f`, in both the Dark and the System-dark blocks), and a new `--m-plate-grain` (fine lines only, fainter than the background's) is painted into the four plate rules (the plates, History's `h-row`, the cards' `.field` and the delete confirmation's `.confirm-ref`). The file's header note mentions the plates' own grain.
- Specification 1.16 (Section 4.19: Content, Text boxes, and the grain note), Architecture 0.94 (decision 58), Test Plan 2.01 (new M-83; the Brushed Metal section points to the new mockups), Application Screens (drawing 9.9's plate is solid), the CHANGELOG and the mockup page (notes the choice). The 9.9 caption still fits, and the user guide has no Brushed Metal picture.
- Version 1.20.1 (a patch: a small change to an experimental look).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with 9 `[TEST]` expenses over five days: Log, History, the edit card and **Delete this expense?** in light; Log, History with the edit card, and Settings in dark, on a 390 by 844 screen; Log in a 1,280 by 800 window (no sideways scrolling). The plates and fields are solid and read clearly. With Appearance on **System** and the device in dark mode, the graphite plate values apply. The review card wasn't parsed (to avoid a Claude call); it uses the same `.field` rules as the edit card.
- **Switch-off look unchanged:** with no theme on, a fingerprint of every element's computed style on Log, History and Settings, in light and dark, was taken twice with the new code (stable), then with the released `metal.css` put back (confirmed loaded: no `--m-plate-grain`); all six were identical. The new file was then restored.
- Drawing 9.9 on Application Screens shows the solid plate and is still 613 pixels tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the 9 `[TEST]` expenses deleted (`[TEST]` rows: 0; the demo account's 17 earlier expenses left alone), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was, `npm run allow -- remove demo@example.com` run, and the local servers stopped.

### Assumptions and Notes
- How the plates look on a phone still needs the owner's check on an iPhone after release.
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone that the Brushed Metal Theme's plates and card fields are solid.

---

## 13 December 2026 — Version 1.20.2: Brushed Metal Theme, Like the Reference Pictures

### What Was Done
- The owner shared seven reference pictures of the Brushed Metal Theme (phone screens of Log, the edit card, Settings and Summary, in light and dark) and asked for the theme to have some semblance to them.
- I listed six ways the pictures differ from the theme (background, buttons, current tab and chosen segment, plates, bars, headings) and suggested one mockup page with a switch for each. `design/metal-reference-look-mockups.html` shows Log, Edit expense, Summary and Settings, **Now** beside **Like the pictures**, in light and dark, using the app's own stylesheets and markup. Fixed while building it: each field row on a card drew its own rim (the rim now goes on one-piece plates only), and the currency button's lettering stayed light on chrome. I recommended all six, with the embossed titles and the full-width **Sign out** as the two to look at closely. **The owner chose all six.**
- `web/app/metal.css` only:
  - **Background:** a spotlight from the top and darker edges (`--m-spot`, `--m-vign`) over the fixed background and the top band, which now uses the background's metal; graphite is a deeper charcoal (`--m-base`, `--m-bar`).
  - **Buttons:** pills. Main buttons glossy blue, **Delete expense** and other confirmation buttons glossy red, the rest chrome with a streak of light (`--m-chrome`, `--m-streak`), with red lettering on **Delete**, **Retire** and **Sign out**. The round clear (×) buttons stay steel.
  - **Current tab:** a raised spun-metal pill; the chosen segment a raised chrome pill in a pill-shaped slot.
  - **Plates:** a bright rim and deeper shadow (`--m-rim`, `--m-ring` on one-piece plates only), rounder corners, and in graphite a darker solid plate.
  - **Bars:** a slightly taller groove; fills glow in their own colour, with a highlight along the middle.
  - **Titles:** each screen's title and Summary's total filled with a metal gradient (`--m-head`), embossed.
  - The unused `--m-press` and `--m-red-text` were removed, and the file's header note updated.
- Specification 1.17 (Section 4.19), Architecture 0.95 (decision 58), Test Plan 2.02 (M-73, M-76 to M-78; the section names the new mockups), Application Screens (drawing 9.9 and its caption), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.2: a patch, as a change to an experimental look, like the Glossy Theme's button and bar changes (1.16.6, 1.16.7).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with 9 `[TEST]` expenses (one category over its monthly budget), on a 390 by 844 screen. Dark: Log, Summary with a category opened (red bar and chart), History with the edit card and **Delete this expense?**, Settings, and Categories & budgets with a category's card (**Retire**, **Cancel**, **Save**). Light: Log with text typed (**Parse** glossy blue; the box cleared afterwards with nothing parsed) and Summary. All read clearly, and the card fields run together as one plate. Appearance on **System** with the device in dark mode gives the same graphite values as **Dark**. A 1,280 by 800 window: no sideways scrolling, and the wide current tab still reads as spun metal.
- **Switch-off look unchanged:** with no theme on, a fingerprint of every element's computed style (with `::before` and `::after`) on Log, History, Summary and Settings, in light and dark, was taken twice with the new code (stable) and once with the released 1.20.1 `metal.css` put back (confirmed loaded); all eight were identical. The new file was then restored.
- Drawing 9.9 on Application Screens shows the new look and is still 613 pixels tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the 9 `[TEST]` expenses deleted (`[TEST]` rows: 0; the demo account's 17 earlier expenses left alone), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was, `npm run allow -- remove demo@example.com` run, and the local servers stopped.

### Assumptions and Notes
- The reference pictures are idealised renders; the reflections are approximations in CSS gradients.
- How it looks and scrolls on a phone still needs the owner's check on an iPhone after release.
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone the Brushed Metal Theme's new look: the spotlit background, chrome and glossy buttons, the spun-metal tab, the rimmed plates, the glowing bars and the embossed titles.

---

## 13 December 2026 — Version 1.20.3: Experimental Features Rows the Same Height

### What Was Done
- The owner noticed that the rows on the Experimental features page had different heights, because some descriptions take one line and others wrap onto two, and asked for the rows to be standardised to two lines.
- Options, drawn in `design/experiments-row-height-mockups.html` with the app's own stylesheets and the page's markup (light and dark, the classic theme and Brushed Metal, 390 and 320 wide, and later 820 wide): **A**, room for at least two lines, with a longer description still shown in full; **B**, exactly two lines, cutting anything longer off with "…". At 320 wide some descriptions need three lines, and B cut them mid-sentence. The owner then asked about wider screens: there every description fits on one line, so A was changed to apply on phones only (below 768 pixels), leaving one-line, even rows on tablets and computers, while B would leave an empty second line. **The owner chose A.**
- `web/app/globals.css`: in the existing phone section (`max-width: 767px`), `.experiment-text .d { min-height: 2.8em; }` (two lines at its line height of 1.4). The comments on `description` in `web/lib/experiments.ts` and `web/lib/themes.ts` no longer say "one line".
- Specification 1.18 (Section 4.7), Test Plan 2.03 (new Q-11), Application Screens and the user guide (the `.m .xrow .d` drawing style gives two lines, so drawing 9.1's rows are even; the guide only keeps the style in step and has no picture using it), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.3 (a patch: a small layout tweak). The Experimental features page runs with every switch off, so this is ordinary app code, not an experiment's; the rule matches only the descriptions on that page.

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), on Experimental features, measuring every row's height:
  - **390 wide:** every row 85 pixels in the classic theme and the Glossy, Glass, Redmond and Brushed Metal themes, in light and dark (the last row is 1 pixel shorter in the themes, as it has no line under it). In the Mono Theme, whose monospaced letters are wider, Intelligent Merchant Selection and Daily Budget Alerts need three lines and those two rows are taller, shown in full.
  - **320 wide:** a few descriptions need three lines (one in the classic theme, two in Brushed Metal, more in Mono) and show in full.
  - **1,024 wide:** every description is on one line and every row the same height in all six looks; the two-line rule doesn't apply (`min-height: auto`).
- Drawing 9.1 on Application Screens: all eight rows 75 pixels, the phone still 613 pixels tall.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test data was created (`[TEST]` rows: 0); the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- In the Mono Theme on a phone, two rows stay taller because their descriptions need three lines in its wider letters; they show in full, as option A intends.
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone that every row on the Experimental features page is the same height.

---

## 13 December 2026 — Version 1.20.4: Brushed Metal Theme, a Softer Background and History's Shadow

### What Was Done
- The owner shared two screenshots of the Brushed Metal Theme in dark on a wide window (Log and History) and asked for a subtler way to draw the brushed background, as they could see breaks in its pattern, and pointed out a shadow behind the last row of each History day that looked buggy.
- Causes found: the brushed streaks were a 700-pixel square of noise repeated over the screen, and its edges didn't join up, so straight breaks showed where the squares met; fine 1-pixel lines on top gave a ridged look. On History, each day's plate is built from its rows and only the last row casts the plate's shadow, which, blurred by 16 pixels, crept up the sides of that row.
- Options, drawn in `design/metal-subtle-background-mockups.html` with the app's own stylesheets (Log and History, phone and computer widths, light and dark): **A. Soft brushing** (the streaks only, fainter, with the noise stitched so it joins up with no seam) and **B. Fine satin** (the fine lines only, much fainter). The History fix went with either. **The owner chose A.**
- `web/app/metal.css`: `--m-grain` is now an empty layer (kept so the `background-blend-mode` lists that use it keep their places) and a 600-pixel noise with `stitchTiles='stitch'`, a lower `baseFrequency` and opacity 0.38 (was 0.6). A new `--m-plate-drop-below` (light `0 9px 10px -6px rgba(0,0,0,.28)`, dark `0 10px 12px -6px rgba(0,0,0,.6)`) is the shadow of the last row of each History day, pulled in at the sides so it falls only below the plate. The plates' own fine grain is unchanged.
- Specification 1.19 (Section 4.19), Architecture 0.96 (decision 58), Test Plan 2.04 (M-73 updated, new M-84), Application Screens (drawing 9.9 uses the same new grain), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.4 (a patch: a tweak and a fix to an experimental theme).

### Checks
- In the mockup renders, at full size: the background in a computer window shows the breaks in the old pattern and none with A; the History day's last row has no dark patch beside it with the fix.
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with three `[TEST]` expenses dated today: Log in a 1,280 window in dark (the new grain is in use; no sideways scrolling); History on a phone in dark and light, the day's last row with the new shadow (`0 10px 12px -6px` in dark) and no patch beside it.
- With the theme off nothing changes: every rule in `metal.css` needs `[data-metal]` (checked by script), and no other app file changed.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the three `[TEST]` expenses deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone that the Brushed Metal Theme's background is softer with no breaks in its pattern, and that History's days have no shadow beside their last expense.

---

## 13 December 2026 — Version 1.20.5: Brushed Metal Theme, Plates Brushed Like the Background

### What Was Done
- The owner asked for the rows of expenses on Log and History, and the rows on Summary, to get the same treatment as the background (1.20.4), as their texture, the old fine horizontal lines, looked out of place beside the softer brushed background.
- Options, drawn in `design/metal-brushed-plates-mockups.html` with the app's own stylesheets (Log, History and Summary, phone and computer widths, light and dark): **A. Soft brushing** (the plates get the background's brush streaks, a little fainter) and **B. Smooth** (no grain on the plates). **The owner chose A.**
- `web/app/metal.css`: `--m-plate-grain`, used by every plate (Log's and Summary's cards, the Settings groups and lists, History's days, the cards' fields and the delete confirmation's expense), is now the background's stitched noise with another seed (23, so the plates' streaks don't line up with the background's) at opacity 0.3, the same in light and dark (the two dark copies were removed). On History each expense is its own strip of the day's plate, so the streaks restart at each expense, on the line between them.
- Specification 1.20 (Section 4.19), Architecture 0.97 (decision 58), Test Plan 2.05 (M-83), Application Screens (drawing 9.9's plate uses the same streaks), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.5 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with three `[TEST]` expenses dated today, on a phone in dark: Log's Today and Today by category, History's day, and the edit card's fields (opened, then cancelled) all use the new streaks, in dark and in light (checked from their computed backgrounds), and look like the mockup.
- With the theme off nothing changes: every rule in `metal.css` needs `[data-metal]` (checked by script), and no other app file changed.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the three `[TEST]` expenses deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (13 December 2026):** after the deploy of 1.20.6, the owner checked on their phone that the plates on Log, History and Summary have soft brush streaks like the background.

---

## 13 December 2026 — Version 1.20.6: Brushed Metal Theme, History's Days with the Plates' Shadow

### What Was Done
- The owner noticed that History's list lacked the shadow of the list on Log. Since 1.20.4 each History day only had a thin shadow below it (`--m-plate-drop-below`), as the full shadow cast by the day's last row crept up the sides of that row alone; the days looked flatter than Log's cards.
- The fix, drawn in `design/metal-history-shadow-mockups.html` (History now and fixed, with Log for reference, phone and computer widths, light and dark): each row draws its own slice of the plates' shadow on a layer behind it, cut to the row's height, so the slices join into one even shadow round the day. Close-ups of the renders showed no seams where rows meet.
- The owner asked whether this affects the other themes: Glass and Glossy build History the same way, with the shadow on the last row, but at 8% black it can't be seen (shown at normal and at four times the contrast); Mono and Redmond draw no shadow. **The owner chose to fix it in the Brushed Metal Theme only.**
- `web/app/metal.css`: `.h-row` is `position: relative` with a `::before` layer (`z-index: -1`, no pointer events) carrying `--m-plate-drop`, 32 pixels taller above and below the row and clipped to it with `clip-path`, except at the top of the day's first row and the bottom of its last (both for a single-row day). The rows no longer cast the shadow themselves, and `--m-plate-drop-below` is removed.
- Specification 1.21 (Section 4.19), Architecture 0.98 (decision 58), Test Plan 2.06 (M-84), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.6 (a patch: a fix to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with five `[TEST]` expenses over three days (three, one and one), on a phone: History in dark and light, every day with the same shadow as Log's cards, down both sides and below, with no patch beside any expense; each row's layer has the expected clip (first, middle, last, single). Tapping an expense still opens it (the edit card showed "[TEST] Sheng Siong"), then cancelled.
- With the theme off nothing changes: every rule in `metal.css` needs `[data-metal]` (checked by script), and no other app file changed.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the five `[TEST]` expenses deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone that History's days have the same shadow as the cards on Log.

---

## 13 December 2026 — Version 1.20.7: Brushed Metal Theme, Quieter Plate Edges in Dark

### What Was Done
- The owner shared a phone screenshot of Log in the Brushed Metal Theme in dark and said the borders round the rows (the rounded plates) were too white, on the other screens as well, and asked for them to be more subtle.
- Cause: in dark, every plate's edge (`--m-plate-edge`, `#7d838a`) and the line along its top (`--m-plate-hi`, white at 28%) read as a near-white outline against the graphite. The same two values draw Log's and Summary's cards, History's days, the Settings groups and lists, the cards' fields and the delete confirmation's expense.
- Options, drawn in `design/metal-dark-edges-mockups.html` (Log, History and Settings in dark, phone and computer widths): **A. Softer** (edge `#5d6167`, top line 16%) and **B. Faint** (edge `#4c5055`, top line 10%). **The owner chose A.**
- `web/app/metal.css`: both dark copies of the two values (Appearance Dark, and System with the device in dark mode) changed to A's. Light is unchanged.
- Specification 1.22 (Section 4.19), Architecture 0.99 (decision 58), Test Plan 2.07 (M-74), the CHANGELOG and the mockup page (notes the choice). Drawing 9.9 is in light, so it is unchanged.
- Version 1.20.7 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with three `[TEST]` expenses dated today, on a phone: Log and Settings in dark with the quieter edges; the plates' computed edge is `rgb(93, 97, 103)` and the top line white at 16% in Dark and in System with the browser in dark mode; Light still `rgb(163, 168, 175)` and white.
- With the theme off nothing changes: only two variable values inside `html:root[data-metal]` rules changed, and no other app file changed.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the three `[TEST]` expenses deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (13 December 2026):** after the deploy, the owner checked on their phone that the Brushed Metal Theme's plates in dark have quiet grey edges, not a near-white outline.

---

## 14 December 2026 — Version 1.20.8: Glass Theme Contrast; Brushed Metal Card Fields

### What Was Done
- The owner sent consolidated feedback with phone screenshots: in the Glass Theme's light look, the current tab, History's days, **CSV** and the other buttons and text boxes lacked contrast (dark to stay coherent with light); in the Brushed Metal Theme, light and dark, only the last field on the review and edit cards (Remarks) cast a shadow.
- Cause (Glass): the edges of buttons, text boxes and the tab bar were `--g-edge`, white at 70%, which vanishes against the pale glass; the current tab had no outer shadow; on History only a day's last row cast a faint shadow (8%). Cause (Brushed Metal): the fields are drawn as rows, and the last one carried the plates' drop shadow.
- Mockups in `design/glass-contrast-mockups.html` (Glass: Settings, History, Summary, Log, the review and edit cards and the delete confirmation; Brushed Metal: the review and edit cards; light and dark, Now beside Proposed, each change on its own switch). The owner asked whether the grey outline on Appearance was the same as the tab bar's (yes), and **chose all five**.
- `web/app/glass.css`: new variables `--g-ctl-edge` (light `rgba(30,40,70,.16)`, dark white at 18%), `--g-ctl-drop`, `--g-thumb-drop` and `--g-day-drop`, in light and both dark copies. Buttons (ghost, danger, small, month arrows), the currency button and the Settings icons take the new edge and the small shadow; the tab bar, segment track, Log box, search, the cards' fields and the delete confirmation's expense take the new edge; the current tab takes the segment thumb's shadow; **CSV** is the blue main button; History's days get a shadow all round, drawn in slices by each row's `::before` as in `metal.css` (1.20.6), in place of the last row's shadow.
- `web/app/metal.css`: the last field keeps its top line but no drop shadow.
- Specification 1.23 (Sections 4.12 and 4.19), Architecture 1.00 (decisions 50 and 58), Test Plan 2.08 (new M-85; M-83), drawing 9.6 on Application Screens (the Log box and tab bar outline, the raised current tab), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.8 (a patch: tweaks and a fix to experimental themes).

### Checks
- Glass and Glossy, Mono and Redmond checked for the fields' shadow: only the Brushed Metal Theme had it.
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with four `[TEST]` expenses over three days, on a phone: Glass in light, Log, History (each day with a shadow all round), the edit card (tapping an expense still opens it) and Summary (**CSV** blue); computed values in Dark and in System with the browser in dark mode (edge white at 18%, the current tab's and buttons' shadows, the days' shadow). Brushed Metal: the edit card's four fields have only the top line in light and dark.
- With the themes off nothing changes: every changed rule is inside `html:root[data-glass]` or `html:root[data-metal]`, checked by script.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the four `[TEST]` expenses deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- The owner was told 1.21.0 when approving; it is 1.20.8, as the routine makes tweaks and fixes patches.
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their phone that the Glass Theme's buttons, text boxes, current tab, History days and blue **CSV** stand out in light and dark, and that the Brushed Metal Theme's card fields have no shadow under Remarks.

---

## 14 December 2026 — Version 1.20.9: Glass Theme, Segment Track Pressed In

### What Was Done
- The owner shared a screenshot of Appearance in the Glass Theme and asked for the grey line round the segments (added in 1.20.8) to be more subtle, like an embossed effect, noting it in dark as well.
- Options, drawn in `design/glass-segment-outline-mockups.html` (Appearance on Settings and the months on Summary, light and dark, Now beside each option): **A. Pressed in** (no line; a soft shadow inside the top edge and a thin highlight along the bottom) and **B. Fainter line** (the line at half strength with the same inner shadow). **The owner chose A.**
- `web/app/glass.css`: a new variable, `--g-seg-in`, in light and both dark copies; `.seg` takes it as its shadow, and its border is see-through, so its size is unchanged. The chosen option keeps its raised thumb; the tab bar keeps its outline.
- Specification 1.24 (Section 4.12), Architecture 1.01 (decision 50), Test Plan 2.09 (M-53, M-85), the CHANGELOG and the mockup page (notes the choice). Drawing 9.6 shows no segments, so it is unchanged.
- Version 1.20.9 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with one `[TEST]` expense, on a phone: Settings in light and dark, the track pressed in with no line (border see-through, the `--g-seg-in` shadow in Light, Dark and System with the browser in dark mode), still 42 pixels tall; choosing **Dark** and then **System** still works.
- With the theme off nothing changes: the changed rules and variables are all inside `html:root[data-glass]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the `[TEST]` expense deleted (0 left), the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their phone that the Glass Theme's segment track (Appearance, Summary's months) looks pressed in, with no outline, in light and dark.

---

## 14 December 2026 — Version 1.20.10: Brushed Metal Theme, Tabs Stay in Place

### What Was Done
- The owner reported that in the Brushed Metal Theme, light and dark, switching between Log and Settings moved History and Summary slightly left and right, on a phone and in a wide window.
- Cause: the tabs share the bar with `flex: 1`, which counts a tab's border on top of its share. Only the current tab had a border (1 pixel, for its raised pill), so it was 2 pixels wider than the others and moved them. Measured in a mockup frame: History started at 104.5 pixels with Log chosen and 102.5 with Settings chosen.
- `web/app/metal.css`: every tab has a see-through 1-pixel border, and the current tab colours it. The look is unchanged, so no mockup was drawn.
- Specification 1.25 (Section 4.19), Architecture 1.02 (decision 58), Test Plan 2.10 (new M-86) and the CHANGELOG.
- Version 1.20.10 (a patch: a fix to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with the Brushed Metal Theme on: tapping Log, Settings, Log, History, Summary and Settings in turn, the four tabs' positions and widths were the same every time, in light and dark, on a phone (8, 99.25, 190.5 and 281.75 pixels, each 85.25 wide) and in a 1280-pixel window (148, 395.5, 643 and 890.5, each 241.5 wide).
- With the theme off nothing changes: both changed rules are inside `html:root[data-metal]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test expenses were made (0 `[TEST]` rows); the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their phone that the Brushed Metal Theme's tabs stay in place when switching tabs.

---

## 14 December 2026 — Version 1.20.11: Glass Theme, Segment Track Raised

### What Was Done
- The owner asked for a redesign of the Glass Theme's segment tracks (Appearance, Summary's months), pressed in since 1.20.9: what if they bevelled outwards? They also asked that the tab bar at the bottom stay as it is.
- Options, drawn in `design/glass-segment-raised-mockups.html` (Appearance on Settings and the months on Summary, light and dark, beside the pressed-in track): **A. Raised track** (a bright edge, a highlight inside the top edge, a faint shade inside the bottom and a soft shadow below, the chosen option raised on it) and **B.** the same track with the chosen option pressed in. **The owner chose A.**
- `web/app/glass.css`: `--g-seg-in` replaced by `--g-seg-edge`, `--g-seg-bg` and `--g-seg-lift`, in light and both dark copies; `.seg` takes them. The tab bar's rules are unchanged.
- Specification 1.26 (Section 4.12), Architecture 1.03 (decision 50), Test Plan 2.11 (M-53, M-85), the CHANGELOG and the mockup page (notes the choice). Drawing 9.6 shows no segments, so it is unchanged.
- Version 1.20.11 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), on a phone: Settings with the track raised in Light, Dark and System with the browser in dark mode (edge white at 75% in light and 12% in dark), still 42 pixels tall; choosing **Light** and **System** still works; the tab bar's outline and current tab's shadow are the same as in 1.20.10.
- With the theme off nothing changes: the changed rules and variables are all inside `html:root[data-glass]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test expenses were made (0 `[TEST]` rows); the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their phone that the Glass Theme's segment track (Appearance, Summary's months) is raised from its card, in light and dark, with the tab bar unchanged.

---

## 14 December 2026 — Version 1.20.12: Glass Theme, Chosen Segment Easier to See in Light

### What Was Done
- The owner shared a screenshot of Appearance in the Glass Theme's light look and asked for more contrast on the chosen option, which was hard to tell from the others; in dark it was much clearer.
- Cause: in light the chosen option (white at 80%) sat on a track of white at 50%; in dark it is lighter than a darker track.
- Options, drawn in `design/glass-segment-chosen-mockups.html` (Appearance and Summary's months in light; dark unchanged): **A. Blue text**, **B. Greyer track** (grey-blue), **B2** (the neutral grey of the budget bars' tracks, added at the owner's request after they asked why grey-blue: the theme's shadows and outlines lean cool) and **C. Blue chip**. **The owner chose B.**
- `web/app/glass.css`: in light, `--g-seg-bg` is `rgba(120,130,160,.14)`; the chosen segment has its own `--g-seg-thumb` (solid white) and `--g-seg-thumb-drop` (a little deeper), with the dark copies keeping the earlier values. The tab bar's current tab keeps `--g-thumb` and `--g-thumb-drop`, unchanged.
- Specification 1.27 (Section 4.12), Architecture 1.04 (decision 50), Test Plan 2.12 (M-85), the CHANGELOG and the mockup page (notes the choice).
- Version 1.20.12 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), on a phone: in light the track is `rgba(120,130,160,.14)` and the chosen option solid white with the deeper shadow, clearly picked out; in Dark and in System with the browser in dark mode, the values are those of 1.20.11; the tab bar's current tab is white at 80% in light and 18% in dark, as before.
- With the theme off nothing changes: the changed rules and variables are all inside `html:root[data-glass]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test expenses were made (0 `[TEST]` rows); the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their phone that in the Glass Theme's light look the chosen option in Appearance and Summary's months is easy to see.

---

## 14 December 2026 — Version 1.21.0: Escape Closes Cards and Confirmations

### What Was Done
- The owner asked for Escape (on a computer, or an iPad with a keyboard) to close the edit card when nothing was changed, to show the "Discard changes?" confirmation when something was, and to go back to the edit card from that confirmation. Before this, Escape did nothing on cards (it only cleared History's search).
- Recommendation: Escape does what tapping outside already does, on whichever card or confirmation is on top; the owner chose to apply it to every card and confirmation (the review card, an expense's edit card, a category's card, and every confirmation, including Sign out and Switch currency). Nothing changes on screen, so no mockup was drawn.
- `web/components/confirm.tsx`: a new hook, `useEscape(handler, enabled)`, listens for Escape on the window while `enabled` and calls the same function as tapping outside. `ConfirmSheet` uses it (off while busy or sliding away); `EditSheet` (`expense-sheet.tsx`), the review sheet (`screens/log.tsx`) and the category sheet (`screens/categories.tsx`) use it, each off while one of its confirmations shows or while it slides away, so one press acts on one layer. Presses during composition or already handled elsewhere are ignored.
- Specification 1.28 (Section 4.2), Architecture 1.05 (new decision 59), Test Plan 2.13 (new D-10 to D-12) and the CHANGELOG. The user guide is left for the owner, who changes it by hand.
- Version 1.21.0 (a minor version: a new feature).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), in a 1280-pixel window, with real Escape key presses and one `[TEST]` expense:
  - Edit card, unchanged: Escape closed it.
  - Edit card with a remark typed: Escape showed "Discard changes?"; Escape went back to the card with the remark still in it; Escape asked again; **Discard changes** closed it, and the saved remarks were still empty.
  - "Delete this expense?": Escape closed it and left the edit card open, the expense still there; the next Escape closed the card.
  - "Sign out?": Escape closed it, still signed in.
  - Groceries' category card: Escape closed it unchanged; with the budget changed, Escape asked "Discard changes?" and Escape went back; discarded, the saved budget was still 300.
  - No errors in the browser console.
- The review card after Parse wasn't tried, as parsing calls the live AI service; it uses the same close path as tapping outside (`requestDiscard`), switched the same way.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the `[TEST]` expense deleted (0 left), no setting changed, the test browser signed out (`/api/auth/session` empty), its switches cleared and Appearance set back to Dark as it was; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner confirmed on their iPhone that Escape closes cards and confirmations as tapping outside does.

---

## 14 December 2026 — Version 1.21.1: Smooth Rings on the Brushed Metal Current Tab

### What Was Done
- The owner saw a pixellated, wavy pattern on the current tab in Brushed Metal in a wide window. Cause: the spun-metal rings were hard 1-pixel lines 2 pixels apart, drawn as an ellipse that stretches with the tab; in a wide window the tab is about five times wider than tall, so from top to bottom the rings were closer than the screen can draw and broke into a moiré.
- Mockup `design/metal-tab-rings-mockups.html` (screenshots rather than drawings, as the problem is how the screen draws fine rings; zoomed comparison `design/metal-tab-rings-zoom.png`): Now, A (the same rings kept round) and B (round rings with soft edges, 3 pixels apart). The owner chose B.
- `web/app/metal.css`: the current tab's ring layer is now `repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.12) 0, rgba(0,0,0,.06) 1.5px, rgba(255,255,255,.12) 3px)`; the conic sheen underneath is unchanged. Light and dark share it.
- Specification 1.29 (Section 4.19's Tab bar row), Architecture 1.06 (decision 58), Test Plan 2.14 (new M-87) and the CHANGELOG.
- Version 1.21.1.

### Checks
- The mockup rendered at 2x: Now shows the wavy pattern on a 980-pixel tab bar; B shows even rings at phone width and wide.
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), with Brushed Metal on: in a 1280-pixel window (current tab 242 × 51 pixels) and at phone width, in Dark and Light, the current tab's computed background starts with the round ring layer; the other tabs have no background.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test data was made; the test browser signed out, its switches cleared and Appearance set back to Dark; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked on their iPhone that the Brushed Metal current tab's rings look right.

---

## 14 December 2026 — Document Integrity Check After 1.21.1

- Since the last check (`3df6302`), 28 commits: versions 1.20.1 to 1.21.1 and their worklog lines. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.29, Architecture 1.06, Test Plan 2.14, Charter 0.17, Project Plan 0.19), with no duplicate or skipped rows. `web/package.json`, its lock file and the CHANGELOG read 1.21.1; v1.20.1 to v1.21.1 are annotated tags, local and on GitHub, each on its release commit. The 14 user guide pictures were identical to their Application Screens drawings, and the guide's drawing styles matched (apart from the white view and theme drawings). The public pages broke no content rule; the live home page, guide, screens and flow pages matched the repository. README links all lead to files that exist, and the worklog is dated. The Charter and Project Plan needed nothing: Escape and the theme fixes are below their level of detail.
- Found and fixed, with the owner's approval:
  1. The Expense Flow still showed version 1.20.0 (missed from 1.20.1 on): now 1.21.1, in its top line and its header comment.
  2. The Expense Flow's step 10 named only Discard and tapping outside: it now adds pressing Escape (1.21.0).
  3. Specification 1.30: Section 4.2's Movement lists pressing Escape among the ways a sheet closes, and Section 4.15 says tapping outside, or pressing Escape, does the same as Discard.
  4. Application Screens drawing 9.9 (Brushed Metal) took the app's current tab styles: the round, soft-edged rings of 1.21.1 and the see-through border on every tab of 1.20.10. The guide has no copy of this drawing.
- Documents only, so the app version stays at 1.21.1.

---

## 14 December 2026 — Version 1.22.0: Over Pace in Amber; Glossy CSV in Blue

### What Was Done
- The owner's feedback (a PDF, `feedback-conslidated-2.pdf`): on Summary, a category that's over pace should show its bar and chart in amber, the amber of Log's "Daily budget exceeded", with an amber "!" mark and only the bold "… over pace" in amber; the amount left and per-day estimate stay grey and not bold. And in the Glossy Theme, CSV should be blue like Parse and Save. The owner confirmed over pace applies in every theme.
- Mockup `design/summary-over-pace-mockups.html`: the classic theme (collapsed and opened), the Glass Theme as in the owner's screenshot, and Glossy's CSV, each now and proposed, in light and dark. Approved as drawn.
- `web/components/pace.tsx`: a new `isOverPace` (more than 5% of the budget ahead of expected, and not over the budget) decides the bar, the note and the chart together. `PaceNote` shows over pace as `.pace.warn` with the warning icon; `BurnUp` draws the line, shading and dot in `var(--warn)`. `web/components/screens/summary.tsx`: the bar takes `fill warn`. `web/app/globals.css`: the icon and bold words in `--warn-text`; the icon stays beside the first line when the note wraps (added after testing in Glass on a 375-pixel phone, where it wraps). Every theme already draws `.fill.warn` and `--warn-text` for Log, so no theme stylesheet changed for over pace.
- `web/app/glossy.css`: `.csv-button` moved from the grey "other buttons" to the blue main buttons.
- Specification 1.31 (Sections 4.1, 4.11 and 4.15), Architecture 1.07 (decisions 28 and 49), Test Plan 2.15 (I-02, new J-07, M-23, new M-88), the CHANGELOG and the Expense Flow's version.
- Application Screens: drawings 5.1, 5.2 and 5.3 show Food & Dining's over pace in amber (bar, mark, words and, in 5.1 and 5.2, the chart), with new `.m .pace.warn` drawing styles; 5.3's caption mentions amber. The user guide's copies (5.1 and 5.3) and drawing styles match; its pace table shows "$X over pace" in amber and says the note, bar and chart turn amber; "Updated" is 14 December 2026.
- Version 1.22.0 (a minor version: Summary's over-pace warning is new behaviour).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), at phone width, with seven `[TEST]` expenses making Food & Dining over pace ($74.19), Transport on pace, Groceries under pace and Shopping over budget:
  - Classic Light and Dark: Food & Dining's bar is `fill warn` in `--warn`, its icon and bold words in `--warn-text`, the rest grey; its chart's line, shading and dot are `--warn`. Transport and Groceries are unchanged; Shopping stays red, chart included.
  - Glass (light and dark), Glossy, Mono, Redmond (light and dark) and Brushed Metal (light and dark): each shows over pace in that look's own `--warn` and `--warn-text`, the same as its Log bars. Glossy's CSV is the blue gel, with navy text.
  - No errors in the browser console.
- The 14 user guide pictures are identical to their Application Screens drawings, and the drawing styles match.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: the seven `[TEST]` expenses deleted (0 left), the test browser signed out, its switches cleared and Appearance set back to Dark; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (14 December 2026):** after the deploy, the owner checked that over pace on Summary shows in amber (bar, mark, words and chart) and that the Glossy Theme's CSV is blue.

---

## 15 December 2026 — Application Screens: New Gallery Captions

- The owner supplied new wording for the page (a PDF, `Hercules Screen Gallery Captions.pdf`): an introduction, a caption for each of the 40 drawings (1.1 to 9.9) and section titles.
- Mockup `design/screens-gallery-captions-mockups.html`: the page with the new wording, and a switch to compare it with the current captions (committed as `fb160e4`). Each caption's first sentence became its bold title (the PDF's short headings, such as "Ready to log", were not used, to avoid saying the title twice); **Log** (2.1) and **CSV** (5.1) are bold as names of things in the drawing. Approved as drawn.
- `Project Hercules - Screens at a Glance.html`: the introduction under the page title, all 40 captions, and the titles of sections 3, 4, 5 and 7 (with their buttons at the top), in the page's sentence case: "Editing and deleting expenses", "Expense history", "Spending summary", "Categories and budgets". The section introductions are unchanged, as the PDF has none. Not used: the PDF's "Suggested Product Positioning" and "Suggested Gallery Narrative".
- The drawings are unchanged, so the user guide's 14 pictures still match; the guide's own captions are separate and unchanged.
- Documents only, so the app version stays at 1.22.0.

---

## 15 December 2026 — User Guide Rewritten from the Owner's Wording

- The owner supplied a rewritten user guide (a PDF, `Hercules User Guide.pdf`). Mockup `design/user-guide-rewrite-mockups.html`, with a switch to compare it with the current guide (committed as `76ae504`; a fix to keep the guide's wide-screen layout, with the contents on the left, as `268887b`).
- The owner reviewed the text in a Word copy of the mockup (`design/Hercules User Guide - draft for review.docx`, kept out of the repository), with tracked changes and comments: 53 changed paragraphs and 4 comments. Each change was checked against the app. Three described it differently, and the owner chose for each:
  1. History's month arrows are either side of the month name, below the **History** heading, not at the screen's corners: the suggested wording was used.
  2. A retired category is also removed from the category list in the review card, so it is "no longer offered or suggested", not only "no longer suggested": the suggested wording was used.
  3. The **Budget not set** row now points to Settings → Categories & budgets; the Log screen's **Set a budget for…** shortcut is not mentioned there. The owner kept this as written.
- Also decided: a doubled "and" removed; the heading "Logging your expenses in natural language" (no hyphen), with the contents list to match; "make corrections if required"; "Tap" for buttons (Sign in with Google, the home-screen menu items, CSV, Add category, Retire, Restore) and "select" or "choose" for picking from a list; the 2.2 caption taken from Application Screens; picture 4.1 in the editing section captioned "Tap any expense to edit it", so the History caption isn't repeated; the spending pace paragraphs kept as written; "A final note" removed. The fact-checked paragraphs (currency, daily budget versus "about $X/day", spending pace) are as the owner wrote them after the checks.
- After seeing the mockup, the owner asked for three more fixes: only the first sentence of the 3.3 and 3.4 captions is bold; and the **Delete** button had a red border in the drawings, which the app doesn't have (`.btn-danger` is red text only). The border was removed from the drawing style (`.m .btn.red`) on Application Screens and in the guide, which also fixes **Retire** (7.3), as it uses the same style.
- `Project Hercules - How Hercules Works.html`: the guide's text replaced with the approved mockup's (11 sections, 14 pictures, "Updated: 15 December 2026"). The pictures are unchanged apart from the Delete button's border, and the page's styles and scripts are kept. The browser tab title is now "Hercules User Guide", to match the new heading (it was "How Hercules Smart Expense Tracker Works").
- `Project Hercules - Screens at a Glance.html`: the 6.2 caption changed to the owner's version, "**Sign out confirmation.** Confirm before signing out."; the Delete and Retire border removed.
- Checks: every word of the owner's accepted Word text appears in the guide, apart from the wording replaced by the decisions above; the 14 guide pictures are identical to their Application Screens drawings (`data-screen`); the guide's `.phone` and `.m` styles match Application Screens', apart from its white view and theme drawings; all phones are 613px tall; the contents links all resolve; the wide layout puts the contents on the left (1400px wide); no console errors; no owner name or competitor apps.
- Documents only, so the app version stays at 1.22.0.

---

## 15 December 2026 — Version 1.22.1: Glass Theme, Chosen Segment Centred in Light

### What Was Done
- The owner shared a screenshot of Appearance in the Glass Theme's light look: the chosen option (**Light**) seemed to have more space below it than above, and asked whether the shading caused it. They had raised it before, but it hadn't been recorded.
- Cause: the option is centred (4 pixels above and below, counting the track's edge, measured in the app), but its shadow (`0 1px 2px`, `0 3px 10px`, from 1.20.12) darkened the gap below it, while the gap above blended into the track's white top edge. In dark the shadow is lost against the background, so dark looked right.
- Options discussed: **A. A shorter, softer shadow**, **B. An even glow** all round, and **C. Lift the option by 1 pixel**. **The owner chose A** and asked for a mockup first: `design/glass-segment-shadow-mockups.html` (Now and A, Appearance and Summary's months, with a close-up three times larger and a Light / Dark switch). Approved as drawn.
- `web/app/glass.css`: in light, `--g-seg-thumb-drop` is `0 1px 2px rgba(30,40,70,.12), 0 1px 4px rgba(30,40,70,.1)`. Dark keeps its value, and the tab bar's current tab keeps its own shadow.
- Specification 1.32 (Section 4.12), Architecture 1.08 (decision 50), Test Plan 2.16 (M-85), the CHANGELOG and the mockup page (notes the choice). The drawings on Application Screens and in the guide don't show the Glass Theme's segments, so they are unchanged.
- Version 1.22.1 (a patch: a tweak to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), at 390 × 844 with the Glass Theme on and Appearance on **Light**: Appearance's chosen option sits 4 pixels from the track's top and bottom and carries the new shadow, and looks centred; the same on Summary's months (**December**); the tab bar's current tab keeps its shadow (`0 2px 8px`); with the page in dark, the chosen option keeps dark's shadow (`0 2px 8px`, black at 40%). Settings shows version 1.22.1.
- With the theme off nothing changes: the changed variable is inside `html:root[data-glass]`.
- `npx tsc --noEmit` passed, `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed.
- Clean-up: no test expenses were made; the test browser's Appearance and experimental switches cleared, as they were before, and it signed out (`/api/auth/session` empty), as it was before; `npm run allow -- remove demo@example.com` run; the local servers stopped.

### Assumptions and Notes
- **Confirmed (15 December 2026):** after the deploy, the owner checked on their phone that in the Glass Theme's light look the chosen option in Appearance and Summary's months looks centred on its track, with dark and the tab bar unchanged.

---

## 15 December 2026 — Version 1.22.2: Glass Theme, Every Card Has History's Shadow

### What Was Done
- The owner shared phone screenshots of Log in the Glass Theme, dark and light: the cards' shadow seemed to be missing, unlike History's days, which got a shadow at their request in 1.20.8. They asked for an audit of both looks.
- Audit of `web/app/glass.css`: History's days use `--g-day-drop` (1.20.8), with light and dark values. The content cards (Log's Today and Today by category, Summary's cards, the Settings and Categories & budgets groups, the Currency and Experimental features lists) still had the first shadow from 1.13.0, `0 4px 14px` grey-blue at 8%, the same in light and dark: faint in light and invisible in dark. Buttons, the currency button and the Settings icons have their own small shadow, and the floating surfaces (tab bar, sheets, confirmations, budget alerts) their own large one, in both looks. Log's box and History's search have an outline but no shadow.
- Proposed: the cards take History's shadow, and (optional) Log's box and History's search take the buttons' small shadow. Mockup `design/glass-card-shadow-mockups.html` (Log, Summary, Settings and History, light and dark, Now beside Proposed, each change on its own switch). **The owner chose the cards only.**
- `web/app/glass.css`: the content cards' shadow is `var(--g-hi), var(--g-day-drop)`. Text boxes unchanged.
- Specification 1.33 (Section 4.12), Architecture 1.09 (decision 50), Test Plan 2.17 (M-85), the CHANGELOG and the mockup page (notes the choice). The drawings on Application Screens and in the guide don't show the Glass Theme's cards, so they are unchanged. *(Wrong, corrected the same day in the integrity check below: Application Screens' drawing 9.6 does show a card.)*
- Version 1.22.2 (a patch: a fix to an experimental theme).

### Checks
- On the local app, signed in as the demo account (confirmed with `/api/auth/session`), at 390 × 844 with the Glass Theme on and one `[TEST]` expense added for today, so Log shows its cards: in light, **Today** and **Today by category** have History's shadow (grey-blue 14% at `0 4px 16px` and 8% at `0 1px 3px`); in dark, the same cards, Summary's two cards, the four Settings groups and the Categories & budgets group have dark's (black 35% and 25%), the same as a History day's. Settings shows version 1.22.2. The Currency and Experimental features lists share the same rule.
- With the theme off nothing changes: the changed rule is inside `html:root[data-glass]`.
- `npx eslint .` passed with the one known warning (in `web/lib/client.ts`), and `npm run build` passed. The first `npx tsc --noEmit` failed on duplicate files named like `routes.d 2.ts` in the build cache `web/.next` (the iCloud copies recorded before; none outside `.next` in the code). The cache was deleted; `tsc` then needs the route types the build writes, so it was run again after `npm run build` and passed.
- Clean-up: the `[TEST]` expense deleted in the app, and then removed from the local database, as the app's Delete only hides it (`[TEST]` rows: 0); the test browser's Appearance and experimental switches cleared and it signed out (`/api/auth/session` empty), as it was before; `npm run allow -- remove demo@example.com` run; the local servers stopped. Noted, not changed: two "… 2" copies of PostgreSQL's internal cache files in the local database folder (`web/.pglite`), from the same iCloud syncing; they aren't the tests'.

### Assumptions and Notes
- **Confirmed (15 December 2026):** after the deploy, the owner checked on their phone that in the Glass Theme every card (Log, Summary, Settings, Categories & budgets, Currency and Experimental features) has the same shadow as History's days, in light and dark, with Log's box and History's search unchanged.

---

## 15 December 2026 — README Check

- The owner asked whether the README needed an audit. Its links, the model name, the versioning steps and the proof of concept's description were checked and are correct; five points were out of date or missing, and the owner approved all five.
- `README.md`: the user guide is called "Hercules User Guide", its name since today's rewrite (the file name is unchanged); Application Screens have "a short caption", no longer one line; the introduction mentions other currencies, spending pace, CSV export and the experimental features with their five themes; the July 2026 diagrams (wireframes, entity relationships, logging an expense) are listed as a record, not the app as it is now; `Hercules.command` is listed.
- `web/README.md` (the guide's name) and `CLAUDE.md` ("a short caption") match.
- `Hercules.command`: it opened a folder that no longer exists, by its full path on the owner's Mac. It now finds the `poc` folder beside itself, so it works wherever the repository is.
- Checks: every file link in the README resolves; the script's syntax is valid, and run from another folder it reaches `poc/`, its `venv` and `cli.py`. The command-line app itself wasn't started.
- Documents and the proof of concept's launcher only, so the app version stays at 1.22.2.

---

## 15 December 2026 — Document Integrity Check After 1.22.2

- Since the last check (`311a6d1`), 13 commits: versions 1.22.0 to 1.22.2, Application Screens' new captions, the user guide's rewrite, the Glass Theme mockups and the README check. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.33, Architecture 1.09, Test Plan 2.17, Charter 0.17, Project Plan 0.19). `web/package.json`, its lock file and the CHANGELOG read 1.22.2; all 97 releases in the CHANGELOG have a tag, local and on GitHub, and v1.21.1 to v1.22.2 are annotated tags on their release commits. The 14 user guide pictures were identical to their Application Screens drawings. The public pages broke no content rule; the live home page, guide, screens and flow pages matched the repository. The links in the documents and READMEs lead to files that exist, and the worklog is dated. The rewritten user guide was read in full against the app. The Charter and Project Plan needed nothing.
- Found and fixed, with the owner's approval:
  1. Application Screens drawing 9.6 (Glass) still had the cards' old faint shadow: it now has 1.22.2's.
  2. The 1.22.2 worklog entry said no drawing shows the Glass Theme's cards, which hadn't been checked and was wrong: corrected in place, with a note. Lesson: look at the theme's own drawing before writing that the drawings are unchanged.
  3. The Expense Flow still showed version 1.22.0: now 1.22.2, in its top line and its header comment. The last check found the same slip, so `CLAUDE.md`'s version step now includes it.
  4. Caption 5.4 said "Look back at previous months", but Summary offers only the current month and the one before: now "Look back at the previous month", with "last month's spending".
  5. Caption 5.1 read "to a CSV" in the guide and "to CSV" on Application Screens: now "to CSV" in both.
  6. The guide mixed curly and straight apostrophes and quotes: straight in its text, as on Application Screens. Curly quotes inside the drawings stay, as the app shows them. A code comment on Application Screens said "one-line caption": now "short caption".
- Documents only, so the app version stays at 1.22.2.

---

## 15 December 2026 — Version 1.22.3: Summary's CSV Button, Solid Like Parse

- The owner found Summary's **CSV** button out of step with the rest of the app in the classic light and dark look, and asked whether it could share **Parse**'s design.
- The grey outline was the owner's choice in 1.3.3, over a solid button that competed with the total; the owner was reminded of this. Since then the Glossy and Glass themes have given CSV the same blue as Parse, so a solid button brings the classic look in line with them.
- Options were drawn in `design/csv-solid-mockups.html`, in light and dark beside Parse and the outline: A, Parse's colours at CSV's current size (36px high); B, Parse's colours and its full size (44px). A was recommended, as B is almost as tall as the total. The owner chose **A**.
- `globals.css`: the button takes the main buttons' colours. `mono.css` now sets its own background and text colour, which it used to take from the classic button, so it stays outlined. The outline's colour, `--edge`, was used nowhere else and was removed.
- Specification 1.34 (Section 4.5), Architecture 1.10 (decision 35), Test Plan 2.18 (R-01), the CHANGELOG, the Expense Flow's version, and the Summary drawings on Application Screens (5.1 to 5.4) and in the guide.
- Tests: `tsc`, `eslint` (the one known warning) and the build passed; the first build stopped on a duplicate file iCloud had made in `.next` ("LOG 2"), and passed once `.next` was deleted. On the demo account, at phone size: the button is black with white text in light and near-white with dark text in dark, 36px high; with each of the five themes' styles applied in turn, light and dark, each kept its own button; the CSV download still answers with the month's file. The guide's 14 pictures match Application Screens.
- Clean-up: no test data was created; the test browser was signed out, the demo account removed from the local allow-list, and the local servers stopped.
- **Confirmed (15 December 2026):** after the deploy, the owner checked on their phone that Settings shows 1.22.3, that Summary's CSV button is solid in classic light and dark and smaller than Parse, that tapping it still gives the month's file, and that it stays outlined in the Mono Theme.

---

## 15 December 2026 — Document Integrity Check After 1.22.3

- Since the last check (`790e622`), two commits: version 1.22.3 and its worklog confirmation. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.34, Architecture 1.10, Test Plan 2.18, Charter 0.17, Project Plan 0.19). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.22.3; all 98 releases have a tag, local and on GitHub, and v1.22.3 is an annotated tag on its release commit. Outside the history entries, no document still describes the classic CSV button as outlined. The 14 user guide pictures and their drawing styles matched Application Screens. The public pages broke no content rule; the four live pages matched the repository. The links in the documents and READMEs lead to files that exist, and the worklog is dated. The Charter and Project Plan needed nothing.
- Found and fixed, with the owner's approval: Application Screens and the guide still defined the old CSV outline's grey (`--m-edge`), which nothing used after 1.22.3. Removed from both; nothing looks different.
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Architecture Review

- The owner asked for a check of the Architecture document. All 59 decisions were read, and the files, functions and settings they name were checked against the code, with many of the specifics (layout widths, icon sizes, the parse limit, security headers). Every dated update matches the CHANGELOG; links and cross-references work; the version history has no gaps; the price given for Claude Haiku 5.5 is right.
- Found and fixed, with the owner's approval (Architecture 1.11):
  1. Wording that later updates had replaced still read as current: now struck through, with a pointer to what replaced it, in decisions 35 (CSV outlined), 40 (only this month's merchants), 54 (each alert once a day) and 58 (anodised and plain steel buttons).
  2. Decision 39 stopped at the fourth experimental feature: it now names all eight.
  3. Decision 54 named alert styles for three themes: the Redmond and Brushed Metal themes have their own too.
  4. Decision 31's list of shared code left out files added since November: now included.
  5. Missing full stops in decisions 54 and 58, and the 1.21.1 and 1.22.0 notes in decisions 28, 49 and 58 put in the usual "Updated" form.
  6. A sentence at the top of the Decision Record says the numbers follow the order decisions were made, as they are grouped by topic.
  7. Found while checking the fixes: the `||` in decision 42's command counted as table borders, so GitHub cut the row off partway. Now escaped, and the row shows in full.
- Not checked, as they live in the owner's accounts: the Vercel plan, the US$5 spend limit, Neon's region and the live database address (`sslmode`, Known Gaps).
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Test Plan: Section 6's Missing Column

- Found during the Architecture review: Section 6's table (After Every Deploy) had three columns, but S-05 to S-14 had four cells, and GitHub drops the extra one, so their expected results didn't show on the page.
- Test Plan 2.19: the table has a Steps column, with the same headings as the other sections, and S-01 to S-04, which had their steps in the name or the expected result, are split to match. What is checked hasn't changed.
- Checked with GitHub's own formatter: every row of the table shows all four cells. Every other table in the Specification, Architecture, Test Plan, Charter and Project Plan already had matching columns.
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Architecture: Second Review

- The owner asked for another check of the Architecture document. All 59 decisions were put through GitHub's own formatter and show in full, and the decisions on currency, merchants, budgets, alerts, bar animation, the themes and the Escape key were compared with the code. No decision was wrong, and the first review's edits hold.
- Four small wording slips found and fixed, with the owner's approval (Architecture 1.12):
  1. Decision 47: the loading screen's half second counts from when the app's script starts, not from page start.
  2. Decision 51 still described three themes, with Mono applied first if more than one was saved: a dated note says there are five, and that Brushed Metal comes before Mono.
  3. Decision 56: the 1.18.1 and 1.18.2 notes put in the usual dated form, missed in the first review.
  4. Decision 40: "the known gap below" is described above it, so it now says "above".
- Not checked, as before: what lives in the owner's accounts (the Vercel plan, the spend limit, Neon's region and the live database address).
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Project Charter: Accuracy Review

- The owner asked for a check of the Project Charter. Its facts were compared with the Specification, Architecture, Project Plan, CHANGELOG and code: no wrong facts. Dates, early deliveries, the data model, the starter categories, the currency rules, the privacy note and the security review all match.
- Fixed, with the owner's approval:
  - **Project Charter 0.18:** a title, as the other documents have; the dashboard non-goal notes the daily budget bars and Daily Budget Alerts, delivered early; the core flow says phone, tablet or computer, and the review card (also in the Goals) rather than a confirmation screen; the data model is no longer marked "Proposed"; "i.e." corrected and the problem statement's last awkward phrase reworded.
  - **Project Plan 0.20:** the same sentence in its problem statement.
  - **Specification 1.35:** the Purpose said its features were in Sections 4.1–4.17; they run to 4.19.
- Noted: the documents searched hold no results for two success criteria (under 30 seconds to log a day's expenses; under 10% needing manual correction). The second could be measured from `was_edited`, if the owner wants.
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Project Plan: Accuracy Review

- The owner asked for a check of the Project Plan. Its features, limits and dates were compared with the code, Specification, Charter, Go-Live Checklist and CHANGELOG: all match, including the eight experimental features and the 100 parses a day.
- Five wording points fixed, with the owner's approval (Project Plan 0.21):
  1. The Vision Box said no one else can see a person's expenses. That holds between users, but whoever runs the app can reach the database, and expense text goes to Anthropic for parsing. It now says other invited users can't see them.
  2. "Confirmation Screen" is now "Review Card", as in the Charter.
  3. Phase 3 lists spending pace among the early deliveries, as the Charter does.
  4. The risks include the security review of 20 November 2026, as the Charter does.
  5. Small slips: "Demonstrate" in the objectives, the features point to the Specification rather than a future backlog, and Section 8 uses Section 7's full name.
- Not checked, as they live in the owner's accounts: that the US$5 spend limit and the Vercel Hobby plan are still in place.
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Specification: Full Check Against the Code

- The owner asked for a full check, the first since 11 December. Every section except the version history was read in full against the app's code: the pace rules, today's budget, alerts, currency rules, CSV, confirmations, Escape, the data model and the five themes' styles. The worked examples add up and every section referred to exists. The app wasn't run.
- Nine points fixed, with the owner's approval (Specification 1.36):
  1. 4.12: the Glass Theme's cards have no grab handle (the Test Plan already said so).
  2. 4.6: tapping a currency asks first, rather than saving straight away, and the page's note is quoted as it reads.
  3. 5.3: Intelligent Merchant Selection uses this month's and last month's merchants (since 1.5.6).
  4. 5.4: the limit is 100 parses in any 24 hours, saved or not.
  5. 4.19: only the clear buttons in the Log box and History's search are steel.
  6. New Section 5.5 lists the input limits, which were only in the code (and the 500 characters in the Test Plan).
  7. Small behaviours added: Escape clears History's search (4.3), the build code beside the version (4.4), and the CSV's protection for text starting with a tab or a line return (4.5).
  8. "Confirmation screen" is now "review card", as in the Charter and Project Plan.
  9. 4.10: the loading screen's half second counts from when the app's script starts, as in the Architecture. Stray divider lines and blank lines tidied.
- Noticed in the app, not changed: the retire message says "from Categories", though the page is now Categories & budgets; and "Delete this expense?" shows the amount without its currency.
- Documents only, so the app version stays at 1.22.3.

---

## 15 December 2026 — Document Integrity Check After the Day's Reviews

- Since the last check, only documents had changed: the reviews of the Architecture (twice), Test Plan, Charter, Project Plan and Specification. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.36, Architecture 1.12, Test Plan 2.19, Charter 0.18, Project Plan 0.21). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.22.3; all 98 releases have a tag, local and on GitHub. Every experimental feature is in the Specification, Architecture, Test Plan and Project Plan. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, and the four live pages matched the repository. The links work, every Specification section and Architecture decision mentioned exists, and the worklog is dated.
- Found and fixed, with the owner's approval: Architecture decision 7 and the Project Plan's risk about model costs said "100 parses per user per day", which could be read as resetting at midnight. Both now say "in any 24 hours", as the Specification does and the app works (Architecture 1.13, Project Plan 0.22).
- Documents only, so the app version stays at 1.22.3.

---

## 16 December 2026 — Version 1.22.4: Tests for the Calculations, and the Experiments Tidy-up

### What Was Done

- The owner asked whether the code needs refactoring. Having read most of it, the answer was no: it is small, sensibly split, and the database queries are in one place. Two things were worth doing, and the owner chose both. Left alone: the similar closing code on the three cards, and the dark colours written twice in four stylesheets, as changing either would risk looks and behaviour already confirmed. Nothing looks or works differently, so no mockup was drawn.
- **Tests for the calculations** (Architecture decision 60): `npm test` in `web/` runs 31 tests of spending pace, today's budget, Daily Budget Alerts, dates, currencies and the CSV's text, using the Specification's worked examples where it has them. They use Node's own test runner, so no package was added. They are now part of the checks before every release; they don't run on Vercel.
- To make the pace rules testable, they moved out of Summary's note into one function, `paceOf` in `web/lib/pace.ts`, which now decides the note and the amber together.
- **Experiments tidy-up** (decision 39, on the to-do list since 20 November): only listed feature ids are accepted, so a wrong one fails the type check; every place a feature touches has the comment `Experiment: <id>`; and today's budget bar, used by both Log and Daily Budget Alerts, moved from the Log screen's file to `web/components/today-bar.tsx`.
- Documents: Architecture 1.14, Test Plan 2.20, `CLAUDE.md` and `web/README.md`.

### Checks

- All 31 tests pass. To check that they catch mistakes, ten rules were broken on purpose, one at a time: the tests failed every time.
- The old and new pace rules gave the same answer for all 313,992 combinations of amount, budget and day tried.
- **Switch-off path unchanged:** leaving out comments, the compiled parser and every stylesheet are identical to 1.22.3, so what's sent to the language model is too. The page-head script and the list of features are identical, and the code moved out of the Log screen is unchanged.
- A mistyped feature id was tried, and failed the type check.
- Type check and build passed; ESLint showed only the one known warning.
- On the demo account, in the test browser: editing an expense past today's budget filled the bar, turned it amber and showed the alert; Summary showed over pace in amber (bar, note and chart), on pace, under pace and budget used; each of the five themes switched on alone, and Brushed Metal was still on after a reload. No errors in the browser's console. Not tested: Parse with the real model, as its code is unchanged.
- Slip: the first comparison of the feature list said "identical" because its command hadn't run and two empty files were compared. Run again properly, the lists are identical. Lesson: check that a comparison has something in it.
- Clean-up: the five test expenses deleted, the demo account removed from the allow-list, and the test browser signed out with its switches cleared. 45 older `[TEST]` rows from 13 and 14 December are still in the local database, in the demo account and already deleted in the app; they were left alone.

### Assumptions and Notes

- The first run that publishes the public pages failed on GitHub's temporary "No artifacts named github-pages" error; a re-run succeeded, and all four live pages matched the repository.
- **Confirmed (16 December 2026):** after the deploy, the owner checked on their phone that Settings shows 1.22.4, that Log and Summary look the same as before, and that saving an expense still fills its bar under Today by category.

---

## 16 December 2026 — Version 1.22.5: Wording Fixes in the App

### What Was Done

- The owner asked whether the interface has any typos. All its on-screen text was read in the code: no spelling mistakes, but two wording slips and two messages worth improving. The owner approved fixing all four:
  1. The retire confirmation says a category can be restored from "Categories & budgets", the page's name (it said "Categories"; noticed on 15 December).
  2. Settings says "1 category" when only one is left, not "1 categories".
  3. The message at the parse limit reads "You've reached the limit of 100 parses in 24 hours. Please try again later." The old one said "Daily limit of 100 entries… try again tomorrow", but the limit covers any 24 hours and counts parses, saved or not.
  4. "Delete this expense?" shows the amount's currency: "$12.50" in a dollar default currency, and the code for any other currency, such as "USD 12.50", so a US dollar amount can't be read as the default's "$".
- Left alone: "Still loading..." on the loading screen uses three full stops where other messages use "…".
- Documents: Specification 1.37, Test Plan 2.21, the Expense Flow (the limit message), and Application Screens (the delete and retire confirmations); the user guide's copy of the delete drawing matches.

### Checks

- All 31 tests, the type check and the build passed; ESLint showed only the one known warning. The 14 user guide pictures match their Application Screens drawings.
- On the demo account, in the test browser: the delete confirmation read "$12.50" for an SGD expense and "USD 12.50" for a US dollar one; the retire confirmation named Categories & budgets; Parse at the limit showed the new message (100 parse records were added to the local database, so nothing was sent to the language model); and Settings read "1 category · 0 with a budget" with the category list cut to one in the browser.
- Clean-up: the two test expenses and 100 parse records deleted, the demo account removed from the allow-list, and the test browser signed out.

### Assumptions and Notes

- **Confirmed (16 December 2026):** after the deploy, the owner checked on their phone that Settings shows 1.22.5, that "Delete this expense?" shows the amount with its currency, and that the retire confirmation names Categories & budgets.

---

## 16 December 2026 — Document Integrity Check After 1.22.5

- Since the last check, two versions: 1.22.4 (calculation tests and the experiments tidy-up) and 1.22.5 (wording fixes). All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.37, Architecture 1.14, Test Plan 2.21, Charter 0.18, Project Plan 0.22). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.22.5; all 100 releases have a tag, local and on GitHub. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, and the four live pages matched the repository. Links, Architecture decisions and Specification sections mentioned all exist, and the worklog is dated.
- Found and fixed, with the owner's approval:
  1. Test Plan L-01 had lost a comma in 1.22.5, so two points ran together.
  2. The parse limit was still called "daily" on the Expense Flow (step 5's title and What's kept) and in the Test Plan (Section 3 and O-02), though it covers any 24 hours. It's now the "parse limit". The web README says it counts parses, saved or not.
  3. The page-head script's comment in `web/app/layout.tsx` read "Experiment: loading-screen, themes", so a search for `Experiment: themes` missed it. Both labels are now written in full.
  4. A comment in `web/components/currency.tsx` said tapping a currency saves it straight away; the app asks first.
- Test Plan 2.22. Only documents and code comments changed, so the app version stays at 1.22.5.

---

## 16 December 2026 — Expense Flow: "Client" and "Server"

- The owner asked for the swimlane diagram's lanes "Client side" and "Server side" to be named **Client** and **Server**, and for the rest of the page to follow.
- Reworded to match: the introduction ("the client", "the server"); the titles of steps 2 and 11 ("…to the server"); step 8 ("The server checks Claude's answer before responding to the client"); the end of step 13 ("Then replies to the client"); and Where each part runs ("one codebase in two parts: the client runs… and the server runs…").
- `CLAUDE.md`'s description of the page follows. Earlier worklog entries keep the old names. Only wording changed, so the app version stays at 1.22.5.

---

## 16 December 2026 — Version 1.22.6: Bars That Shrink

### What Was Done

- The owner asked for the bars under Today by category, and in the Daily Budget Alerts alert, to animate when an edit or delete lowers a category's total. Until now a shorter bar was drawn at once (1.18.0).
- Mockup: scenarios 7 to 12 added to `design/bar-fill-animation-mockups.html`. The owner approved them as drawn:
  1. Ending within today's budget, the bar shrinks to its new length in 0.6 seconds, the same speed as filling.
  2. From amber or red, it returns to the usual colour first (0.2 seconds), then shrinks. Keeping the colour until the end was set aside, as a short bar would look like a warning.
  3. A bar that stays full, such as red to amber, changes at once. A category's last expense of the day being deleted removes its row at once.
  4. The alert's bar and ring follow the same rules. When alerts show hasn't changed: after an edit that's still nearing or over, never after a delete.
- `web/components/today-bar.tsx`: `shrinks` beside `grows`, and one `playBar` for both directions. A new animation on a bar cancels what's left of the one before. `web/components/budget-alerts.tsx`: the ring moves both ways.
- Documents: Specification 1.38 (Sections 4.9 and 4.14), Architecture 1.15 (decision 56), Test Plan 2.23 (two new checks; M-58 and M-62 follow).
- Discussed just before and dropped for now: a row gliding to its new place when the order of Today by category changes.

### Checks

- All 31 tests, the type check and the build passed; ESLint showed only the one known warning.
- On the demo account, with the real Edit, Delete and Undo buttons and the bars read on every frame: 96% to 83% (bar, alert and ring); amber to 80%; "Monthly budget used" to 80%; red to 64% by a delete, with no alert; red to amber at once; a delete and then Undo (80% to 64% and back). Filling to amber and to red still works as before. A category's only expense deleted: its row went at once.
- Reduce Motion (simulated in the browser): the bar, alert and ring changed at once.
- All five themes: amber returned to the theme's own colour, then the bar shrank.
- Clean-up: the test expenses deleted, the demo account removed from the allow-list, and the test browser signed out.

### Assumptions and Notes

- **Confirmed (16 December 2026):** after the deploy, the owner checked on their iPhone that the bars shrink when a category's total drops.

---

## 16 December 2026 — Expense Flow: How a Merchant Name Is Chosen

- The owner reworded the purple note in Claude's reply at step 7: "The language model reviews and selects the most suitable option from this list of merchant names, and sends it back to the application. For example “ntuc” is returned as “NTUC FairPrice”."
- Step 7's own purple note follows, also in the owner's words, so "this list" has something to refer to: "Sends a list of merchant names, with an instruction to pick a name from this list, when the input text references one."
- The rest of the page was checked and still fits. Only wording changed, so the app version stays at 1.22.6.

---

## 16 December 2026 — Document Integrity Check After 1.22.6

- Since the last check: version 1.22.6 (bars that shrink) and two wording updates to the Expense Flow. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.38, Architecture 1.15, Test Plan 2.23, Charter 0.18, Project Plan 0.22). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.22.6; all 101 releases have a tag, local and on GitHub. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, and the four live pages matched the repository. Links, Architecture decisions, Specification sections and mockups mentioned all exist, and the worklog is dated.
- Found and fixed, with the owner's approval:
  1. Specification 4.9 said a bar that doesn't animate always stays full. A bar that appears when a budget is set on a "Budget not set" category isn't animated either; it's now listed.
  2. Comments in `web/app/globals.css` and `web/lib/budget-alerts.ts` mentioned only bars filling, not shrinking.
  3. Expense Flow, step 7's purple note: "Also sends a list of merchant names", as the list goes with the typed text and categories, not in their place.
  4. Expense Flow, Claude's reply at step 7: a comma after "For example".
- Specification 1.39. Only documents and code comments changed, so the app version stays at 1.22.6.

---

## 16 December 2026 — Expense Flow: Step 8 Reworded

- Step 8's title and text replaced with the owner's wording: "Review and complete Claude's response". It says "the server", as the lanes do. The Date sentence covers both cases: no date typed (Claude fills in today's date at step 7) and a date that isn't valid (the server replaces it with today's).
- The rest of the page was checked and needed no change. Only wording changed, so the app version stays at 1.22.6.

---

## 16 December 2026 — One Name for the Review Card

- The owner asked whether step 9 of the Expense Flow ("Show “Review before saving”") meant the review card, and to align the wording. The user guide already said "review card"; the Expense Flow said only "sheet", and the team documents used both.
- Expense Flow: step 9 is now "Show the review card", and "sheet" is "review card" in steps 10, 11 and 13 and in What can go wrong.
- Specification 1.40, Test Plan 2.24, Architecture 1.16: "review sheet", "edit sheet" and "category sheet" are now "review card", "edit card" and "category card". Still "sheet": confirmation sheets, the phone's share sheet, and where it describes how cards slide up. Version History rows, struck-through text, the changelog and earlier worklog entries are unchanged.
- Only wording changed, so the app version stays at 1.22.6.

---

## 16 December 2026 — Document Integrity Check After the Review Card Wording

- Since the last check: step 8 of the Expense Flow reworded, and one name for the review card. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.40, Architecture 1.16, Test Plan 2.24, Charter 0.18, Project Plan 0.22). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.22.6; all 101 releases have a tag, local and on GitHub. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, and the four live pages matched the repository. Links, Architecture decisions, Specification sections and mockups mentioned all exist, and the worklog is dated.
- Found and fixed, with the owner's approval:
  1. Comments in `web/components/screens/log.tsx`, `web/components/review-card.tsx` and `web/app/globals.css` still said "review sheet" and "edit sheet".
  2. Architecture decision 45 still said "used by both kinds of sheet".
- Suggested and not needed, by the owner's choice: a line in `CLAUDE.md` recording the names.
- Architecture 1.17. Only documents and code comments changed, so the app version stays at 1.22.6.

---

## 16 December 2026 — Version 1.23.0: Log Screen Tabs (Experimental)

### What Was Done

- The owner found the Log screen long on a phone, with Today by category pushed further down by each expense, and asked to try the two lists under separate tabs, as an experimental feature, to decide later which view to keep.
- New switch **Log Screen Tabs** (id `log-tabs`), off by default. On a phone, two tabs, **Expenses** and **By category**, sit in the fixed top band under Spent today and stand in for the two headings. The last tab tapped is kept on the device and opens next time. Wider windows keep both lists side by side.
- A Daily Budget Alert's tap opens By category at the right row, without changing the remembered tab.
- Chosen from the mockup (`design/log-tabs-mockups.html`): tabs that stay fixed rather than scroll away, and the names "Expenses" and "By category" over "List View" and "Category View", and "List" and "Categories".
- Code: `web/components/log-tabs.tsx`, the styles at the end of `web/app/globals.css`, and marked places in `log.tsx` and `budget-alerts.tsx`.
- Specification 1.41 (new Section 4.20), Architecture 1.18 (decision 61), Test Plan 2.25 (new Section V), Project Plan 0.23. Application Screens: the new switch in drawing 9.1, "2 of 9 on" in 6.1 (and the user guide's copy), and a new drawing 9.10.

### Checks

- The 31 calculation tests, type check and build passed; `eslint` shows only the known warning.
- On the demo account, in the browser at phone width: both tabs, the tabs staying in place while scrolling, each list starting at its top, the remembered tab after a reload, a day with nothing logged, and a day with only another currency. An alert's tap was checked in the classic and Glass themes.
- **Found and fixed while testing:** in all five themes both lists showed under either tab, as the themes' panels set `display` themselves. The feature's rules are now stronger, and the right list was confirmed in the classic theme and all five others, in light and dark, with both lists side by side in a wide window.
- **Switch off:** the Log screen's markup and the position and size of every element were identical to 1.22.6's, in a phone-width and a wide window.
- Not tested on a real phone.

### Assumptions and Notes

- With Expenses showing, the category bars' fill and shrink animations aren't seen: By category already shows the new lengths when it's opened.
- **Confirmed (16 December 2026):** after the deploy, the owner checked Log Screen Tabs on their iPhone. Which view to keep is still to be decided.

---

## 16 December 2026 — Version 1.23.1: Plain Message on the By Category Tab

### What Was Done

- The owner noticed that "Nothing spent in SGD today." (Log Screen Tabs, By category, with only other currencies logged today) had a box round it in the themes, and asked for plain text like "Nothing logged yet today."
- `web/components/screens/log.tsx`: the message is now the same kind of line as "Nothing logged yet today.", outside the columns the themes draw panels round. Two styles it no longer needs were removed from `web/app/globals.css`.
- Specification 1.42 (Section 4.20), Test Plan 2.26 (V-07).

### Checks

- The 31 calculation tests, type check and build passed; `eslint` shows only the known warning.
- On the demo account, with one USD expense today: the message shows on By category only, with no box, and its colour, size and distance from the top band are the same as those of "Nothing logged yet today." in the classic theme and all five others, in light and dark. In a wide window it doesn't show, as before.
- With the switch off, nothing is drawn: the line depends on the switch.

### Assumptions and Notes

- **Confirmed (16 December 2026):** after the deploy, the owner checked the plain message on their iPhone.

---

## 16 December 2026 — Document Integrity Check After Log Screen Tabs

- Since the last check: versions 1.23.0 (Log Screen Tabs) and 1.23.1 (its plain message). All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.42, Architecture 1.18, Test Plan 2.26, Charter 0.18, Project Plan 0.23). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.23.1; all 103 releases have a tag, local and on GitHub. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, and the four live pages matched the repository. The READMEs are up to date, and the worklog is dated. The 31 calculation tests and the type check passed.
- Found and fixed, with the owner's approval:
  1. Architecture decision 39 stopped at eight experimental features; Log Screen Tabs is the ninth.
  2. Architecture decision 61 didn't mention 1.23.1's plain message.
  3. `CLAUDE.md`'s list of Log Screen Tabs' styles left out `.log-tab-empty`.
- Left as it is, by the owner's choice: Specification 4.9 doesn't describe bars moving when fresh figures arrive just after Log is opened.
- Architecture 1.19. Only documents changed, so the app version stays at 1.23.1.

---

## 16 December 2026 — Test Plan Check: Eight Fixes Pending

**Status: pending.** The owner asked to be reminded of these later. Nothing below has been changed yet; ask before making the fixes, and recheck each point first, as the app may have moved on.

- The Test Plan (2.26) was checked in full against app 1.23.1 and the Specification (1.42). All 320 tests were read; none were run by hand. The messages and pace figures match the app, every test number, drawing and file mentioned exists, and the 31 calculation tests passed.
- To fix:
  1. **H-03, R-02, R-03, R-11 and S-08** add up every amount in History or the CSV, but Summary's total counts only the default currency. Add up the default currency's rows only. R-02 should say expenses "dated" this month, not "logged".
  2. **B-23, B-25, U-03 and other daily budget tests** can't pass on the last day of the month: today's budget is then all that's left, so the monthly message shows. Add a note in Section 2 to run them on another day.
  3. **M-15, and Specification 4.10:** when loading fails, the loading screen still stays for at least half a second. Only going offline is immediate.
  4. **Section 2, sample data:** it covers September, October and 1 to 7 November 2026 only, not "about three months". Say so, and to add `[TEST]` expenses for the current month.
  5. **Labels:** A-04, C-06, L-11, M-13, M-14 and M-15 need **[Developer]**; T-07 needs **[Claude]**.
  6. **Drawings:** M-73 should compare with drawing 9.9, not the mockup; Section V should mention drawing 9.10.
  7. **New O-06, input limits:** merchant 200 characters, remarks 1,000, category name 50; amount and monthly budget at most 10,000,000.
  8. **New O-07, parsing fails:** "Parsing failed. Please try rephrasing." shows, and the typed text stays.
- These would make the Test Plan 2.27 and the Specification 1.43, with the app version unchanged.
- On the owner's Mac only: the type check reports eight errors in duplicate generated files in `web/.next` (such as `routes.d 3.ts`), not in the app's code. Clear them before the next app change.

---

## 16 December 2026 — Application Screens: Caption 4.3 Reworded

- The owner pointed out that "Clear search results." could be read as an instruction to clear the results, more so beside the drawing's ×.
- It now reads: "**No search results.** Hercules lets you know when nothing in the selected month matches your search." The owner chose the title from three proposals and asked for the ending "rather than leaving you wondering" to go.
- The caption is only on Application Screens, so the user guide is unchanged. Checked in the local preview. The app version stays at 1.23.1.

---

## 17 December 2026 — Application Screens: Pie Chart Added to Drawing 5.4

- The owner noticed that drawing 5.4 (Summary for the previous month) had no pie chart. The app shows Share of spend for any month with expenses, so the drawing was wrong, not the app.
- Added below the categories, worked out from the drawing's own October amounts and grouped as the app does it: Rent 51%, Food & Dining 16%, Groceries 11%, Shopping 9%, Transport 5% and "Everything else (2)" 8%.
- The user guide doesn't use drawing 5.4, so it's unchanged. Checked in the local preview, in light and dark. The app version stays at 1.23.1.

---

## 17 December 2026 — AGENTS.md Added for Codex

- The owner now uses Codex beside Claude Code on the same folder. Codex reads `AGENTS.md` automatically, not `CLAUDE.md`, so it wouldn't have seen the project's rules.
- Added a root `AGENTS.md` that tells it to read and follow `CLAUDE.md`, which stays the only full copy of the rules. It repeats the few that are hardest to undo if broken, and adds how to work safely beside another agent. `web/AGENTS.md` is unchanged.
- The README's file list now includes it. Not tested in Codex itself. The app version stays at 1.23.1.

---

## 17 December 2026 — First-Visit Product One-Pager Mockup

- The owner asked for a one-page introduction for people seeing Hercules for the first time, and chose the product-first direction over a screen-first or problem-to-solution opening.
- Added `design/product-one-pager-mockup.html` as a standalone draft. It introduces natural-language expense logging, review before saving, budgets, History, CSV export, the invite-only audience and account privacy, with an app illustration and links to the existing guide and screen pages.
- The browser pane blocked opening the local file for preview. The owner needs to open the mockup directly for review. No application tests were run; this is a design mockup, not an app change. No other project pages were changed.

---

## 17 December 2026 — One-Pager Illustration Spacing

- The owner spotted that the caption overlapped the phone illustration at the bottom of the one-page mockup.
- The illustration and caption now flow vertically with a dedicated gap, keeping the caption below the phone.
- No application tests were run; this is a layout fix to the standalone mockup. Browser preview remains unavailable because the browser pane blocked the local file URL.

---

## 17 December 2026 — One-Pager Mockup: Checked in the Browser and Four Corrections

- Checked the draft (`design/product-one-pager-mockup.html`) through a local web server, which avoids the blocked file address noted in the two entries above. At desktop, tablet and phone width nothing is cut off, the caption sits clear of the phone, every link opens and there were no errors.
- The owner approved four changes:
  - "Spent today" in the illustration is now $30.00, matching the one expense listed (it said $32.10).
  - The three small headings above the titles now share one look, small and green. Two of them were larger and grey, because a general paragraph style overrode theirs.
  - "A personal expense tracker for your circle" is now "A private expense tracker, by invitation", since the first could suggest that people share their expenses.
  - Removed the Today by category section from the illustration, as the review card covered it completely.
- The illustration still leaves out Remarks and Discard, as a simplified picture. If the page is published, its links and logo need the website's addresses, and it needs adding to the publishing workflow with "← Hercules home" at the top.
- After the changes, checked at desktop width in light and phone width in dark. The app version stays at 1.23.1.

---

## 17 December 2026 — One-Pager for an International Audience

- Revised the product introduction at the owner's request. The mock leads with typing an expense in plain language, reviewing the details, and seeing where money goes. It describes account privacy and sends visitors to the guide and screen gallery.
- Replaced the local merchant examples in the phone illustration with a fictional railway and a euro fare. Removed decorative step labels and tightened the descriptions of budgets, history and CSV export.
- Reloaded the local browser preview and checked that the revised phone illustration and its caption were legible and separated at the review window's width. HTML mock only.

---

## 17 December 2026 — One-Pager: AI Explanation in the Review Step

- Removed the standalone privacy callout and its navigation link at the owner's request. Kept the AI explanation verbatim in the review step, where readers learn what happens to the text they enter.
- Checked the mock's source for the removed section and confirmed the AI explanation appears once.

---

## 17 December 2026 — One-Pager: Free and Open Source

- Added a short note below the Explore Hercules links and pointed it to the repository already linked from the Hercules home page. Checked the HTML and ran the Git whitespace check.

---

## 17 December 2026 — One-Pager: Clearer Expense Flow Link

- Changed the link label to “See how an expense is saved” so visitors know what the Expense Flow diagram shows. Verified the link still points to the diagram.

---

## 17 December 2026 — Product One-Pager Published as a Standalone Page

- The owner asked for the one-pager to go live beside the project home page, with no links to it from any existing page, so they can test it at their own pace. It's published as `product.html` from a new root file, `Project Hercules - Product One-Pager.html`.
- The content is the draft's, unchanged. Only its links now use the website's addresses, and its logo is built into the page.
- The wording is for a global audience by the owner's choice, for this page only, so it doesn't say that Hercules is invite-only. Every other page and document still does.
- The publishing workflow, the README and `CLAUDE.md` now include the page.
- Two points raised with the owner and left as they are for now: the illustration shows "€12.00", where the app writes "EUR 12.00"; and the CSV text doesn't say that Summary covers only this month and last month.
- Checked before publishing: built a local copy of the site with the workflow's own copy commands and confirmed every page the one-pager links to is there, and looked at the page in the browser. The app version stays at 1.23.1.

---

## 17 December 2026 — One-Pager Mockup: Sticky Navigation

- Pinned the top navigation while scrolling and added space for section links to land below it. Confirmed in the narrow browser preview that the header stayed visible after tapping See how it works.

---

## 17 December 2026 — One-Pager Mockup: Copy Edits

- Recorded the owner's revised hero, the “Say it. Check it. Save it.” steps, and the updated feature and Explore copy in the mockup. Reviewed the diff and ran the Git whitespace check.

---

## 17 December 2026 — Product One-Pager: Revised Wording Published

- The live page (`product.html`) now matches the draft in `design/`: the menu that stays visible while scrolling, and the owner's revised wording.
- Three fixes the owner approved, made in both files: the browser tab title uses the new headline; the illustration shows "EUR 12.00", as the app writes it, not "€12.00"; and the headline has a curly apostrophe like the rest of the page, with two hyphens used as dashes now full stops.
- The CSV point in the entry above no longer applies, as the new wording doesn't say which months can be downloaded.
- Checked in the local preview at desktop width in light and phone width in dark: nothing cut off, and the menu links land clear of the fixed menu. The app version stays at 1.23.1.

---

## 17 December 2026 — Document Integrity Check After the Product One-Pager

- Since the last check: caption 4.3 reworded, the pie chart added to drawing 5.4, `AGENTS.md` added, and the product one-pager drafted and published. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.42, Architecture 1.19, Test Plan 2.26, Charter 0.18, Project Plan 0.23). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.23.1; there are 103 release tags, local and on GitHub. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The public pages broke no content rule, the five live pages matched the repository, and the one-pager matched its draft. Links to project files work, and the READMEs are up to date.
- Found and fixed, with the owner's approval, all in `CLAUDE.md`:
  1. The list of key documents left out the one-pager.
  2. The rules for the home link and the Light / Dark switch didn't cover the one-pager.
  3. The integrity check's steps didn't cover the one-pager.
  4. Nothing said that the one-pager has a draft and a published copy, or which to change first.
- Still waiting: the eight Test Plan fixes noted on 16 December. Only documents changed, so the app version stays at 1.23.1.

---

## 17 December 2026 — One-Pager Mockup: Footer

- Updated the draft footer to “Hercules · Smart expense tracker” and removed its home link. The logo still links to the home page. Checked the draft HTML and ran the Git whitespace check.
- After approval, applied the footer to the GitHub Pages source and updated the project instructions to reflect the logo as the home link. The owner's earlier caption and example edits were kept separate from this commit.

---

## 17 December 2026 — Product One-Pager: Hand Edits

- Recorded the owner's revised illustration caption and coffee example in the GitHub Pages source. Reviewed the two edits and checked the diff for whitespace errors.

---

## 17 December 2026 — Log Screen Tabs at Wider Widths

- Added an interactive draft in design/log-tabs-wide-mockups.html. It compares the current side-by-side view with a centred tabbed list and a split layout with the entry box beside the tabs.
- Opened the mock in the browser, selected both options and verified that By category shows the budget bars. The app experiment was not changed.

- Reworked the preview using the classic app's Log styles and structure, including the entry box, expense rows, budget bars and bottom navigation. Added Light and Dark controls. Checked the split layout and category tab in the browser, then reduced the preview's minimum width to fit the review pane.

- Aligned Option A's tabs and selected list with both edges of the expense entry box. All three now use the Log screen's content width. Checked the CSS and Git whitespace.

---

## 17 December 2026 — 1.24.0: Log Screen Tabs at Every Width

- The owner chose the centred list (A) over placing the input beside the tabs (B). The tabs and selected list span the input width. Only the experimental CSS changes behaviour. Updated the specification, decision 61, manual tests, version, changelog and Expense Flow.
- Used a separate local database and fresh Chromium sessions. Verified the demo session before each browser run. With 12 test expenses across six categories, compared the input, columns, headings, rows and bar positions and sizes with the switch off before and after at 390, 820 and 1366 pixels. All matched. With tabs enabled, clicked both tabs at all three widths in classic and each of the five experimental themes. Each showed one list aligned with the tabs and input. Captured both desktop views.
- All 31 automated tests passed. TypeScript and production build passed. ESLint reported only the known client.ts warning. Removed the test expenses, verified zero test rows, cleared demo budgets, removed demo access and stopped the temporary app and database. Browser checks used simulated widths.
- **Confirmed (18 December 2026):** after the deploy, the owner checked Log Screen Tabs at the wider width on their Mac.

---

## 17 December 2026 — Product One-Pager: Draft Brought Up to Date, and a Made-Up Café

- The owner's caption and coffee example were only in the published page, so copying the draft across would have lost them. Both are now in the draft, and the two files match again.
- The coffee example is now "Coffee for $4.50 at the station café" in both, so the public page doesn't name another company.
- A comment in `web/components/screens/log.tsx` still described Log Screen Tabs as "on a phone"; since 1.24.0 they show at every width. Only the comment changed, so the app version stays at 1.24.0.
- Checked: the draft and the published page match apart from their expected differences, and the example fits its card at desktop and phone width. The code passes `npx tsc --noEmit`.

---

## 17 December 2026 — One-Pager Feature Illustration Mockup

- Created a separate draft showing three small Hercules interface illustrations in place of the feature icons. The panels show a monthly budget bar and pace marker, two matching expenses in a History search, and a CSV preview.
- Opened the mockup in the local browser and checked all three cards in the narrow dark preview. Kept the base draft and published source intact.
- After the owner approved the preview, copied the three illustrations and their styles into the main draft and GitHub Pages source. Checked that both copies match the preview in the feature section and ran the Git whitespace check.

---

## 17 December 2026 — Product One-Pager: Headline Wording

- The owner approved “Log expenses the way you’d say them” for the headline and browser tab title in the draft and published source. The owner chose to keep “Hercules uses AI to understand what you’re saying” under “Check it.”
- Checked the headline, tab title and “Check it” copy in the local browser preview. This is a copy edit to the standalone page, so the app version stays at 1.24.0.

---

## 18 December 2026 — Product One-Pager: How It Works Illustrations

- Added interface illustrations to “Say it,” “Check it” and “Save it,” following the same café expense from text entry through review to the saved log. Used the pale green tiles and inset panels from “Understand your spending.”
- The owner approved the mockup and asked to publish it. Updated both the draft and GitHub Pages source while preserving their page-specific links and logo.
- Reviewed the published source in the local browser at the How it works section, in light mode. The input, review details and saved expense with its budget bar were clear at the preview width. The Git whitespace check passed.
- This static one-pager change does not affect the app version, which remains 1.24.0.

---

## 18 December 2026 — 1.24.1: Redmond Log Tabs Spacing

- The owner chose Option A: an 8px gap below **Spent today**, up from 4px, rather than Option B's 12px. Kept the change scoped to Redmond Theme and Log Screen Tabs together. The mock is `design/redmond-log-tabs-spacing-mockups.html`.
- Updated the Specification (1.44), Architecture (1.21), Test Plan (2.28), app version, CHANGELOG and Expense Flow version.
- In the local demo account, confirmed the rendered Redmond Log tabs have an 8px margin. With Redmond Theme off, the existing 14px margin returns; with Log Screen Tabs off, the original Today and Today by category lists return.
- Parsed and saved one `[TEST] coffee 1.00` expense, then deleted it in the app and removed its local row and parse event. Confirmed no matching test expense remained. Signed out the demo browser, left both switches off, and stopped the local app and database.
- All 31 automated tests passed; TypeScript passed; the production build passed. ESLint reported only its known warning in `web/lib/client.ts`. `git diff --check` passed.
- The restricted shell initially blocked loopback access; rerunning the local app and database with local process access resolved it.
- **Confirmed (18 December 2026):** after the deploy, the owner checked the Redmond tab spacing on their iPhone.

---

## 18 December 2026 — Test Plan: The Eight Fixes

- Made the eight fixes listed on 16 December ("Test Plan Check: Eight Fixes Pending"), after the owner approved the wording. Test Plan 2.29, Specification 1.45. The app version stays at 1.24.1, as only documents changed.
- Two points differ from the list. The note on a month's last day is a general rule, not a list of tests, since others are affected too (such as M-58 and V-06). O-07 starts the app with a made-up API key, so it needs no real one.
- Before the edits, checked the behaviour in the local app on the demo account:
  - **Totals:** with 10.00 and 5.50 in SGD and USD 120.00 this month, Summary showed $15.50 and listed the USD as not included. The CSV held all three rows.
  - **Loading fails:** with the expenses route made to return an error for the test, the loading screen left within a second, "Still loading..." never appeared, and the Log screen showed.
  - **Labels:** without an API key, "450 baht" and "30 pesos MXN" came back as SGD, so T-07 does need Claude.
  - **Input limits and parsing failure:** the limits and all three messages were as written in O-06 and O-07.
- Checked without the screen: the last-day rule, by running the daily budget calculation for 18 and 31 December; going offline, the sample data's dates and the other labels, by reading the code.
- Noticed, not changed: when the expenses can't be loaded, Log shows "Nothing logged yet today." and $0.00, the same as a day with nothing logged. Left for the owner to decide.
- Put the route back, deleted the two test expenses and the parse records, removed the demo account's access, signed out, and stopped the app and database. The duplicate files in `web/.next` noted on 16 December are gone.

---

## 18 December 2026 — 1.24.2: A Clear Message When Expenses Can't Be Loaded

- Found while checking the Test Plan earlier today: when the expenses couldn't be loaded, Log looked like a day with nothing logged. History and Summary did the same ("No expenses in December.", $0.00). The cause was shared: a failed load was kept as an empty list.
- Mockup `design/failed-load-mockups.html`: a plain line with a link (A), or a centred message with a button (B). The owner chose B, as recommended, for all three screens.
- A failed load is now recorded as failed (`web/lib/client.ts`), and the three screens show one shared message (`web/components/load-failed.tsx`). **Try again** loads everything that failed; it also happens by itself when the device is back online.
- The Loading Screen's check in `hercules-app.tsx` and the Log Screen Tabs' check in `log.tsx` were adjusted to match: the loading screen still gives way when loading fails, and the tabs don't show. Neither changes anything when loading works.
- Updated the Specification (1.46, Section 4.17), Architecture (1.22, decision 23), Test Plan (2.30, M-90 to M-92), CHANGELOG, app version and the Expense Flow version.
- Tested in the local app on the demo account, with a temporary test switch in the expenses and summary routes, since removed:
  - At phone width, Log, History and both months on Summary showed the message and a dash, with no "No expenses" or $0.00. **Try again** brought back the placeholders, then the figures.
  - Offline was simulated in the browser: loaded months stayed, an unloaded month showed the offline message without a button, and it loaded by itself once back online.
  - Checked Log in all five themes with Log Screen Tabs on (no tabs showed), Loading Screen with the Glossy Theme, Summary in dark Glass and Redmond, and wide windows in dark classic and Brushed Metal.
  - Saving an expense after a failed load brought the list back.
- All 31 automated tests, TypeScript and the production build passed; ESLint showed only its known warning. Not tested on a real phone or with a real loss of signal.
- Known and left as is: if only the categories fail to load, Categories & budgets keeps showing "Loading…".
- Deleted the two test expenses and the parse record, removed the demo account's access, signed out, and stopped the app and database.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that the message shows when expenses can't be loaded.

---

## 18 December 2026 — 1.24.3: The Same Message for Categories

- The gap left open in 1.24.2: if the categories couldn't be loaded, Categories & budgets kept showing "Loading…". The owner asked for it to be fixed too.
- It now shows "Couldn't load your categories" with **Try again**, using the same shared message as the other screens. Its row on Settings says "Couldn't load" instead of "Loading…". No new mockup: it's the layout the owner chose for 1.24.2.
- The page also loads the categories afresh each time it opens, as the other screens do with their data.
- Updated the Specification (1.47, Section 4.17), Architecture (1.23, decision 23), Test Plan (2.31, M-93), CHANGELOG, app version and the Expense Flow version.
- Tested in the local app on the demo account at phone width, with a temporary test switch in the categories route, since removed: the Settings row and the page in the classic light theme; the offline message (simulated) and the return of the button once online; **Try again**, after which the 13 categories and the Settings count showed; and the page in all five themes. One Mono picture caught "Loading…"; opening the page five more times showed the message within a tenth of a second each time.
- All 31 automated tests, TypeScript and the production build passed; ESLint showed only its known warning. Not tested on a real phone or with a real loss of signal.
- Known and left as is: if the categories fail to load but the expenses don't, the Category list on the edit card is empty.
- Removed the demo account's access, signed out, and stopped the app and database. No expenses were added.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that Categories & budgets works as usual. The message itself was only seen in the local app.

---

## 18 December 2026 — Summary Accordion Motion (1.24.4)

- The first draft mistakenly used Brushed Metal after I misidentified the screenshot. The owner clarified it was Glossy and asked for Classic Light and Classic Dark previews. Reworked `design/summary-accordion-animation-mockups.html` to compare a restrained slide with a more noticeable slide-and-fade in both classic appearances.
- Checked both appearances in the local browser. Opened and closed the chart and nested **Daily figures** panel in both options; confirmed closing the chart resets the table in the light view. Reduced-motion styling is included, but the browser's system preference was not changed during this review.
- The owner approved Option A. The Summary chart now opens and closes with a shared 220 ms vertical slide, with no fade. The chart stays mounted during the slide, becomes inert and hidden from assistive technology as soon as it closes, and unmounts at the end so **Daily figures** resets on the next open. Reduced motion disables the transition.
- Updated the Specification (1.48, Section 4.1), Architecture (1.24, decision 62), Test Plan (2.32, J-08 and M-94), CHANGELOG, app version and Expense Flow version (1.24.4).
- Checked locally while signed in to the demo account: the chart opened in Classic Light and Dark, Glossy, Glass Light and Dark, Mono, Redmond Light and Dark, and Brushed Metal Light and Dark. Checked at phone width and a 1280-pixel wide viewport. Opened **Daily figures**, closed and reopened the chart, and confirmed the disclosure reset. Arrow-key chart inspection still showed its tooltip.
- The browser's reduced-motion preference was not emulated. To check switching, added one `$1.00` `[TEST]` bus expense to Transport through the local keyword stand-in; opening Transport closed Food & Dining, and its **Daily figures** started closed. Deleted the expense in the app, confirmed Summary returned to its prior $10.00 total, then permanently removed the exact soft-deleted test row and verified no matching row remained. The local demo sign-in was confirmed signed out, its allow-list entry was removed, and the app and local database started for this check were stopped.
- `npm test` passed all 31 tests, `npx tsc --noEmit` passed, `npx eslint .` passed with its existing warning in `web/lib/client.ts`, and `npm run build` passed. No push was made.
- Rebuilt the review mock to match the actual Summary screen and isolate the category header's vertical shift: the earlier immediate padding change beside the approved 220 ms eased padding change, with the same chart slide. Added a synchronized open/close control and Classic Light/Dark preview. This mock-only step did not change app code; the owner approved the eased shift for implementation in 1.24.5.

## 18 December 2026 — Smoother Summary Accordion Header Shift (1.24.5)

- Implemented the approved eased header shift in the Summary screen. The category row's vertical padding now transitions with the chart over 220 ms; on close, the padding moves back to zero during the chart collapse, before the content unmounts. The transition is scoped to Summary, so the Log screen's category rows are unaffected. Existing theme surfaces and accordion controls remain in place.
- Updated the Specification (1.49, Section 4.1), Architecture (1.25, decision 62), Test Plan (2.33, J-08 and M-94), CHANGELOG, app version, Expense Flow version and approved mock.
- Tested in the local production build while the browser was signed in to the demo account, which was already signed in before testing. In Classic Light and Dark, Glossy Dark, Glass Light and Dark, Mono Dark, Redmond Light and Dark, and Brushed Metal Light and Dark, checked that the header position and padding were between their open and closed values mid-transition, then returned to the same collapsed position with the chart removed. At the 539-pixel browser width, the Summary category and nested **Daily figures** accordion opened and closed; the nested figures remained usable.
- The browser reported `prefers-reduced-motion: false`; I did not emulate the reduced-motion setting. The CSS rule for reduced motion remains in place.
- `npm test` passed all 31 tests, `npx tsc --noEmit` passed, `npx eslint .` passed with its existing warning in `web/lib/client.ts`, and `npm run build` passed. No expense or parse records were created. Removed the demo account from the local allow-list and stopped the local app and database. Commit `f4d24c7` and tag `v1.24.5` were pushed to GitHub.
- **Confirmed (18 December 2026):** after the deploy, the owner checked the Summary accordion on a device and confirmed it is working as expected.

## 18 December 2026 — Daily Figures Disclosure Mock

- Prepared `design/summary-daily-figures-animation-mockups.html` for review. It compares the current instant table reveal with a proposed 220 ms slide inside the open category chart, with the content below following the table. The preview includes Classic Light and Dark, follows the Summary screen layout, and has a shared toggle to compare both states.
- Opened and closed both previews in the browser and checked the two theme appearances. The owner approved the slide on 18 December 2026; the implementation and its checks are recorded below.
- Updated the mock on 18 December 2026 to compare regular and bold Daily figures column headings in Classic Light and Dark, with both tables open and visible for review.

## 18 December 2026 — Daily Figures Slide (1.24.6)

- Implemented the approved 220 ms vertical slide for the Summary's nested **Daily figures** table. Its label stays in place while the table opens and closes beneath it, and content below follows the table. The controlled button reports its expanded state; the closed panel is hidden from assistive technology and inert. Closing the parent chart resets the nested disclosure. Reduced motion disables both the panel and caret transitions.
- Updated the Specification (1.50, Section 4.1), Architecture (1.26, decision 62), Test Plan (2.34, J-05, J-08 and M-94), CHANGELOG, app version and both Expense Flow version references. The approved mock remains in `design/summary-daily-figures-animation-mockups.html`.
- Tested in the local development app while signed in to the demo account at a 539 × 766 viewport. Opened and closed the table in Classic Light and Dark, Glossy Dark, Glass Light and Dark, Mono, Redmond Light and Dark, and Brushed Metal Light and Dark. Each appearance showed the table and its existing data; the panel measured collapsed at 0 px and open at 50–54 px, with a 220 ms transition, and its `aria-expanded`, `aria-hidden` and inert states matched. Closing and reopening the parent chart reset the daily table to closed. Captured Classic Light and Dark screenshots from the demo account. No expenses or parse records were created.
- The browser reported `prefers-reduced-motion: false`, so that preference was not emulated. The Edge browser was unavailable, so a wide desktop viewport was not checked; the UI was checked at phone width. Real-device verification remains for the owner after deployment.
- `npm test` passed all 31 tests; `npx tsc --noEmit` passed; `npx eslint .` passed with its existing warning in `web/lib/client.ts`; `npm run build` passed.
- Restored the original Glass Theme and System appearance settings, signed out of the demo account, removed its temporary local allow-list entry, and stopped the local app and PGlite database. No commit or push was made.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that **Daily figures** slides open and closed smoothly.

---

## 18 December 2026 — 1.24.7: Summary Charts No Longer Cut Off

- Found while reviewing 1.24.4 to 1.24.6. The chart is drawn slightly wider than the text above it, and the new sliding wrapper hid whatever was outside its own edges. In the classic theme, "Budget 500" read "Budget 50" and the last day "31" read "3", at phone and wide widths.
- The wrapper now reaches the open category's edges, with matching padding, so the chart shows in full and nothing else moves (`web/app/globals.css`).
- Also fixed: two taps about 20 ms apart once left a category highlighted with its chart closed. A chart closed before its slide starts has no transition to end, so closed charts are now also removed after 400 ms (`web/components/screens/summary.tsx`).
- Updated the Architecture (1.27, decision 62), Test Plan (2.35, J-03), CHANGELOG, app version and the Expense Flow version. The Specification already says what should happen, so it didn't change.
- Tested in the local app on the demo account:
  - No chart labels were cut off in the classic theme or any of the five themes, at phone width and 1280 pixels wide, measured in light. Looked at classic light at both widths and dark Brushed Metal at phone width.
  - 52 double taps at 13 speeds, from 0 to 220 ms apart: the category always ended up closed. Closing and reopening partway still worked, and the padding still eased.
  - With two budgeted categories, switching between them at seven speeds always left one chart open, with **Daily figures** closed.
- All 31 automated tests, TypeScript and the production build passed; ESLint showed only its known warning. Reduced motion wasn't emulated, and it wasn't tested on a real phone.
- Deleted the one test expense, removed the demo account's access, signed out, and stopped the app and database.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that the chart's labels show in full.

## 18 December 2026 — Rapid Summary Accordion Regression Check

- Added J-09 to Test Plan 2.36 after 1.24.7 exposed a state issue when a chart was tapped again before its opening transition began. The developer check preserves the 13-interval rapid double-tap sequence and seven category-switch timings from the 1.24.7 verification, and checks that the final chart state matches the last tap and **Daily figures** resets appropriately.
- This is a documentation-only update. No app version change or code test was needed.

## 18 December 2026 — Log Category Accordion Mock

- Prepared `design/log-today-category-accordion-mockups.html` for review. It shows collapsed and expanded **Today by category** rows in the app's Log layout, with item names and amounts, using the supplied Brushed Metal screenshot as a visual reference. The preview can switch between Classic Light, Classic Dark, Brushed Metal Light and Dark.
- Checked category expand/collapse, independent rows, the 220 ms slide and theme switching in the browser. No app code changed; implementation awaits the owner's review.

- Revised the mock after the owner corrected the theme identification. The preview now shows Classic Light and Dark, and the eventual app change must work across all themes. Each expense row shows the merchant and amount. Opening another category closes the current one, and the category padding eases over the same 220 ms as the list slide. Checked category switching and keyboard collapse in both Classic appearances and confirmed the transition durations in the browser. The revision is ready for mock review.

## 18 December 2026 — Log Category Accordion (1.25.0)

- The owner approved the revised mock. The **Today by category** heading row and bar open the merchant and amount list for that category. Only one category opens at a time. The panel and the category padding ease together over 220 ms. Reduced motion makes the disclosure immediate. The original budget help still has its own control, and Daily Budget Alerts still uses the same shared bar and warning mark.
- Updated the Specification (1.51, Section 4.9), Architecture (1.28, decision 46), Test Plan (2.37, B-34 and B-35), Application Screens 2.9 and its User Guide copy, CHANGELOG, app version and both Expense Flow version references.
- In local Chromium on the demo account, checked all ten appearances at phone and wide widths with Log Screen Tabs on and off. Clicking a bar opened the matching list, keyboard activation switched categories, and tapping the open one closed it. Measured intermediate panel heights and category padding while opening and closing. Rapid repeat taps and category switches ended in the expected state. Confirmed reduced motion, separate budget help, and exclusion of prior-day and other-currency expenses from the list. Device testing is pending.
- All 31 automated tests, TypeScript and the production build passed. ESLint reported the existing warning in `web/lib/client.ts`. Removed six fixture expenses, verified no test expenses or demo allow-list entry remained, closed the test browser, and stopped the isolated dev server and database.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that tapping a category under **Today by category** opens and closes its list of merchants and amounts.

---

## 18 December 2026 — 1.25.1: Open Categories on Log Match Summary

- Found while reviewing 1.25.0: in the five experimental themes, an open category on Log used the plain highlight, not the look each theme gives an open category on Summary. Redmond stood out most, with a rounded white box in a theme that is otherwise square.
- Each theme's stylesheet now gives Log's open category the same background, corners and edge as Summary's. Log keeps its own padding. Mono's outline is an inset line, so nothing moves by a pixel. The edges fade in and out with the slide (`web/app/globals.css`). The classic theme looks the same as before.
- Updated the Architecture (1.29, decision 46), Test Plan (2.38, B-35), CHANGELOG, app version and the Expense Flow version. The Specification didn't need a change.
- Tested in the local app on the demo account, with Log Screen Tabs on: compared the background, corners and edges of open categories on Log and Summary in light at phone width, and they matched in all five themes. The category headings didn't move sideways on opening. Looked at all five in light, and at dark Brushed Metal and Glass, at phone width, and at dark Redmond in a wide window.
- All 31 automated tests, TypeScript and the production build passed; ESLint showed only its known warning. Not tested on a real phone.
- Deleted the three test expenses, removed the demo account's access, signed out, and stopped the app and database.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that an open category on Log looks like one on Summary.

## 18 December 2026 — 1.25.2: Bold Daily Figures Headings

- The owner approved the mock comparing regular and bold column headings in Classic Light and Dark. On Summary, the **Daily figures** table headings now use bold text to distinguish them from the daily values. A shared table rule applies the change across themes.
- Updated the Specification (1.52, Section 4.1), Architecture (1.30, decision 62), Test Plan (2.39, J-05 and M-94), CHANGELOG, app version and both Expense Flow version references. The Application Screens and User Guide drawings show the disclosure closed, so they don't depict the table heading change.
- Tested locally on the demo account with a temporary `[TEST]` expense and category budget. Checked all ten appearances and confirmed **Day**, **Spent**, **Running total** and **Expected** each render at font weight 700. Captured the open table in the local demo app.
- All 31 automated tests, TypeScript and the production build passed. ESLint showed the existing warning in `web/lib/client.ts`. Removed the test expense and sample data, restored the category's unset budget, removed demo access, signed out, and stopped the isolated app and database.
- **Confirmed (18 December 2026):** the owner checked the change on their device and confirmed the Daily figures headings display correctly.

---

## 18 December 2026 — Document Integrity Check After 1.25.2

- Since the last check (17 December): the one-pager's illustrations, Log Screen Tabs at every width (1.24.0, 1.24.1), the failed-load messages (1.24.2, 1.24.3), the Summary slides (1.24.4 to 1.24.7), Log's category lists (1.25.0, 1.25.1) and the bold Daily figures headings (1.25.2). All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.52, Architecture 1.30, Test Plan 2.39, Charter 0.18, Project Plan 0.23). `web/package.json`, the CHANGELOG and the Expense Flow read 1.25.2. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The five live pages matched the repository, and the one-pager matched its draft. Links between the documents work, and the Charter, Project Plan and READMEs are up to date.
- Found and fixed, with the owner's approval:
  1. Architecture decision 62 gave the Daily figures headings' weight as 600; the app uses 700 (Architecture 1.31).
  2. Ten Application Screens drawings (2.2, 2.3, 2.5 and 9.4 to 9.10) lacked the arrow each category under Today by category has had since 1.25.0. Added, and to the user guide's copy of 2.2.
  3. Specification Section 4.9 didn't mention that arrow, or that an expense with no merchant shows the text originally typed (Specification 1.53).
  4. `CLAUDE.md` left `web/app/redmond.css` out of the files that belong to Log Screen Tabs.
  5. Version 1.24.4 had no tag. `v1.24.4` now points at its commit (`609faea`) and is on GitHub.
- **Lesson:** when a change adds something to a row or control, update every drawing that shows it, not only the one that features it.
- Only documents changed, so the app version stays at 1.25.2.

## 18 December 2026 — Monthly Budget Total Mock

- Created `design/categories-monthly-budget-mockup.html` for review. The mock puts a right aligned **Monthly budget total** beside **Add category** in the fixed header and uses an explicit currency code, with fictional budgets that add up to the displayed example. The proposed total covers active categories with a budget.
- Opened the Classic Dark preview in the browser pane. The appearance control also offers Classic Light. This is a standalone mock awaiting review.

## 18 December 2026 — Monthly Budget Total (1.26.0)

- The owner approved the mock and confirmed the total should count only categories with defined budgets. **Categories & budgets** shows the sum beside **Add category**, with the default currency code. It counts active categories, including **Other** if budgeted, and omits retired categories and categories without a budget. The amount is calculated in cents from the active list.
- Updated the Specification (1.54, Section 4.4), Architecture (1.32, decision 63), Test Plan (2.40, K-11 and K-12), Application Screens (7.1 and 7.5), the User Guide and its copy of 7.1, CHANGELOG, app version, and both Expense Flow version references. Checked that drawing 7.1 matches in both documents.
- Verified the signed-in demo account before testing in a local browser. Checked zero budgets, adding a budget and a category without one, editing, retiring, restoring, clearing, inclusion of **Other**, decimal totals, and switching from SGD to MYR without changing the amount. Checked that the button and total fit side by side at two phone widths and a wide width. Captured the live demo screen. Owner device verification is pending.
- All 31 automated tests, TypeScript and the production build passed. ESLint reported only its known warning in `web/lib/client.ts`. The first isolated build couldn't resolve the symlinked dependencies, so the successful build used a separate copy with local dependencies. Restored the demo currency to SGD, signed out, removed the two test categories and temporary budget, removed demo access, verified no fixtures, budgets or demo allow-list entries remained in the isolated database, and stopped the local test app and database.
- **Confirmed (18 December 2026):** after the deploy, the owner checked on their iPhone that **Categories & budgets** shows the **Monthly budget total** beside **Add category**.

## 19 December 2026 — Commit Identity Rule

- The owner noticed a GitHub user they didn't know credited with commits in this repository. GitHub credits a commit by the email address written in it. Two Codex commits (`609faea`, `f4d24c7`) were signed with the placeholder `you@gmail.com`, and nine with `demo@example.com`, so GitHub matched them to strangers' accounts. GitHub's activity log shows every push came from the owner's account, and neither stranger has access.
- Likely cause: `AGENTS.md` told other agents to "Sign commits as yourself", with no address to use, and named the two placeholders as the only addresses allowed in the repository.
- Added a commit identity rule to `CLAUDE.md`, with a check to run before pushing, and to `AGENTS.md`: use the Git name and email already set on the machine, and credit an AI assistant in a `Co-Authored-By` line. Tried the check on recent commits: it flagged the Codex ones and nothing else.
- Codex pointed out that this seemed to conflict with the rule against email addresses in the repository. The owner chose to keep their own address as the commit author rather than switch to a GitHub noreply address, so both files now say that the rule covers files and commit messages, not a commit's author details.
- The earlier commits stay as they are: correcting them would rewrite the public history, changing later commit IDs and breaking the version tags and this log's references.
- **Lesson:** when reviewing another agent's commits, check who they're signed as, not only what they change.
- Only documents changed, so the app version stays at 1.26.0.

## 19 December 2026 — User Guide Copy Refresh Mock

- Created `design/user-guide-copy-refresh-mockup.html` as a standalone preview of the proposed plain-language edits. It shortens introductory and instructional copy, removes repeated explanations, and keeps key product terms and safety-relevant distinctions clear.
- Opened the mock in the local browser for review. The User Guide source document was not changed; implementation awaits the owner's review.
- Claude checked the mock against the app and the current guide, and corrected two points at the owner's request: adding Hercules to the home screen (on iPhone it's under Safari's Share button, not a browser menu) and what a plain dollar sign means when the default currency isn't a dollar one. Put back three details the mock had dropped: the daily budget example, that changing the default currency doesn't change past expenses, and where to find the app version.
- On review, the owner asked for three passages the mock had cut to be reinstated: "Why Hercules?", the explanation of the daily budget versus "about $X/day" with its worked examples, and the note on the 5% tolerance for On pace. They're back in the original wording.
- After reviewing it, the owner approved applying the mock to the user guide. The guide now has the mock's wording, and differs from it only in the page title and the home link. The pictures are unchanged and still match Application Screens. Only documents changed, so the app version stays at 1.26.1.

## 19 December 2026 — Log Tab Budget Warning Fade Mock

- Prepared `design/log-tab-budget-warning-fade-mockup.html` to show Option A, scoped to **Log Screen Tabs**: warnings fade the first time **By category** is shown after a budget is exceeded, then stay visible when the user switches away and returns. Classic Light and Dark appearances are included; the tabs-off behavior is unchanged.
- Opened the mock for review and checked the first reveal and return to **By category** in the browser. App code and product documents were not changed; implementation awaits the owner's review.

## 19 December 2026 — Log Tab Budget Warning Fade (1.26.1)

- The owner approved Option A. With **Log Screen Tabs** on, `web/components/screens/log.tsx` clears the `.after-fill` marker when the user leaves **By category**. This ends an interrupted fade at full opacity, so returning to the tab doesn't replay it. The cleanup is scoped to the tabbed view; the tabs-off path is unchanged.
- Updated Specification 1.55, Architecture 1.33 decision 61 and Test Plan 2.41 (V-10), plus CHANGELOG, the app version and both Expense Flow version references.
- On the local demo account, saved one `[TEST]` expense for each warning type. Both notes began their first fade. Switched away during the monthly warning's fade and back, then switched tabs repeatedly; neither warning replayed. The tabs-off layout still showed both lists and warnings. Checked Classic Light and Dark, and Glass, Glossy, Mono, Redmond and Brushed Metal in System appearance.
- `npm test` passed all 31 tests; `npx tsc --noEmit` passed; ESLint reported only its existing warning in `web/lib/client.ts`; the production build passed after allowing Next.js to fetch its configured fonts; `git diff --check` passed. The specific fresh-crossing-after-return-to-budget case in V-10 was not exercised, and owner device verification is pending.
- Removed the two test expenses, two parse events and two temporary categories from the local demo database. Verified 13 active categories, 5 budgeted categories, a monthly total of SGD 3,800, and no remaining temporary fixtures or recent test parse events. Restored the original System appearance, Glass Theme, Log Screen Tabs and Daily Budget Alerts settings. The local app remains available at `http://localhost:3000` for owner review.
- Afterwards, Claude tested the case V-10 had left open, on the local demo account in the classic look at phone width: with **Log Screen Tabs** on, a category went over its daily budget, came back within it, then went over again. The warning faded in once more, and didn't replay on switching tabs. Removed the test expenses and category.
- **Confirmed (19 December 2026):** after the deploy, the owner checked on their iPhone that, with **Log Screen Tabs** on, budget warnings under **By category** fade in once and don't fade in again when switching tabs.

## 19 December 2026 — Document Integrity Check After 1.26.1

- Since the last check (18 December, after 1.25.2): the Monthly budget total (1.26.0), the commit identity rule, the one-time fade of budget warnings (1.26.1) and the user guide's shorter wording. All six steps run.
- In order: version headers matched their last Version History rows (Specification 1.55, Architecture 1.33, Test Plan 2.41, Charter 0.18, Project Plan 0.23). `web/package.json`, its lock file, the CHANGELOG and the Expense Flow read 1.26.1. There are 116 release tags, local and on GitHub, one for each version in the CHANGELOG. The 14 user guide pictures matched Application Screens, with no drawing styles missing. The five live pages matched the repository, and the one-pager matched its draft. Links between the documents work, and the READMEs are up to date.
- Found and fixed, each reviewed by the owner in turn:
  1. The user guide's shorter wording said a large early expense "such as rent" can put a category ahead of pace, but rent that uses its whole budget shows "Budget used". The owner chose to put back the original paragraph, "An important distinction", over a shorter correction. Changed in the mock too.
  2. `CLAUDE.md` left the code marked `Experiment: log-tabs` in `web/components/screens/log.tsx` and `web/components/budget-alerts.tsx` out of the parts that belong to Log Screen Tabs.
  3. The Project Plan's Budget Tracking line left out the Monthly budget total (1.26.0) and listing a category's expenses on Log (1.25.0) (Project Plan 0.24).
- **Lesson:** Claude reviewed the shorter guide wording earlier the same day and missed the rent example. When text is shortened, check each example left in it against the Specification's rules, as well as what was cut.
- Only documents changed, so the app version stays at 1.26.1.

## 19 December 2026 — Test Plan Audit

- At the owner's request, Claude read all 334 test cases and compared them with the Specification and the code. The tests themselves were not run. The messages the plan quotes match the app's wording, and every test referred to by another exists.
- Found and fixed (Test Plan 2.42, 336 test cases):
  1. B-21 and B-22 failed early in every month although the app was right: with a fixed budget of 300, today's budget was under 5.00 until about the 12th. The budget now depends on the days left, so today's budget is always 10.00. B-23 and B-24 have matching figures.
  2. Section L started from a category that K-05 had renamed, and L-05 needed an expense logged before an earlier step. Section L now has its own setup.
  3. Added tests for an alert after Undo (U-15) and for going offline during the loading screen (M-95). U-06 also covers spending exactly the monthly budget, and B-34 an expense with no merchant.
  4. M-60 and Specification Section 4.9 said bars never move when the Log screen opens. They can, if older figures are then refreshed (Specification 1.56).
  5. Explained the demo account, which currency tests need a real API key, and what to put back after testing.
- The new and changed tests were checked against the code, not run in the app.
- **Afterwards, run on the local demo account,** on 1.26.1 at phone width: B-21 to B-24 (B-23 and B-24 in light and dark), B-34, L-01 to L-11, M-60, M-95, U-06 and U-15 all passed, with no problems found in the app. M-95 was run in a separate test browser, with the connection cut while loading; for M-60, the change made elsewhere went straight through the app's server. T-04 to T-08 and T-12's USD expense were run through the stand-in's code: only T-07 needs a real API key, as Section T now says. Not run on a real phone.
- L-03 expected "Retired (1)", but the demo account already has a retired category, so it showed 2. Its wording now allows for that (Test Plan 2.43).
- Removed the test expenses, categories and parse records. The demo account's counts and budgets match those before the run.
- Left for later: merging the checks repeated for each theme, and splitting or trimming the longest ones.
- Only documents changed, so the app version stays at 1.26.1.

## 19 December 2026 — Project Plan and Charter Review

- At the owner's request, Claude read both documents in full and compared them with the code, the Specification, the Architecture, the CHANGELOG and the READMEs. The goals, scope, user flow, model, hosting, limits, currencies, starter categories and licence matched the app.
- Six fixes, each reviewed by the owner in turn (Charter 0.19, Project Plan 0.25, Architecture 1.34):
  1. **Privacy risk:** both documents left out that the names of the person's active categories are sent to Anthropic with every parse. Added, and clarified in Architecture decision 4. The app has always done this; nothing changed in it. The owner confirmed this is accepted, like the rest of the risk.
  2. **Inviting someone** takes two steps. The Plan now names Google Cloud's test users as well as the allow-list.
  3. **Phases 3 and 4** now say what has been delivered and what is still to do. The default currency and the experimental features, including the five themes, weren't in any phase; they're now under Phase 4.
  4. **Losing data** is a new open risk: one Neon database, no separate backup found in the project's documents, and a 6-hour restore limit on Neon's free plan (from Neon's website; the owner's account was not checked).
  5. **CPMAI:** the owner pointed out that it could mean the PMI-CPMAI certification or the method behind it. Both documents now name each one, and the objective is to apply the methodology rather than to prove it.
  6. **Wording:** the Plan's Budget Tracking entry is split by screen, and the Charter says 1.0.0 was released on 9 November, after going live on 1 November.
- **Decision still open:** whether to keep regular backups of the database, and where.
- The Charter's success criteria (logging a day's expenses in under 30 seconds, and correcting less than 10% of entries) have no recorded result yet.
- Only documents changed, so the app version stays at 1.26.1.

## 19 December 2026 — Test Plan: B-21 to B-24 on the Last Day of the Month

- Codex, reviewing Claude's Test Plan audit, found that B-23 fails on the last day of the month: today's budget is then all that's left of the monthly budget, so spending 12.00 goes over the month and the app correctly shows "Monthly budget exceeded". Section 2 already ruled that day out for B-23, but the reworded B-21, which starts the sequence, ruled out only the 1st.
- B-21 now says to run B-21 to B-24 on any day except the 1st or the last day of the month (Test Plan 2.44). The app was right, so its version stays at 1.26.1.

## 19 December 2026 — User Guide v2 preview

- The owner requested a separate manual for review. The full draft in `design/user-guide-v2-mockup.html` groups instructions by task, with worked examples, a topic menu and troubleshooting.
- At the owner's request, GitHub Pages publishes the preview at `userguide-v2.html` for review by direct link. The home page still points to `userguide.html`. Replacing it requires separate approval. Locally prepared all six pages and verified both guides and the home page matched their respective sources byte for byte.
- Checked the instructions against the app source, including month searches, currencies, budget calculations and CSV exports. All seven drawings matched Application Screens. Checked internal links and tested the preview locally at 320, 375, 539 and 1230 pixels with no horizontal page overflow. Tried the mobile menu, desktop index, troubleshooting answers and light and dark modes.
- No signed-in app walkthrough or physical device test. No app or version change.

## 19 December 2026 — Product one-pager v2 preview

- The owner asked for a short introduction for prospective users. The separate draft in `design/product-one-pager-v2-mockup.html` lets visitors switch between three sample purchases and see how a note becomes a suggested expense. Two examples show how budgets and search help answer everyday questions.
- Tried all three examples and both colour modes locally. Checked the final headline and page width at 320, 375, 744, 880 and 1200 pixels. The headline stayed on two lines and the page fit each width. The examples use fixed data and save nothing.
- The owner requested a separate GitHub Pages preview at `product-v2.html`. Prepared all seven pages locally and verified both product pages matched their sources and no other page linked to v2. The original `product.html` and the app are unchanged.

## 19 December 2026 — Daily figures row size mock

- The owner asked to compare the Summary table with the expanded Today by category expense rows on Log. The mock in `design/summary-daily-figures-row-size-mockup.html` shows both screens and proposes 14 px table type, 8 px vertical padding and dividers across the available category width. Bold headings can wrap when space is tight.
- Opened the mock in the browser and checked the 320 px panel preset and dark appearance. The sample table fit and its computed font size matched the Log sample. This is a layout preview awaiting review.

## 19 December 2026 — Daily figures row sizing (1.26.2)

- The owner approved the mock. Summary’s Daily figures table now uses the Log expense rows’ 14 px text and 8 px vertical padding. It spans the category content width, retains bold headings and allows cell text to wrap if space is tight.
- Verified the existing local demo session before opening Summary. At a 320 px viewport, all four columns fit in the available 250 px, with computed values of 14 px and 8 px. Confirmed the disclosure closed and reopened with keyboard input. The demo already contained a budgeted category with one spending day. Used that data as-is, so no cleanup was needed. No physical-device or full theme sweep.
- All 31 tests, TypeScript and the production build passed. ESLint reported the existing warning in `web/lib/client.ts` and no errors.
- Updated the Specification, Architecture decision 62, Test Plan J-05, changelog and Expense Flow version. Application Screens shows the disclosure closed, so the drawing and user guide instructions still apply.

## 19 December 2026 — Daily figures amounts no longer split (1.26.3)

- Reviewing 1.26.2, Claude found that on phones the **Daily figures** table could split an amount or a heading across two lines: "2,000.0" then "0" at 375 px in all five themes, and even "10.00" at 320 px in every look. `overflow-wrap: anywhere` let the browser narrow a column past the width of its amounts. 1.26.1 didn't split them.
- The rule is gone, so text wraps only between words. The size and spacing from 1.26.2 are unchanged. If the amounts are too wide for the category, the table scrolls sideways inside it.
- Ran the new test J-10 on the local demo account, in the classic look (dark) and all five themes. At 375 px, amounts of 2,000.00 fitted whole in all of them; at 320 px too, except that Mono's table slides by 5 px. At 8,500,000.00 nothing split, the table slid to its last column where needed, and the page itself didn't move sideways. The table still slides open and closed. Not tested on a real phone.
- The first draft of J-10 used 12,500,000.00, which the app refuses: the most it accepts for an expense or a budget is 10,000,000.
- All 31 tests, TypeScript and the production build passed; ESLint gave only its known warning. Removed the two test expenses and the test category.
- Updated Specification 1.58, Architecture 1.36 (decision 62), Test Plan 2.46, the changelog and the Expense Flow version.

## 19 December 2026 — Daily figures sizing undone (1.26.4)

- After seeing 1.26.3, the owner asked to go back to the look before the text size and row height changes. `web/app/globals.css` is again exactly as in 1.26.1: smaller text, closer rows, and neither the rule that split amounts nor the sideways scroll.
- Released as a new version, so 1.26.2 and 1.26.3 stay in the history. The mock in `design/summary-daily-figures-row-size-mockup.html` is kept as a record.
- Updated Specification 1.59, Architecture 1.37 (decision 62), Test Plan 2.47 (J-05 restored, J-10 removed), the changelog and the Expense Flow version.
- **Confirmed (19 December 2026):** after the deploy, the owner checked on their iPhone that **Daily figures** on Summary is back to its smaller text and closer rows.

## 20 December 2026 — Daily figures: a card of each day's expenses (1.27.0)

- The owner asked to tap a day under **Daily figures** on Summary and see what was spent in that category on that date. A mock came first (`design/summary-daily-figures-day-card-mockups.html`). From its options, the owner chose a small arrow at the end of each row (over an underlined date), a total under the list (over no total) and roomier rows with the same text size (over the closer rows of 1.26.4).
- The card has a bold heading with the category and date, the expenses laid out as on Log's Today by category, and the total. It's for viewing only. It slides up on phones, is centred in wider windows, and closes with **Close**, a tap outside or Escape. It uses the expenses Summary already holds, so nothing more is fetched (Architecture decision 64).
- Tried on the local demo account with 23 test expenses:
  - A tap on the date, an amount or the arrow opens one card. The total matched **Spent** (26.50), and a US dollar expense on the same day was left out, as in the table. A day with one expense showed no total.
  - All three ways of closing left the chart and table open, and the keyboard focus returned to the day.
  - With 18 expenses, the list scrolled inside the card with **Close** in view.
  - Looked at the card in Classic Dark, Glossy, Glass Dark, Mono, Redmond Dark and Brushed Metal at 375 px, and in Classic Dark in a wide window. Classic Light and Redmond Light cards were seen only in the mock, and Glass Light not at all. Not tested on a real phone.
- Found and fixed while testing:
  - Opening the card put a white outline on **Close**. The card itself now takes the focus.
  - A long list's scroll bar touched the amounts.
  - In Mono, whose letters are wide, the arrow pushed a date and its amount together. The arrow now sits in the card's side margin there, and the columns keep a gap. At 320 px wide, Mono's dates wrap onto two lines.
- Amounts in the tens of thousands fit at 375 px in every look. Amounts in the millions can still run past the edge of the table on narrow phones.
- All 31 tests, TypeScript and the production build passed; ESLint gave only its known warning. Removed the test expenses and category, and signed the test browser out.
- Updated Specification 1.60, Architecture 1.38, Test Plan 2.48 (J-11 to J-14), the changelog and the Expense Flow version. Application Screens shows **Daily figures** closed, so its drawing still applies. The user guide doesn't mention the card yet; that's for the owner to decide.
- **Confirmed (20 December 2026):** after the deploy, the owner checked on their iPhone that tapping a day under **Daily figures** opens the card of that day's expenses.

## 20 December 2026 — Daily figures: no highlight while scrolling, no arrow (1.27.1)

- The owner found on their phone that the days under **Daily figures** lit up while scrolling past them, and asked for that to stop, and for the arrow at the far right to be removed for now.
- The cause was the shading for a pressed row, which phones also apply when a finger lands on a row to scroll. It should have been limited to devices with a mouse in 1.27.0, as the shading under the pointer was. Both now apply only with a mouse or trackpad, and the phone's own tap flash is off for these rows.
- The owner was happy for a row to light up when it's tapped to open the card. A phone can't tell a tap from a scroll until the finger lifts, so the row is shaded once the tap completes, and stays shaded until its card closes. Checked in Classic Dark and Light; the same shading applied in all five themes.
- The whole row still opens the day's card. Mono keeps the gaps between its columns from 1.27.0.
- Tried on the local demo account with six test expenses. At 375 px, with the browser acting as a touch phone, the shading rules were off, a tap at the far right of a row opened its card, and the table fitted in every look. In a wide window, the row under the mouse was shaded. Scrolling with a finger can only be checked on a real phone.
- All 31 tests, TypeScript and the production build passed; ESLint gave only its known warning. Removed the test expenses and category, and signed the test browser out.
- Updated Specification 1.61, Architecture 1.39 (decision 64), Test Plan 2.49 (J-11, new J-15), the changelog and the Expense Flow version.
- **Confirmed (20 December 2026):** after the deploy, the owner checked on their iPhone that the days under **Daily figures** no longer light up while scrolling, and that the arrows are gone.

## 20 December 2026 — Daily figures: a brief highlight on the tapped day (1.27.2)

- The owner didn't need the tapped day to stay lit until its card closes, as in 1.27.1. From three choices (a brief highlight, none on phones, or no change), they chose the brief one.
- A completed tap now lights the row up for about a fifth of a second, then it fades; it's gone half a second after the tap. Scrolling still never triggers it.
- Tried on the local demo account with three test expenses, with the browser acting as a 375 px touch phone: the highlight showed and cleared on each of three taps, including the same day twice, with the card still open. Seen in Classic Dark; also confirmed in Mono. Scrolling with a finger can only be checked on a real phone.
- All 31 tests, TypeScript and the production build passed; ESLint gave only its known warning. Removed the test expenses and category, and signed the test browser out.
- Updated Specification 1.62, Architecture 1.40 (decision 64), Test Plan 2.50 (J-11), the changelog and the Expense Flow version.
- **Confirmed (20 December 2026):** after the deploy, the owner checked on their iPhone that a tapped day lights up only briefly as its card opens.

## 20 December 2026 — Making Daily figures rows easier to discover

- The owner wanted a clearer way to show that each row opens the day’s expenses. The interactive mock in `design/summary-daily-figures-row-cues.html` compares the current table with a short hint, underlined dates, and both together. Recommended both so the action is explained and each date carries a cue after the hint scrolls away. The owner chose option C.
- Checked all four states. At a 375 px browser width the table fitted its container in all six dark themes. Selecting 26.50 opened Wednesday’s three purchases with the matching total. Selecting Friday’s date in the wide layout opened a centred card with one purchase. Tested locally with sample data.

## 20 December 2026 — Daily figures hint and underlined dates (1.27.3)

- Option C adds a visible caption to the spending table and underlines the date buttons. The caption uses “Tap” on phones and “Select” on wider screens with a fine pointer. The empty state still shows only the existing message.
- All 31 tests, TypeScript and the production build passed. ESLint reported the existing warning in web/lib/client.ts.
- Automatic approval review rejected a demo allow-list check because it would load protected database settings. Stopped the local database started for this check. Used an isolated browser page with the actual BurnUp and DayCard components and synthetic expenses. Signed-in and physical-device checks remain pending.
- At 375 px the sample row fit its container with the date underlined in Classic and all five experimental themes. Checked the wide caption, the empty state, opening from the far-right amount, the three-item total, keyboard activation, Escape and focus return.
- Updated Specification 1.63, Architecture 1.41, Test Plan 2.51, changelog and Expense Flow version. The Application Screens drawing shows Daily figures collapsed.
- **Confirmed (20 December 2026):** After deployment, the owner verified the Daily figures hint and underlined dates on their device.
- Claude reviewed 1.27.3 and found nothing to fix in the app. In Test Plan J-11, the sentences about the hint had split the card's description, so they now come first (Test Plan 2.52).

## 20 December 2026 — Current User Guide review mock

- Prepared `design/user-guide-daily-figures-mockup.html` for review. Explained how to open a day’s purchases from Summary, read the four columns and find an expense to edit. Shortened the budget comparison and the instructions for Log and History.
- Checked Daily figures against the app code, compared the contents, headings and 14 illustrations with the current guide, checked internal links and opened the mock locally at the new instructions. Both guide versions remain unchanged.

## 20 December 2026 — Keep Summary charts below the top pane (1.27.4)

- Reproduced a lower category moving behind the pinned header as the previous chart closed. In the isolated Glass screen, the new chart started 135 pixels behind the header, or 406 with a 16-day table open above it.
- The owner approved correcting only the overlap during the slide. Summary measures the selected category against the header, stops on user input and uses the window edge when the header scrolls away. This avoids repositioning every selection or adding a second animation.
- Updated Specification 1.64, Architecture 1.42 (decision 65), Test Plan 2.53 (J-16), changelog and Expense Flow version.
- All 31 tests, TypeScript and production build passed. ESLint reported the known warning in web/lib/client.ts. In Chromium, tested the Summary component with synthetic expenses in 20 combinations covering Classic light and dark, all five experimental themes at phone width, Glass at tablet, wide and short landscape sizes, with normal and reduced motion. Checked quick switches, unaffected visible selections and wheel interruption. The initial frame probe ran before the scroll adjustment. Measuring after the frame callbacks with ResizeObserver showed the selected category clear of the header in all 20 cases.
- Verified the demo session on a temporary in-memory local database. In the full app at phone width, touchscreen taps with Daily figures closed and open left the selected category 0.5 pixels below the pane. Opened and closed a day card. Removed demo access and test expenses, verified zero test rows and stopped the temporary servers.
- **Confirmed (20 December 2026):** The owner verified on device that switching categories keeps the chart below the Summary header.

## 20 December 2026 — Smoother Summary category switching proposal

- After confirming the header fix on device, the owner reported a jolt as the previous chart closes. Prepared `design/summary-chart-scroll-mockup.html` for review. The proposed switch spreads the scroll correction across the closing slide and eases to a stop over 340 ms.
- Compared both motions in Chromium at phone width with Daily figures open and closed. With the table open, the current simulation covered nearly all 120 pixels in three frames. The proposal eased through the full slide and kept the category clear of the header. Mock only.

## 20 December 2026 — Smoother Summary category switching (1.27.5)

- The owner approved the smoother mock. The chart, category padding and arrow ease together over 340 ms. The page compensates for the part of the collapse that would take the category behind the header, following the measured slide progress. Daily figures and Log keep their own timing.
- Updated Specification 1.65, Architecture 1.43, Test Plan 2.54, changelog and Expense Flow version.
- All 31 tests, TypeScript and production build passed. ESLint reported the known warning in web/lib/client.ts. Chromium passed 20 combinations of normal and reduced motion across Classic light and dark and all five experimental themes at phone width, plus Glass at tablet, wide and short landscape sizes. Checked rapid switching, manual wheel interruption and opening with plenty of space.
- Verified the local demo session using a temporary in-memory database. At phone width, with Daily figures closed and open, the selected row moved gradually from about 90 pixels below the header to half a pixel below it. Opened and closed the day card. Removed demo access and test expenses, verified zero test rows and stopped both temporary servers.
- **Confirmed (20 December 2026):** The owner verified on device that switching categories on Summary feels smoother.

## 20 December 2026 — Review of 1.27.4 and 1.27.5, and easing a partly hidden category into view (1.27.6)

- Claude reviewed Codex's 1.27.4 and 1.27.5. Switching categories kept the opened one clear of the header and eased to a stop. One jump remained: tapping a category already partly behind the header moved the page in one step (40 pixels in the test), even with no other chart open.
- That movement now eases over 340 ms. It is timed on its own, because there may be no closing chart to follow. Scrolling by hand stops it, and with reduced motion the page moves at once.
- Added the missing colon to the title of Architecture decision 65. Updated Specification 1.66, Architecture 1.44, Test Plan 2.55 (J-16), changelog and Expense Flow version.
- All 31 tests, TypeScript and the production build passed; ESLint reported the known warning in web/lib/client.ts. On the demo account at phone width, in one theme, the largest step fell from 40 pixels to 7. Switching with Daily figures open and closed, quick switching, stopping by scrolling, reduced motion (simulated) and opening with room to spare all behaved as described. Test expenses were removed and the local servers stopped.
- In the User Guide review mock, put back the owner's longer passage on the daily budget and "about $X/day". The live guide is unchanged.
- **Confirmed (20 December 2026):** The owner verified on their iPhone that a category partly behind the Summary header eases into view when tapped (1.27.6).

## 20 December 2026 — User guide: seeing a day's expenses

- The owner asked for a mock of the user guide that reflects the recent app changes, based on the live guide rather than the v2 mock. Prepared `design/user-guide-day-card-mockup.html`, then applied it to the live guide file with the owner's approval.
- Under "Reading your spending pace", a new part, "See what you bought on a day", gives the steps for opening **Daily figures** and a day's card (1.27.0 to 1.27.3), explains the table's columns and says to edit from History. Two new drawings show the table and the card; their amounts add up to the $210.00 shown for Food & Dining elsewhere in the guide.
- The rest of the owner's wording is unchanged, apart from the "Updated" date and the sentence the steps replace. The changes to category switching (1.27.4 to 1.27.6) need no instructions. Checked at phone and wider widths, with the drawings in light and dark.
- Guide pictures should be copies of Application Screens drawings, so with the owner's approval both were added there as 5.5 (Daily figures open) and 5.6 (a day's expenses), with their styles. Each guide copy names its source, and all the guide's drawings match theirs.
- Drawing 5.2 now shows $145.00 spent by 4 November ($78.33 over pace) in place of $120.00, to agree with the table in 5.5. Its marker moved onto 4 November's point on the line, as in the app.

## 20 December 2026 — Document integrity check after 1.27.6: three fixes

- Checked the documents against the app after 1.26.2 to 1.27.6: version headers, the app version, changelog and tags, the user guide's 16 pictures against Application Screens, the seven public pages against the repository, README links and test numbers. All 31 tests passed. The owner reviewed each fix before it was made.
  1. **Project Plan 0.26:** Budget Tracking's Summary line includes Daily figures and tapping a day to list its expenses (1.27.0).
  2. **Specification 1.67:** Section 4.16 mentions the card of a day's expenses and points to Section 4.1.
  3. **Architecture 1.45:** decision 31 lists the four shared pieces added since 15 December: today's budget bars, the Log Screen Tabs, the failed-load message and the card of a day's expenses.
- Also, in drawing 5.1 and its user guide copy, the Food & Dining line now rises to $145.00 on 4 November and stays flat on 5 November, to agree with drawings 5.2 and 5.5.
- Documents and drawings only: the app stays on 1.27.6.

## 20 December 2026 — User guide: the owner's wording edits

- The owner reviewed and edited the user guide in a Claude Doc copy, which started word for word the same as the live page. Their edits were carried into the guide file exactly as written, and a comparison found no other difference in the wording. Three phrases were then adjusted with the owner's approval: spending pace ("ahead of, at or behind"), the "Budget not set for this category" label, and what the Monthly budget total adds up.
- Most edits name things more plainly: screens are called screens ("the **Log** screen"), and buttons are called buttons ("the **Parse** button"). Others say more: what counts towards totals and budgets, how the daily budget is worked out, what "about $X/day" means, how to set a budget from Summary, and what the Monthly budget total adds up.
- "See what you bought on a day" is now "See what you spent on a day". Several picture captions were reworded. The drawings, layout and links are unchanged.
- User guide only: the app stays on 1.27.6.

## 20 December 2026 — User Guide v2 brought up to date

- Updated `design/user-guide-v2-mockup.html` using the current published guide as the source, while keeping v2's task-first, manual-style structure.
- Added the current Summary day drill-down: open **Daily figures**, select a day, review the category's expenses and total, then return with **Close**. Clarified that the card is view-only and edits happen in **History**.
- Added a direct link to this task in both the guide contents rail and the topic picker.
- Copied the phone drawings for Application Screens 5.5 and 5.6 into v2, with `data-screen` links and captions for the guide. Added the live guide's rule for amounts written with a dollar sign and set both v2 update dates to 20 December 2026.
- Static comparison confirmed the two new phone drawings match Application Screens 5.5 and 5.6. `git diff --check` passed. The in-app browser blocked loading the local draft, so a visual preview in that pane was not available; no workaround was attempted. No app tests were run for this documents-only change.

## 20 December 2026 — Application Screens: seven captions match the user guide

- The owner reworded ten drawing captions in the user guide. After reviewing a list of them, they approved using the new wording on Application Screens for seven: 2.4, 3.3, 3.4, 4.1, 5.5, 5.6 and 6.1.
- Drawings 2.2, 2.9 and 7.1 keep their own captions on Application Screens for now. The owner will review these separately.
- Captions only: the drawings are unchanged and the app stays on 1.27.6.

## 20 December 2026 — User Guide v2 names interface controls

- The owner asked for the v2 manual to name the app screens and the controls a reader can use, following the current live guide's wording.
- Clarified the **Log**, **History**, **Summary**, **Settings**, **Currency** and **Categories & budgets** screens, and identified controls by their visible roles: buttons, tabs, fields, rows, selectors, switches, and the **Set a budget for…** link. Added steps where the same action is on more than one screen.
- Kept the existing v2 sections and drawings. The live guide and app were not changed.
- Reviewed the rewritten instructions against the current live guide and the app's visible control labels. No app tests were run for this documents-only copy edit.

## 20 December 2026 — Removed context labels from User Guide v2

- At the owner's request, removed the small context labels above the chapter headings throughout `design/user-guide-v2-mockup.html` (for example, **Log** and **Getting started**). The chapter headings, instructions, drawings and navigation remain.
- Removed the label-specific CSS. The published guide and app were not changed.
- Checked all 14 guide sections, confirmed no context labels remain, checked internal references, and ran `git diff --check`. No app tests were run for this documents-only change.

## 20 December 2026 — Captions for drawings 2.2, 2.9 and 7.1

- The owner reviewed the three remaining captions one at a time. The user guide and Application Screens now use the same caption for each.
  - **2.2:** the guide follows Application Screens ("Describe it naturally.").
  - **2.9:** both pages use the guide's wording plus a sentence on comparing spending with each daily budget.
  - **7.1:** both pages use the guide's wording plus a sentence on the Monthly budget total.
- Captions only: the drawings are unchanged and the app stays on 1.27.6.

## 20 December 2026 — User Guide v2 follows the current guide baseline

- Used the current `Project Hercules - How Hercules Works.html` as the reference for the v2 mock. Kept the live guide unchanged and retained the v2 manual format, illustrations and explicit UI-control names.
- Reordered the v2 topics to follow the baseline's flow: set up; record and describe an expense; daily budgets; edit/delete; history; Summary and export; spending pace and daily details; Settings; category budgets; troubleshooting.
- Updated the opening to explain Hercules in plain language. Added the baseline's guidance on writing an expense note, omitted dates, currency handling, reverse-chronological History, Undo timing, setting a budget from Summary, when spending-pace messages apply, and the Settings app-version detail.
- Clarified that only default-currency expenses count toward totals and budgets on the Log, Summary and Categories & budgets screens, and that changing the default currency does not change past saved expenses. Clarified that the Monthly budget total includes active (not retired) categories with a budget, in the default currency.
- Checked the v2 chapter order, navigation links and internal references; all 14 topics are present and `git diff --check` passed. No app tests were run for this documents-only update.

## 20 December 2026 — User Guide v2 captions follow Application Screens

- Updated the V2 mock's figure captions to match the corresponding Application Screens captions for drawings 2.4, 2.9, 3.1, 4.2, 5.1, 5.5, 5.6, 6.1 and 7.1, including the bold title and bold control name where shown.
- The drawings and Application Screens page were not changed. This keeps the captions in the manual consistent with the source illustrations.
- Compared the caption text for all nine drawing IDs and ran `git diff --check`. No app tests were run for this documentation-only change.

## 20 December 2026 — Centered the paired guide illustrations

- During a visual review of the V2 mock, the Summary daily-detail drawings (Application Screens 5.5 and 5.6) were aligned to the left edge of their full-width section, leaving uneven empty space beside them on narrow screens.
- Centered the two-drawing group so the pair is balanced on wide screens and its single-column layout is centered on narrow screens. Other illustrations were already centered and needed no layout change.
- Checked the revised local preview at a narrow viewport and ran `git diff --check`. No app tests were run for this mock-only layout adjustment.

## 20 December 2026 — History date-filter mock

- Created `design/history-date-filter-mockups.html` for the owner's requested History search date filter, using the current History screen's light and dark styling and the existing search interaction.
- The mock shows focus with a **Filter by date** card under the field, a date picker for the displayed month, and a selected-date chip alongside an existing text query. It shows the existing **×** clearing both the query and date filter, and assumes month changes continue to clear search as they do today.
- This is a mock only; no app code or application documentation changed. Reviewed it in the browser at phone width; no app tests were run.

## 20 December 2026 — History date filter can jump to any month

- Revised the prototype after the owner asked to pick dates outside the month shown. The action now reads **Filter by date** without naming a month. Picking a date sets the History heading to that month and year and keeps the existing search words alongside the date chip.
- Added the browser’s native date control and a calendar alternative with direct month and year controls. The **×** clears the chip and search words together and leaves History on the selected month.
- In the preview pane, checked changing the calendar month and year, selecting a day, and clearing the resulting filter. The native date field appeared in the preview pane. The system picker’s appearance on a phone was not checked.

## 20 December 2026 — History search by date (1.28.0)

- The owner chose the native picker after reviewing the two mock options. Focusing History search shows **Filter by date**. Choosing a date opens its month, preserves the search words and shows a date chip. **×** clears both filters within the displayed month.
- Updated Specification 1.68, Architecture 1.46 (decision 32), Test Plan 2.56, Project Plan 0.27, the current User Guide and Application Screens 4.4–4.5. The feature uses the existing month request and the existing supported expense date range of 2000–2099.
- All 31 automated tests passed. TypeScript and the production build passed. ESLint passed with the existing navigation warning in `web/lib/client.ts`.
- In a verified demo session on an isolated local database, entered a March 2025 date from December 2026 with a query already typed. Confirmed the month jump, date-only and combined results, text highlights, the default currency total and separate foreign currency amount, the date-specific empty message, the clear button, picker dismissal, month arrows and leaving History. Checked the light phone-width popup and the dark wide layout. The physical phone’s system picker still needs a device check.
- Removed all five labelled demo expenses, confirmed none remained, revoked the temporary demo invite, reset the theme, signed out and stopped the isolated app and database.

### Show button, and fixes before release (1.28.0)

- A review before release found that the date filter applied a date too early. Typing over a date on a computer applied it at the first digit. Safari's published code also shows that an iPhone fills in today's date as soon as an empty picker opens, which would have been taken as the choice. The second point comes from reading the code and was not seen on a phone.
- The owner approved `design/history-date-show-button-mockup.html`. The date card now has a **Show** button beside the date field, and History doesn't change until it is tapped or Enter is pressed. Typing in the search field closes the **Filter by date** card, which had covered the results line. In the Redmond theme the cards have square corners and raised edges.
- Testing also found that the **›** button opened "Invalid Date" with a failed load, because the next month was passed on as a full date. Fixed. Both arrows were checked within a year and across the new year.
- Updated the changelog, Specification 4.3, Architecture decision 32 and the user guide's steps. Test Plan G-14, G-16 and G-17 were revised and G-18 added. Application Screens 4.4 now shows the card before anything is typed, 4.5 is a new drawing of the date card, and the date chip drawing moved to 4.6. The guide uses the same three.
- Checked on the demo account at phone and computer widths: showing a date by button and by Enter, typing over a date, Escape, **×**, both arrows and typing after a date was applied. Checked the date card in the classic theme and all five experimental themes. All 31 tests, the type check and the production build passed; the code check gave only its usual warning. No expenses were created.
- Still to check on an iPhone: opening the picker, choosing a date and tapping **Show**, and closing the picker without choosing.
- Confirmed by the owner on their iPhone (20 December 2026): choosing a date and tapping **Show**, closing the picker without choosing, and both month arrows.

## 20 December 2026 — History's date filter matches each theme (1.28.1)

- The owner asked for **Filter by date** to look more like each theme, and approved `design/history-date-themes-mockup.html` for all five experimental themes and the classic theme. The steps and layout are unchanged.
- The green calendar tile and chip are gone everywhere. Each theme's own stylesheet now dresses the two cards, the date field and the chip. In Redmond only the chip changed. The date field's focus outline now matches each theme's search field, instead of the browser's own.
- In the Glass Theme the top band's blur moved to a layer of its own, so that the cards can blur the list behind them. Compared before and after on Log, Summary and Settings. A closer look on History showed the fine line along its bottom edge had become fainter, as the new layer covered it; the layer now draws that line itself, and it matches the old one in light and dark.
- Updated the changelog, Specification 4.3, 4.11 to 4.13, 4.18 and 4.19, Architecture decision 50 and the Expense Flow version. Added Test Plan M-96. Drawings 4.4 and 4.6 lost their green on Application Screens and in the user guide; the guide's wording is unchanged.
- Checked in the app on the demo account. The **Filter by date** card: Glossy, Glass (light and dark) and Mono. The date card: Glossy, Glass light, Brushed Metal light and classic light. The date chip: Glossy, Brushed Metal dark, Redmond light and classic light. The other combinations were seen only in the mockup, which uses the app's own styles. All 31 tests, the type check and the production build passed; the code check gave only its usual warning. No expenses were created.
- Confirmed by the owner on their iPhone (20 December 2026): the date filter's look in each theme, and the Glass Theme's top band and frosted cards.

## 20 December 2026 — History's filters open below the search field (1.29.0)

- The owner wanted something more scalable than the cards floating over the list, and suggested a section that opens below the search field. They chose a labelled **Filters** row over a filter icon inside the search field, kept the date as a chip in the search field with a single **×**, and shortened the chip to just the date. Mockup: `design/history-filters-accordion-mockup.html`, with all six looks.
- The floating cards and their styling in every theme are gone. Choosing a date, the **Show** button and the jump to the date's month work as before.
- The Glass Theme's top band is back to its 1.28.0 form, as nothing hangs below it any more.
- Opening **Filters** partway down the list hid about two rows at first, because the browser held the list still. Fixed, and added to the Test Plan as G-19.
- Updated the changelog, Specification 4, 4.3, 4.11 to 4.13, 4.18 and 4.19, Architecture decisions 32 and 50, Test Plan G-14 to G-19 and M-96, Application Screens 3.4 and 4.1 to 4.6, and the Expense Flow version. In the user guide, the "Filtering by date" wording, one caption and seven History pictures were updated; the owner reviewed the wording first.
- Checked in the app on the demo account in all six looks, at phone width, and in a short and a wide window. No expenses were created.
- Confirmed by the owner on their iPhone (20 December 2026): the Filters row, the date chip and filtering by a date, checked together with 1.29.1.

## 20 December 2026 — The date field under Filters (1.29.1)

- From the owner's check of 1.29.0 on their iPhone: the button's shadow was cut off, the empty date field was blank, and the calendar icon was missing. They also asked for the **Show** button to be named **Filter**, and chose **Choose a date** for the empty field. Mockup: `design/history-date-field-mockup.html`.
- The shadow was cut off by the sliding section's own edge. Only its lower edge is cut off now, with room left for the shadow.
- Safari on iPhone leaves an empty date field blank and draws no icon, which Chrome hid in testing. The app now draws both itself, with the icon from the review and edit cards.
- Updated the changelog, Specification 4.3, Architecture decision 32, Test Plan G-14, G-15, G-17, M-96 and new G-20, Application Screens 4.4 and 4.5, the same two pictures and the button's name in the user guide, and the Expense Flow version.
- Checked on the demo account in Chrome's engine in all six looks, and the field alone in Safari's engine on a Mac. Not tested in Firefox. No expenses were created.
- Confirmed by the owner on their iPhone (20 December 2026): the **Choose a date** text, the calendar icon, the date picker opening from the field and the icon, and the **Filter** button's shadow.

## 20 December 2026 — Document integrity check after the date filter

- Checked the documents against each other and against version 1.29.1, after the date filter work (1.28.0 to 1.29.1). Found four small wording slips, all from that work, and fixed them with the owner's go-ahead:
  - **User guide:** "search box" is now "search field", as in the "Filtering by date" steps below it.
  - **Test Plan F-04:** the **Filters** row also stays at the top when the list scrolls.
  - **Specification 4.3:** another month loads when filtering by a date, not when choosing one.
  - **Project Plan, Phase 3:** History can be searched by month or by date.
- **Application Screens, section 4:** the check missed at first that its introduction left out the date filter. The owner replaced it with their own wording, close to the user guide's introduction to History.
- The release tags for 1.27.6 to 1.29.1 are plain tags, not the kind with a message that `CLAUDE.md` asks for, as are 26 older ones. They mark the right versions, so they were left alone; the next release goes back to the fuller kind.
- The user guide's pictures still match Application Screens. Documents only; the app stays on 1.29.1.

## 20 December 2026 — Native Mac Log feasibility prototype

- The owner chose to explore a Mac companion that uses the existing Hercules account and storage, with Apple Intelligence for parsing. Added a Swift command-line prototype and a proposed two-pane Log window in `design/native-mac-log-prototype.html` for visual review before implementing SwiftUI.
- Built with the macOS SDK. Apple's on-device model parsed a sample lunch note on this Mac. The demo client confirmed the local demo account, saved one labelled expense through the existing API, and the same expense appeared in browser History with the expected amount, merchant, category and date. The model inferred “Lunch” as an extra remark.
- On a second sample, the model initially interpreted USD 18.90 as USD 1,890 and missed the Grab merchant. Clarified the prompt and added a check that withholds an amount that lacks matching evidence in the note. The direct check rejected 1890 for that note and covered ordinary decimals and comma grouping. The model returned 18.90 on retry but still needed a merchant correction. The prototype keeps manual entry and review available.
- Removed the labelled expense and confirmed no test rows remained. Removed the demo invite, signed out and stopped the isolated app and database. The SwiftUI window, a larger parser comparison and desktop authentication for the hosted app remain follow-up work.

## 20 December 2026 — SwiftUI Mac Log prototype

- Built the approved two-pane Log window as a separate Swift package target. It supports on-device parsing, editable review fields, manual entry and saving labelled expenses through the isolated local demo connection.
- The Swift package builds with the macOS command-line SDK. The earlier command-line prototype was checked end to end against an isolated demo account. The SwiftUI window has not yet been visually inspected or checked end to end because the computer-use interface could not select the unbundled executable. No production account or web code was changed.

## 20 December 2026 — Fixes to the Mac Log prototype

- Claude reviewed Codex's Mac window and Terminal program, and fixed these with the owner's go-ahead:
  - **Currency:** the window kept the currency of the expense before, so "lunch at Toast Box 12.50 yesterday" after a USD note came out as USD 12.50. Every expense now starts from the default, and a currency named in the note is used even when the model misses it ("grab home usd 18.90").
  - **Saving:** an expense with an empty merchant or remarks was refused by the API, because empty fields were left out instead of sent as null. The earlier end-to-end check had both filled in. A refused save now says that nothing was saved.
  - **Opening:** macOS treated the window's program as a background one, which is probably why it couldn't be selected. It now opens as a normal app.
  - **Edited:** every expense from the window was marked edited. It now follows the web app's rule.
  - **Two prices in one note** leave the amount blank, with a warning. The date and category go back to their usual start after a save. The window says why **Save expense** is greyed out. In the Terminal program, `-` clears a suggestion.
  - The code copied into both programs is now shared, in `Sources/HerculesCore`.
- Checked with the window's own code: four notes one after another, the currency and amount rules, and three labelled expenses saved to the local demo account, then removed (259 demo expenses before and after). The window's look was checked in light and dark. Clicking and typing in the open window was not tested.
- The model is still uneven: it found Toast Box as the merchant in some runs and left it blank in others, and it missed Grab each time. Comparing it with the current parser on a set of sample notes comes next. No web code or live data was changed.

## 20 December 2026 — Apple's on-device model compared with the current parser

- With the owner's go-ahead, ran 25 made-up notes three times each through the Mac prototype's parser (Apple's on-device model with the prototype's checks) and the web app's parser (`claude-haiku-5-5`, using its own code). Both had the same 14 standard categories, SGD as the default currency and 20 December 2026 as today. The owner saw the notes and expected answers before the run. They are saved in `prototypes/native-mac/evaluation/sample-notes.json`.

| Correct, out of 75 | Claude | Apple's model |
|---|---|---|
| Amount | 75 | 69 |
| Currency | 75 | 75 |
| Date | 75 | 66 |
| Merchant | 73 | 45 |
| Category | 75 | 51 |
| Everything right | 73 | 25 |
| Median time per note | 0.9 s | 1.3 s |

- **Claude's only misses:** the merchant left blank for "iCloud storage", twice.
- **Apple's model, wrong with no warning in all three runs:** "dinner 7.30pm jumbo 96 with parents" gave 7.30, which the prototype's amount check lets through because the number is in the note; "last Friday" gave a Monday; "on 3 Dec" and "last night" gave today. Merchants such as Toast Box, Ya Kun and Watsons were always left blank, and NTUC, Grab and SP Group always went under the wrong category.
- **What worked for Apple's model:** the currency was always right, with the prototype's check helping. Three other missed amounts were left blank with a warning.
- **Limits:** Claude wrote the notes and expected answers, and the set is small. The prompt for Apple's model is shorter and has no worked examples, so a better one would probably help.
- **Suggested to the owner:** keep Claude for parsing, in a Mac app too. Whether to go on with the Mac app is still the owner's decision. Nothing was saved to any database. The Claude half used about 109,000 tokens.

## 21 December 2026 — 1.29.2: the Glass tab bar floats more

- The owner asked for the Glass Theme's tab bar to have a little more shadow, so it floats. Mockups in `design/glass-tab-bar-shadow-mockups.html` showed today's shadow and three stronger ones in light and dark; the owner chose the middle one (B). Shadows barely show against the dark page, so a second set showed dark with today's top edge, a brighter one and a brightest one; the owner chose the brighter one.
- The tab bar now has its own shadow, deeper and wider than the other floating surfaces', with a firmer one close under it. In dark, the highlight along its top inside is brighter and its outline lighter, lightest along the top. Only the Glass Theme's tab bar changed; the Undo bar and the cards that slide up keep their shadow.
- Updated Specification 4.12, Architecture decision 50, Test Plan M-85, the changelog, Application Screens drawing 9.6 (the user guide has no copy of it) and the Expense Flow version.
- Tests: `npm test` 31 of 31 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. Checked on the demo account in Chrome's engine at phone size: Log and History in light and dark, where the tab bar's drawn shadow and edges matched the chosen values. With Glass off, the classic tab bar has no shadow, as before. Not checked in Safari's engine or on an iPhone. No expenses were created.
- Clean-up: the Glass switch and Appearance put back as they were (both unset), the test browser signed out as before, and the demo account removed from the allow-list.
- **Confirmed (21 December 2026):** after the deploy, the owner checked on their phone that the Glass Theme's tab bar floats with its deeper shadow, in light and dark, with the brighter top edge in dark.

## 21 December 2026 — 1.29.3: a softer tab bar rim in dark Glass

- On their phone, the owner found 1.29.2's brighter tab bar rim in dark Glass too jarring next to light, where the rim is as quiet as the other floating surfaces'. Mockups in `design/glass-tab-bar-rim-mockups.html` showed dark with today's rim, a little softer (A), softer (B) and the rim from before 1.29.2, with light beside them for comparison. I first suggested A; once the owner explained the reason, I suggested B, and the owner chose B.
- In dark, the highlight inside the top edge is white at 26% (was 34%), the outline 19% (was 22%) and 22% along the top (was 30%). The deeper shadow from 1.29.2 is unchanged, and light is unchanged.
- Updated Specification 4.12, Architecture decision 50, Test Plan M-85, the changelog and the Expense Flow version. Application Screens drawing 9.6 shows Glass in light only, so it doesn't change.
- Tests: `npm test` 31 of 31 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. On the demo account in Chrome's engine at phone size, the tab bar's drawn rim and shadow matched the chosen values in dark, and light's matched 1.29.2. Not checked in Safari's engine or on an iPhone. No expenses were created.
- Clean-up: the Glass switch and Appearance put back as they were (both unset), the test browser signed out as before, and the demo account removed from the allow-list.
- **Confirmed (21 December 2026):** after the deploy, the owner checked on their phone that the dark Glass tab bar's rim is softer, closer to light's, with its shadow unchanged.

## 21 December 2026 — 1.29.4: the dark Glass tab bar's rim back to before 1.29.2

- The owner asked to try the dark tab bar without the bright rim, relying on its shadow as light does. Mockups in `design/glass-tab-bar-no-rim-mockups.html` showed 1.29.3's rim, the rim from before 1.29.2 (A, the same as the other floating surfaces), no highlight with a faint outline (B) and no rim (C), with light for comparison. The owner chose to go back to the rim from before 1.29.2, keeping the deeper shadow (A).
- The dark tab bar's own highlight and outline are gone, so it takes the other floating surfaces' rim, as in light: the highlight inside the top edge white at 22%, the outline 18% all round. Its deeper shadow from 1.29.2 stays. Light is unchanged.
- Updated Specification 4.12, Architecture decision 50, Test Plan M-85, the changelog and the Expense Flow version. Application Screens drawing 9.6 shows light only, so it doesn't change.
- Tests: `npm test` 31 of 31 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. On the demo account in Chrome's engine at phone size, the dark tab bar drew the 22% highlight, the 18% outline and the deeper shadow, and light's matched 1.29.3. Not checked in Safari's engine or on an iPhone. No expenses were created.
- Clean-up: the Glass switch and Appearance put back as they were (both unset), the test browser signed out as before, and the demo account removed from the allow-list.
- **Confirmed (21 December 2026):** after the deploy, the owner checked on their phone that the dark Glass tab bar's rim is back to how it was before 1.29.2, with its deeper shadow kept.

## 22 December 2026 — CLAUDE.md and AGENTS.md: three gaps closed

- The owner asked whether `AGENTS.md` (read by Codex) and `CLAUDE.md` agree. No contradictions were found, but there were three gaps, fixed with the owner's go-ahead:
  1. **Sharing the folder with another agent:** these rules were only in `AGENTS.md`, which Claude isn't told to read. They are now in `CLAUDE.md`, for both agents, and `AGENTS.md` points to them.
  2. **Next.js guidance:** `CLAUDE.md` now says to read `web/AGENTS.md` before writing code in `web/`. Only `AGENTS.md` mentioned it before.
  3. **Mockups:** the short summary in `AGENTS.md` left out the mockups step. It's now included.
- Checked by reading the changes back. Only documents changed, so the app version stays at 1.29.4 and no app tests were run.

## 22 December 2026 — Document integrity check after 1.29.4

- Checked the documents against each other and against version 1.29.4, focusing on what changed since the check on 20 December and searching the rest for outdated wording. Found five small issues; none affects the app. Fixed with the owner's go-ahead:
  1. **Last Reviewed dates:** the Specification, Architecture and Test Plan were changed on 21 December but still said 20 December. The first two now say 21 December, and the Test Plan 22 December, as it changed again today.
  2. **README:** its "What's here" table left out `prototypes/`, which holds the parked Mac prototype. Added.
  3. **CLAUDE.md:** it didn't mention the two published preview pages, `userguide-v2.html` and `product-v2.html`. Added, and the integrity check now compares their live copies too.
  4. **Preview user guide:** it leaves out filtering History by date, and two of its drawings (4.2 and 5.1) are older versions. The owner agreed to leave it as it is, and `CLAUDE.md` now says it isn't kept up to date.
  5. **Test Plan 2.64:** M-67 and M-78 said controls work or switch "as before". They now say what the tester sees.
- What agreed: document versions and their histories; `web/package.json`, the changelog and all 133 tags, here and on GitHub; the Glass tab bar's description and its styles; the Expense Flow's parsing steps, messages and limits; all 19 user guide pictures and the shared drawing styles; the one-pager and its draft; and the seven live pages and the repository.
- Not covered: the server's code for saving an expense wasn't re-read, as it hasn't changed since the last check, and the app wasn't run.
- Only documents changed, so the app version stays at 1.29.4.

## 22 December 2026 — 1.29.5: a new example in the Log box each launch

- The owner asked for variety in the Log box's example text, with a new one each time the app opens, and to see a list first. Claude proposed 12, each showing a different way to type an expense, and the owner approved them. Shown in order rather than at random, so the same one never shows twice running, with no experimental switch. Mockup: `design/log-example-text-mockup.html`.
- The list is in `web/lib/examples.ts`. Each device saves its place; with storage unavailable, the first shows. Updated Specification 1.76, Architecture 1.53 (new decision 66), Test Plan 2.65 (new B-36), the changelog and the Expense Flow version. The public drawings keep the first example, and the user guide doesn't mention the change.
- Tests: `npm test` 33 of 33 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. On the demo account in Chrome's engine at phone width: reloading stepped through examples 1 to 4, then 12 and back to 1 (the saved place was set ahead to reach 12); switching to History and back kept the same one. All 12 fit the box without scrolling in the classic look and all five themes. All 12 were parsed by Claude Haiku, dated as if on 22 December 2026, and gave the expected amount, currency, date and category. Not checked in Safari's engine or on an iPhone. No expenses were saved.
- "SP bill $98.60 on 3 Dec" was parsed as 3 December 2026. Typed before 3 December in a year, the parser would give that year's date, which is then in the future.
- Clean-up: removed the 12 parse records, took the demo account off the allow-list, signed the test browser out as before, removed the saved place, and stopped the local app and database.
- **Confirmed (22 December 2026):** after the deploy, the owner checked on their phone that the Log box shows the new examples.

## 22 December 2026 — 1.30.0: Expanded Category Details (experimental)

- The owner asked for a larger view of a category's chart and Daily figures on tablets and computers, where both are confined to half of Summary. The brief had been drafted with another assistant without seeing the code, so its assumptions were checked first. Mockups (`design/category-details-mockups.html`) showed A, a large centred card; B, a full-width card; C, a side drawer; and D, a page of its own. The owner chose A and then asked for it to be built.
- Built behind a switch, off by default: an **Expand** button on an open category's Daily figures line, and a card with the figures, a chart drawn at its real size, and Daily figures always showing. It shows only in windows at least 768 wide and more than 500 tall, so not on a phone held sideways. The shared chart component (`BurnUp`) gained two optional settings, which the owner agreed to, as that code also runs with the switch off.
- Updated Specification 1.77 (new Section 4.21), Architecture 1.54 (new decision 67), Test Plan 2.66 (new section W), Project Plan 0.29, the changelog, `CLAUDE.md`, the Expense Flow version, Application Screens drawing 9.1 and the "of 10 on" count there and in the user guide. The Charter's wording already covers it.
- **Switched off, unchanged:** the chart component's output was compared, old against new, in 648 cases of month length, day, budget and spending, with no differences. Summary's page markup with a category and its Daily figures open was captured on the demo account before the change and after it, and was identical.
- Tests: `npm test` 33 of 33 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. On the demo account in Chrome's engine: the card at 768 × 1024, 1024 × 768, 1440 × 900 and 768 × 501; Close, tapping outside and Escape; a day's card on top, closed without closing the large card; focus moving into the card and back to **Expand**; the card closing when narrowed to phone sizes, held upright or sideways, and not reopening; and the classic look and all five themes, in one Appearance each or two. **Not checked:** Safari's engine, a real iPad, touch, a screen reader, or Reduce Motion.
- **Found while testing:** in a short window the figures under the chart had room for barely the column headings. They now sit beside the chart there.
- **A false alarm, checked:** in the development server, focus didn't return to the day after closing its card from the large card. The cause was React running effects twice in development; with that switched off for the check (and then restored), focus returned correctly. The live app runs them once. A local production build couldn't be used for this, as it refuses sign-in on `localhost`.
- Clean-up: deleted the 30 `[TEST]` expenses added for this, took the demo account off the allow-list, signed the test browser out as before, switched the feature off again, and stopped the local app and database. The demo account still holds 61 older `[TEST]` expenses, all already deleted in the app, the newest from 16 December; they were left alone.
- **Confirmed (22 December 2026):** after the deploy, the owner checked Expanded Category Details and confirmed it, apart from the column headings, fixed in 1.30.1.

## 22 December 2026 — 1.30.1: the large card's column headings

- The owner found that in Expanded Category Details the Daily figures headings sat on a band that didn't match the card (seen in the Glass Theme). The headings stayed in view by sitting over the scrolling rows, so each needed a solid background, and no single colour matches a see-through or textured card.
- Fix: only the rows scroll now, with the headings outside the scrolling part, so they have no background at all. The theme rules that set one (Glass, Glossy, Brushed Metal, Redmond) are removed. The table is laid out as a grid to keep the columns lined up, and is given its table roles so screen readers still read it as a table.
- Specification 1.78, Architecture 1.55, Test Plan 2.67, changelog and the Expense Flow version.
- **Switched off, unchanged:** the chart component's output was compared with 1.30.0's in 648 cases, with no differences.
- Tests on the demo account in Chrome's engine: headings transparent and lined up with their columns in the classic look and all five themes, light and dark; checked at 1024 × 768, 768 × 501 (with a wide scroll bar forced on) and 768 × 1024; a date still opens that day's card. **Not checked:** Safari, which matters here as the fix relies on CSS subgrid, a real iPad, or a screen reader.
- Clean-up: deleted the test expenses added for this, restored the browser's theme and feature settings, signed the demo account out and took it off the allow-list, and stopped the local app and database.
- **Confirmed (22 December 2026):** after the deploy, the owner checked the column headings and confirmed the fix.

## 22 December 2026 — 1.30.2: the year on the two card headings

- The owner asked for the year on the headings of the large category card and the day's card. The day's card also opens from Summary with Expanded Category Details switched off, so the owner was asked, and chose to show the year wherever it opens. So this is a deliberate change to the switched-off view, limited to that heading. Dates in the rows and elsewhere are unchanged.
- No separate mockup: it's a wording change the owner gave from a screenshot.
- Specification 1.79, Test Plan 2.68, changelog, the Expense Flow version, and the day card drawing on Application Screens and its copy in the user guide.
- Tests: `npm test` 33 of 33 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded. On the demo account: "Groceries · December 2026" and "Groceries · Wed, 9 Dec 2026" at 1024 × 768, and the day's card from ordinary Summary at phone width, its heading on one line. **Not checked:** the themes or Safari.
- Clean-up: deleted the one test expense, switched the feature off, signed the demo account out and took it off the allow-list, and stopped the local app and database.
- **Slip:** the user guide's "Updated" date wasn't moved when the guide changed in 1.30.0, or at first in this version. Corrected to 22 December 2026. Lesson: change the date in the same edit as the guide.
- **Confirmed (22 December 2026):** after the deploy, the owner checked the two card headings and confirmed them.

## 22 December 2026 — 1.31.0: Interactive Spending Breakdown (experimental)

- The owner asked for the pie chart on Summary to become a doughnut that can be tapped, from the month's make-up down to a category and its largest expenses. The brief (iteration 2.1) had been drafted with another assistant without seeing the code, so it was checked against the app first. Mockup: `design/interactive-spending-breakdown-mockups.html`, clickable, with the app's real stylesheets.
- **Options and the owner's choices** (all as recommended): details below the list, over inside the chosen row or beside the chart on wide windows; "Everything else" shows its own details as well as **Explore constituent categories**; days with spending count up to today; inside the group, the chart's six colours then greys; changing month clears the selection; the grouping and percentage rules move out of the pie into `web/lib/spend-share.ts`; last month's card reads the month's expenses while the headline still comes from the totals.
- Built behind a switch (`spend-breakdown`), off by default. The switch's description is shorter than the brief's, to fit two lines on a phone: "Tap the spending chart for category details and largest expenses."
- Updated Specification 1.80 (new Section 4.22), Architecture 1.56 (new decision 68), Test Plan 2.69 (new section X), Project Plan 0.30, the changelog, the Expense Flow version, Application Screens drawing 9.1 and the "of 11 on" count there and in the user guide. The Charter's wording already covers it.
- **Switched off, unchanged:** the pie chart's markup was compared, old code against new, in 2,000 cases of 1 to 50 categories, with no differences.
- Tests: `npm test` 41 of 41 passed (8 new); `npx tsc --noEmit` clean; `npx eslint .` only the known warning in `web/lib/client.ts`; `npm run build` succeeded. On the demo account in the built-in browser: selecting by slice, entry and keyboard; clearing; Escape, also with the Edit category card open; "Everything else", exploring and back; last month; a failed load and Try again; figures checked against the test expenses; phone, 768, 1024 and 1280 wide with no sideways overflow; the classic look and all five themes, light and dark, at phone width; with Expanded Category Details also on.
- **Not checked:** Safari, a real phone, VoiceOver, Reduce Motion, and going offline for real.
- Clean-up: deleted the 21 `[TEST]` expenses added for this, took the demo account off the allow-list, signed the test browser out as before, removed the saved switches, stopped the local app and database, and removed the temporary dev server setting (`.claude/launch.json`).
- **Confirmed (22 December 2026):** after the deploy, the owner checked Interactive Spending Breakdown on their phone and confirmed it.

## 22 December 2026 — 1.31.1: the spending breakdown, made consistent with the app

- The owner asked where the new card differed from the rest of the app, then for mockups of the fixes, current beside proposed: `design/spend-breakdown-consistency-mockups.html`.
- **Options and the owner's choices:** the proposal also replaced **← All spending** with a "‹ All spending" link and **Explore constituent categories** with a quiet row. The owner kept both buttons, and had **All spending** moved to the centre below the list. The rest was taken: the app's own budget bars (so each theme draws them), no currency sign on amounts in rows, "Expenses / Average / Largest", the chosen entry shaded like an open category with no outline, larger expense rows with dividers, a matching small heading, weekday dates, and details that slide open with bars that fill.
- With the button now at the bottom, exploring puts keyboard focus on the first category instead.
- Specification 1.81, Test Plan 2.70 (new X-15), changelog and the Expense Flow version. `CLAUDE.md` now lists this feature's code under Experimental features, which it had been missing.
- The change is inside the card and its `.ib` styles, so the switched-off view is untouched: no other file of the app changed, and no rule outside `.ib` in the styles.
- Tests: `npm test` 41 of 41 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded. On the demo account at phone width: selecting, switching without the details sliding again, exploring and back, focus in both directions; the chosen entry and bar in the classic look and all five themes, light and dark, with no sideways overflow of the page.
- **Not checked:** Safari, a real phone, VoiceOver, Reduce Motion, and wide windows.
- Clean-up: deleted the 13 `[TEST]` expenses added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, stopped the local app and database, and removed the temporary dev server setting.

## 22 December 2026 — Document integrity check after 1.31.1: three fixes

- Checked the documents against each other and against version 1.31.1, reading what changed since the check after 1.29.4 and searching the rest for outdated wording. Found three small issues; none affects the app. Fixed with the owner's go-ahead:
  1. **Specification 4.22:** it still said "the transactions", where the card says "Expenses".
  2. **Specification, Settings list:** the example count read "1 of 8 on"; now "2 of 11 on", as on Application Screens.
  3. **web/README:** the list of what `npm test` covers left out the spending breakdown and the Log box's examples.
- What agreed: document versions and their histories; `web/package.json`, the lock file, the changelog, the Expense Flow version and the tags, here and on GitHub; all 19 user guide pictures and the shared drawing styles; the one-pager and its draft; and the seven live pages and the repository.
- Left alone: the History search captions on the user guide and Application Screens say "transactions"; public wording is the owner's to change.
- Not covered: the documents weren't all read end to end, and the app wasn't run.
- Only documents changed, so the app version stays at 1.31.1.

## 22 December 2026 — 1.31.2: the spending breakdown's list as an accordion

- The owner asked whether the list under the doughnut could open as Summary's categories do. Mockup, today's card beside the accordion: `design/spend-breakdown-accordion-mockups.html`, with made-up figures.
- **The owner's choice:** build it. This is the layout first mocked up as "inside the chosen row", which had been passed over for details below the list. The trade-off was stated again: opening an entry can scroll the chart out of view.
- Each entry has an arrow and opens in place, with the category slide and each theme's open-category shading. The "Food & Dining · December" heading went, as the entry names the category. A shut entry's details are inert. Entries are announced as expanded, not pressed.
- The slide and scrolling are the card's own, modelled on the categories' code, not shared with it, so no code that runs with the switch off changed.
- **Found while testing, and fixed:** on the shading the Explore button and the row dividers couldn't be seen; and Brushed Metal's chart edge style hid the new arrows.
- **Slip:** Claude first started the local database from inside another command, not as its own background task. It was found by its port and stopped by process id at the end.
- Specification 1.83, Architecture 1.57 (decision 68), Test Plan 2.71, changelog and the Expense Flow version.
- Tests: `npm test` 41 of 41 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded. On the demo account: opening, switching and shutting, with an entry shutting above the one opening; a slice opening its entry; Escape; exploring and back; last month; at phone width and 1280 wide with no sideways overflow; the classic look and all five themes; switched off, the pie chart as before.
- **Not checked:** Safari, a real phone, touch, VoiceOver, Reduce Motion and tablet width.
- Clean-up: deleted the 13 `[TEST]` expenses added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, stopped the local app and database, and removed the temporary dev server setting.


## 22 December 2026 — 1.31.3: the large card's figures in Safari, and a blue Explore button

- The owner sent feedback with screenshots from Safari on a Mac with a mouse plugged in: in the large category card, **Expected** was cut off and a sideways scroll bar showed; Edge was fine. They also asked for **Explore constituent categories** to be blue in the Glass Theme, like **Parse** and **CSV**. Mockup, now beside proposed: `design/safari-daily-figures-mockups.html`.
- **Cause:** with a scroll bar that takes up room, Safari didn't take its width off the columns the headings and rows shared (subgrid), so the table ran 7 pixels past its edge. The headings and rows now each use the same fixed proportions.
- **Found while testing, and fixed:** fixed proportions were too narrow for a day of 10,000.00 or more. The columns then follow the longest figures, and "Running total" may take two lines. This wasn't in the mockup.
- Specification 1.84 (also a stray comma in 4.22), Architecture 1.58 (decision 67), Test Plan 2.72 (new W-13; X-12), changelog and the Expense Flow version.
- **Switched off, unchanged:** the style rules apply only inside the large card and to the Explore button, and the column setting is made only for the large card; Summary's own table gets none.
- Tests: `npm test` 41 of 41 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning. On the demo account in Safari's engine (a WebKit test window, not Safari itself), with scroll bars always shown: the classic look and all five themes, with 3, 7 and 22 days, nothing cut off, out of line or scrolling sideways; the old styles showed the 7-pixel fault there. Three looks again with scroll bars hidden, and the other three at tablet width. Glass also in the built-in browser (Edge's engine). `npm run build` succeeded.
- **Not checked:** the sideways scroll bar was never reproduced, so only the owner's Safari can confirm it has gone.
- Clean-up: deleted the 44 `[TEST]` expenses and three budgets added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, and stopped the local app and database.
- **Confirmed (22 December 2026):** after the deploy, the owner confirmed the checklist: in Safari on a Mac with a mouse plugged in, the large card in Brushed Metal and Glass shows **Expected** in full, with headings in line and no sideways scroll bar; and **Explore constituent categories** is blue in Glass, there and on their phone.

## 22 December 2026 — 1.31.4: a visible Explore button with no theme

- The owner sent a screenshot: with no theme, **Explore constituent categories** had no outline and didn't look like a button. They asked for it to look like **Parse** and **CSV**. Mockup, now beside proposed: `design/classic-explore-button-mockup.html`.
- **Cause:** its faint fill was about the same shade as the open "Everything else" entry behind it.
- One style rule, only with no theme; **All spending** is unchanged. Specification 1.85, Test Plan 2.73 (X-12), changelog and the Expense Flow version. Architecture unchanged.
- **Switched off, unchanged:** the rule applies only to the button inside the spending breakdown.
- Tests: `npm test` 41 of 41 passed; `npx eslint .` only the known warning; `npm run build` compiled and type-checked, then stalled at "Collecting page data" on this Mac, in four tries, so it did not finish (cause not found). `npx tsc --noEmit` reported only duplicate types from the stray `.next/types/routes.d 2.ts`, and was clean with the duplicates left out. On the demo account in the built-in browser: with no theme, Light and Dark, the button's fill and text match **CSV**; all five themes look the same with the rule on or off.
- **Not checked:** Safari and a real phone.
- Clean-up: deleted the 44 `[TEST]` expenses and three budgets added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, and stopped the local app and database. Moved the old `web/.next` folder aside while looking into the stalled build.
- **Confirmed (23 December 2026):** after the deploy, the owner confirmed the checklist: with no theme, **Explore constituent categories** is solid like **CSV** in Light and Dark, and still opens the smaller categories.

## 23 December 2026 — 1.31.5: History's date field on a computer

- The owner sent two faults in History's date filter: in Edge, clicking the empty field didn't open the calendar; in Safari, **Choose a date** lay over the date while the calendar was open. Test page, the field then beside the fix: `design/history-date-field-test.html`; the owner tried it in both browsers and said both work.
- **Causes:** only the calendar icon opened the picker in Edge and Chrome, as the field lacked what the review card does. In Safari the hint relied on `:focus`; that it wasn't applied there with the calendar open is a likely explanation, not reproduced here.
- The screen now opens the calendar on a click anywhere in the field and marks the field as in use, which the styles read. Specification 1.86 (Section 4.3), Test Plan 2.74 (new G-21), changelog and the Expense Flow version. Architecture unchanged.
- Tests: `npm test` 41 of 41 passed; `npx eslint .` only the known warning; `npx tsc` clean with the stray duplicates in `.next` left out. `npm run build` compiled and type-checked, then stalled at "Collecting page data" again, with no local app or database running. On the demo account in the built-in browser, wide window, classic dark: a click in the middle of the field asked for the calendar and hid the hint; leaving the empty field brought it back; a date filtered History.
- **Not checked:** the finished app in Safari, a real phone, Firefox, and the other themes.
- Clean-up: took the demo account off the allow-list, signed the test browser out, and stopped the local app and database. No test data was added.
- **Confirmed (23 December 2026):** after the deploy, the owner confirmed the checklist: in History's date filter, a click in the middle of the field opens the calendar in Edge; in Safari **Choose a date** doesn't lie over the date and a full date can be typed; **Filter** shows the chosen day, and the field works as before on their phone.

## 23 December 2026 — 1.31.6: tapping a slice leaves the page still

- The owner asked that tapping the pie chart no longer scroll down to the accordion. Built without a mockup, with the owner's go-ahead, as nothing looks different.
- A tap on a slice still selects it and opens its entry, but the page doesn't move. A tap on an entry moves the page as before. Code in `web/components/spend-breakdown.tsx` only; the switched-off view is untouched. Specification 1.87 (Section 4.22), Test Plan 2.75 (X-13), changelog and the Expense Flow version. Architecture unchanged.
- Tests: `npm test` 41 of 41 passed; `npx eslint .` only the known warning; `npx tsc` clean with the stray duplicates in `.next` left out. `npm run build` was not run, as the separate task looking into the local build stall was building in the same folder. On the demo account at phone width: four slice taps, and one with another category open, moved the page 0 pixels; an entry tap moved it to show the details.
- **Not checked:** the production build here, Safari, a real phone and touch.
- Clean-up: deleted the 44 `[TEST]` expenses and three budgets added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, and stopped the local app and database.
- **Confirmed (23 December 2026):** after the deploy, the owner confirmed the checklist on their phone: tapping or briefly holding a slice leaves the page where it is, with the category open in the list below, and tapping a list entry still moves the page to show it.

## 23 December 2026 — 1.31.7: the Explore button's glow in the Glass Theme

- The owner sent a screenshot of faint straight edges around **Explore constituent categories** in Glass. Mockup, now beside proposed: `design/glass-explore-button-edges-mockup.html`.
- **Cause:** the area that slides open in the spending breakdown clips what spills past it, and left 4 pixels at each side, less than the button's glow spreads.
- The area is now 16 pixels wider than its contents at each side, and the button's gradient runs under its rim. Changelog and the Expense Flow version. Architecture unchanged. The Specification and Test Plan are unchanged: the owner judged a glow's edges too fine a detail for them, as documents should suit their readers and be fit for purpose.
- **Switched off, unchanged:** both rules apply only inside the spending breakdown.
- Tests: `npm test` 41 of 41 passed; `npx eslint .` only the known warning; `npx tsc` clean with the stray duplicates in `.next` left out; `npm run build` succeeded, slowly, as one file still takes about 15 seconds to open on this Mac. On the demo account at phone width, Glass light: the glow fades out evenly, with no sideways scrolling.
- **Not checked:** Safari, a real phone, and the app in Glass dark.
- Clean-up: deleted the 44 `[TEST]` expenses and three budgets added for this, took the demo account off the allow-list, signed the test browser out, removed the saved switches, and stopped the local app and database.

## 23 December 2026 — Document integrity check after 1.31.7: three fixes

- Checked the documents against each other and against version 1.31.7, reading what changed since the check after 1.31.1. Found three small issues; none affects the app. Fixed with the owner's go-ahead:
  1. **Worklog:** "Last updated" said 22 December, with entries dated 23 December.
  2. **Architecture 1.59, decision 68:** its reasons still argued for details below the list, which 1.31.2 reversed.
  3. **Test Plan 2.76:** W-13 sat above W-12, and X-15 above X-13 and X-14.
- What agreed: document versions and their histories; `web/package.json`, the lock file, the changelog, the Expense Flow version and the tags, here and on GitHub; all 19 user guide pictures and the shared drawing styles; the 11 experimental features' descriptions in the app and on Application Screens; the one-pager and its draft; and the seven live pages and the repository.
- Not covered: the documents weren't all read end to end, the app and tests weren't run, and the 1.31.x behaviour descriptions weren't re-checked against the code.
- Only documents changed, so the app version stays at 1.31.7.

## 23 December 2026 — Parse context snapshot considered, not built

- The owner asked whether categories and merchants should be held on the device as a signed snapshot, instead of being read from the database on every parse. Investigated against the code, the timings on record and the official documentation. Options compared: today's approach, lists derived from data already on the device, the snapshot, a server-side cache, and a mix.
- **The owner's choice:** keep the existing architecture, as recommended. Recorded as Architecture decision 69 (1.60), with what would reopen it. No other document changes, as the app behaves the same.
- **Why:** the only live timing on record has categories at 3 ms of a 1,622 ms parse. A snapshot could save one or two queries a parse, but refreshing it after saves would probably cost more than that.
- **Measured, with made-up data:** the app's own query functions on a temporary in-memory database took about 0.2 ms for categories and 0.6 to 2.1 ms for merchants, without network time. In 14 paid parses through the app's own parser, five of them with the prompt rearranged to try Anthropic's prompt caching, times ran from 0.8 to 3.0 seconds. The slowest wrote the most output, which points to the model call as the place to look for speed. `npm test` 41 of 41 passed.
- **Limits:** one live timing, and none with merchants. The live app and Neon weren't tested. The 10 to 15 everyday timings planned under decision 37 aren't on record; Vercel's free plan keeps logs for one hour, so they need reading soon after parsing.
- **Found, not fixed:**
  1. If Claude returns a category with different capitals, the parse fails with "Parsing failed. Please try rephrasing." Anthropic's documentation says Haiku 5.5 can do this. Reproduced only with a made-up reply.
  2. Several parses sent at the same moment can pass the limit of 100 in 24 hours, as counting and recording are separate queries. The monthly spend limit still applies.
- Clean-up: none needed. No shared database, account or local app was used.
- Only documents changed, so the app version stays at 1.31.7.

## 23 December 2026 — 1.31.8: categories matched whatever their capitals

- Fixes the first problem found while looking into the parse context snapshot: if Claude returned a category in different capitals, the whole parse failed with "Parsing failed. Please try rephrasing." It hasn't been seen for real.
- **The owner's choice:** build the fix as suggested. The reply's category is matched ignoring capitals, and the person's own spelling is used. One that matches none becomes "Other", and the review card opens. No mockup, as nothing looks different.
- **Found while testing:** Claude was told the allowed categories, but nothing enforced them. The Anthropic SDK moves the list into a description, which the API treats as a hint. Claude (the assistant) had told the owner that the API restricts the answer to the list, which was wrong; the first wording of the code comments and decision 5 said the same and was corrected. Sending the list as an enforced rule was left alone, as it would change what Claude receives.
- New `web/lib/category-match.ts`, used in `web/lib/parser.ts`. Specification 1.88 (Section 4, step 4, and the scope table), Architecture 1.61 (decisions 5 and 60), changelog, web/README and the Expense Flow page. Test Plan unchanged: a tester can't make Claude change the capitals, and B-06 covers "Other".
- **What Claude receives is unchanged:** the old and new parser sent identical requests, character for character, in four cases, two of them with 50 known merchants.
- Tests: `npm test` 45 of 45 passed (four new); `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded (only comments changed after it). Against a stand-in for Claude, "Food & dining", "DINING OUT" and an unlisted "Holidays" failed in the old parser, and gave "Food & Dining", "Dining out" and "Other" in the new one. On the demo account: the first opened the review card with Food & Dining, and the unlisted one came back as "Other". Two real parses worked.
- **Not checked:** the live app, a real phone, and a real reply from Claude in different capitals.
- Clean-up: nothing was saved. Deleted the five parse entries, took the demo account off the allow-list, signed the test browser out, and stopped the local app, database and stand-in.
- The other problem found, simultaneous parses passing the 100-a-day limit, is still open.
- **Confirmed (23 December 2026):** after the deploy, the owner confirmed 1.31.8 on their iPhone. Different capitals can't be brought about on purpose, so this covers everyday parsing, not the fix itself.

## 24 December 2026 — 1.32.0: Steadier Parsing, experimental

- The owner asked whether the model's thinking could be tuned, as parse times vary a lot. Investigated first, with 2,988 test parses of made-up notes (US$0.57). **Cause:** the model's thinking step, set off mostly by phrases such as "last Friday". Turning it off and giving the model a calendar halved the slow end; the typical parse was unchanged.
- **The owner's choices:** build it as an experimental feature named Steadier Parsing; slash dates are day/month; several prices become one total; "on Saturday" is always the last one; spend about US$0.25 on a confirmation test. No separate mockup, as the only visible change is one more row in Experimental features.
- **What it does:** Specification 1.89 (Section 4.7) and Architecture 1.62 (decision 70). Also changed: Test Plan 2.77 (B-37 to B-42, O-05), Project Plan 0.31, Charter 0.20, Application Screens 9.1, the Expense Flow page, CLAUDE.md, web/README and the changelog.
- **The confirmation test failed two of its pass marks,** set in writing beforehand (1,056 parses, half with the switch on):
  - Passed: 90% of parses finished within 1,163 ms, against 2,663 ms with the switch off. The five main fields were right in 365 of 372 of the main notes, against 350.
  - Failed: 27 of 42 notes with slash dates right. Three prices were added up wrongly all six times (10.20 for 10.00).
  - Code now does both jobs: it spells out slash dates and adds up the prices.
  - The first fix brought two new faults, found on re-testing: "2 shirts 39.80" was doubled, and dollars were added to baht. Both fixed: the last is now left blank.
- **After the fixes** (122 parses in all): slash dates 32 of 32; several prices or a quantity, on the final version, 21 of 21; other notes, on the final version, 33 of 33. **The final version hasn't had a full run of its own**, as the budget was used: US$0.25 with the checks in the app.
- **Lesson:** a rule in the prompt isn't a guarantee, above all for sums. Give exact work to code, and test the final wording before release.
- **Switched off, unchanged:** the released and new parsers sent identical requests, character for character, in all 328 combinations tried (82 notes, each with no merchant list, an empty one, one merchant and 50). The timing line in the server log gains a count of thinking tokens, switch on or off.
- **In the app** (demo account): the switch, its row at phone width and in a wide window, several prices with a slash date, both parsing switches together ("ntuc" gave "NTUC FairPrice", last Friday), and a save that kept the typed text.
- **Known limit:** `[TEST] badminton court 24 on Saturday` came back with the right date but no amount, as "court 24" can be a court number. With the switch off it gave the amount, but a coming Saturday, after 5.1 seconds.
- Tests: `npm test` 52 of 52 passed (seven new); `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded.
- **Not checked:** the live app, a real phone, the row in each theme, and other languages.
- **Slip:** the clean-up deleted all 88 `[TEST]` rows in the local database, not just the one from this test. The other 87 were older test rows in the demo account, all already deleted in the app. Claude had said it would leave them. **Lesson:** limit a clean-up to rows created since testing started, and count what it will delete first.
- Clean-up: deleted the five parse entries, took the demo account off the allow-list, cleared the saved switches, signed the test browser out, and stopped the local app and database.
- **Confirmed (24 December 2026):** after the deploy, the owner checked on their phone that Steadier Parsing works. Live timings haven't been read yet.

## 24 December 2026 — 1.32.1: spending breakdown's percentage and figures

- The owner sent a PDF of two fixes for Interactive Spending Breakdown: the percentage didn't look like the rest of its row, and the four figures sometimes made three columns with one left over.
- Mockup: `design/spend-breakdown-fixes-mockups.html`. For the figures, **A** (two by two, each centred in its half) or **B** (left-aligned, block moved in). **The owner's choice:** A.
- Two style rules in `web/app/globals.css`, both used only by the breakdown (`.pie.ib` and `.ib-stats`), so the pie chart shown with the switch off is unchanged. Specification 1.90 (Section 4.22), Test Plan 2.78 (X-03, X-04), changelog and the Expense Flow page. No architecture change.
- Tests: `npm test` 52 of 52 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded.
- In the app (demo account): at 320, 375, 768 and 1280 pixels wide, with Glass Theme, the percentage had the same colour, weight and size as the amount and name in all six entries, open and shut; the figures sat two by two, with nothing cut off and no sideways scrolling. With no theme the percentages matched too. Looked at Glass Theme light at phone width, and dark, with and without it, in a wide window.
- **Not checked:** the live app, a real phone, and the other themes.
- Clean-up: deleted the ten `[TEST]` expenses added for this test, cleared the saved switches, signed the test browser out, took the demo account off the allow-list, stopped the local app and database, and removed the temporary `.claude/launch.json`.
- **Confirmed (24 December 2026):** after the deploy, the owner confirmed 1.32.1 on their iPhone.

## 24 December 2026 — 1.32.2: Brushed Metal's dark cards and the texture seam

- The owner sent a PDF: in dark, cards and pop-ups should be lighter than the background, as in light, and large surfaces showed artifacts in the brushed texture. They confirmed the artifact meant was a straight line down the large category card.
- **Cause of the line:** each grain image's filter covered an area larger than its 600-pixel tile, so the noise was stitched along the wrong edges. The earlier "no seams" wording (1.20.4) had not been measured. **Fix:** the filter is given the tile's own area, in light and dark.
- Mockup: `design/metal-dark-lighter-mockups.html`, with **A** (lighter cards), **B** (lighter cards, darker background) and **C** (much lighter cards). **The owner's choice:** B. The red in dark is a shade lighter (`#ffa39b`), to stay readable on the lighter cards: about 4.8 to 1, as before. Grey words go from about 6 to 1 to 5.1.
- Changed only `web/app/metal.css`, all under `data-metal`, so nothing changes with the theme off. Cards, confirmations and Daily Budget Alerts take a new `--m-sheet` fill; the tab bar is unchanged. Specification 1.91 (Section 4.19), Architecture 1.63 (decision 58), Test Plan 2.79 (M-74), changelog and the Expense Flow page. Application Screens unchanged: drawing 9.9 is the light look.
- Tests: `npm test` 52 of 52 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded.
- **Seam, measured in Safari's engine** (tiles side by side and stacked): the step at the side join fell from about 10–12 to about 0.1, the same as elsewhere. The top join was, and stays, within the normal row-to-row variation.
- In the app (demo account): in dark, Log, Summary, History, the edit card and the large category card at 1280 by 800, and Summary at phone width; in light, Summary. No line was visible on the large card.
- **Not checked:** the live app, a real phone, a confirmation and a budget alert on screen.
- Clean-up: deleted the three `[TEST]` expenses added for this test, cleared the saved switches, signed the test browser out, took the demo account off the allow-list, stopped the local app and database, and removed the temporary `.claude/launch.json`.
- **Confirmed (24 December 2026):** after the deploy, the owner checked 1.32.2 on their iPhone and in a desktop-sized window on their Mac.

## 26 December 2026 — 1.33.0: hiding the month total and the Monthly budget total

- The owner asked for eye buttons that hide the Summary month total and the Monthly budget total on Categories & budgets, for use where others can see the screen (brief "Financial Amount Visibility Controls", 1.2). A standard feature, not an experiment.
- Mockup: `design/amount-visibility-mockups.html`. **The owner's choices:** hide the ring chart's centre total too (a change to the experimental breakdown, agreed); leave the "Not included" line showing; keep the space in `$ ••••••`; keep both totals at their current size; apply a choice to other open tabs; where the row is too narrow, move CSV or Add category to the next line, and keep it there whether the total is hidden or not; keep the brief's wording.
- **How:** each choice is one word saved in the browser (`hidden` or `shown`), read before a total is drawn, so a hidden total isn't shown first. Anything unreadable or unexpected counts as hidden. No server or database change.
- Documents: Specification 1.92 (new Section 4.23), Architecture 1.64 (decision 71), Test Plan 2.80 (Section Y), Project Plan 0.32, changelog, the Expense Flow version, Application Screens (six Summary and two Categories drawings) and the user guide (the same drawings, the Updated date and new wording about hiding totals). The Charter is unchanged.
- **Switched off, unchanged:** `spend-breakdown.tsx` runs only with its switch on, `summary.tsx` only passes it one more value at the marked place, and no theme stylesheet changed.
- Tests: `npm test` 57 of 57 passed (five new); `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded.
- In the app (demo account):
  - Hidden, the total was nowhere in the page's text or labels, and tapping the eye made no new request. Last month was hidden too, and the two totals were set separately.
  - After a reload, and after signing out and in, hidden stayed hidden. Watching the page while opening Summary and Categories, the hidden total never appeared.
  - An unexpected saved word, or storage that throws, gave hidden, and the eye still worked. Hiding in one tab hid the total in a second. The eye worked from the keyboard, with a visible ring.
  - With the breakdown on, the centre was hidden and the text read aloud held no total.
  - At 320, 360, 375, 768 and 1280 pixels wide, in all six looks, light and dark: nothing overlapped or scrolled sideways, and the CSV and Add category buttons didn't move on a tap.
- **Found and fixed in testing:** at 320 pixels with no theme, CSV moved up on hiding. Widths were compared in whole pixels and missed by less than one.
- **Edge case left:** with a made-up total over $10,000,000 in Mono at 320 pixels, the eye wraps under the number, so CSV moves on a tap. That test also scrolled sideways, at a category row holding the same amount. A total of $1,234,672.80 showed no fault.
- **Not checked:** the live app, a real phone, Safari, a screen reader, and the CSV download (its code is unchanged).
- **Slips:** the first test expenses were refused for a missing field; the Categories drawing first put Add category on a second line, unlike the app.
- Clean-up: deleted the nine `[TEST]` expenses added for this test (the demo account's sample data was left), cleared the saved switches, signed the test browser out, took the demo account off the allow-list, stopped the local app and database, and removed the temporary `.claude/launch.json`.
- **Confirmed (26 December 2026):** after the deploy, the owner checked on their phone that hiding the totals works.

## 26 December 2026 — User guide: "eye icon"

- The owner asked for the guide to say **eye icon**, not just "eye", so the kind of control is clear.
- Changed both places: hiding the total on the Summary section, and the **Monthly budget total** under categories and budgets. Documents only, so the app version is unchanged.
- Checked in the browser pane: the Monthly budget total paragraph reads correctly. The first sentence was not viewed there.
- **Not checked:** the live guide, until this is pushed.

## 26 December 2026 — 1.33.1: matching headline totals and buttons

- **Asked for:** the totals and the buttons beside them on **Summary** and **Categories & budgets** looked mismatched (Add category too large, the budget total too small, the spent total a bit large beside CSV).
- **Options:** both totals 26px (A), 28px (B) or 22px (C), all with 36px buttons, drawn in `design/headline-sizes-mockups.html`. The owner chose A, with Add category outlined in the Mono Theme to match CSV.
- **Changed:** both totals 26px with 14px labels; Add category the same size as CSV, still at least 44px high to tap; outlined in Mono; in Redmond it measures like CSV. The loading placeholder on Summary is smaller to match. Specification 1.93, Test Plan 2.81 (Y-17), Architecture 1.65 (decision 63), changelog, Expense Flow version, and the drawings on Application Screens and in the user guide.
- **Found in testing:** at 26px, "SGD 3,800.00" left no room on a 375-wide phone, so Add category moved to its own line. The drawing had missed this (see Slips). The owner chose to show "$" for dollar currencies, as Summary does.
- **Switched off, unchanged:** the theme rules added apply only with Mono or Redmond on.
- **Tests:** `npm test` 57 of 57 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded.
- **In the app (demo account):**
  - Before the "$" change: both totals 26px and both buttons 36px high in all six looks, light and dark, with no overlap or sideways scrolling (Summary at 375 and 1280 wide, Categories at 320, 375 and 1280). Add category could be tapped just above and below its edge.
  - After it, at 375 wide: the button sat beside the total in Classic, Glossy, Glass, Redmond and Brushed Metal, and in Mono when turned on and the page reloaded. Hidden, the budget total read "$ ••••••".
  - The two Categories drawings on Application Screens keep the button beside the total.
- **Not checked:** the user guide's pictures by eye, Safari, a real phone, the live app.
- **Slips:** the options drawing showed "$3,500.00" while the app showed "SGD …", so it hid the wrapping.
- Clean-up: cleared the saved switches and hidden choices used in testing, signed the test browser out, took the demo account off the allow-list, stopped the servers and removed the temporary launch file. No test expenses were added.
- **Confirmed (26 December 2026):** after the deploy, the owner checked on their iPhone that 1.33.1 looks right.

## 27 December 2026 — 1.33.2: a smaller Explore constituent categories button

- **Asked for:** the button did not need to take up the full width of its section.
- **Options:** drawn in `design/explore-button-mockups.html`: fits its words and 36px high like CSV (A), plain like All spending (B), or a text link (C). The owner chose A.
- **Changed:** the button is centred, only as wide as its words and 36px high, still at least 44px high to tap; each theme keeps its own colours and shape. Specification 1.94, Test Plan 2.82 (X-12), changelog, Expense Flow version.
- **Switched off, unchanged:** the change is in `spend-breakdown.tsx`, which runs only with Interactive Spending Breakdown on, and in styles that start `.pie.ib`.
- **Tests:** `npm test` 57 of 57 passed; `npx tsc --noEmit` clean; `npx eslint .` only the known warning; `npm run build` succeeded, run again after the last style change.
- **In the app (demo account, breakdown on):** at 320, 375 and 1280 wide, in all six looks, light and dark, the button was centred, could be tapped just above and below its edge, and nothing scrolled sideways. Tapping it showed the Everything else chart.
- **Found and fixed:** in Mono at 320 wide the words need two lines, so the button now grows instead of staying 36px.
- **Not checked:** Safari, a real phone, keyboard focus on the new shape, the live app.
- Clean-up: deleted the nine `[TEST]` expenses added for this test and confirmed none remain this month, cleared the saved switch, signed the test browser out, took the demo account off the allow-list, stopped the servers and removed the temporary launch file.
- **Confirmed (27 December 2026):** after the deploy, the owner checked 1.33.2 on their iPhone.

## 27 December 2026 — Application Screens: audit and new drawings

- **Audit, asked for by the owner:** how current the drawings are, what is missing, and whether the experimental features are in switch order.
- **Found:** Settings said "2 of 11 on" (there are 12 switches); no drawings for Steadier Parsing, Expanded Category Details, Interactive Spending Breakdown or the hidden totals; Log Screen Tabs was drawn after the themes. Also not drawn, and left as optional: the empty month, the "Set a budget for …" bubble, the failed-load screen and an opened category on Log.
- **Fixed, with the owner's go-ahead:** the count (also in the user guide); new drawings 5.7, 9.3, 9.7 (wider, as the feature is for tablets and computers) and 9.8; section 9 in switch order; the Test Plan's drawing numbers (2.83). The new drawing styles are copied into the guide. Documents only, so the app version is unchanged.
- **Found while checking:** 5.1 to 5.3 were already a little taller than the other phones (620 against 613). Their spacing is trimmed, and the guide's copy of 5.3 with them.
- **Checked in the browser pane:** every phone is 613 high; 9.7 keeps its layout in the white view and shrinks whole at phone width; the guide's 19 pictures match their drawings. **Not checked:** the dark App theme, the guide by eye, Safari, a real phone.

## 27 December 2026 — Application Screens: controls stay in view

- **Asked by the owner:** the App theme and Captions switches and the section links scrolled out of view; put them in a sidebar like the user guide's.
- **Mockup** (`design/screens-sidebar-mockup.html`): a sidebar on wide screens; on narrower ones, A (as before) or B (a bar that stays at the top). The owner chose **B**.
- **Built:** wide windows (961px and up) have a sidebar with the two switches and the contents, marking the section being read; narrower ones keep the switches and a "Jump to a section" menu at the top. At about 1024px there are two drawings to a row instead of three. Test Plan 2.84 (new case S-15). Documents only, so the app version is unchanged.
- **Slip from the previous change:** the drawing numbers in six sentences of the Test Plan (above the theme and tab cases) were not updated with the new section 9 order, because only the table rows were searched. Fixed here. **Lesson:** search the whole document for a renumbered reference, not one kind of line.
- **Checked in the browser pane** at 1440px and phone width: the controls stay in view, the marked section follows the scroll, a jump leaves the heading clear of the bar, the switches work and nothing overflows. **Not checked:** Safari, a real phone or tablet.

## 27 December 2026 — Application Screens theme picker mock

- **Asked by the owner:** add a dropdown to the sidebar for viewing the drawings in different app themes.
- **Mock for review:** `design/screens-app-theme-mockup.html` uses the existing sidebar and the controls bar on narrower screens. It offers ten theme choices. The dropdown updates the drawings independently of the page’s light and dark controls. The five named theme examples keep their original appearance so readers can compare them.
- **Checked in the browser pane:** all ten choices updated 45 drawings, the page’s appearance toggle preserved the drawing theme, and the screenshot view kept the selected theme. At 508px the page fit without horizontal scrolling. The published page and app are unchanged.

## 27 December 2026 — Application Screens theme picker built

- **Approved by the owner:** use the dropdown from the mock and keep the five named theme examples in their original looks.
- **Built:** the **App theme** dropdown in the sidebar and the narrow-window controls bar. It switches 45 drawings between ten looks and carries the selected look into the white view. Examples 9.9–9.13 stay fixed in both views. Specification 1.95, Architecture 1.66 (decision 72) and Test Plan 2.85 (S-10, S-12, S-15 and S-16) describe the behavior. The app version stays at 1.33.2.
- **Found and fixed:** some dense drawings grew taller in Glossy, Glass or Brushed Metal. Trimmed spacing in the affected themed drawings and checked every choice again. All regular phone drawings are 613 pixels tall, including the intentionally clipped example.
- **Checked locally:** at 320, 768 and 1440 pixels all ten themes switched the regular drawings, the five named examples kept their styles, and the page had no horizontal overflow. At phone width the controls stayed above the section after a jump and the captions switch worked. The white view kept Brushed Metal Dark for a regular drawing and Glossy for its named example. The page’s separate Light and Dark control preserved the selected drawing theme.
- **App checks:** all 57 tests passed, TypeScript passed and ESLint reported only the existing warning in `web/lib/client.ts`. The production build passed in an isolated copy after retrying with access to Google Fonts. No app account or expense data was used. Safari and physical devices were not checked. The local documentation preview remains open for review.

## 27 December 2026 — Application Screens theme fidelity review

- **Found:** the previous checks proved that the dropdown applied the requested CSS classes. They did not prove that the result matched the app. Both sign-in drawings picked up the experimental themes, while the app applies those themes only on its main route and uses the saved Classic light or dark appearance on sign-in. The Dark Glass backdrop, Redmond Dark budget fill and Brushed Metal Dark gradients also differed from the app stylesheets. At 508 pixels, the wider Summary chart could make its phone frame taller.
- **Correction mock for review:** `design/screens-app-theme-fidelity-mockup.html` keeps 1.1 and 1.2 in Classic and uses the selected light or dark variant to preview their Appearance. Glossy and Mono retain the last Appearance, as their switches do in the app. The mock also uses the app’s sign-in button and notice colours and draws the three dark variants from their corresponding stylesheets. The burn-up charts fit within the standard phone frame at the preview width. The five named examples keep their original styles.
- **Checked:** reproduced the sign-in issue in the previous local build and checked the revised mock with all ten choices, including the white view for drawing 1.2. All standard phones were 613 pixels tall at the preview width. This was a source comparison and a browser test of the drawings. A screen-by-screen visual comparison against the running app remains open. Only the correction mock was changed.

## 27 December 2026 — Application Screens theme drawings compared with the app

- **Picked up from Codex** (by Claude), keeping the uncommitted dropdown and both mocks.
- **Found:** comparing the drawings with the running app showed the main gap. Every experimental theme draws History's days, Summary's categories and share of spend, Log's lists and each Settings group as panels, cards or group boxes, and the drawings had none. Redmond's month tabs, radio buttons, checkboxes, pie colours and windows also differed, as did several controls (month switch, chosen segment, CSV, fields, switches, edit card buttons). The loading screen (9.4) was themed, but the app's is always white.
- **Changed, in the correction mock only** (`design/screens-app-theme-fidelity-mockup.html`): the earlier common-control overrides are replaced by one layer of rules for each theme, taken from the app's stylesheets. A small script groups each drawing's content into panels. Screens a theme makes longer than the phone are cut off with the list running under the tab bar, as in the app. 9.4 is left unthemed. The sign-in handling is as before.
- **Checked against the running app** on the demo account at phone width: History and Summary in all ten looks (Classic Dark and Redmond Dark: Summary only; Brushed Metal Dark: Summary only). Also Redmond Light's History edit card, Brushed Metal Dark's Log and Settings, and sign-in with the access message in dark with Glossy on: the app stays Classic, confirming the earlier finding. Not compared with the app: Log with data, Settings in the other looks, Categories, Currency, Experimental features, the confirmations and toasts.
- **Checked in the mock:** all ten looks at 1440 pixels keep every phone 613 pixels tall with no sideways scrolling. 9.9–9.13 keep their own classes. The white view was checked for 4.1 and 1.2 in Brushed Metal Dark.
- **Still different:** the drawings are smaller than the app and use the page's fonts and icons, so spacing, grain and glass blur are approximations. Safari and real devices were not checked.
- **Cleaned up:** the demo account was removed from the allow-list (its earlier sample data is left), the test browser's settings restored and signed out, and the local server, database and temporary launch file removed. No expenses were created.
- **Next:** the owner reviews the mock. The published page is unchanged by this work; if approved, the rules go into it, and the Specification, Architecture and Test Plan are checked for the sign-in behaviour.

## 27 December 2026 — Application Screens theme corrections built

- **Approved by the owner:** build the corrections from the fidelity mock into the page.
- **Built:** the theme rules and the grouping script are now in `Project Hercules - Screens at a Glance.html`. Sign-in drawings stay Classic and follow only a light or dark choice; 9.4 stays white. One sentence about this was added to the sign-in section's introduction. The mock's banner and home link were not copied. Specification 1.95, Architecture 1.66 (decision 72) and Test Plan 2.85 (S-16) were amended, as these versions aren't committed yet.
- **Tested:** all ten looks at 320, 768 and 1440 pixels: every regular phone is 613 pixels tall (the wide drawing aside), no sideways scrolling, 9.4 and 9.9–9.13 unchanged in height, background and font, and sign-in light or dark as expected. Redmond Light checked in the white view, and with the page set to Dark. 57 tests passed, TypeScript passed, ESLint gave only the known warning and the build succeeded; nothing in `web/` changed.
- **Not tested:** choosing from the dropdown with the keyboard (the test browser's key presses don't drive a native dropdown), Safari, real devices, and the published page. The app version stays 1.33.2.

## 27 December 2026 — Application Screens: themed drawings matched to the app again

- **Reported by the owner:** in Brushed Metal Dark the selected tab is silver in the app, but not in the drawing. **Lesson:** my earlier pass kept one of the mock's older rules and checked much of the page against stylesheets only; compare each look with the running app.
- **Fixed in `Project Hercules - Screens at a Glance.html`:** the silver tab in Brushed Metal Dark; Redmond Dark's dotted selected tab; Brushed Metal's blue **Add category**; Redmond's black-edged **Add category**, button-like **‹ Settings** and Settings arrows, and confirmations with a warning sign and side-by-side buttons; the **Budget not set** tag in Brushed Metal, Redmond and Mono; quiet **Close** and **Explore** buttons; and Mono's **Cancel**, which had become invisible.
- **Compared with the running app** (demo account, phone width): the tab bar, Log, History, Summary, Settings, Categories, Currency, Experimental features, the edit card and the delete confirmation, each in some of the ten looks rather than all of them. Not compared: the budget alert, the white loading screen, the category details card and the spending breakdown.
- **Tested:** all ten looks at 1440 pixels keep every regular phone 613 pixels tall with no sideways scrolling.
- **Cleaned up:** the four `[TEST]` expenses deleted (none remain), the demo account removed from the allow-list and signed out, the test browser's settings restored, and the local server, database and launch file removed.
- **Slip, caught on the final look:** the change for **Add category** turned Brushed Metal's red buttons blue, through a stronger selector. Split the rule; red buttons checked red in both Brushed Metal looks, and all phones 613 pixels tall again.

## 27 December 2026 — Application Screens: the list runs under Glass's tab bar

- **Reported by the owner:** in the Glass drawings the content above the floating tab bar was cut off in a straight line, showing at the bar's rounded corners.
- **Fixed:** in Glass Light and Dark the tab bar now floats over the list, which carries on underneath it and is frosted by the bar, as in the app. The Undo bar sits just above it. Other themes have a solid bar at the bottom, so they are unchanged.
- **Tested:** looked over the regular drawings in Glass (Dark for most, Light for the rest), and 9.8 in the white view. All regular phones stay 613 pixels tall in Classic, Glass and Mono. Not checked on a real device or Safari. The named Glass example keeps its own drawing.

## 27 December 2026 — Application Screens: button colours checked against the app's styles

- **Reported by the owner:** in Glass, **Explore constituent categories** was grey in the drawing; the app's is the blue of the main buttons.
- **Slip:** when these buttons were changed earlier today, the colour was taken from the button's general type, missing the app's own rule for it in Glass. **Lesson:** compare the finished look, not the class name.
- **Checked properly this time:** a temporary page showed 16 kinds of button in all ten looks, drawn by the app's stylesheets and by the page's, and compared their colours and weights. It covers the buttons by themselves, not whole screens.
- **Fixed:** Explore in Glass (blue), Mono and Redmond Light; **Restore** in most looks (it was a main button's colour, or its word too pale); **Close** on the category details in Mono; the red buttons' words in Redmond and Classic Dark; lighter lettering on Redmond's secondary buttons; and **Add category** as a full pill in Glossy and Glass.
- **Tested:** all ten looks at 1440 and 375 pixels: every regular phone 613 pixels tall and no sideways scrolling. The named examples' styles aren't touched. Safari and real devices were not checked. No app account or data was used, and the temporary page and its server were removed.

## 27 December 2026 — Application Screens: date chip and other small pieces match the app

- **Reported by the owner:** in Glass, the date chip in History's search field was black; the app's is pale blue with blue text.
- **Slip:** the earlier check covered buttons only. **Lesson:** when one kind of piece is wrong, check every kind of piece, not only the kind reported.
- **Checked:** a temporary page compared 37 small pieces in the real drawings with the app's stylesheets in all ten looks: colours, edges, shadows, corners and weight of lettering. It covers these pieces by themselves, not spacing or whole screens.
- **Fixed:** the date chip in Glass, Redmond and Brushed Metal, with a small shadow removed in Glossy; the date box under Filters; highlighted search words in Mono and Redmond; the help bubble, chart bubble, offline message, budget alert and month tabs in Redmond; the **Undo** bar and its link; the switches in Glass, Glossy and Brushed Metal; the expense shown in the delete confirmation; and Brushed Metal's fields. The differences left are too slight to see at this size, or come from the two sides being built differently (such as Redmond's tick boxes).
- **Tested:** all ten looks at 1440 and 375 pixels: every regular phone 613 pixels tall and no sideways scrolling. The named examples' styles aren't touched. Safari and real devices were not checked. No app account or data was used, and the temporary page and its server were removed.

## 27 December 2026 — Application Screens: drawing 5.5 in the themes

- **Reported by the owner:** in Glass, 5.5's list stuck out above its card under the top panel, and was cut off in a straight line above the tab bar.
- **Cause:** the drawing showed a scrolled list with styles written on it by hand, which the themes couldn't adjust: the list was pulled up out of its card, the tab bar was forced back to a solid strip, and the top was forced to plain white. Every theme was affected in some way.
- **Fixed:** the same effect now comes from the page's own rules, so the card moves as one and the themes' top and tab bars apply. Mono's table lettering is a little smaller, as its columns ran into each other. The user guide's copy of 5.5 is updated the same way.
- **Lesson:** don't style one drawing by hand; the themes have to be able to restyle it.
- **Tested:** 5.5 in all ten looks; all ten looks at 1440 and 375 pixels with every regular phone 613 pixels tall and no sideways scrolling. The guide's copy looks as before. Safari and real devices were not checked. No app account or data was used.

## 27 December 2026 — Application Screens: Brushed Metal Dark's tab bar edge

- **Reported by the owner:** a light stripe along the top of the tab bar in Brushed Metal Dark.
- **Cause:** the dark drawing kept Light's bright highlight (white at 80%) and a paler edge line. **Fixed:** it now has the app's values, a near-black line with white at 18%. Light was checked and already matched.
- **Also fixed:** the line under the top panel in the dark drawing was pale for the same reason. I had first said it matched, after comparing only its shadow.
- **Tested:** the tab bar's edge read from the page in both Brushed Metal looks and seen in Dark. Safari and real devices were not checked.

## 27 December 2026 — Application Screens: budget marks and pace markers

- **Reported by the owner:** the **Over budget** line had no red "!", and the pace markers didn't look like the app's in Brushed Metal.
- **Fixed:** the red "!" is on the three lines that needed it (two on Application Screens, one in the user guide), and the "!" now stays beside the first line when the words wrap. Each theme's drawings now use that theme's pace marker, such as Brushed Metal's steel pin.
- **Tested:** all ten looks at 1440 and 375 pixels. Safari and real devices were not checked. No app account or data was used.

## 27 December 2026 — Application Screens: the large category card (9.7) in the themes

- **Reported by the owner:** the large card had no brushed texture in Brushed Metal.
- **Cause:** none of the themes' sheet surfaces had been applied to it. **Fixed:** 9.7's card now has each theme's sheet look, such as Brushed Metal's grain, Glass's frosted panel and Redmond's title bar.
- **Tested:** 9.7 seen in all ten looks. Safari and real devices were not checked.

## 27 December 2026 — 1.33.3: the number of expenses written out on the large card

- **Asked by the owner:** what the bare "90" after **Spent so far** meant. Options: write it out, drop it, move it to the title, or leave it; the owner chose to write it out, then asked for more space under the heading (mockup `design/details-expense-count-mockup.html`).
- **Done:** "Spent so far · 7 expenses" (or "· 1 expense"), with 22 pixels above that row instead of 8. Specification 1.96, Test Plan 2.86 (W-03), drawing 9.7 updated.
- **Switch-off path:** both changes are in the large card, which exists only with Expanded Category Details on, and in styles used only there.
- **Tested:** 57 app tests, type check, lint (one known warning) and build passed. On the demo account, the card showed "1 expense" and, with two test expenses added, "3 expenses", in a wide window in Dark with no theme. Not checked: the themes, Light, tablet width and real devices.
- **Cleaned up:** the two test expenses deleted, the feature switched off, demo access removed, the server and test database stopped.

## 27 December 2026 — 1.33.4: Steadier Parsing's description

- **Asked by the owner:** the line under **Steadier Parsing** in Experimental features to read "Improve expense note parsing performance and accuracy."
- **Done:** changed in the app, Specification 1.97 and drawing 9.1. No mockup, as the owner gave the exact words. The caption of drawing 9.3 and the Project Plan still describe the feature in their own words.
- **Switch-off path:** only the description changes; what's sent to the model is untouched.
- **Tested:** 57 app tests, type check, lint (one known warning) and build passed. On the demo account at phone width the new line takes two lines.
- **Cleaned up:** signed out, demo access removed, the server and test database stopped. No test expenses were made.
- **Confirmed (27 December 2026):** after the deploy, the owner checked on their phone that the new description shows under **Steadier Parsing** in Experimental features.

## 27 December 2026 — Application Screens: the open row on drawing 9.8 follows the theme

- **Reported by the owner:** in Redmond, the open **Everything else** row had rounded corners and was not sunk into the panel as in the app.
- **Cause:** that row had no theme styling, so every theme showed the standard look. It now shares each theme's open-row rule.
- **Tested:** in all ten looks the row takes the theme's background, and in Redmond it is square and sunken; the phone stays the same height. Checked by eye in Redmond Light. Real devices not checked.

## 27 December 2026 — Application Screens: Glossy buttons get their shine

- **Reported by the owner:** the **Sign out** and **Cancel** buttons did not look right in Glossy.
- **Cause:** the drawings had the app's colours but left out the shine across the top on every button except the plain ones.
- **Fixed:** the app's Glossy button style now applies to confirmation buttons, the save button, the day card's Close, month arrows, CSV and the chosen tab, with the darker bottom edge and soft shadow.
- **Tested:** in Glossy each of these kinds has the shine; Classic, Metal and Redmond do not take it; phone heights are unchanged. Checked by eye on the Sign out drawing. Real devices not checked.

## 28 December 2026 — 1.33.5: Go parses a pasted note on a phone

- **Reported by the owner:** after pasting a note on a phone, the keyboard's Enter key started a new line instead of parsing.
- **Likely cause (not seen on a real phone keyboard):** an iPhone keyboard switches Shift on by itself in places and can then report Go as Shift + Enter, which the app treats as a new line. In the browser, Shift + Enter gives exactly the reported behaviour. The iOS Simulator could not be used, as Xcode is not installed.
- **Options:** A, count Shift only when its key was pressed; B, always parse on touch devices; C, stop automatic capitals. The owner chose **A**.
- **Done:** the Log screen's box notes when a Shift key is held. Specification 1.98, Architecture 1.67 (decision 48), Test Plan 2.87 (B-43).
- **Tested:** 57 app tests, type check, lint (one known warning) and build passed. On the demo account at phone width, with Parse stubbed: Return flagged as Shift with no Shift key press parsed; with a Shift key held it left the new line; after release, and after leaving the box, it parsed. The last three used simulated key events. Not checked: a real phone or a physical keyboard.
- **Cleaned up:** signed out, demo access removed, the server and test database stopped. No test expenses or parse calls.
- **Confirmed (28 December 2026):** after the deploy, the owner checked on their phone that tapping **Go** after pasting a note parses it.

## 28 December 2026 — 1.34.0: up to date when you come back

- **Asked by the owner:** changes made on another device showed only after switching screens.
- **Options:** A, fetch again on coming back to the app; B, also every minute while on screen; C, the server pushes changes. The owner chose **A**.
- **Done:** the app reloads what it has loaded when its tab or window is shown or focused, when Back or Forward restores it, and when the device comes back online; at most once in 10 seconds (coming online always), never while hidden or offline. Counted apart from changes made here, so budget alerts stay quiet; the prepared CSV file is refreshed. Specification 1.99, Architecture 1.68 (decision 73), Test Plan 2.88 (O-04, O-08, O-09).
- **Tested:** 57 app tests, type check, lint (one known warning) and build passed. On the demo account at phone width, with expenses added behind the screen and simulated events: they showed on focus, visibility and online; a second trigger within 10 seconds did nothing; nothing while the page reported itself hidden; an open edit card and a half-typed note were kept; no budget alert. Not checked: a real second device, real window switching, Back or Forward, or the CSV share sheet.
- **Slip:** the first edit script failed on a quoting error and only the version changed, so the first test run checked the old code. It was rerun after the edits.
- **Cleaned up:** test expenses deleted, the alerts switch reset, signed out, demo access removed, the server and test database stopped.
- **Confirmed (28 December 2026):** after the deploy, the owner checked on another device that changes show on coming back to the app.

## 28 December 2026 — Application Screens: the sidebar's controls sit below Contents

- **Asked by the owner:** move **App theme** and **Captions** below the contents list, and make the theme list as wide as the sidebar. (The owner called the page the user guide; these controls are on Application Screens.)
- **Done:** built directly from the instruction, without a separate mockup, and shown before committing. Narrower windows keep the same top bar.
- **Tested:** at 1280 × 800 the list is 220 pixels, the sidebar's width, and sits below Contents; at phone width the bar looks the same. Real devices not checked.

## 28 December 2026 — Product one-pager: the logo goes back to the top

- **Asked by the owner:** clicking the logo should bring the reader back to the top, with no # in the address.
- **Done:** the logo now scrolls to the top (smoothly, or at once with Reduce motion) and removes any # left by the section links. Changed in the draft first, then the published page. The logo was the page's only link to the home page; the owner was told and chose to publish. CLAUDE.md updated to match.
- **Tested:** the draft, served locally: after following a section link, the logo returned to the top with no # and no new history entry. Real devices not checked.

## 28 December 2026 — Product one-pager: page buttons open in a new tab

- **Asked by the owner:** the buttons leading to other pages should open in a new tab.
- **Done:** both **Read the user guide** buttons, **See the app screens** and **See how an expense is saved**. **See how it works** (same page) and the GitHub text link are unchanged. Draft first, then the published page.
- **Tested:** in the draft, the four buttons are set to open in a new tab and **See how it works** is not. Clicking on a real device not checked.

## 28 December 2026 — 1.35.0: Parse Without AI (experimental)

- **Asked by the owner:** a way to read expense notes without sending them to AI, for people who choose not to. Offline use is not the aim.
- **Options and choices:** rules on the device or on the server (server: the saved merchants are there); no category found: require a choice, or "Other" (the owner first chose to require one, then changed to **Other**); switch per device or per account (**per device**); installations with no AI service (**left for later**). External libraries were looked at and set aside by the owner. Design and mockup: `design/parse-without-ai-design.md`, `design/parse-without-ai-mockup.html`.
- **Done:** new rules in `web/lib/rule-parser.ts`, one new query for saved merchants, a branch in the parse route that returns before the daily limit and the AI, the switch, its tests, the documents, the Expense Flow diagram, and drawing 9.1. The Settings drawings (also copied in the user guide) now read "2 of 13 on".
- **Accuracy:** 40 new notes written by Claude before the rules, plus the 25 from the Mac trial. First run on the 40: 32 fully right; amount, currency or date wrong in 4; no wrong merchant or category filled in. Two faults it showed (US dollars and ¥ read as the default currency) were fixed, so the 40 are no longer unseen. After fixes: 35 of 40 and 11 of 25 fully right; amount, currency or date wrong in 1 of 65 (target: at most 5 in 100); wrong merchant or category filled in 0 times (target: at most 5 in 100). Most misses are blank merchants for shops not saved yet. **The owner's own notes have not been used.**
- **Switch off:** with it off the app sent only the note and date, as the code before does; the server's AI steps, the prompt and the review card are unchanged in the diff. One real parse with the switch off worked.
- **Tested:** 65 app tests, type check, lint (one known warning) and build. On the demo account on the local app: known merchants, unknown notes, dates, currencies, several prices, two categories and no amount through the parse request, and one note on screen at phone width. The server's timings showed no limit or AI step with the switch on. Not tested: a server with no AI key (Z-09), a real phone.
- **Changed after approval:** the mockup's and Test Plan's "nothing to go on" example is now `haircut 18`, because "panadol" is one of the everyday words for Health & Medical. Plurals ("2 coffees") were added to the word matching.
- **Cleaned up:** the test expenses and the parse record deleted, demo access removed, signed out, the server and test database stopped. Older soft-deleted test rows in the local database were left alone.
- **Confirmed (28 December 2026):** after the deploy, the owner checked on their phone that Parse Without AI works on version 1.35.0.

## 28 December 2026 — 1.35.1: Parse Without AI matches part of a saved name

- **Asked by the owner:** whether a saved shop could be matched by part of its name. Any run of letters was set aside as guessing too much; the owner chose **whole words**.
- **Done:** a saved merchant also matches by a word of its name (three letters or more, not an everyday or ordinary word) that belongs to it alone. With "at" in the note, only the name after it is matched this way.
- **A fault found in 1.35.0:** testing showed that a date straight after "at" ("lunch at yesterday 5") made Parse fail with the switch on. 1.35.0's tests had no such note. Fixed, with a test.
- **Accuracy**, with ten shops saved beforehand: 19 of 25 Mac-trial notes fully right (11 with none saved), 35 of the 40. A trap it showed: "cloud storage" picked **Cold Storage**; "storage" is now treated as an ordinary word. Other wrong matches of this kind remain possible, so the merchant is worth checking.
- **Switch off:** only the rules file changed in the app's code, and it runs only with the switch on.
- **Tested:** 66 app tests, type check, lint (one known warning) and build. On the demo account on the local app, through the parse request: a shop named in part, a part of a word, and a date after "at". Not tested: a real phone.
- **Cleaned up:** the test expense deleted, demo access removed, signed out, the server and test database stopped.

## 28 December 2026 — 1.35.2: the most used shop wins

- **Asked by the owner:** on 1.35.1, "ntuc" did not find NTUC FairPrice, because other saved names such as NTUC FairPrice Finest share the word, and the rule then picked none.
- **Options:** A, the shared base name; B, the one used most. The owner chose **B**.
- **Done:** of the saved merchants sharing the typed words, the one with most of them wins, then the one on most expenses, then the latest used. A word of its own ("finest") still finds that branch. The merchant query now returns the most used first.
- **Trade-off:** a shared word now always fills in a shop, which may be the wrong one, so the merchant is worth checking.
- **Tested:** 66 app tests, type check, lint (one known warning) and build. On the demo account on the local app, through the parse request: a shared word, a word of one branch, and part of a word. Not tested: a real phone.
- **Cleaned up:** the three test expenses deleted, demo access removed, signed out, the server and test database stopped.
- **Confirmed (28 December 2026):** after the deploy, the owner checked on their phone that version 1.35.2 works.

## 29 December 2026 — 1.36.0: Parse Without AI removed

- **Why:** the owner found it not very useful and asked for it to be removed from Experimental features.
- **Done:** the switch, its rules (`web/lib/rule-parser.ts`), their tests and the saved-merchant query are deleted. The code, Application Screens, the user guide and Expense Flow are back to how they were before 1.35.0, apart from version and date. The five documents have a new version; decision 74 now records that it was tried and removed. The design note and mockup stay in `design/`.
- **Choices:** version 1.36.0 (a feature gone, so a minor step). No mockup, since the screens return to ones already drawn. No database change.
- **Switch-off path:** `route.ts`, `log.tsx`, `expenses.ts` and `experiments.ts` are identical to the commit before the feature (`4f5b21a`).
- **Found on the way:** 1.35.0 had doubled "while the app starts" in the Specification's Loading Screen line. Taking the feature out puts the right wording back.
- **Tests:** 57 passed; type check and build passed; lint shows the one known warning. On the demo account, with the old switch still saved in the browser: the parse request didn't ask for reading without AI, the review card opened, Settings showed 0 of 12 on, and the list had no such switch. Nothing was saved. Not tested on a phone.
- **Clean-up:** removed the test parse record and the demo account's access, signed out, stopped the servers and removed the temporary launch setting.
- **Confirmed (29 December 2026):** after the deploy, the owner checked on their phone that Parse Without AI is gone on version 1.36.0.

## 1 January 2027 — 1.37.0: Settings → Appearance, with themes as pictures

- **Asked:** move the themes out of Experimental features to their own page under Settings, with System, Light or Dark.
- **Options and choices:** a list or tiles (the owner chose tiles, after three mockups: `design/appearance-page-mockup.html`, `appearance-tiles-mockup.html`, `appearance-two-per-row-mockup.html`); three or two to a row (two); whole screens or their tops (whole); pictures captured from the app or miniatures drawn in code (captured); the mode buttons greyed out for a theme with one look (the owner's suggestion). Themes are no longer experimental, and Classic is listed among them.
- **Done:** new page `web/components/appearance.tsx`; ten pictures in `web/public/theme-previews`, taken by `web/scripts/theme-previews.swift` with made-up expenses; the theme choice is saved under the same key as before, so a theme already on stays on. Documents, Application Screens (new 6.2; theme drawings now 6.3 to 6.7; sign out 6.8), user guide, Expense Flow version, CLAUDE.md and web/README updated. No database change. No change to any theme's stylesheet.
- **Slips:** the first pictures showed "Loading…": the capture window was off the screen, so the page never drew. It took several tries to find; the script now says why it does what it does.
- **Tests:** 57 passed; type check and build passed; lint shows the one known warning. On the demo account at phone width: a theme saved the old way showed ticked; all six themes could be chosen and changed the app at once; Glossy and Mono greyed out the mode buttons with their line; the pictures followed Light and Dark; Experimental features listed 7; a chosen theme held after a reload. In a wide window: three to a row. Application Screens: drawings 6.1 to 6.8 are the same height with no broken pictures, and the guide's 6.1 and 6.8 copies match. Not tested on a phone, and the Test Plan's other theme checks weren't re-run.
- **Clean-up:** signed out, removed the demo account's access, stopped the servers and removed the temporary launch setting. No expenses were saved.
- **Confirmed (1 January 2027):** after the deploy, the owner checked on their phone that Settings → Appearance works on version 1.37.0.
