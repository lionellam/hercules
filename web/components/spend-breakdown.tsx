"use client";

// Experiment: spend-breakdown. Interactive Spending Breakdown (Specification 4.22, Architecture decision 68): Summary's Share
// of spend as a doughnut and a list that opens as an accordion. Used only while its switch is on
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { expensesUrl, fmt, hasFailed, useCached, type ApiCache } from "@/lib/client";
import { dayLabel, daysInMonth, localToday, monthKey, monthLabel } from "@/lib/dates";
import { cents, paceRows } from "@/lib/pace";
import { breakdown, REST_KEY, ringPath, sliceStats, type BreakdownSlice } from "@/lib/spend-breakdown";
import { sharePercent } from "@/lib/spend-share";
import { DOLLARS } from "@/lib/currencies";
import { HideableAmount } from "./amount-visibility";
import type { Expense } from "@/lib/types";
import { useHomeCurrency, useMoney } from "./currency";
import { LoadFailed } from "./load-failed";
import { SkeletonBar } from "./loading";

// The pie chart's colours in turn; "Everything else", and past six inside it, greys
const colour = (s: BreakdownSlice, i: number) =>
  s.group ? "var(--pie-rest)" : i < 6 ? `var(--pie-${i + 1})` : `color-mix(in srgb, var(--text) ${i % 2 ? 26 : 48}%, var(--bg))`;

// How long an entry takes to open; matches --chart-slide, which Summary's categories use
const SLIDE_MS = 340;

// Keeps the opening entry in view while entries slide: never under Summary's pinned heading, even when one above it is
// shutting, and then, if its details run off the bottom, moved up to show them. Stops once the person scrolls or taps.
// Modelled on Summary's categories, and kept apart from their code
function follow(row: HTMLElement) {
  const pane = row.closest(".summary-screen")?.querySelector<HTMLElement>(".pinned-top");
  const pinned = !!pane && getComputedStyle(pane).position === "sticky";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerBottom = () => (pinned ? pane!.getBoundingClientRect().bottom : 0);
  const startTop = row.getBoundingClientRect().top;
  const startGap = startTop - headerBottom();
  const startY = startTop + window.scrollY;
  const startTime = performance.now();
  // What the entries shutting above this one will give up
  let collapse = 0;
  for (let above = row.previousElementSibling; above; above = above.previousElementSibling) {
    const drawer = above.querySelector<HTMLElement>('.ib-drawer[aria-hidden="true"]');
    if (drawer) collapse += drawer.getBoundingClientRect().height;
  }
  let frame = 0;
  const input = new AbortController();
  function stop() {
    cancelAnimationFrame(frame);
    input.abort();
  }
  const keep = () => {
    const top = row.getBoundingClientRect().top;
    const lost = startY - (top + window.scrollY);
    const left = still ? 0 : Math.max(0, 1 - (performance.now() - startTime) / SLIDE_MS);
    // Spread the correction over the slide, so the entry slows to a stop at the heading
    const remaining = startGap < 0 ? left ** 3 : collapse > startGap ? Math.max(0, 1 - lost / collapse) : 0;
    const overlap = headerBottom() + startGap * remaining - top;
    if (overlap > 0) window.scrollBy({ top: -Math.ceil(overlap), behavior: "instant" });
    if (left > 0) {
      frame = requestAnimationFrame(keep);
      return;
    }
    stop();
    // The tab bar covers the bottom of the screen where it sits there
    const tabs = document.querySelector(".tabs")?.getBoundingClientRect();
    const bottom = tabs && tabs.top > window.innerHeight / 2 ? tabs.top : window.innerHeight;
    const box = row.getBoundingClientRect();
    const up = Math.min(box.bottom - bottom + 8, box.top - headerBottom() - 6);
    if (up > 0) window.scrollBy({ top: up, behavior: still ? "instant" : "smooth" });
  };
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, stop, { passive: true, signal: input.signal });
  }
  // After the first frame, so the slide has been set going
  frame = requestAnimationFrame(keep);
  return stop;
}

// totalHidden: the month's total is hidden at the top of Summary, so the chart's centre hides it too (Specification 4.23)
export default function SpendBreakdown({ cache, month, online, totalHidden }: { cache: ApiCache; month: string; online: boolean; totalHidden: boolean }) {
  const format = useMoney();
  // With its sign in the chart's centre and in words read out; rows show the number alone, as the app's lists do
  const money = (c: number) => format(c / 100);
  const amount = (c: number) => fmt(c / 100);
  const home = useHomeCurrency();
  // This month's list is the one Summary already holds; last month's is loaded when shown
  const url = expensesUrl(month);
  const all = useCached<Expense[]>(cache, url);
  const [selected, setSelected] = useState<string | null>(null);
  const [exploring, setExploring] = useState(false);
  // Read out only after the person has done something, not as the screen opens
  const [touched, setTouched] = useState(false);
  const firstEntry = useRef<HTMLButtonElement>(null);
  const restEntry = useRef<HTMLButtonElement>(null);
  const openEntry = useRef<HTMLLIElement>(null);
  const ids = useId();
  const focusNext = useRef<"first" | "rest" | null>(null);
  const centre = useRef<HTMLDivElement>(null);
  const [spoken, setSpoken] = useState("");
  // Words read out before the eye was tapped may hold the total, so they're cleared with it
  const [wasHidden, setWasHidden] = useState(totalHidden);
  if (wasHidden !== totalHidden) {
    setWasHidden(totalHidden);
    setSpoken("");
  }

  const expenses = (all ?? []).filter((e) => e.currency === home);
  const model = breakdown(paceRows(expenses, [], daysInMonth(month)));
  const inside = exploring && model.inside.length > 0;
  const slices = inside ? model.inside : model.slices;
  const total = inside ? model.insideTotal : model.total;
  const current = slices.find((s) => s.key === selected);
  const name = monthLabel(month, { month: "long" });
  const lastDay = month === monthKey(0) ? Number(localToday().slice(8)) : daysInMonth(month);

  // A tap on a slice leaves the page where it is, so the chart stays in view; a tap on an entry brings the entry into view
  const stay = useRef(false);
  function select(key: string, fromSlice = false) {
    stay.current = fromSlice;
    setTouched(true);
    setSelected((s) => (s === key ? null : key));
  }
  function explore() {
    stay.current = false;
    setTouched(true);
    setExploring(true);
    setSelected(null);
    focusNext.current = "first";
  }
  function allSpending() {
    stay.current = false;
    setTouched(true);
    setExploring(false);
    setSelected(REST_KEY);
    focusNext.current = "rest";
  }

  // Escape clears the selection, then goes back. Not while a card is open over Summary, which takes Escape itself
  const escape = useRef<() => void>(() => {});
  useEffect(() => {
    escape.current = () => (current ? select(current.key) : allSpending());
  });
  const escapable = !!current || inside;
  useEffect(() => {
    if (!escapable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector(".sheet-backdrop, .confirm-backdrop")) return;
      e.preventDefault();
      escape.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [escapable]);

  useEffect(() => {
    const to = focusNext.current === "first" ? firstEntry.current : focusNext.current === "rest" ? restEntry.current : null;
    focusNext.current = null;
    to?.focus({ preventScroll: true });
  }, [inside]);

  // Only after a tap or key press, not as a month's figures arrive
  useEffect(() => {
    if (openEntry.current && !stay.current) return follow(openEntry.current);
  }, [selected, inside]);

  // The amount in the middle is drawn smaller until it fits
  useLayoutEffect(() => {
    const box = centre.current;
    const amount = box?.querySelector<HTMLElement>(".c-amt");
    if (!box || !amount) return;
    const fit = () => {
      let size = 20;
      amount.style.fontSize = "";
      while (amount.scrollWidth > box.clientWidth && size > 11) amount.style.fontSize = `${--size}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  });

  // The centre's words, for screen readers
  useEffect(() => {
    if (touched && centre.current) setSpoken([...centre.current.children].map((c) => (c as HTMLElement).dataset.spoken ?? (c as HTMLElement).innerText.replace(/\n/g, ", ")).join(", "));
  }, [touched, selected, inside]);

  if (all && !slices.length) return null;

  const share = (s: BreakdownSlice) => sharePercent(s.total, total);
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((sum, p) => sum + p.total, 0) / total);

  function details(slice: BreakdownSlice) {
    const stats = sliceStats(expenses, slice.ids, lastDay);
    return (
      <div className="ib-panel">
        {slice.group && (
          <button type="button" className="btn btn-ghost btn-wide ib-explore" onClick={explore}>Explore constituent categories</button>
        )}
        <dl className="ib-stats">
          <div><dt>Expenses</dt><dd>{stats.count}</dd></div>
          <div><dt>Average</dt><dd>{amount(stats.average)}</dd></div>
          <div><dt>Largest</dt><dd>{amount(stats.largest)}</dd></div>
          <div><dt>Days with spending</dt><dd>{stats.days} of {lastDay}</dd></div>
        </dl>
        <p className="recent-h ib-top-h">LARGEST EXPENSES</p>
        <ol className="log-category-items ib-top">
          {stats.top.map((e) => (
            <li key={e.id}>
              <div className="row">
                <span className="what">{e.merchant || e.raw_input}</span>
                <strong>{amount(cents(e.amount))}</strong>
              </div>
              <div className="meta">
                {dayLabel(e.date)} · {sharePercent(cents(e.amount), stats.total)} of {slice.group ? `this group · ${e.category}` : "category"}
              </div>
              {/* The app's own bar, so each theme draws it its way */}
              <div className="track" aria-hidden="true"><div className="fill" style={{ width: `${(cents(e.amount) / stats.total) * 100}%` }} /></div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <>
      <p className="recent-h">{inside ? "EVERYTHING ELSE" : "SHARE OF SPEND"}</p>
      <div className="pie ib">
        {!all ? (
          hasFailed(cache, url) ? (
            <LoadFailed online={online} onRetry={cache.retryFailed} />
          ) : (
            <div className="ib-chart">
              <SkeletonBar width="100%" height={220} />
              <span className="visually-hidden" role="status">Loading</span>
            </div>
          )
        ) : (
          <>
            {inside && <p className="ib-note">Percentages here are of Everything else, not the whole month.</p>}
            <div className="ib-chart">
              <svg viewBox="0 0 100 100" aria-hidden="true" className={current ? "has-sel" : undefined}>
                {slices.map((s, i) => (
                  <path
                    key={s.key}
                    className={s === current ? "slice on" : "slice"}
                    style={{ fill: colour(s, i) }}
                    fillRule="evenodd"
                    // The chosen slice reaches further out; its angle stays the same
                    d={ringPath(starts[i], starts[i] + s.total / total, s === current ? 49.5 : 45.5, 31)}
                    onClick={() => select(s.key, true)}
                  >
                    <title>{`${s.name}: ${money(s.total)} (${share(s)})`}</title>
                  </path>
                ))}
              </svg>
              <div className="ib-centre" ref={centre}>
                {current ? (
                  <>
                    <div className="c-name">{current.name}</div>
                    <div className="c-amt">{money(current.total)}</div>
                    <div className="c-sub">
                      {inside ? (
                        <>{share(current)} of Everything else<br />{sharePercent(current.total, model.total)} of {name}</>
                      ) : (
                        <>{share(current)} of {name}{current.group && <><br />{current.ids.length} categories</>}</>
                      )}
                    </div>
                  </>
                ) : inside ? (
                  <>
                    <div className="c-name">Everything else</div>
                    <div className="c-amt">{money(total)}</div>
                    <div className="c-sub">{slices.length} categories<br />{sharePercent(total, model.total)} of {name}</div>
                  </>
                ) : (
                  <>
                    <div className="c-sub">Total in {name}</div>
                    <div className="c-amt" data-spoken={totalHidden ? "Amount hidden" : undefined}>
                      <HideableAmount hidden={totalHidden} value={money(total)} symbol={DOLLARS.has(home) ? "$" : home} />
                    </div>
                  </>
                )}
              </div>
            </div>
            {/* Keyed by level, so going in or back shows the other list at once, with nothing sliding */}
            <ul aria-label="Categories" key={inside ? "inside" : "month"}>
              {slices.map((s, i) => (
                // Open, it takes a category's classes, so each theme shades it as it does an open category
                <li key={s.key} ref={s === current ? openEntry : undefined} className={s === current ? "cat open" : undefined}>
                  <button
                    type="button"
                    className="leg"
                    ref={s.group ? restEntry : inside && i === 0 ? firstEntry : undefined}
                    aria-expanded={s === current}
                    aria-controls={`${ids}-${s.key}`}
                    aria-label={`${s.name}, ${money(s.total)}, ${share(s)} of ${inside ? "Everything else" : name}${s.group ? `, ${s.ids.length} categories` : ""}`}
                    onClick={() => select(s.key)}
                  >
                    <span className="swatch" style={{ background: colour(s, i) }} />
                    <span className="txt">
                      <span className="name">{s.name}{s.group && ` (${s.ids.length})`}</span>
                      <span className="amt">{amount(s.total)}</span>
                    </span>
                    <span className="pct">{share(s)}</span>
                    <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {/* Kept while shut, so it can slide either way; inert, so nothing in it is read or reached */}
                  <div className="ib-drawer" id={`${ids}-${s.key}`} aria-hidden={s !== current} inert={s !== current}>
                    <div>{details(s)}</div>
                  </div>
                </li>
              ))}
            </ul>
            {inside && (
              <div className="ib-backrow">
                <button type="button" className="btn btn-ghost ib-back" onClick={allSpending}>← All spending</button>
              </div>
            )}
          </>
        )}
        <p className="visually-hidden" role="status">{spoken}</p>
      </div>
    </>
  );
}
