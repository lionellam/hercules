// Experimental features (Specification 4.7, Architecture decision 39): features that are built and deployed but
// hidden until switched on, on each device, from Settings → Experimental features.
//
// To add one: give it an entry here, then check it where it appears with useExperiment("its-id")
// (components/experiments.tsx). When it's ready for everyone, or dropped, remove its entry and the check
// in the same release. Saved switches for features no longer listed are ignored.

export type Experiment = {
  id: string; // stays the same for as long as the feature is listed; it's the key its switch is saved under
  name: string;
  description: string; // one line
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
  // Architecture decision 49: a glossy early-2000s look, as a separate layer of styles (app/glossy.css). Read before the
  // first paint by the script in app/layout.tsx, which uses this id too, and kept in step by GlossySync (components/theme.tsx)
  {
    id: "glossy-theme",
    name: "Glossy Theme",
    description: "Show the app in a glossy, early-2000s desktop style.",
    excludes: ["glass-theme", "mono-theme"],
  },
  // Architecture decision 50: frosted-glass surfaces, as a separate layer of styles (app/glass.css). Read before the first
  // paint by the script in app/layout.tsx, which uses this id too, and kept in step by GlassSync (components/theme.tsx)
  {
    id: "glass-theme",
    name: "Glass Theme",
    description: "Show the app with frosted glass surfaces.",
    excludes: ["glossy-theme", "mono-theme"],
  },
  // Architecture decision 51: high-contrast white on black, as a separate layer of styles (app/mono.css). Read before the first
  // paint by the script in app/layout.tsx, which uses this id too (on the sign-in page as well), and kept in step by MonoSync
  {
    id: "mono-theme",
    name: "Mono Theme",
    description: "Show the app in high-contrast black and white.",
    excludes: ["glossy-theme", "glass-theme"],
  },
];
