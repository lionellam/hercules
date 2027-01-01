"use client";

// Settings (Specification 4.4): Categories & budgets, Currency, Appearance, Experimental features, Account, and the version running.
// Categories & budgets, Currency, Appearance and Experimental features each have a page of their own
import { useState } from "react";
import { signOutAction } from "@/app/actions";
import { hasFailed, type ApiCache } from "@/lib/client";
import type { Category } from "@/lib/types";
import { ConfirmSheet } from "../confirm";
import { CurrencyPage, SETTINGS_URL, useHomeCurrency } from "../currency";
import { ExperimentsPage, useExperimentsSummary, useTheme } from "../experiments";
import { AppearancePage } from "../appearance";
import { currencyName } from "@/lib/currencies";
import { useMode } from "../theme";
import CategoriesScreen from "./categories";

// Fixed when the app is built (see next.config.ts)
const VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "";
const COMMIT = process.env.NEXT_PUBLIC_APP_COMMIT ?? "";
const BUILT_AT = process.env.NEXT_PUBLIC_APP_BUILT_AT ?? "";

function builtAtLabel() {
  const d = new Date(BUILT_AT);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-SG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

const TagIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5h7l9 9-6 6-9-9V5zM8 9h.01" />
  </svg>
);
const CoinsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="9" cy="9" r="6" />
    <path d="M15.5 9.5a6 6 0 1 1-6 6" />
  </svg>
);
// A flask, for experimental features
const FlaskIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3M7 15h10" />
  </svg>
);
const PersonIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

// Half filled, for Appearance
const ContrastIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
  </svg>
);

export default function SettingsScreen({ email, categories, online, cache, onChanged }: { email: string; categories: Category[]; online: boolean; cache: ApiCache; onChanged: () => void }) {
  // Opening the Settings tab always starts on this list
  const [page, setPage] = useState<"list" | "categories" | "currency" | "appearance" | "experiments">("list");
  const home = useHomeCurrency();
  const experiments = useExperimentsSummary();
  const theme = useTheme();
  const mode = useMode();
  const backToList = () => {
    setPage("list");
    window.scrollTo({ top: 0 });
  };
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  if (page === "categories") {
    return (
      <CategoriesScreen
        categories={categories}
        online={online}
        cache={cache}
        onChanged={onChanged}
        onBack={() => {
          setPage("list");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (page === "currency") {
    // Fetching the saved setting again updates the default everywhere, so lists and budget labels follow it at once
    return <CurrencyPage online={online} onBack={backToList} onSaved={() => cache.load(SETTINGS_URL, true)} />;
  }

  if (page === "appearance") return <AppearancePage onBack={backToList} />;

  if (page === "experiments") return <ExperimentsPage onBack={backToList} />;

  const budgeted = categories.filter((c) => c.monthly_budget != null).length;
  const updated = builtAtLabel();

  return (
    <section className="screen pinned-screen">
      <div className="pinned-top">
        <h1>Settings</h1>
      </div>

      {/* Themes: each group in a panel-group: no box with the Glossy Theme off, a panel with it on (Architecture decision 49) */}
      <div className="panel-group">
      <p className="settings-h">Spending</p>
      <button
        className="settings-row"
        onClick={() => {
          setPage("categories");
          window.scrollTo({ top: 0 });
        }}
      >
        <span className="settings-icon"><TagIcon /></span>
        <span className="settings-text">
          <span className="t">Categories &amp; budgets</span>
          <span className="d">
            {categories.length ? `${categories.length} ${categories.length === 1 ? "category" : "categories"} · ${budgeted} with a budget` : hasFailed(cache, "/api/categories") ? "Couldn't load" : "Loading…"}
          </span>
        </span>
        <span className="settings-chev" aria-hidden="true">›</span>
      </button>
      <button
        className="settings-row"
        onClick={() => {
          setPage("currency");
          window.scrollTo({ top: 0 });
        }}
      >
        <span className="settings-icon"><CoinsIcon /></span>
        <span className="settings-text">
          <span className="t">Currency</span>
          <span className="d">{home} · {currencyName(home)}</span>
        </span>
        <span className="settings-chev" aria-hidden="true">›</span>
      </button>

      </div>

      <div className="panel-group">
      <p className="settings-h">Display</p>
      <button
        className="settings-row"
        onClick={() => {
          setPage("appearance");
          window.scrollTo({ top: 0 });
        }}
      >
        <span className="settings-icon"><ContrastIcon /></span>
        <span className="settings-text">
          <span className="t">Appearance</span>
          {/* A theme with one look takes no notice of Light or Dark, so its name says enough */}
          <span className="d">{theme?.fixed ? theme.name : `${mode.label} · ${theme?.name ?? "Classic"}`}</span>
        </span>
        <span className="settings-chev" aria-hidden="true">›</span>
      </button>
      </div>

      <div className="panel-group">
      <p className="settings-h">Experimental</p>
      <button
        className="settings-row"
        onClick={() => {
          setPage("experiments");
          window.scrollTo({ top: 0 });
        }}
      >
        <span className="settings-icon"><FlaskIcon /></span>
        <span className="settings-text">
          <span className="t">Experimental features</span>
          <span className="d">{experiments}</span>
        </span>
        <span className="settings-chev" aria-hidden="true">›</span>
      </button>

      </div>

      <div className="panel-group">
      <p className="settings-h">Account</p>
      <div className="settings-row static">
        <span className="settings-icon"><PersonIcon /></span>
        <span className="settings-text">
          <span className="t">Signed in</span>
          <span className="d">{email}</span>
        </span>
      </div>
      <button className="settings-row danger center" onClick={() => setConfirmSignOut(true)}>
        <span className="settings-text"><span className="t">Sign out</span></span>
      </button>
      </div>

      <p className="settings-version">
        Version {VERSION}
        {COMMIT && ` (${COMMIT})`}
        {updated && (
          <>
            <br />
            Last updated {updated}
          </>
        )}
      </p>

      {confirmSignOut && (
        <ConfirmSheet
          title="Sign out?"
          body="You'll need to sign in with Google again to use Hercules on this device. Your expenses stay safe in your account."
          confirmLabel="Sign out"
          onConfirm={async () => {
            await signOutAction();
            // A full reload, not an in-app navigation, so no expenses stay in memory for the next person
            window.location.replace("/signin");
          }}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}
    </section>
  );
}
