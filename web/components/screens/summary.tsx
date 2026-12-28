"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { expensesUrl, fmt, hasFailed, summaryUrl, useCached, type ApiCache } from "@/lib/client";
import { daysInMonth, localToday, monthKey, monthLabel, shortDay } from "@/lib/dates";
import { cents, isOverPace, paceRows, type PaceRow } from "@/lib/pace";
import type { Category, Expense, SummaryRow } from "@/lib/types";
import { SPENDING_KEY } from "@/lib/amount-visibility";
import { DOLLARS } from "@/lib/currencies";
import { EyeButton, HideableAmount, useAmountHidden, useButtonDrop } from "../amount-visibility";
import { DayCard } from "../day-card";
import { BurnUp, PaceNote } from "../pace";
import SpendPie from "../spend-pie";
// Experiment: spend-breakdown
import SpendBreakdown from "../spend-breakdown";
import { NotIncluded, useHomeCurrency, useMoney } from "../currency";
import { LoadFailed, NoFigure } from "../load-failed";
import { SkeletonBar, SkeletonCategories, SlowNote } from "../loading";
import { CategorySheet } from "./categories";
import { BudgetNotSet } from "../budget-not-set";
// Experiment: category-details
import { CategoryDetails, ExpandButton, useDetailsWindow } from "../category-details";
import { useExperiment } from "../experiments";

// The iPhone home-screen app (navigator.standalone) can't return from a download, so there the CSV goes
// through the share sheet instead (Specification 4.5). Elsewhere the normal download is used.
function sharesFiles() {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (!standalone || typeof navigator.canShare !== "function") return false;
  try {
    return navigator.canShare({ files: [new File([""], "check.csv", { type: "text/csv" })] });
  } catch {
    return false;
  }
}
const noSubscribe = () => () => {};

// CSV files prepared for the share sheet, kept while the app is open (a sign-out reloads the page, which clears them).
// Keyed by month and the app's change counter, so any change in the app means a fresh file next time.
const preparedFiles = new Map<string, File>();
const preparing = new Set<string>();
const MAX_PREPARED = 6;

// How long a category partly behind the header takes to move clear of it; matches --chart-slide in globals.css
const REVEAL_MS = 340;

export default function SummaryScreen({ cache, categories, online, onChanged }: { cache: ApiCache; categories: Category[]; online: boolean; onChanged: () => void }) {
  const money = useMoney();
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const header = useRef<HTMLDivElement>(null);
  const selectedCategory = useRef<HTMLDivElement>(null);
  // The category whose Edit category card is open over Summary
  const [editing, setEditing] = useState<Category | null>(null);
  // The day tapped under Daily figures, whose expenses show in a card (Architecture decision 64)
  const [openDay, setOpenDay] = useState<{ id: number; category: string; date: string } | null>(null);
  const [downloadNote, setDownloadNote] = useState("");
  // Experiment: category-details. The category shown in the large card (Specification 4.21)
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const detailsOn = useExperiment("category-details");
  const detailsWindow = useDetailsWindow();
  const canExpand = detailsOn && detailsWindow;
  // Experiment: spend-breakdown
  const breakdownOn = useExperiment("spend-breakdown");
  const shareMode = useSyncExternalStore(noSubscribe, sharesFiles, () => false);
  const month = monthKey(offset);
  const isCurrent = offset === 0;
  const [mountedCharts, setMountedCharts] = useState<Set<number>>(() => new Set());
  const [expandedCharts, setExpandedCharts] = useState<Set<number>>(() => new Set());
  const today = localToday();
  const day = Number(today.slice(8));
  const days = daysInMonth(monthKey(0));
  const summaryRows = useCached<SummaryRow[]>(cache, isCurrent ? null : summaryUrl(month));
  const currentExpenses = useCached<Expense[]>(cache, expensesUrl(monthKey(0)));
  // Totals, bars, pace and the pie count the default currency only; the rest is listed as not included (Specification 4.6)
  const home = useHomeCurrency();
  const homeExpenses = currentExpenses?.filter((e) => e.currency === home);
  const rows: (SummaryRow | PaceRow)[] | undefined = isCurrent
    ? homeExpenses && paceRows(homeExpenses, categories, days)
    : summaryRows?.filter((r) => (r.currency ?? home) === home);
  const notIncluded = (isCurrent ? currentExpenses : summaryRows) ?? [];
  const failed = hasFailed(cache, isCurrent ? expensesUrl(monthKey(0)) : summaryUrl(month));
  const spentRows = rows?.filter((r) => r.total > 0);

  const total = rows?.reduce((s, r) => s + r.total, 0) ?? 0;
  // The month's total can be hidden, one choice for both months (Specification 4.23)
  const [hidden, toggleHidden] = useAmountHidden(SPENDING_KEY);
  const totalRow = useButtonDrop(rows ? money(total) : "");

  // Experiment: category-details. The card closes, with a day's card opened from it, if the window gets too small or the
  // category has nothing left to show
  const detailsRow = isCurrent && detailsId != null ? (rows as PaceRow[] | undefined)?.find((r) => r.id === detailsId && r.budget != null) : undefined;
  if (detailsId != null && (!canExpand || !detailsRow)) {
    setDetailsId(null);
    setOpenDay(null);
  }

  // A budget bar, with the marker at today's expected amount. Shared with the large card (Experiment: category-details)
  const meter = (spent: number, budget: number, marked: boolean) => (
    <div className="meter">
      <div className="track">
        <div className={cents(spent) > cents(budget) ? "fill over" : marked && isOverPace(spent, budget, day, days) ? "fill warn" : "fill"} style={{ width: `${Math.min(spent / budget, 1) * 100}%` }} />
      </div>
      {marked && <div className="tick" style={{ left: `${Math.min(day / days, 1) * 100}%` }} />}
    </div>
  );
  const onDay = (id: number, category: string) => (d: number) => setOpenDay({ id, category, date: `${monthKey(0)}-${String(d).padStart(2, "0")}` });

  // For the share sheet, the file must be ready the moment CSV is tapped, so it's fetched in advance:
  // once per month shown, and again only after a change made in the app or a refresh on coming back (Specification 4.5)
  const fileKey = `${month}:${cache.version}:${cache.refreshes}`;
  useEffect(() => {
    if (!shareMode || preparedFiles.has(fileKey) || preparing.has(fileKey)) return;
    preparing.add(fileKey);
    fetch(`/api/expenses/export?month=${month}`)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error("export failed"))))
      .then((blob) => {
        preparedFiles.set(fileKey, new File([blob], `hercules-expenses-${month}.csv`, { type: "text/csv" }));
        // Keep only the most recent few
        while (preparedFiles.size > MAX_PREPARED) preparedFiles.delete(preparedFiles.keys().next().value!);
      })
      .catch(() => {})
      .finally(() => preparing.delete(fileKey));
  }, [shareMode, fileKey, month]);

  function downloadCsv(ev: React.MouseEvent) {
    if (!shareMode) {
      setDownloadNote(`Downloading hercules-expenses-${month}.csv`);
      return;
    }
    ev.preventDefault();
    const file = preparedFiles.get(fileKey);
    if (!file) {
      setDownloadNote("Preparing the file. Try again in a moment.");
      return;
    }
    navigator.share({ files: [file], title: `Hercules expenses, ${monthLabel(month)}` }).catch((err: unknown) => {
      // Closing the share sheet without choosing isn't an error
      if ((err as Error)?.name !== "AbortError") setDownloadNote("Couldn't open the share sheet. Please try again.");
    });
  }

  // The download message goes away after a few seconds
  useEffect(() => {
    if (!downloadNote) return;
    const t = setTimeout(() => setDownloadNote(""), 3000);
    return () => clearTimeout(t);
  }, [downloadNote]);

  function showMonth(to: number) {
    setOffset(to);
    setOpen(null);
    setMountedCharts(new Set());
    setExpandedCharts(new Set());
    // Otherwise the other month opens partway down
    window.scrollTo({ top: 0 });
  }

  function toggleChart(id: number) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open === id) {
      setOpen(null);
      setExpandedCharts((current) => {
        const next = new Set(current);
        next.delete(id);
        return reduceMotion ? new Set() : next;
      });
      if (reduceMotion || !expandedCharts.has(id)) {
        setMountedCharts((current) => {
          const next = new Set(current);
          next.delete(id);
          return reduceMotion ? new Set() : next;
        });
      }
      return;
    }

    const wasMounted = mountedCharts.has(id);
    setOpen(id);
    if (reduceMotion) {
      setMountedCharts(new Set([id]));
      setExpandedCharts(new Set([id]));
      return;
    }
    setMountedCharts((current) => {
      const next = new Set(current);
      next.add(id);
      if (open !== null && !expandedCharts.has(open)) next.delete(open);
      return next;
    });
    setExpandedCharts((current) => {
      const next = new Set(current);
      if (open !== null) next.delete(open);
      if (wasMounted) next.add(id);
      return next;
    });
  }

  // A closing chart above the selection can pull it behind the pinned header, or it may be partly behind when tapped.
  // Follow the slide only until the old chart is gone or the person starts scrolling.
  useLayoutEffect(() => {
    const pane = header.current;
    const category = selectedCategory.current;
    if (open === null || !pane || !category) return;
    const pinned = getComputedStyle(pane).position === "sticky";
    const headerBottom = () => pinned ? pane.getBoundingClientRect().bottom : 0;
    const startTop = category.getBoundingClientRect().top;
    // Negative when the category is already partly behind the header
    const startGap = startTop - headerBottom();
    const startTime = performance.now();
    const revealMs = startGap < 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? REVEAL_MS : 0;
    const startY = startTop + window.scrollY;
    // Rapid switches can leave several panels closing above the selected row.
    // Only the toggle will remain once each chart and its padding have collapsed.
    let collapse = 0;
    for (let row = category.previousElementSibling; row; row = row.previousElementSibling) {
      if (!row.querySelector('.cat-accordion[aria-hidden="true"]')) continue;
      const toggle = row.querySelector(".cat-toggle");
      if (toggle) collapse += row.getBoundingClientRect().height - toggle.getBoundingClientRect().height;
    }
    let frame = 0;
    const input = new AbortController();
    function stop() {
      cancelAnimationFrame(frame);
      input.abort();
    }
    const keepVisible = () => {
      const top = category.getBoundingClientRect().top;
      // Track the actual slide independently of scrolling. Spread the correction
      // over the slide so the row decelerates as it reaches the header.
      const lost = startY - (top + window.scrollY);
      const revealLeft = revealMs ? Math.max(0, 1 - (performance.now() - startTime) / revealMs) : 0;
      // A category partly behind the header eases out by time, as there may be no closing chart to follow
      const remaining = startGap < 0 ? revealLeft ** 3 : collapse > startGap ? Math.max(0, 1 - lost / collapse) : 0;
      const overlap = headerBottom() + startGap * remaining - top;
      if (overlap > 0) window.scrollBy({ top: -Math.ceil(overlap), behavior: "instant" });
      if (category.isConnected && (revealLeft > 0 || category.parentElement?.querySelector('.cat-accordion[aria-hidden="true"]'))) {
        frame = requestAnimationFrame(keepVisible);
      } else {
        stop();
      }
    };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, stop, { passive: true, signal: input.signal });
    }
    keepVisible();
    return stop;
  }, [open]);

  // Give a newly mounted panel one paint at its closed height before expanding it.
  useEffect(() => {
    if (open === null || !mountedCharts.has(open) || expandedCharts.has(open)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => {
        setExpandedCharts((current) => new Set(current).add(open));
      });
      return () => cancelAnimationFrame(frame);
    }
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        setExpandedCharts((current) => new Set(current).add(open));
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [open, mountedCharts, expandedCharts]);

  // A close tapped before the slide has started has no transition to end, so closed charts are also removed after a moment
  useEffect(() => {
    if (![...mountedCharts].some((id) => id !== open)) return;
    const onlyOpen = (current: Set<number>) => new Set([...current].filter((id) => id === open));
    const t = setTimeout(() => {
      setMountedCharts(onlyOpen);
      setExpandedCharts(onlyOpen);
    }, 400);
    return () => clearTimeout(t);
  }, [open, mountedCharts]);

  function finishChartClose(id: number, event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "grid-template-rows" || open === id) return;
    setMountedCharts((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    setExpandedCharts((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  return (
    <section className="screen pinned-screen summary-screen">
      <div className="pinned-top" ref={header}>
        <h1>Summary</h1>
        <div className="seg">
          <button className={offset === 0 ? "on" : ""} onClick={() => showMonth(0)}>{monthLabel(monthKey(0), { month: "long" })}</button>
          <button className={offset === -1 ? "on" : ""} onClick={() => showMonth(-1)}>{monthLabel(monthKey(-1), { month: "long" })}</button>
        </div>
        {/* The total stays in view with the month switcher while the categories scroll (Specification step 8) */}
        <div className="total">
          <div className="total-row" ref={totalRow}>
            <div className="amount-col">
              <div className="sub">{offset === 0 ? "Spent so far this month" : `Spent in ${monthLabel(month)}`}</div>
              {/* A placeholder, not $0.00, until the month's figures first arrive */}
              <div className="amount-line">
                {rows ? (
                  <div className="big amt"><HideableAmount hidden={hidden} value={money(total)} symbol={DOLLARS.has(home) ? "$" : home} /></div>
                ) : failed ? (
                  <div className="big"><NoFigure /></div>
                ) : (
                  <SkeletonBar width={125} height={24} className="sk-big" />
                )}
                <EyeButton hidden={hidden} what="spending amount" onToggle={toggleHidden} />
              </div>
            </div>
            {/* Downloads the month shown as a CSV file (Specification 4.5) */}
            <a
              className="csv-button"
              href={`/api/expenses/export?month=${month}`}
              download={`hercules-expenses-${month}.csv`}
              onClick={downloadCsv}
              aria-label={`Download ${monthLabel(month)} expenses as a CSV file`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
              CSV
            </a>
          </div>
          {isCurrent && (
            <div className="dayline">
              <b>Day {day} of {days}</b> · {shortDay(monthKey(0), day)}
            </div>
          )}
          <NotIncluded items={notIncluded} />
        </div>
      </div>
      <div className="columns">
        <div>
          {!rows && !failed && (
            <>
              <SkeletonCategories />
              <SlowNote />
            </>
          )}
          {rows?.map((r) => {
            const budget = isCurrent ? (r.budget ?? null) : null;
            const pace = budget != null && "daily" in r ? r : null;
            const isOpen = pace != null && open === pace.id;
            const chartMounted = pace != null && mountedCharts.has(pace.id);
            const chartExpanded = pace != null && expandedCharts.has(pace.id);
            // This month, a category without a budget points to setting one. A retired category (no longer in the list)
            // and every category in a past month show their name and amount only (Specification 4.1)
            const unbudgeted = isCurrent && budget == null && "id" in r ? categories.find((c) => c.id === r.id) : undefined;
            const body = (
              <>
                <div className="cat-top">
                  <span>
                    {r.category}
                    <span className="n">{r.count}</span>
                  </span>
                  <span className="cat-amt">
                    <strong>{fmt(r.total)}</strong>
                    {budget != null && <span className="of">of {fmt(budget)}</span>}
                    {pace && (
                      <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    )}
                  </span>
                </div>
                {budget != null && meter(r.total, budget, pace != null)}
                {pace && budget != null && <PaceNote total={r.total} budget={budget} day={day} days={days} />}
                {unbudgeted && <BudgetNotSet category={unbudgeted} onSet={() => setEditing(unbudgeted)} />}
              </>
            );
            return pace && budget != null ? (
              <div
                className={chartMounted ? "cat open" : "cat"}
                ref={isOpen ? selectedCategory : null}
                key={pace.id}
                style={chartMounted && !isOpen ? { paddingTop: 0, paddingBottom: 0 } : undefined}
              >
                <button className="cat-toggle" aria-expanded={isOpen} onClick={() => toggleChart(pace.id)}>
                  {body}
                </button>
                {chartMounted && (
                  <div
                    className={chartExpanded ? "cat-accordion open" : "cat-accordion"}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    onTransitionEnd={(event) => finishChartClose(pace.id, event)}
                  >
                    <div className="cat-accordion-inner">
                      <BurnUp
                        row={pace}
                        budget={budget}
                        month={monthKey(0)}
                        day={day}
                        days={days}
                        onDay={onDay(pace.id, pace.category)}
                        // Experiment: category-details
                        action={canExpand ? <ExpandButton category={pace.category} onClick={() => setDetailsId(pace.id)} /> : undefined}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="cat" key={"id" in r ? r.id : r.category}>
                {body}
              </div>
            );
          })}
        </div>
        {spentRows && spentRows.length > 0 && (
          <div>
            {/* Experiment: spend-breakdown. The month as its key clears the selection on a change of month */}
            {breakdownOn ? <SpendBreakdown key={month} cache={cache} month={month} online={online} totalHidden={hidden} /> : <SpendPie rows={spentRows} />}
          </div>
        )}
      </div>
      {failed && <LoadFailed online={online} onRetry={cache.retryFailed} />}
      {rows?.length === 0 && <p className="sub empty">No expenses in {monthLabel(month, { month: "long" })}.</p>}
      {editing && <CategorySheet category={editing} retired={[]} online={online} onClose={() => setEditing(null)} onChanged={onChanged} />}
      {/* Experiment: category-details. Before the day's card, which opens on top of it */}
      {canExpand && detailsRow && detailsRow.budget != null && (
        <CategoryDetails title={`${detailsRow.category} · ${monthLabel(month)}`} covered={openDay != null} onClose={() => setDetailsId(null)}>
          <div className="details-figures">
            <div className="cat-top">
              <span>
                Spent so far <span className="details-count">· {detailsRow.count} {detailsRow.count === 1 ? "expense" : "expenses"}</span>
              </span>
              <span className="cat-amt">
                <strong>{fmt(detailsRow.total)}</strong>
                <span className="of">of {fmt(detailsRow.budget)}</span>
              </span>
            </div>
            {meter(detailsRow.total, detailsRow.budget, true)}
            <PaceNote total={detailsRow.total} budget={detailsRow.budget} day={day} days={days} />
          </div>
          <div className="details-grid">
            <BurnUp large row={detailsRow} budget={detailsRow.budget} month={monthKey(0)} day={day} days={days} onDay={onDay(detailsRow.id, detailsRow.category)} />
          </div>
        </CategoryDetails>
      )}
      {openDay && (
        <DayCard
          category={openDay.category}
          date={openDay.date}
          expenses={(homeExpenses ?? []).filter((e) => e.category_id === openDay.id && e.date === openDay.date)}
          onClose={() => setOpenDay(null)}
        />
      )}
      {downloadNote && (
        <div className="undo-bar" role="status">
          <span>{downloadNote}</span>
        </div>
      )}
    </section>
  );
}
