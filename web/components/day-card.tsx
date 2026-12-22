"use client";

// What was spent in a category on one day, opened from a row of Summary's Daily figures (Specification 4.1, Architecture decision 64).
// For viewing only; laid out as the open categories on Log's Today by category
import { useEffect, useRef } from "react";
import { fmt } from "@/lib/client";
import { dayLabel } from "@/lib/dates";
import { cents } from "@/lib/pace";
import type { Expense } from "@/lib/types";
import { useEscape, useLeave } from "./confirm";

export function DayCard({ category, date, expenses, onClose }: { category: string; date: string; expenses: Expense[]; onClose: () => void }) {
  const [leaving, leave] = useLeave();
  const close = () => leave(onClose);
  useEscape(close, !leaving);
  const card = useRef<HTMLDivElement>(null);
  const title = `${category} · ${dayLabel(date)} ${date.slice(0, 4)}`;

  // Keyboards and screen readers move into the card, then back to the day it was opened from. The card itself takes the
  // focus, not Close, so a tap doesn't put an outline on the button
  useEffect(() => {
    const opener = document.activeElement;
    card.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div className={`sheet-backdrop${leaving ? " leaving" : ""}`} onClick={() => !leaving && close()}>
      <div ref={card} tabIndex={-1} className="sheet day-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(ev) => ev.stopPropagation()}>
        <div className="card day-card">
          <h2 className="card-title day-title">{title}</h2>
          <ul className="log-category-items">
            {expenses.map((e) => (
              <li key={e.id}>
                <span>{e.merchant || e.raw_input}</span>
                <strong>{fmt(e.amount)}</strong>
              </li>
            ))}
          </ul>
          {/* Matches the row's Spent. Not for a single expense, where it would only repeat the amount */}
          {expenses.length > 1 && (
            <p className="day-total">
              <span>Total</span>
              <strong>{fmt(expenses.reduce((sum, e) => sum + cents(e.amount), 0) / 100)}</strong>
            </p>
          )}
          <div className="actions stacked">
            <button type="button" className="btn btn-ghost btn-wide" disabled={leaving} onClick={close}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}
