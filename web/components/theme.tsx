"use client";

// Light and dark mode (Specification 4.4). "System" follows the device; a saved "light" or "dark" overrides it.
// The root layout's inline script applies a saved choice before the first paint.
import { useEffect, useSyncExternalStore } from "react";
import { THEMES } from "@/lib/themes";
import { useTheme } from "./experiments";

type Choice = "system" | "light" | "dark";

const THEME_COLORS = { light: "#ffffff", dark: "#18181b" };
const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function subscribe(onChange: () => void) {
  const query = darkQuery();
  query.addEventListener("change", onChange);
  window.addEventListener("themechange", onChange);
  return () => {
    query.removeEventListener("change", onChange);
    window.removeEventListener("themechange", onChange);
  };
}

const savedChoice = (): Choice => (document.documentElement.dataset.theme as "light" | "dark" | undefined) ?? "system";
// Themes: the status-bar colour. A theme with a fixed look sets its own (Glossy white, Mono black); otherwise the
// light or dark colour, as Appearance or the device says (Architecture decision 53)
const shownColor = (): string => {
  const root = document.documentElement;
  const fixed = THEMES.find((t) => t.statusBar && root.dataset[t.attribute]);
  if (fixed?.statusBar) return fixed.statusBar;
  return THEME_COLORS[(root.dataset.theme as "light" | "dark" | undefined) ?? (darkQuery().matches ? "dark" : "light")];
};

function choose(choice: Choice) {
  const root = document.documentElement;
  try {
    if (choice === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", choice);
  } catch {
    // Storage can be unavailable; the choice still applies until the app closes
  }
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
  window.dispatchEvent(new Event("themechange"));
}

// Keeps the phone's status bar matching the app's theme; rendered once by the app shell
export function ThemeColorSync() {
  const color = useSyncExternalStore(subscribe, shownColor, () => null);
  useEffect(() => {
    if (!color) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", color));
  }, [color]);
  return null;
}

// Themes: keeps the themes' attributes on the page's root element in step with the chosen theme, so choosing applies at
// once. The page-head script sets them before the first paint; this takes over once the app is running. As there, only one
// theme is applied: if more than one was somehow saved, the later one in lib/themes.ts (Architecture decision 53).
// Rendered once by the app shell
export function ThemeSync() {
  const active = useTheme()?.attribute;
  useEffect(() => {
    const root = document.documentElement;
    let changed = false;
    for (const { attribute } of THEMES) {
      const on = attribute === active;
      if (on === !!root.dataset[attribute]) continue;
      if (on) root.dataset[attribute] = "on";
      else delete root.dataset[attribute];
      changed = true;
    }
    if (changed) window.dispatchEvent(new Event("themechange"));
  }, [active]);
  return null;
}

const CHOICES: [Choice, string][] = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];

// "system", "light" or "dark" as chosen, and what that shows now
export function useMode() {
  const choice = useSyncExternalStore(subscribe, savedChoice, () => null);
  const dark = useSyncExternalStore(subscribe, () => (savedChoice() === "system" ? darkQuery().matches : savedChoice() === "dark"), () => false);
  return { choice, label: CHOICES.find(([value]) => value === choice)?.[1] ?? "", dark };
}

// Greyed out for a theme with one look (Specification 4.24); the saved choice is kept
export function AppearanceChoice({ disabled }: { disabled?: boolean }) {
  const { choice: current } = useMode();
  return (
    <div className="seg" role="radiogroup" aria-label="Light or dark">
      {CHOICES.map(([value, label]) => (
        <button key={value} role="radio" aria-checked={current === value} className={current === value ? "on" : ""} disabled={disabled} onClick={() => choose(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
