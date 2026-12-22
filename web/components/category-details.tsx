"use client";

// Experiment: category-details. Expanded Category Details (Specification 4.21, Architecture decision 67): an open category on
// Summary shown in a large card, on tablets and computers. Used only while its switch is on
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useEscape, useLeave } from "./confirm";

// The app's two-column and short-screen breakpoints: wide enough, and not a phone held sideways
const WINDOW = "(min-width: 768px) and (min-height: 501px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WINDOW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Whether the window is big enough for the large card
export function useDetailsWindow() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(WINDOW).matches, () => false);
}

export function ExpandButton({ category, onClick }: { category: string; onClick: () => void }) {
  return (
    <button type="button" className="details-open" aria-haspopup="dialog" aria-label={`Expand ${category}`} onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
      </svg>
      Expand
    </button>
  );
}

// `covered` is set while a day's card is open on top: that card then takes the taps, keys and Escape
export function CategoryDetails({ title, covered, onClose, children }: { title: string; covered: boolean; onClose: () => void; children: React.ReactNode }) {
  const [leaving, leave] = useLeave();
  const close = () => leave(onClose);
  useEscape(close, !leaving && !covered);
  const backdrop = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  // While the card is open, the rest of the page can't be reached or scrolled, and focus is in the card. On closing, focus
  // goes back to Expand, or to the category's row if the button has gone (the window got too small)
  useEffect(() => {
    const blocked: HTMLElement[] = [];
    for (let el: HTMLElement = backdrop.current!; el !== document.body && el.parentElement; el = el.parentElement) {
      for (const other of el.parentElement.children) {
        if (other !== el && other instanceof HTMLElement && !other.inert) {
          other.inert = true;
          blocked.push(other);
        }
      }
    }
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    card.current?.focus({ preventScroll: true });
    return () => {
      for (const el of blocked) el.inert = false;
      root.style.overflow = overflow;
      const back = document.querySelector<HTMLElement>(".cat.open .details-open") ?? document.querySelector<HTMLElement>(".cat.open .cat-toggle");
      back?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div ref={backdrop} className={`sheet-backdrop${leaving ? " leaving" : ""}`} inert={covered} onClick={() => !leaving && close()}>
      <div ref={card} tabIndex={-1} className="sheet details-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(ev) => ev.stopPropagation()}>
        <div className="details-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-ghost" disabled={leaving} onClick={close}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}
