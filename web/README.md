# Hercules — Web App

Mobile-first expense logger: type an expense in plain language, review the parsed fields, save. Next.js (TypeScript) on Vercel, Neon Postgres, Google sign-in with an allow-list, Claude Haiku 5.5 for parsing. See `../Project Hercules - Architecture.md` for the decisions behind this.

**User guide:** [Hercules User Guide](https://lionellam.github.io/hercules/userguide.html) explains how to use the app. It is published from `../Project Hercules - How Hercules Works.html` by `.github/workflows/guide-pages.yml` whenever that file changes on `main`. Its pictures are mockups drawn in the page itself, not screenshots, so no real spending appears in the public guide and changes need no screenshots.

## Local development

No accounts are needed to run locally: the database runs in-process (PGlite), a "Dev sign in" form replaces Google, and a keyword stand-in replaces the language model when `ANTHROPIC_API_KEY` is empty.

```bash
npm install
cp .env.example .env.local      # then set AUTH_SECRET: openssl rand -base64 32
npm run db:local                # terminal 1 — local Postgres on port 5433, data in .pglite/
npm run db:migrate              # terminal 2
npm run allow -- add you@gmail.com
npm run dev                     # http://localhost:3000 — use "Dev sign in" with the allowed email
```

To use the real parser locally, add an Anthropic API key to `.env.local`.

## Commands

| Command | Purpose |
|---|---|
| `npm test` | Test the calculations (pace, today's budget, alerts, dates, currencies, CSV text, the spending breakdown, the Log box's examples, category matching, Steadier Parsing's dates and totals). Needs no database, key or `.env.local`; the tests are in `tests/` (Architecture decision 60) |
| `swift scripts/theme-previews.swift` | macOS only, with the app running and the demo account allowed: take the theme pictures for Settings → Appearance again, into `public/theme-previews/` (see the first lines of the script) |
| `npm run db:migrate` | Apply `db/schema.sql` to `DATABASE_URL` (safe to re-run) |
| `npm run allow -- add <email>` | Invite someone |
| `npm run allow -- remove <email>` | Revoke access (their data is kept) |
| `npm run allow -- list` | Show the allow-list |
| `npm run sample -- add <email>` / `remove <email>` | Local database only: add about three months of made-up expenses (September, October and early November 2026) to try the app, or remove them. Sample rows are tagged `sample:` and your own entries are never touched. Safe to re-run |
| `npm run import:cli -- <email> [db path] [--dry-run]` | One-off import of the CLI's SQLite expenses (default `../poc/data/expenses.db`). The user must have signed in once. Safe to re-run |

Scripts read `.env.local`. To run one against production, pass the URL for that command only: `DATABASE_URL="<neon url>" npm run db:migrate`.

**Schema changes:** when `db/schema.sql` changes, run the migration against Neon *before* pushing the code that relies on it. Every push to `main` that changes `web/` deploys straight away, and migrations only add, so the live app keeps working in the meantime.

## Releasing a new version

Versions follow semantic versioning (Architecture decision 34): **major** for a fundamental change, **minor** for a new feature, **patch** for a fix or small tweak; document-only changes don't change the version.

1. Run `npm test`, `npx tsc --noEmit`, `npx eslint .` and `npm run build`.
2. In the same commit as the change, bump the version: `npm version <major|minor|patch> --no-git-tag-version` (updates `package.json` and `package-lock.json`).
3. Add a short entry to `../CHANGELOG.md`.
4. After pushing, tag the release and push the tag: `git tag -a vX.Y.Z -m "Version X.Y.Z"` then `git push origin vX.Y.Z`.

Settings shows the version with the commit and build time, so you can check which version is live.

## Themes

Settings → Appearance offers Classic and the themes (Specification 4.24, Architecture decision 75). To add one: an entry in `THEMES` in `lib/themes.ts` (its id, name, picture name, the attribute its stylesheet applies under, and for a single look `fixed` and a status-bar colour), a stylesheet whose rules apply only under that attribute, its import in `app/layout.tsx`, and its pictures (add it to `scripts/theme-previews.swift` and run it).

## Experimental features

Settings → Experimental features lists features that are deployed but hidden until switched on, on each device (Specification 4.7, Architecture decision 39). Switches are saved in the browser's local storage, so each device has its own.

1. Add an entry to `EXPERIMENTS` in `lib/experiments.ts`: an `id` (kept the same while the feature is listed), a `name` and a one-line `description`.
2. Where the feature appears, check it with `useExperiment("its-id")` from `components/experiments.tsx`, and show the feature only when it's on. Only ids on the list are accepted, so a wrong one fails the type check. Mark each place the feature touches with the comment `Experiment: its-id`, so one search finds them all. If the server needs to know, send a flag in the request only when the switch is on (as Intelligent Merchant Selection does with `knownMerchants` in the parse request, Architecture decision 40). A feature that must take effect before the app has started, as Loading Screen does, is instead read by the script in the page head (`app/layout.tsx`), using the same id.
3. Ship it as a normal release; it can then be switched on and off without another deploy. A feature needing a database change still needs that change first.
4. When the feature is kept for everyone, or dropped, remove its entry and its checks in the same release: search for `Experiment: its-id`, and the type check points out any check left behind. Saved switches for features no longer listed are ignored.

## Deploying

1. **Anthropic** — in the Anthropic Console, create an API key and set a **US$5 monthly spend limit** on the account.
2. **Vercel** — import the `hercules` GitHub repository and set **Root Directory** to `web`. `vercel.json` runs the server in Singapore (`sin1`), next to the Neon database; keep the two in the same region.
3. **Neon** — in the Vercel project, add Neon from the Storage / Marketplace tab and connect it to the project. This sets `DATABASE_URL`.
4. **Google sign-in** — in Google Cloud Console, create a project, then:
   - Configure the OAuth consent screen (External, app name "Hercules"). With only the default email and profile scopes, the app can be published without Google's verification review; while it is in "Testing", only users listed as test users can sign in.
   - Create an **OAuth client ID** of type *Web application* with these authorised redirect URIs:
     - `https://<your-app>.vercel.app/api/auth/callback/google`
     - `http://localhost:3000/api/auth/callback/google`
5. **Vercel environment variables** — add `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` and `ANTHROPIC_API_KEY`. Do **not** set `DEV_LOGIN`.
6. **Database** — from this folder, run the migration and invite yourself against Neon:
   ```bash
   DATABASE_URL="<neon url>" npm run db:migrate
   DATABASE_URL="<neon url>" npm run allow -- add you@gmail.com
   ```
7. **Deploy**, sign in once with Google, then import the CLI history:
   ```bash
   DATABASE_URL="<neon url>" npm run import:cli -- you@gmail.com --dry-run
   DATABASE_URL="<neon url>" npm run import:cli -- you@gmail.com
   ```
8. On iPhone, open the app in Safari → Share → **Add to Home Screen**.

## Limits and safeguards

- Each user can parse up to 100 times in any 24 hours, whether or not the expense is saved.
- The allow-list is re-checked on every request, so removing an email revokes access immediately.
- Deleting an expense sets `deleted_at` (soft delete); it can be restored in the database.
