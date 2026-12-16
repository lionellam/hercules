"use client";

// The bar for a category's spending today against today's budget, its fill and shrink animations, and the "!" before an exceeded note.
// Used by Log's Today by category and by the Daily Budget Alerts toast, so the two always match (Architecture decisions 46,
// 54 and 56)
import { useLayoutEffect, useRef, type RefObject } from "react";
import type { TodayRow } from "@/lib/pace";

// The fill's length (per cent) and colour class for a row, as drawn
function barOf(r: TodayRow) {
  return {
    width: r.state === "ok" && r.allowance ? Math.min(r.total / r.allowance, 1) * 100 : 100,
    cls: r.state === "over" ? "fill over" : r.state === "warn" ? "fill warn" : "fill",
  };
}

// The row as it was before a category's first expense of the day: nothing spent, an empty bar (1.18.1)
export const emptyRow = (r: TodayRow): TodayRow => ({ ...r, count: 0, total: 0, state: "ok" });

// Whether a change plays the fill animation (Architecture decision 56): only from within today's budget, either growing
// within it, crossing into "Daily budget exceeded", or (since 1.18.2) crossing into "Monthly budget exceeded". From amber or
// "Monthly budget used" (already full), it changes at once. For a bar getting shorter, see `shrinks`
function grows(from: TodayRow, to: TodayRow) {
  if (from.state !== "ok" || !from.allowance) return false;
  return to.state === "warn" || to.state === "over" || (to.state === "ok" && barOf(to).width > barOf(from).width);
}

const GROW_MS = 600; // as .fill.grow in globals.css
export const COLOUR_MS = 200;
// An amber or red bar
export const isExceeded = (r: TodayRow) => r.state === "warn" || r.state === "over";
export const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Whether a change plays the shrinking animation (since 1.22.6): a shorter bar, ending within today's budget. A bar that stays
// full (red to amber, or still over) changes at once
function shrinks(from: TodayRow, to: TodayRow) {
  if (from.state === "none" || from.state === "retired") return false; // no bar before
  return to.state === "ok" && barOf(to).width < barOf(from).width;
}

// The timers still to run for each bar, so a new animation cancels what's left of the one before (a quick delete and Undo)
const pending = new WeakMap<HTMLElement, number[]>();

// Runs the animation on the drawn element, from the old length and colour to the new. Filling: a crossing bar fills to the end in
// the usual colour, then turns amber (or red, over the month), and the row's exceeded note fades in then. Shrinking: an amber or
// red bar returns to the usual colour, then shrinks. Not undone if the bar is drawn again meanwhile, so the animation always
// finishes (React leaves the element alone while its own props are unchanged)
function playBar(el: HTMLDivElement, from: TodayRow, to: TodayRow, delay: number) {
  pending.get(el)?.forEach((t) => clearTimeout(t));
  const timers: number[] = [];
  pending.set(el, timers);
  const at = (ms: number, run: () => void) => {
    if (ms) timers.push(window.setTimeout(run, ms));
    else run();
  };
  const a = barOf(from);
  const b = barOf(to);
  el.className = a.cls;
  el.style.width = `${a.width}%`;
  void el.offsetWidth; // draw the old length first, so the change animates
  const crossing = isExceeded(to);
  // Only a shrinking bar starts amber or red: its colour goes first
  const colourFirst = isExceeded(from) ? COLOUR_MS : 0;
  if (colourFirst) at(delay, () => (el.className = `${b.cls} grow`));
  at(delay + colourFirst, () => {
    el.classList.add("grow");
    el.style.width = `${b.width}%`;
  });
  if (crossing) {
    el.closest(".cat")?.querySelector(`.day-note.${to.state}`)?.classList.add("after-fill");
    at(delay + GROW_MS, () => (el.className = `${b.cls} grow`));
  }
  // Once it has finished, the bar loses `grow`, so a later change that shouldn't animate is drawn at once
  at(delay + colourFirst + GROW_MS + (crossing ? COLOUR_MS : 0) + 50, () => el.classList.remove("grow"));
}

// A category's bar under Today by category. Also shown in a Daily Budget Alerts toast (Architecture decision 54), so the two match.
// When its length changes while it's on screen, or when a toast shows it with `from` (the row before the save) after `delay`
// milliseconds, the fill grows or shrinks from the old length to the new (Architecture decision 56). With `drawn`, a row that's new to a
// Log screen that had already drawn today's rows (a category's first expense of the day) fills from empty (1.18.1)
export function TodayBar({ row: r, from, delay = 0, drawn }: { row: TodayRow; from?: TodayRow; delay?: number; drawn?: RefObject<Set<number> | null> }) {
  const fill = useRef<HTMLDivElement>(null);
  const shown = useRef<TodayRow | undefined>(from);
  // Before the screen is painted, so the new length never shows before the animation starts. This runs before the Log
  // screen's own update of `drawn`, so `drawn` still holds the rows drawn before this change
  useLayoutEffect(() => {
    if (!shown.current && drawn?.current && !drawn.current.has(r.id)) shown.current = emptyRow(r);
    const prev = shown.current;
    shown.current = r;
    if (fill.current && prev && (grows(prev, r) || shrinks(prev, r)) && !reduceMotion()) playBar(fill.current, prev, r, delay);
  }, [r, delay, drawn]);
  const measured = r.allowance != null && (r.state === "ok" || r.state === "warn");
  if (!measured && r.state !== "over" && r.state !== "used") return null;
  const bar = barOf(r);
  return (
    <div className="track">
      <div ref={fill} className={bar.cls} style={{ width: `${bar.width}%` }} />
    </div>
  );
}

// The "!" before an exceeded note: a filled circle in the note's colour. Screen readers skip it; the note says the same
export function WarnMark() {
  return (
    <span className="warn-mark" aria-hidden="true">
      <span>!</span>
    </span>
  );
}
