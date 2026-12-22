"use client";

import { useEffect, useRef, useState } from "react";
import { expensesUrl, fmt, hasFailed, useCached, type ApiCache } from "@/lib/client";
import { dayLabel, dayMonth, isRealDate, monthKey, monthLabel, monthRange, shiftDays } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { EditSheet, ExpenseRow } from "../expense-sheet";
import { NotIncluded, useHomeCurrency, useMoney } from "../currency";
import { CalendarIcon, isMacSafari } from "../review-card";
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
  const [filtersOpen, setFiltersOpen] = useState(false);
  // The date under Filters, which filters nothing until the Filter button: a date field reports a change at each digit typed, and an iPhone
  // fills in today as soon as an empty one opens
  const [draftDate, setDraftDate] = useState("");
  const filtersButton = useRef<HTMLButtonElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const [editingDate, setEditingDate] = useState(false);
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

  // As on the review card: Safari on a Mac leaves its calendar open after a day is chosen, until the field loses the cursor
  useEffect(() => {
    const el = dateInput.current;
    if (!el || !isMacSafari()) return;
    const close = () => el.blur();
    el.addEventListener("change", close);
    return () => el.removeEventListener("change", close);
  }, []);

  // Clicking anywhere in the date field opens the calendar: Edge and Chrome otherwise open it only from the icon
  function openDatePicker() {
    // Without the cursor in the field, Safari on a Mac has nothing to close the calendar by
    if (isMacSafari()) dateInput.current?.focus();
    try {
      dateInput.current?.showPicker();
    } catch {
      dateInput.current?.focus();
    }
  }

  function clearSearch() {
    setQuery("");
    setDate("");
    setFiltersOpen(false);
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
    setFiltersOpen(false);
    window.scrollTo({ top: 0 });
  }

  function toggleFilters() {
    setDraftDate(date);
    setFiltersOpen(!filtersOpen);
  }

  function closeOnEscape(e: React.KeyboardEvent) {
    if (e.key !== "Escape") return;
    setFiltersOpen(false);
    filtersButton.current?.focus({ preventScroll: true }); // the field it was on is now hidden
  }

  return (
    <section className="screen pinned-screen history-screen">
      <div className="pinned-top">
        <h1>History</h1>
        <div className="month-switch">
          <button onClick={() => changeMonth(-1)} disabled={month <= "2000-01"} aria-label="Previous month">‹</button>
          <strong>{monthName}</strong>
          <button onClick={() => changeMonth(1)} disabled={month >= currentMonth} aria-label="Next month">›</button>
        </div>
        <div className="history-search">
          <div className="search-field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            {selectedDate && <span className="history-date-chip" id="history-date-chip">{selectedDate}</span>}
            <input
              id="history-search"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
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
          <button type="button" className="filter-toggle" ref={filtersButton} aria-expanded={filtersOpen} aria-controls="history-filters" onClick={toggleFilters}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 8h9M19 8h1M4 16h1M11 16h9" />
              <circle cx="16" cy="8" r="2.6" />
              <circle cx="8" cy="16" r="2.6" />
            </svg>
            Filters
            <svg className="filter-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <div id="history-filters" className={filtersOpen ? "filter-panel open" : "filter-panel"} onKeyDown={closeOnEscape}>
            <div className="filter-panel-inner">
              <form onSubmit={showDate}>
                <label htmlFor="history-date">Date</label>
                <div>
                  <span className={`date-box${draftDate ? "" : " no-date"}${editingDate ? " editing" : ""}`}>
                    <input id="history-date" type="date" min="2000-01-01" max="2099-12-31" value={draftDate} onChange={(e) => setDraftDate(e.target.value)}
                      ref={dateInput} onClick={openDatePicker} onFocus={() => setEditingDate(true)} onBlur={() => setEditingDate(false)} />
                    <span className="date-hint" aria-hidden="true">Choose a date</span>
                    <CalendarIcon />
                  </span>
                  <button className="btn btn-primary" disabled={!isRealDate(draftDate)}>Filter</button>
                </div>
              </form>
            </div>
          </div>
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
