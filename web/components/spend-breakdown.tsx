"use client";

// Experiment: spend-breakdown. Interactive Spending Breakdown (Specification 4.22, Architecture decision 68): Summary's Share
// of spend as a doughnut and a list that can be tapped. Used only while its switch is on
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { expensesUrl, fmt, hasFailed, useCached, type ApiCache } from "@/lib/client";
import { dayLabel, daysInMonth, localToday, monthKey, monthLabel } from "@/lib/dates";
import { cents, paceRows } from "@/lib/pace";
import { breakdown, REST_KEY, ringPath, sliceStats, type BreakdownSlice } from "@/lib/spend-breakdown";
import { sharePercent } from "@/lib/spend-share";
import type { Expense } from "@/lib/types";
import { useHomeCurrency, useMoney } from "./currency";
import { LoadFailed } from "./load-failed";
import { SkeletonBar } from "./loading";

// The pie chart's colours in turn; "Everything else", and past six inside it, greys
const colour = (s: BreakdownSlice, i: number) =>
  s.group ? "var(--pie-rest)" : i < 6 ? `var(--pie-${i + 1})` : `color-mix(in srgb, var(--text) ${i % 2 ? 26 : 48}%, var(--bg))`;

export default function SpendBreakdown({ cache, month, online }: { cache: ApiCache; month: string; online: boolean }) {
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
  const focusNext = useRef<"first" | "rest" | null>(null);
  const centre = useRef<HTMLDivElement>(null);
  const [spoken, setSpoken] = useState("");

  const expenses = (all ?? []).filter((e) => e.currency === home);
  const model = breakdown(paceRows(expenses, [], daysInMonth(month)));
  const inside = exploring && model.inside.length > 0;
  const slices = inside ? model.inside : model.slices;
  const total = inside ? model.insideTotal : model.total;
  const current = slices.find((s) => s.key === selected);
  const name = monthLabel(month, { month: "long" });
  const lastDay = month === monthKey(0) ? Number(localToday().slice(8)) : daysInMonth(month);

  function select(key: string) {
    setTouched(true);
    setSelected((s) => (s === key ? null : key));
  }
  function explore() {
    setTouched(true);
    setExploring(true);
    setSelected(null);
    focusNext.current = "first";
  }
  function allSpending() {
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
    if (touched && centre.current) setSpoken([...centre.current.children].map((c) => (c as HTMLElement).innerText.replace(/\n/g, ", ")).join(", "));
  }, [touched, selected, inside]);

  if (all && !slices.length) return null;

  const share = (s: BreakdownSlice) => sharePercent(s.total, total);
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((sum, p) => sum + p.total, 0) / total);

  function details(slice: BreakdownSlice) {
    const stats = sliceStats(expenses, slice.ids, lastDay);
    return (
      <div className="ib-panel">
        {slice.group && (
          <button type="button" className="btn btn-ghost btn-wide" onClick={explore}>Explore constituent categories</button>
        )}
        <h3>
          {slice.name} <span>· {name}{inside ? " · in Everything else" : ""}</span>
        </h3>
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
                    onClick={() => select(s.key)}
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
                    <div className="c-amt">{money(total)}</div>
                  </>
                )}
              </div>
            </div>
            <ul aria-label="Categories">
              {slices.map((s, i) => (
                <li key={s.key}>
                  <button
                    type="button"
                    className="leg"
                    ref={s.group ? restEntry : inside && i === 0 ? firstEntry : undefined}
                    aria-pressed={s === current}
                    aria-label={`${s.name}, ${money(s.total)}, ${share(s)} of ${inside ? "Everything else" : name}${s.group ? `, ${s.ids.length} categories` : ""}`}
                    onClick={() => select(s.key)}
                  >
                    <span className="swatch" style={{ background: colour(s, i) }} />
                    <span className="txt">
                      <span className="name">{s.name}{s.group && ` (${s.ids.length})`}</span>
                      <span className="amt">{amount(s.total)}</span>
                    </span>
                    <span className="pct">{share(s)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {inside && (
              <div className="ib-backrow">
                <button type="button" className="btn btn-ghost ib-back" onClick={allSpending}>← All spending</button>
              </div>
            )}
            {/* Slides open when first shown; choosing another swaps what's inside. Keyed by level, so each opens afresh */}
            {current && (
              <div className="ib-open" key={inside ? "inside" : "month"}>
                <div>{details(current)}</div>
              </div>
            )}
          </>
        )}
        <p className="visually-hidden" role="status">{spoken}</p>
      </div>
    </>
  );
}
