// Experimental features (Specification 4.7, Architecture decision 39): features that are built and deployed but
// hidden until switched on, on each device, from Settings → Experimental features.
//
// To add one: give it an entry here, then check it where it appears with useExperiment("its-id")
// (components/experiments.tsx). Mark every place it touches with the comment "Experiment: its-id", so one search finds them
// all. When it's ready for everyone, or dropped, remove its entry and the check in the same release: the type check points
// out any check left behind. Saved switches for features no longer listed are ignored.

import { THEMES, type ThemeId } from "./themes";

type Feature = {
  id: string; // stays the same for as long as the feature is listed; it's the key its switch is saved under
  name: string;
  description: string; // short: one line wide, at most two on a phone
};

const FEATURES = [
  // Architecture decision 40: Parse matches merchant names to those already used this month or last month
  {
    id: "known-merchants",
    name: "Intelligent Merchant Selection",
    description: "Infer merchant names from this month's and last month's expenses.",
  },
  // Architecture decision 70: Parse without the model's thinking step, with a calendar of the last two weeks
  // (lib/steadier-parsing.ts)
  {
    id: "steadier-parsing",
    name: "Steadier Parsing",
    description: "Improve expense note parsing performance and accuracy.",
  },
  // Experiment: parse-without-ai. Architecture decision 74: Parse reads the note with the app's own rules, not a language model (lib/rule-parser.ts)
  {
    id: "parse-without-ai",
    name: "Parse Without AI",
    description: "Read notes without AI. Check the details before saving.",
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
  // Architecture decision 61: at every width, the Log screen's two lists under two tabs (components/log-tabs.tsx)
  {
    id: "log-tabs",
    name: "Log Screen Tabs",
    description: "Show today's expenses and categories under separate tabs.",
  },
  // Architecture decision 67: on tablets and computers, an open category on Summary in a large card
  // (components/category-details.tsx)
  {
    id: "category-details",
    name: "Expanded Category Details",
    description: "Open a category's chart and figures in a larger view.",
  },
  // Architecture decision 68: Summary's pie chart as a doughnut that can be tapped (components/spend-breakdown.tsx)
  {
    id: "spend-breakdown",
    name: "Interactive Spending Breakdown",
    description: "Tap the spending chart for category details and largest expenses.",
  },
] as const satisfies readonly Feature[];

// Only the ids of listed features and themes, so a mistyped one, or a check left behind after a feature is removed, fails the
// type check instead of being silently off
export type ExperimentId = (typeof FEATURES)[number]["id"] | ThemeId;

export type Experiment = Feature & {
  id: ExperimentId;
  // Features that can't be on at the same time as this one: switching this on switches them off (Architecture decision 50)
  excludes?: readonly ExperimentId[];
};

export const EXPERIMENTS: readonly Experiment[] = [
  ...FEATURES,
  // The experimental themes (Architecture decisions 49 to 51), from their one list (decision 53): each turns all the others off
  ...THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    excludes: THEMES.filter((o) => o.id !== t.id).map((o) => o.id),
  })),
];
