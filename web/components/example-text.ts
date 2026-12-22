"use client";

import { useSyncExternalStore } from "react";
import { EXAMPLES, nextExample } from "@/lib/examples";

// The position last shown, kept on this device only
const STORAGE_KEY = "hercules-example";
// Chosen once each time the app is opened, so switching tabs keeps it
let shown: string | null = null;

function current(): string {
  if (shown !== null) return shown;
  let next = 0;
  try {
    next = nextExample(localStorage.getItem(STORAGE_KEY));
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // Storage can be unavailable: the first example then shows
  }
  return (shown = EXAMPLES[next]);
}

const subscribe = () => () => {};

export function useExampleText(): string {
  return useSyncExternalStore(subscribe, current, () => "");
}
