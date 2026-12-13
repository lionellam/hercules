// Experimental features (Specification 4.7, Architecture decision 39): features that are built and deployed but
// hidden until switched on, on each device, from Settings → Experimental features.
//
// To add one: give it an entry here, then check it where it appears with useExperiment("its-id")
// (components/experiments.tsx). When it's ready for everyone, or dropped, remove its entry and the check
// in the same release. Saved switches for features no longer listed are ignored.

import { THEMES } from "./themes";

export type Experiment = {
  id: string; // stays the same for as long as the feature is listed; it's the key its switch is saved under
  name: string;
  description: string; // short: one line wide, at most two on a phone
  // Features that can't be on at the same time as this one: switching this on switches them off (Architecture decision 50)
  excludes?: string[];
};

export const EXPERIMENTS: Experiment[] = [
  // Architecture decision 40: Parse matches merchant names to those already used this month or last month
  {
    id: "known-merchants",
    name: "Intelligent Merchant Selection",
    description: "Infer merchant names from this month's and last month's expenses.",
  },
  // Architecture decision 47: the ship picture while the app starts. Read before the first paint by the script in
  // app/layout.tsx, which uses this id too, so it takes effect the next time the app is opened
  {
    id: "loading-screen",
    name: "Loading Screen",
    description: "Show the app loading screen while the app starts.",
  },
  // Architecture decision 54: after a save or edit, a toast when a category nears or goes over today's budget, or goes over
  // its monthly budget (components/budget-alerts.tsx, rendered once by the app shell)
  {
    id: "budget-alerts",
    name: "Daily Budget Alerts",
    description: "Show an alert when a category nears or goes over today's budget.",
  },
  // The experimental themes (Architecture decisions 49 to 51), from their one list (decision 53): each turns all the others off
  ...THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    excludes: THEMES.filter((o) => o.id !== t.id).map((o) => o.id),
  })),
];
