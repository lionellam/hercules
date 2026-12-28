"use client";

import { useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { api, expensesUrl, fmt, hasFailed, useCached, type ApiCache } from "@/lib/client";
import { daysInMonth, localToday } from "@/lib/dates";
import { cents, todayRows } from "@/lib/pace";
import type { Category, Expense } from "@/lib/types";
import { ConfirmSheet, useEscape, useLeave } from "../confirm";
import { NotIncluded, useHomeCurrency, useMoney } from "../currency";
import { EditSheet, ExpenseRow } from "../expense-sheet";
import { LoadFailed, NoFigure } from "../load-failed";
import { SkeletonBar, SkeletonRows, SlowNote } from "../loading";
import ReviewCard, { type Fields } from "../review-card";
import { useExampleText } from "../example-text";
import { useExperiment } from "../experiments";
import { LOG_TABS_ID, LogTabs, useLogView } from "../log-tabs";
import { BudgetNotSet } from "../budget-not-set";
import { TodayBar, WarnMark } from "../today-bar";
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
  const disclosureId = useId();
  const [openId, setOpenId] = useState<number | null>(null);
  const expensesByCategory = new Map<number, Expense[]>();
  for (const expense of expenses) {
    if (expense.date !== today) continue;
    const items = expensesByCategory.get(expense.category_id);
    if (items) items.push(expense);
    else expensesByCategory.set(expense.category_id, [expense]);
  }
  const rows = todayRows(expenses, categories, today, daysInMonth(today.slice(0, 7)));

  return (
    <>
      {/* No total here: it would repeat "Spent today" under the text box */}
      <p className="recent-h">TODAY BY CATEGORY</p>
      {rows.map((r) => {
        const unbudgeted = r.state === "none" ? categories.find((c) => c.id === r.id) : undefined;
        const measured = r.allowance != null && (r.state === "ok" || r.state === "warn");
        const open = openId === r.id;
        const panelId = `${disclosureId}-${r.id}`;
        return (
          <div className="cat log-category" data-expanded={open} key={r.id}>
            <button
              type="button"
              className="cat-toggle"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId((id) => id === r.id ? null : r.id)}
            >
              <div className="cat-top">
                <span>
                  {r.category}
                  <span className="n">{r.count}</span>
                </span>
                <span className="cat-amt">
                  <strong>{fmt(r.total)}</strong>
                  {measured && <span className="of">of {fmt(r.allowance!)}</span>}
                  <svg className="chev log-category-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d="m4 6 4 4 4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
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
            </button>
            {unbudgeted && <BudgetNotSet category={unbudgeted} onSet={() => onSet(unbudgeted)} />}
            <div id={panelId} className={`cat-accordion${open ? " open" : ""}`} aria-hidden={!open} inert={!open}>
              <div className="log-category-inner">
                <ul className="log-category-items">
                  {expensesByCategory.get(r.id)?.map((expense) => (
                    <li key={expense.id}>
                      <span>{expense.merchant || expense.raw_input}</span>
                      <strong>{fmt(expense.amount)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </>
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
  // Closing the review card slides it away before it is removed (Specification 4.2)
  const [reviewLeaving, leaveReview] = useLeave();
  const closeReview = () => leaveReview(() => setParsed(null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState<Expense | null>(null);
  // The Edit category card, opened from a "Budget not set" line under Today by category (Specification 4.9)
  const [budgeting, setBudgeting] = useState<Category | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  // Whether a Shift key is being held down (see the box's key handling below)
  const shiftHeld = useRef(false);
  const example = useExampleText();
  const todayKey = localToday();
  const monthRows = useCached<Expense[]>(cache, expensesUrl(todayKey.slice(0, 7)));
  // Couldn't be loaded, which isn't the same as nothing logged (Specification 4.17)
  const failed = hasFailed(cache, expensesUrl(todayKey.slice(0, 7)));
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

  // Experiment: known-merchants. Intelligent Merchant Selection, if switched on on this device (Architecture decision 40)
  const knownMerchants = useExperiment("known-merchants");

  // Experiment: steadier-parsing. Steadier Parsing, if switched on on this device (Architecture decision 70)
  const steadier = useExperiment("steadier-parsing");
  // Experiment: parse-without-ai
  const withoutAi = useExperiment("parse-without-ai");

  // Experiment: log-tabs. Today's two lists under two tabs, if switched on on this device (Architecture decision 61)
  const tabbed = useExperiment(LOG_TABS_ID);
  const logView = useLogView();
  const categoryList = useRef<HTMLDivElement>(null);
  const previousLogView = useRef(logView);

  // Experiment: log-tabs. display:none cancels the warning fade; clear its marker when leaving By category so it won't replay on return.
  useLayoutEffect(() => {
    if (tabbed && previousLogView.current === "categories" && logView !== "categories") {
      categoryList.current?.querySelectorAll<HTMLElement>(".day-note.after-fill").forEach((note) => note.classList.remove("after-fill"));
    }
    previousLogView.current = logView;
  }, [tabbed, logView]);

  // When Parse can be used; Enter in the box follows the same rule
  const canParse = !!text.trim() && !busy && online && !parsed;

  async function parse() {
    setBusy(true);
    setError("");
    try {
      const raw = text.trim();
      const r = await api<Fields & { category_id: number | null }>("/api/parse", {
        method: "POST",
        body: JSON.stringify({ text: raw, today: localToday(), ...(knownMerchants && { knownMerchants: true }), ...(steadier && { steadier: true }), ...(withoutAi && { withoutAi: true }) }),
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

  // Discard and tapping outside the review card do the same, asking first if a detail was changed
  const requestDiscard = () => (reviewDirty ? setAskDiscard(true) : closeReview());
  // Escape does the same, while the review card is open and no confirmation shows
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
            // A phone keyboard can switch its own Shift on (after pasted text, say) and report Go as Shift + Enter,
            // without ever sending a Shift key press. So Shift counts only if its key was pressed
            onKeyUp={(e) => {
              if (e.key === "Shift") shiftHeld.current = false;
            }}
            onBlur={() => (shiftHeld.current = false)}
            onKeyDown={(e) => {
              if (e.key === "Shift") shiftHeld.current = true;
              if (e.key !== "Enter" || (e.shiftKey && shiftHeld.current)) return;
              // While an input method is composing a word (Chinese, Japanese…), Enter confirms the word
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              e.preventDefault();
              if (!canParse) return;
              // Closes a phone keyboard, so the review card opens in full view
              e.currentTarget.blur();
              parse();
            }}
            placeholder={example}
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
          {monthRows ? <strong>{money(todaysHome.reduce((sum, e) => sum + e.amount, 0))}</strong> : failed ? <strong><NoFigure /></strong> : <SkeletonBar width={62} height={16} />}
        </p>
        <NotIncluded items={todays} />
        {/* Experiment: log-tabs. Not on a day with nothing logged, which shows one plain line, or when loading failed */}
        {tabbed && !failed && !(monthRows && !todays.length) && <LogTabs view={logView} />}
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
      {failed ? (
        <LoadFailed online={online} onRetry={cache.retryFailed} />
      ) : monthRows && !todays.length ? (
        <p className="sub empty">Nothing logged yet today.</p>
      ) : (
        // Experiment: log-tabs. While loading, the placeholders in the first list show under either tab
        <div className={tabbed ? `columns log-tabbed ${monthRows ? logView : "expenses"}` : "columns"}>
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
            <div ref={categoryList}>
              <TodayByCategory key={`${todayKey}-${home}`} expenses={monthHome} categories={categories} today={todayKey} onSet={setBudgeting} drawn={drawn} />
            </div>
          )}
        </div>
      )}
      {/* Experiment: log-tabs. By category with only other currencies today: one plain line like the one above, outside .columns so
          the themes draw no panel round it. Hidden in wider windows, as that list is */}
      {tabbed && logView === "categories" && monthRows && todays.length > 0 && !todaysHome.length && (
        <p className="sub empty log-tab-empty">Nothing spent in {home} today.</p>
      )}
      {editing && <EditSheet expense={editing} categories={categories} online={online} onClose={() => setEditing(null)} onChanged={onSaved} />}
      {budgeting && <CategorySheet category={budgeting} retired={[]} online={online} onClose={() => setBudgeting(null)} onChanged={onSaved} />}
    </section>
  );
}
