"use client";

// The signed-in app: four screens and the tab bar. Each screen lives in ./screens.
import { useEffect, useState } from "react";
import { expensesUrl, hasFailed, summaryUrl, useApiCache, useCached, useOnline } from "@/lib/client";
import { monthKey } from "@/lib/dates";
import type { Category } from "@/lib/types";
import { BudgetAlerts } from "./budget-alerts";
import { UndoContext, useUndoBar } from "./confirm";
import { HomeCurrency, SETTINGS_URL, type Settings } from "./currency";
import HistoryScreen from "./screens/history";
import LogScreen from "./screens/log";
import SettingsScreen from "./screens/settings";
import SummaryScreen from "./screens/summary";
import { ThemeColorSync, ThemeSync } from "./theme";
import { markLogReady } from "./loading-screen";

type Tab = "log" | "history" | "summary" | "settings";

export default function HerculesApp({ email, defaultCurrency }: { email: string; defaultCurrency: string }) {
  const [tab, setTab] = useState<Tab>("log");
  // The Log screen's typed text, held here so it survives switching tabs (memory only; Architecture decision 23)
  const [logText, setLogText] = useState("");
  const cache = useApiCache();
  const loadedCategories = useCached<Category[]>(cache, "/api/categories");
  const categories = loadedCategories ?? [];
  // Known from the page at sign-in, then kept up to date from the server after a change in Settings
  const homeCurrency = useCached<Settings>(cache, SETTINGS_URL)?.default_currency ?? defaultCurrency;
  const { load } = cache;
  const online = useOnline();
  const undoBar = useUndoBar();

  useEffect(() => {
    // Load the other tabs' default views up front so they open instantly
    // (The current month's Summary is worked out from this month's expenses, so only last month's totals are needed)
    load(expensesUrl(monthKey(0)));
    load(summaryUrl(monthKey(-1)));
  }, [load]);

  // Experiment: loading-screen. The Log screen's first data has arrived (or failed), so the loading screen can go
  const monthExpenses = useCached<unknown[]>(cache, expensesUrl(monthKey(0)));
  const logReady =
    (loadedCategories !== undefined || hasFailed(cache, "/api/categories")) &&
    (monthExpenses !== undefined || hasFailed(cache, expensesUrl(monthKey(0))));
  useEffect(() => {
    if (logReady) markLogReady();
  }, [logReady]);

  return (
    <HomeCurrency.Provider value={homeCurrency}>
    <UndoContext.Provider value={undoBar.showUndo}>
      <main className="app">
        {tab === "log" && <LogScreen categories={categories} online={online} cache={cache} onSaved={cache.reloadAll} text={logText} setText={setLogText} />}
        {tab === "history" && <HistoryScreen categories={categories} online={online} cache={cache} onChanged={cache.reloadAll} />}
        {tab === "summary" && <SummaryScreen cache={cache} categories={categories} online={online} onChanged={cache.reloadAll} />}
        {tab === "settings" && <SettingsScreen email={email} categories={categories} online={online} cache={cache} onChanged={cache.reloadAll} />}
        <nav className="tabs">
          <TabButton id="log" tab={tab} setTab={setTab} label="Log" path="M12 5v14M5 12h14" />
          <TabButton id="history" tab={tab} setTab={setTab} label="History" path="M4 6h16M4 12h16M4 18h10" />
          <TabButton id="summary" tab={tab} setTab={setTab} label="Summary" path="M6 20V10M12 20V4M18 20v-6" />
          <TabButton id="settings" tab={tab} setTab={setTab} label="Settings" path="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </nav>
        {undoBar.element}
        {/* Experiment: budget-alerts. Daily Budget Alerts, if switched on on this device (Architecture decision 54) */}
        <BudgetAlerts cache={cache} categories={categories} onLog={() => setTab("log")} />
        <ThemeColorSync />
        {/* Experiment: themes */}
        <ThemeSync />
      </main>
    </UndoContext.Provider>
    </HomeCurrency.Provider>
  );
}

function TabButton({ id, tab, setTab, label, path }: { id: Tab; tab: Tab; setTab: (t: Tab) => void; label: string; path: string }) {
  return (
    <button className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d={path} />
      </svg>
      {label}
    </button>
  );
}
