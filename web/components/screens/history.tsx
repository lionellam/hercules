"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { expensesUrl, fmt, hasFailed, useCached, type ApiCache } from "@/lib/client";
import { dayLabel, dayMonth, isRealDate, monthKey, monthLabel, monthRange, shiftDays } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { EditSheet, ExpenseRow } from "../expense-sheet";
import { NotIncluded, useHomeCurrency, useMoney } from "../currency";
import { LoadFailed } from "../load-failed";
import { SkeletonBar, SkeletonRows, SlowNote } from "../loading";

// Every word must appear somewhere in the expense, in any order, ignoring capitals (Specification 4.3)
function matches(e: Expense, words: string[]) {
  const text = [e.merchant, e.raw_input, e.category, e.remarks, fmt(e.amount), e.amount.toFixed(2)].join(" ").toLowerCase();
  return words.every((w) => text.includes(w));
}

export default function HistoryScreen({ categories, online, cache, onChanged }: { categories: Category[]; online: boolean; cache: ApiCache; onChanged: () => void }) {
  const money = useMoney();
  const home = useHomeCurrency();
  const [browsedMonth, setBrowsedMonth] = useState<string | null>(null);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [dateCard, setDateCard] = useState<"action" | "picker" | null>(null);
  // The date in the card, which filters nothing until Show: a date field reports a change at each digit typed, and an iPhone
  // fills in today as soon as an empty one opens
  const [draftDate, setDraftDate] = useState("");
  const searchArea = useRef<HTMLDivElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const currentMonth = monthKey(0);
  const month = browsedMonth ?? currentMonth;
  const monthName = monthLabel(month);
  const expenseListUrl = expensesUrl(month);
  const rows = useCached<Expense[]>(cache, expenseListUrl);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searching = Boolean(date) || words.length > 0;
  const shown = searching
    ? rows?.filter((e) => (!date || e.date === date) && matches(e, words))
    : rows;
  const selectedDate = date ? `${dayMonth(date)} ${date.slice(0, 4)}` : "";

  function clearSearch() {
    setQuery("");
    setDate("");
    setDateCard(null);
  }

  function changeMonth(by: -1 | 1) {
    const [firstDay, nextFirstDay] = monthRange(month);
    setBrowsedMonth((by === -1 ? shiftDays(firstDay, -1) : nextFirstDay).slice(0, 7));
    clearSearch();
    // Otherwise the new month opens partway down its list
    window.scrollTo({ top: 0 });
  }

  function showDate(e: React.FormEvent) {
    e.preventDefault();
    if (!isRealDate(draftDate)) return;
    setDate(draftDate);
    setBrowsedMonth(draftDate.slice(0, 7));
    setDateCard(null);
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    if (!dateCard) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !searchArea.current?.contains(event.target)) setDateCard(null);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [dateCard]);

  function openDatePicker() {
    // Show the input before opening it, while still inside the user's tap or keystroke.
    flushSync(() => {
      setDraftDate(date);
      setDateCard("picker");
    });
    const input = dateInput.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    try {
      input.showPicker?.();
    } catch {
      // The visible native field can still be opened or edited directly.
    }
  }

  return (
    <section className="screen pinned-screen">
      <div className="pinned-top">
        <h1>History</h1>
        <div className="month-switch">
          <button onClick={() => changeMonth(-1)} disabled={month <= "2000-01"} aria-label="Previous month">‹</button>
          <strong>{monthName}</strong>
          <button onClick={() => changeMonth(1)} disabled={month >= currentMonth} aria-label="Next month">›</button>
        </div>
        <div
          className="history-search"
          ref={searchArea}
          onBlur={(e) => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setDateCard(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && dateCard) setDateCard(null);
          }}
        >
          <div className="search-field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            {selectedDate && <span className="history-date-chip" id="history-date-chip">Filter by {selectedDate}</span>}
            <input
              id="history-search"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onFocus={() => setDateCard("action")}
              onClick={() => setDateCard("action")}
              onChange={(e) => {
                setQuery(e.target.value);
                setDateCard(null); // so it doesn't cover the results line
              }}
              onKeyDown={(e) => e.key === "Escape" && clearSearch()}
              placeholder={date ? "" : "Search expenses"}
              aria-label={`Search expenses in ${monthName}`}
              aria-describedby={date ? "history-date-chip" : undefined}
            />
            {(query || date) && (
              <button type="button" className="search-clear" onClick={clearSearch} aria-label="Clear search">
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
          {dateCard === "action" && (
            <button type="button" className="history-date-card history-date-action" onClick={openDatePicker}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <rect x="4" y="5" width="16" height="15" rx="2" />
                <path d="M8 3v4m8-4v4M4 10h16m-12 4h2m4 0h2M8 17h2" />
              </svg>
              Filter by date
              <span aria-hidden="true">›</span>
            </button>
          )}
          {dateCard === "picker" && (
            <form className="history-date-card history-date-picker" onSubmit={showDate}>
              <label htmlFor="history-date">Date</label>
              <div>
                <input id="history-date" ref={dateInput} type="date" min="2000-01-01" max="2099-12-31" value={draftDate} onChange={(e) => setDraftDate(e.target.value)} />
                <button className="btn btn-primary" disabled={!isRealDate(draftDate)}>Show</button>
              </div>
            </form>
          )}
        </div>
      </div>
      {hasFailed(cache, expenseListUrl) ? (
        <LoadFailed online={online} onRetry={cache.retryFailed} />
      ) : !shown ? (
        // Placeholders until the month's expenses first arrive: two day headings, each with rows
        <div className="sk-list">
          <p className="day"><SkeletonBar width={110} height={11} /></p>
          <SkeletonRows count={2} />
          <p className="day"><SkeletonBar width={96} height={11} /></p>
          <SkeletonRows count={2} from={2} />
          <SlowNote />
        </div>
      ) : searching && shown.length === 0 ? (
        <div className="no-results">
          <b>No search results</b>
          {date ? (
            <span>{words.length ? <>Nothing on {selectedDate} matches &ldquo;{query.trim()}&rdquo;.</> : <>No expenses on {selectedDate}.</>}</span>
          ) : (
            <span>Nothing in {monthName} matches &ldquo;{query.trim()}&rdquo;.</span>
          )}
        </div>
      ) : shown.length === 0 ? (
        <p className="sub empty">No expenses in {monthLabel(month, { month: "long" })}.</p>
      ) : (
        <>
          {searching && (
            <p className="search-count" role="status">
              <span>{shown.length} {shown.length === 1 ? "result" : "results"}</span>
              <b>{money(shown.filter((e) => e.currency === home).reduce((sum, e) => sum + e.amount, 0))}</b>
            </p>
          )}
          {searching && <NotIncluded items={shown} />}
          {shown.map((e, i) => {
            // A day heading before the first expense of each day
            const header = i === 0 || shown[i - 1].date !== e.date;
            return (
              // Experiment: themes. h-row: lets the experimental Glossy Theme draw each day as a panel (Architecture decision 49); no styles otherwise
              <div className="h-row" key={e.id}>
                {header && <div className="day">{dayLabel(e.date)}</div>}
                <ExpenseRow e={e} onClick={() => setEditing(e)} highlight={words.length ? words : undefined} />
              </div>
            );
          })}
        </>
      )}
      {editing && <EditSheet expense={editing} categories={categories} online={online} onClose={() => setEditing(null)} onChanged={onChanged} />}
    </section>
  );
}
