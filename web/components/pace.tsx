"use client";

// The pace note under each budgeted bar, and the burn-up chart that opens on tap (Specification Section 4.1)
import { useLayoutEffect, useRef, useState } from "react";
import { fmt } from "@/lib/client";
import { shortDay } from "@/lib/dates";
import { cents, expectedBy, isOverPace, paceOf, type PaceRow } from "@/lib/pace";
import { useMoney } from "./currency";

function AlertIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path d="M8 4v5" stroke="var(--bg)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="11.8" r="1.1" fill="var(--bg)" />
    </svg>
  );
}

// The words for each pace rule (lib/pace.ts, paceOf)
export function PaceNote({ total, budget, day, days }: { total: number; budget: number; day: number; days: number }) {
  const money = useMoney();
  const left = budget - total;
  const leftText = day < days ? `${money(left)} left, about ${money(left / (days - day))}/day` : `${money(left)} left today`;
  const pace = paceOf(total, budget, day, days);
  if (pace === "over-budget") {
    return (
      <p className="pace bad">
        <AlertIcon />
        <b>Over budget by {money(total - budget)}</b>
      </p>
    );
  }
  if (pace === "used") return <p className="pace"><span><b>Budget used</b> · {money(0)} left</span></p>;
  const diff = total - expectedBy(budget, day, days);
  if (pace === "on") return <p className="pace"><span><b>On pace</b> · {leftText}</span></p>;
  // Over pace: an amber mark and amber bold words; the amount left stays grey
  if (pace === "over") {
    return (
      <p className="pace warn">
        <AlertIcon />
        <span>
          <b>{money(diff)} over pace</b> · {leftText}
        </span>
      </p>
    );
  }
  return (
    <p className="pace">
      <span>
        <b>{money(-diff)} under pace</b> · {leftText}
      </span>
    </p>
  );
}

// Running total against the budget spread evenly over the month.
// Experiment: category-details. `large` is the chart and figures in the large card (components/category-details.tsx): the chart is
// drawn at the size it has there, and Daily figures always shows. `action` is a button on the Daily figures line. Without
// them, this renders as on Summary
export function BurnUp({ row, budget, month, day, days, onDay, large = false, action }: { row: PaceRow; budget: number; month: string; day: number; days: number; onDay: (day: number) => void; large?: boolean; action?: React.ReactNode }) {
  const money = useMoney();
  const [hover, setHover] = useState<number | null>(null);
  const [dailyOpen, setDailyOpen] = useState(false);
  // The day just tapped lights up for a moment
  const [tapped, setTapped] = useState<number | null>(null);
  // Experiment: category-details. In the large card the drawing is as big as its box, so its labels aren't scaled up with it
  const chart = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const box = chart.current;
    if (!large || !box) return;
    // Also reports the first size, before the first paint
    const observer = new ResizeObserver(() => {
      if (box.clientWidth && box.clientHeight) setSize({ w: box.clientWidth, h: box.clientHeight });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [large]);
  // Label size, and how much wider that makes the labels than at the usual size
  const fs = large ? 12.5 : 10.5, wider = fs / 10.5;
  // Runs to the edges of the open category, with small margins and no y-axis, so the plot uses most of the width
  const W = large && size ? size.w : 359, H = large && size ? size.h : 200, m = { l: 6, r: 6, t: 20, b: 24 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const cum = row.daily.reduce<number[]>((acc, v, i) => [...acc, (i ? acc[i - 1] : 0) + v], []).map((v) => v / 100);
  const spent = cum[day];
  const over = cents(row.total) > cents(budget);
  const top = Math.max(budget, row.total) * 1.12;
  const x = (d: number) => m.l + (d / days) * pw;
  const y = (v: number) => m.t + ph - (v / top) * ph;
  const ink = over ? "var(--bad)" : isOverPace(row.total, budget, day, days) ? "var(--warn)" : "var(--bar)";
  let step = `M${x(0)} ${y(0)}`;
  for (let d = 1; d <= day; d++) step += ` L${x(d)} ${y(cum[d - 1])} L${x(d)} ${y(cum[d])}`;
  const whole = (n: number) => fmt(n).replace(/\.00$/, "");
  // Labels move so they stay clear of each other and of the lines (Specification 4.1)
  const amount = money(spent);
  const amountFitsRight = x(day) + 9 + amount.length * 6.6 * wider <= W - 2;
  const budgetText = `Budget ${whole(budget)}`;
  const lateMonth = x(day) > x(days) - (budgetText.length * 6 * wider + 10) - 60;
  const budgetLabelLeft = lateMonth && spent >= 0.8 * budget;
  const todayAnchor = x(day) < m.l + 18 ? "start" : x(day) > W - m.r - 18 ? "end" : "middle";
  const label = `${row.category}: ${money(spent)} spent by day ${day} of ${days}, ${money(expectedBy(budget, day, days))} expected by today against a ${money(budget)} monthly budget.`;

  function pick(clientX: number, el: Element) {
    const r = el.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    setHover(Math.max(1, Math.min(day, Math.round(((px - m.l) / pw) * days))));
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const from = hover ?? day;
    setHover(Math.max(1, Math.min(day, from + (e.key === "ArrowRight" ? 1 : -1))));
  }

  const hv = hover == null ? null : { spent: cum[hover], expected: expectedBy(budget, hover, days) };
  const hoverDiff = hv ? hv.spent - hv.expected : 0;
  const spendDays = row.daily.map((v, d) => (v && d <= day ? d : 0)).filter(Boolean);
  // Experiment: category-details. The large card lays the table out as a grid, which in some browsers loses its meaning to
  // screen readers unless the roles are given. Summary's table has none
  const role = (name: string) => (large ? name : undefined);
  // The large card's columns have fixed proportions (app/globals.css). With a figure of 10,000.00 or more, they follow the
  // length of each column's longest figure instead, and a long heading may wrap
  const longest = [row.daily.map((v) => v / 100), cum, spendDays.map((d) => expectedBy(budget, d, days))]
    .map((column) => Math.max(...column.map((v) => fmt(v).length)));
  const columns = large && Math.max(...longest) >= 9
    ? ({ "--daily-columns": [10, ...longest].map((n) => `minmax(0, ${n + 1}fr)`).join(" ") } as React.CSSProperties)
    : undefined;
  const figures = spendDays.length ? (
      <table role={role("table")} style={columns}>
        <caption>
          <span className="day-tap">Tap</span><span className="day-select">Select</span>{" "}
          a row to see that day’s expenses.
        </caption>
        <thead role={role("rowgroup")}>
          <tr role={role("row")}>{["Day", "Spent", "Running total", "Expected"].map((h) => <th key={h} role={role("columnheader")}>{h}</th>)}</tr>
        </thead>
        <tbody role={role("rowgroup")}>
          {spendDays.map((d) => (
            // The whole row opens the day's card (Architecture decision 64); the button is for keyboards and screen readers
            <tr
              key={d}
              role={role("row")}
              className={d === tapped ? "tapped" : undefined}
              onClick={() => { setTapped(d); onDay(d); }}
              onAnimationEnd={() => setTapped(null)}
            >
              <td role={role("cell")}>
                <button type="button" className="day-open" aria-haspopup="dialog">{shortDay(month, d)}</button>
              </td>
              <td role={role("cell")}>{fmt(row.daily[d] / 100)}</td>
              <td role={role("cell")}>{fmt(cum[d])}</td>
              <td role={role("cell")}>{fmt(expectedBy(budget, d, days))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    ) : (
      <p>Nothing spent yet this month.</p>
    );
  const toggle = (
    <button
      className="daily-toggle"
      type="button"
      aria-expanded={dailyOpen}
      aria-controls={`daily-figures-${row.id}`}
      onClick={() => setDailyOpen((open) => !open)}
    >
      <span className={`daily-caret${dailyOpen ? " open" : ""}`} aria-hidden="true" />
      Daily figures
    </button>
  );

  return (
    <>
      <div className={large ? "chart details-chart" : "chart"} ref={chart}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={label}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
          onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={onKey}
        >
          <line x1={m.l} x2={x(days)} y1={y(0)} y2={y(0)} stroke="var(--muted)" strokeOpacity=".5" />
          <line x1={m.l} x2={x(days)} y1={y(budget)} y2={y(budget)} stroke="var(--muted)" strokeOpacity=".35" />
          <text x={budgetLabelLeft ? x(0) : x(days)} y={y(budget) - 5} textAnchor={budgetLabelLeft ? "start" : "end"} fontSize={fs} fill="var(--muted)">
            {budgetText}
          </text>
          <line x1={x(0)} y1={y(0)} x2={x(days)} y2={y(budget)} stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1={x(day)} x2={x(day)} y1={m.t - 4} y2={y(0)} stroke="var(--muted)" strokeOpacity=".7" />
          <text x={x(day)} y={m.t - 7} textAnchor={todayAnchor} fontSize={fs} fill="var(--muted)">Today</text>
          <path d={`${step} L${x(day)} ${y(0)} Z`} fill={ink} fillOpacity=".09" />
          <path d={step} fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          {[1, 10, 20, days].map((d) => (
            <text key={d} x={d === 1 ? x(1) - 4 : x(d)} y={y(0) + 16} textAnchor={d === 1 ? "start" : d === days ? "end" : "middle"} fontSize={fs} fill="var(--muted)">
              {d === 1 ? shortDay(month, 1).replace(/^\w+,?\s*/, "") : d}
            </text>
          ))}
          {hover != null && hv && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={y(0)} stroke="var(--text)" strokeOpacity=".55" />
              <circle cx={x(hover)} cy={y(hv.expected)} r="4" fill="var(--muted)" stroke="var(--soft)" strokeWidth="2" />
              <circle cx={x(hover)} cy={y(hv.spent)} r="4" fill={ink} stroke="var(--soft)" strokeWidth="2" />
            </>
          )}
          <circle cx={x(day)} cy={y(spent)} r="4.5" fill={ink} stroke="var(--soft)" strokeWidth="2" />
          <text
            x={x(day) + (amountFitsRight ? 9 : -9)}
            y={y(spent) + (y(spent) < m.t + 12 ? 12 : -7)}
            textAnchor={amountFitsRight ? "start" : "end"}
            fontSize={large ? 13.5 : 11.5}
            fontWeight="600"
            fill="var(--text)"
          >
            {amount}
          </text>
        </svg>
        {hover != null && hv && (
          // Sits in the empty side of the plot so it doesn't cover the lines it describes
          <div className="tip" style={x(hover) > W / 2 ? { top: 22, left: "6%" } : { bottom: 34, right: "8%" }}>
            <div className="tip-day">{shortDay(month, hover)}</div>
            <div><span className="tip-k">Spent </span><b>{money(hv.spent)}</b></div>
            <div><span className="tip-k">Expected </span><b>{money(hv.expected)}</b></div>
            <div className="tip-k">
              {Math.abs(hoverDiff) <= 0.05 * budget ? "On pace" : `${money(Math.abs(hoverDiff))} ${hoverDiff > 0 ? "over" : "under"} pace`}
            </div>
          </div>
        )}
      </div>
      {/* Experiment: category-details */}
      {large ? (
        <div className="daily details-daily">
          <h3>Daily figures</h3>
          <div className="details-scroll">{figures}</div>
        </div>
      ) : (
        <div className="daily">
          {/* Experiment: category-details. The Expand button shares the toggle's line */}
          {action ? (
            <div className="daily-row">
              {toggle}
              {action}
            </div>
          ) : (
            toggle
          )}
          <div
            id={`daily-figures-${row.id}`}
            className={`daily-panel${dailyOpen ? " open" : ""}`}
            aria-hidden={!dailyOpen}
            inert={!dailyOpen}
          >
            <div className="daily-panel-inner">
              {figures}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
