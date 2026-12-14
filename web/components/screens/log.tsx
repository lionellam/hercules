"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { api, expensesUrl, fmt, useCached, type ApiCache } from "@/lib/client";
import { daysInMonth, localToday } from "@/lib/dates";
import { cents, todayRows, type TodayRow } from "@/lib/pace";
import type { Category, Expense } from "@/lib/types";
import { ConfirmSheet, useEscape, useLeave } from "../confirm";
import { NotIncluded, useHomeCurrency, useMoney } from "../currency";
import { EditSheet, ExpenseRow } from "../expense-sheet";
import { SkeletonBar, SkeletonRows, SlowNote } from "../loading";
import ReviewCard, { type Fields } from "../review-card";
import { useExperiment } from "../experiments";
import { BudgetNotSet } from "../budget-not-set";
import { CategorySheet } from "./categories";

// Today's spending by category, each budgeted category against today's budget (Specification 4.9, Architecture decision 46).
// Default currency only, as in Summary; `expenses` is this month's, so spending before today sets today's budget.
// `drawn`: the categories the Log screen has already drawn a row for today, so a new row can fill from empty (decision 56)
function TodayByCategory({ expenses, categories, today, onSet, drawn }: {
  expenses: Expense[];
  categories: Category[];
  today: string;
  onSet: (c: Category) => void;
  drawn: RefObject<Set<number> | null>;
}) {
  const money = useMoney();
  const rows = todayRows(expenses, categories, today, daysInMonth(today.slice(0, 7)));

  return (
    <>
      {/* No total here: it would repeat "Spent today" under the text box */}
      <p className="recent-h">TODAY BY CATEGORY</p>
      {rows.map((r) => {
        const unbudgeted = r.state === "none" ? categories.find((c) => c.id === r.id) : undefined;
        const measured = r.allowance != null && (r.state === "ok" || r.state === "warn");
        return (
          <div className="cat" key={r.id}>
            <div className="cat-top">
              <span>
                {r.category}
                <span className="n">{r.count}</span>
              </span>
              <span className="cat-amt">
                <strong>{fmt(r.total)}</strong>
                {measured && <span className="of">of {fmt(r.allowance!)}</span>}
              </span>
            </div>
            <TodayBar row={r} drawn={drawn} />
            {/* Within today's budget: what's left of it, worded as on Summary (Specification 4.9) */}
            {r.state === "ok" && r.allowance != null && (
              <p className="pace">
                {cents(r.total) === cents(r.allowance) ? (
                  <span><b>Daily budget used</b> · {money(0)} left</span>
                ) : (
                  <span><b>Daily budget</b> · {money(r.allowance - r.total)} left</span>
                )}
              </p>
            )}
            {/* The month's budget exactly used up, counting today: as Summary's "Budget used" (Specification 4.9) */}
            {r.state === "used" && (
              <p className="pace">
                <span><b>Monthly budget used</b> · {money(0)} left</span>
              </p>
            )}
            {r.state === "warn" && <p className="day-note warn"><WarnMark />Daily budget exceeded</p>}
            {r.state === "over" && <p className="day-note over"><WarnMark />Monthly budget exceeded</p>}
            {unbudgeted && <BudgetNotSet category={unbudgeted} onSet={() => onSet(unbudgeted)} />}
          </div>
        );
      })}
    </>
  );
}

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
// "Monthly budget used" (already full), and a bar getting shorter, the bar changes at once
function grows(from: TodayRow, to: TodayRow) {
  if (from.state !== "ok" || !from.allowance) return false;
  return to.state === "warn" || to.state === "over" || (to.state === "ok" && barOf(to).width > barOf(from).width);
}

const GROW_MS = 600; // as .fill.grow in globals.css
const COLOUR_MS = 200;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Runs the fill animation on the drawn element: from the old length and colour to the new; a crossing bar fills to the end in
// the usual colour, then turns amber (or red, over the month), and the row's exceeded note fades in then. Not undone if the bar is drawn
// again meanwhile, so the animation always finishes (React leaves the element alone while its own props are unchanged)
function playGrow(el: HTMLDivElement, from: TodayRow, to: TodayRow, delay: number) {
  const a = barOf(from);
  const b = barOf(to);
  el.className = a.cls;
  el.style.width = `${a.width}%`;
  void el.offsetWidth; // draw the old length first, so the change animates
  const start = () => {
    el.classList.add("grow");
    el.style.width = `${b.width}%`;
  };
  if (delay) setTimeout(start, delay);
  else start();
  const crossing = to.state === "warn" || to.state === "over";
  if (crossing) {
    el.closest(".cat")?.querySelector(`.day-note.${to.state}`)?.classList.add("after-fill");
    setTimeout(() => (el.className = `${b.cls} grow`), delay + GROW_MS);
  }
  // Once it has finished, the bar loses `grow`, so a later change that shouldn't animate (a shorter bar) is drawn at once
  setTimeout(() => el.classList.remove("grow"), delay + GROW_MS + (crossing ? COLOUR_MS : 0) + 50);
}

// A category's bar under Today by category. Also shown in a Daily Budget Alerts toast (Architecture decision 54), so the two match.
// When its figures go up while it's on screen, or when a toast shows it with `from` (the row before the save) after `delay`
// milliseconds, the fill grows from the old length to the new (Architecture decision 56). With `drawn`, a row that's new to a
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
    if (fill.current && prev && grows(prev, r) && !reduceMotion()) playGrow(fill.current, prev, r, delay);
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

export default function LogScreen({
  categories,
  online,
  cache,
  onSaved,
  text,
  setText,
}: {
  categories: Category[];
  online: boolean;
  cache: ApiCache;
  onSaved: () => void;
  text: string;
  setText: (t: string) => void;
}) {
  const money = useMoney();
  const [parsed, setParsed] = useState<{ raw: string; fields: Fields } | null>(null);
  const [reviewDirty, setReviewDirty] = useState(false);
  const [askDiscard, setAskDiscard] = useState(false);
  // Closing the review sheet slides it away before it is removed (Specification 4.2)
  const [reviewLeaving, leaveReview] = useLeave();
  const closeReview = () => leaveReview(() => setParsed(null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);
  // The Edit category card, opened from a "Budget not set" line under Today by category (Specification 4.9)
  const [budgeting, setBudgeting] = useState<Category | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const todayKey = localToday();
  const monthRows = useCached<Expense[]>(cache, expensesUrl(todayKey.slice(0, 7)));
  const todays = monthRows?.filter((r) => r.date === todayKey) ?? [];
  // Spent today and Today by category count the default currency only (Specification 4.6)
  const home = useHomeCurrency();
  const todaysHome = todays.filter((e) => e.currency === home);
  const monthHome = monthRows?.filter((e) => e.currency === home) ?? [];
  // The categories with a row under Today by category as last drawn, once this month's expenses have arrived: a row that's new
  // after that (a category's first expense of the day) fills from empty (Architecture decision 56, 1.18.1). Updated after each
  // drawing, after the bars' own effects have read it; null until then, so opening the Log screen plays nothing
  const drawn = useRef<Set<number> | null>(null);
  useLayoutEffect(() => {
    if (monthRows) drawn.current = new Set(todaysHome.map((e) => e.category_id));
  });

  // Intelligent Merchant Selection, if switched on on this device (Architecture decision 40)
  const knownMerchants = useExperiment("known-merchants");

  // When Parse can be used; Enter in the box follows the same rule
  const canParse = !!text.trim() && !busy && online && !parsed;

  async function parse() {
    setBusy(true);
    setError("");
    try {
      const raw = text.trim();
      const r = await api<Fields & { category_id: number | null }>("/api/parse", {
        method: "POST",
        body: JSON.stringify({ text: raw, today: localToday(), ...(knownMerchants && { knownMerchants: true }) }),
      });
      setReviewDirty(false);
      setParsed({ raw, fields: { ...r, category_id: r.category_id ?? categories.at(-1)?.id ?? 0 } });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save(fields: Fields, edited: boolean) {
    if (!parsed) return;
    await api("/api/expenses", {
      method: "POST",
      body: JSON.stringify({ ...fields, raw_input: parsed.raw, was_edited: edited }),
    });
    closeReview();
    setText("");
    setToast("Saved");
    setTimeout(() => setToast(""), 1600);
    onSaved();
  }

  // Discard and tapping outside the review sheet do the same, asking first if a detail was changed
  const requestDiscard = () => (reviewDirty ? setAskDiscard(true) : closeReview());
  // Escape does the same, while the review sheet is open and no confirmation shows
  useEscape(requestDiscard, !!parsed && !askDiscard && !reviewLeaving);

  const today = new Date().toLocaleDateString("en-SG", { weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="screen pinned-screen">
      <div className="pinned-top">
        <div className="greet">
          <h1>Log an expense</h1>
          <p className="sub">{today}</p>
        </div>
        {!online && <p className="offline">You&apos;re offline. Parsing of expenses is not available. Please try again later.</p>}
        <div className="input-wrap">
          <textarea
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            // Enter parses, as Parse does; Shift + Enter keeps its new line (Specification step 1, Architecture decision 48)
            enterKeyHint="go"
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey) return;
              // While an input method is composing a word (Chinese, Japanese…), Enter confirms the word
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              e.preventDefault();
              if (!canParse) return;
              // Closes a phone keyboard, so the review card opens in full view
              e.currentTarget.blur();
              parse();
            }}
            placeholder="e.g. Lunch at LJS for $4.50 yesterday"
            maxLength={500}
            aria-label="Expense to log"
          />
          {text && (
            <button
              className="text-clear"
              onClick={() => {
                setText("");
                box.current?.focus();
              }}
              aria-label="Clear text"
            >
              <span aria-hidden="true">×</span>
            </button>
          )}
          <div className="row-end">
            <button className="btn btn-primary" disabled={!canParse} onClick={parse}>
              {busy ? "Parsing…" : "Parse"}
            </button>
          </div>
        </div>
        <p className="today-total">
          <span>Spent today</span>
          {/* A placeholder until this month's expenses first arrive */}
          {monthRows ? <strong>{money(todaysHome.reduce((sum, e) => sum + e.amount, 0))}</strong> : <SkeletonBar width={62} height={16} />}
        </p>
        <NotIncluded items={todays} />
        {error && <p className="error">{error}</p>}
        {toast && <p className="toast">{toast}</p>}
      </div>
      {parsed && (
        <div className={`sheet-backdrop${reviewLeaving ? " leaving" : ""}`} onClick={requestDiscard}>
          <div className="sheet" onClick={(ev) => ev.stopPropagation()}>
            <ReviewCard
              title="Review before saving"
              rawInput={parsed.raw}
              initial={parsed.fields}
              categories={categories}
              onSave={save}
              onCancel={requestDiscard}
              cancelLabel="Discard"
              disabled={!online}
              onDirtyChange={setReviewDirty}
              afterParse
            />
          </div>
        </div>
      )}
      {askDiscard && (
        <ConfirmSheet
          title="Discard your edits?"
          confirmLabel="Discard"
          cancelLabel="Keep reviewing"
          onConfirm={closeReview}
          onCancel={() => setAskDiscard(false)}
        />
      )}
      {/* With nothing logged today, one plain line in place of the Today group, as on History and Summary
          (no TODAY heading, and outside .columns so the themes draw no panel round it; decision 52).
          Shown only once that's known to be true */}
      {monthRows && !todays.length ? (
        <p className="sub empty">Nothing logged yet today.</p>
      ) : (
        <div className="columns">
          <div>
            <p className="recent-h">TODAY</p>
            {!monthRows ? (
              <>
                <SkeletonRows count={3} />
                <SlowNote />
              </>
            ) : (
              todays.map((e) => <ExpenseRow key={e.id} e={e} onClick={() => setEditing(e)} />)
            )}
          </div>
          {/* Shown only when today has spending in the default currency, which is all it counts */}
          {todaysHome.length > 0 && (
            <div>
              <TodayByCategory expenses={monthHome} categories={categories} today={todayKey} onSet={setBudgeting} drawn={drawn} />
            </div>
          )}
        </div>
      )}
      {editing && <EditSheet expense={editing} categories={categories} online={online} onClose={() => setEditing(null)} onChanged={onSaved} />}
      {budgeting && <CategorySheet category={budgeting} retired={[]} online={online} onClose={() => setBudgeting(null)} onChanged={onSaved} />}
    </section>
  );
}
