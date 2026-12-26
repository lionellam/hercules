"use client";

// The eye beside the two headline totals, on Summary and Categories & budgets (Specification 4.23, Architecture decision 71)
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { isHidden, maskedAmount, NOT_READ, UNREADABLE, zeroed, type AmountKey } from "@/lib/amount-visibility";

const CHANGE_EVENT = "amountvisibilitychange";
// Choices that couldn't be saved, kept until the app is closed
const unsaved = new Map<AmountKey, string>();

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // a change made in another tab
  window.addEventListener("pageshow", onChange); // a page brought back by Back or Forward
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

function read(key: AmountKey): string | null {
  const kept = unsaved.get(key);
  if (kept !== undefined) return kept;
  try {
    return localStorage.getItem(key);
  } catch {
    return UNREADABLE;
  }
}

// Whether a total is hidden on this device, and how to change it. The saved choice is read during the first render, so an
// amount is never drawn before it applies; until it can be read, the total is hidden
export function useAmountHidden(key: AmountKey): [boolean, () => void] {
  const saved = useSyncExternalStore(subscribe, () => read(key), () => NOT_READ);
  const hidden = isHidden(saved);
  function toggle() {
    const next = hidden ? "shown" : "hidden";
    try {
      localStorage.setItem(key, next);
      localStorage.getItem(key); // storage that can't be read back would leave the eye stuck
      unsaved.delete(key);
    } catch {
      unsaved.set(key, next);
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return [hidden, toggle];
}

// A total, or its dots. Hidden, the amount itself isn't put on the page at all, so nothing can read it out
export function HideableAmount({ hidden, value, symbol }: { hidden: boolean; value: string; symbol: string }) {
  if (!hidden) return value;
  return (
    <>
      <span aria-hidden="true">{maskedAmount(symbol)}</span>
      <span className="visually-hidden">{symbol} Amount hidden</span>
    </>
  );
}

export function EyeButton({ hidden, what, onToggle }: { hidden: boolean; what: "spending amount" | "total monthly budget"; onToggle: () => void }) {
  return (
    <button type="button" className="eye-btn" aria-label={`${hidden ? "Show" : "Hide"} ${what}`} onClick={onToggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
        <circle cx="12" cy="12" r="3" />
        {hidden && <path d="M4 4l16 16" />}
      </svg>
    </button>
  );
}

// For the row holding a total (.amt), its eye (both in .amount-line) and a button: moves the button to the next line when
// the total, shown in full, wouldn't fit beside it. Worked out the same whether the total is hidden or shown, so the button
// doesn't move when the eye is tapped. `value` is the total as shown, or "" while there is none
export function useButtonDrop(value: string) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = row.current;
    if (!box) return;
    const fit = () => {
      const amount = box.querySelector<HTMLElement>(".amt");
      const line = amount?.parentElement;
      const eye = line?.querySelector<HTMLElement>(".eye-btn");
      const button = box.querySelector<HTMLElement>(".csv-button, .btn");
      let drop = false;
      if (value && amount && line && eye && button) {
        // Measured with every digit as 0, and taken off the page again before it's painted
        const probe = amount.cloneNode(false) as HTMLElement;
        probe.textContent = zeroed(value);
        probe.style.cssText = "position: absolute; visibility: hidden; white-space: nowrap";
        line.appendChild(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        const px = (v: string) => parseFloat(v) || 0;
        const eyeStyle = getComputedStyle(eye);
        const eyeWidth = eye.getBoundingClientRect().width + px(eyeStyle.marginLeft) + px(eyeStyle.marginRight);
        const gaps = px(getComputedStyle(line).columnGap) + px(getComputedStyle(box).columnGap);
        // In fractions of a pixel: rounded widths can miss by less than one, and the button would then move on a tap.
        // A hair under the row's width counts as not fitting
        drop = width + eyeWidth + button.getBoundingClientRect().width + gaps > box.getBoundingClientRect().width - 0.1;
      }
      box.classList.toggle("drop", drop);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [value]);
  return row;
}
