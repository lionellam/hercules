"use client";

// Experiment: log-tabs. Log Screen Tabs (Specification 4.20, Architecture decision 61), an experimental feature: on a phone, the Log
// screen shows today's expenses or today by category, one at a time, under two tabs fixed in the top band. Wider windows keep the
// two side by side, so the styles (globals.css, .log-tabs and .log-tabbed) decide where the tabs show, and both lists stay drawn.
import { useSyncExternalStore } from "react";

export const LOG_TABS_ID = "log-tabs";
export type LogView = "expenses" | "categories";
const TABS: readonly (readonly [LogView, string])[] = [["expenses", "Expenses"], ["categories", "By category"]];

// The last tab tapped, kept on this device only, so the app opens on it
const STORAGE_KEY = "hercules-log-tab";
const CHANGE_EVENT = "logtabchange";
// The tab shown since the app opened: the one tapped, or By category when an alert went there. Null until then
let shown: LogView | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function current(): LogView {
  if (shown) return shown;
  try {
    return localStorage.getItem(STORAGE_KEY) === "categories" ? "categories" : "expenses";
  } catch {
    return "expenses"; // storage can be unavailable
  }
}

function show(view: LogView) {
  shown = view;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useLogView(): LogView {
  return useSyncExternalStore(subscribe, current, () => "expenses");
}

// For a Daily Budget Alert's tap: shows By category without changing the tab that's remembered
export const showByCategory = () => show("categories");

function choose(view: LogView) {
  try {
    localStorage.setItem(STORAGE_KEY, view);
  } catch {
    // It can't be remembered then, but still changes now
  }
  show(view);
  window.scrollTo(0, 0); // each tab starts at its top
}

export function LogTabs({ view }: { view: LogView }) {
  return (
    <div className="seg log-tabs" role="group" aria-label="Show today's">
      {TABS.map(([id, label]) => (
        <button key={id} className={view === id ? "on" : ""} aria-pressed={view === id} onClick={() => choose(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
