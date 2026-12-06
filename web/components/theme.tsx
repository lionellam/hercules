"use client";

// Light and dark mode (Specification 4.4). "System" follows the device; a saved "light" or "dark" overrides it.
// The root layout's inline script applies a saved choice before the first paint.
import { useEffect, useSyncExternalStore } from "react";
import { useExperiment } from "./experiments";

type Choice = "system" | "light" | "dark";

// The Mono Theme is pure black (Architecture decision 51)
const THEME_COLORS = { light: "#ffffff", dark: "#18181b", mono: "#000000" };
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
// The experimental Glossy Theme is light only, so the status bar is light while it's on (Architecture decision 49);
// the Mono Theme is dark only, in black (Architecture decision 51)
const shownTheme = (): keyof typeof THEME_COLORS =>
  document.documentElement.dataset.mono
    ? "mono"
    : document.documentElement.dataset.glossy
      ? "light"
      : ((document.documentElement.dataset.theme as "light" | "dark" | undefined) ?? (darkQuery().matches ? "dark" : "light"));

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
  const theme = useSyncExternalStore(subscribe, shownTheme, () => null);
  useEffect(() => {
    if (!theme) return;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
  }, [theme]);
  return null;
}

// Keeps a theme's attribute on the page's root element in step with its experimental switch, so switching it applies at once.
// The page-head script sets it before the first paint; this takes over once the app is running.
function useThemeAttribute(id: string, attribute: "glossy" | "glass" | "mono") {
  const on = useExperiment(id);
  useEffect(() => {
    const root = document.documentElement;
    if (on === !!root.dataset[attribute]) return;
    if (on) root.dataset[attribute] = "on";
    else delete root.dataset[attribute];
    window.dispatchEvent(new Event("themechange"));
  }, [on, attribute]);
}

// The Glossy Theme (Architecture decision 49). Rendered once by the app shell
export function GlossySync() {
  useThemeAttribute("glossy-theme", "glossy");
  return null;
}

// The Glass Theme (Architecture decision 50), which follows Appearance. Rendered once by the app shell
export function GlassSync() {
  useThemeAttribute("glass-theme", "glass");
  return null;
}

// The Mono Theme (Architecture decision 51), dark only. Rendered once by the app shell
export function MonoSync() {
  useThemeAttribute("mono-theme", "mono");
  return null;
}

const CHOICES: [Choice, string][] = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];

export function AppearanceChoice() {
  const current = useSyncExternalStore(subscribe, savedChoice, () => null);
  return (
    <div className="seg" role="radiogroup" aria-label="Appearance">
      {CHOICES.map(([value, label]) => (
        <button key={value} role="radio" aria-checked={current === value} className={current === value ? "on" : ""} onClick={() => choose(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
