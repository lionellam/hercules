"use client";

// Daily Budget Alerts (Specification 4.14, Architecture decision 54), an experimental feature: after a change made in the app,
// a toast at the top of the screen when a category reaches 75% of today's budget, goes over it, or goes over its monthly budget.
// It carries the category's bar from Today by category; tapping it goes to that row on the Log screen, which flashes briefly.
// Since 1.17.1 it shows after every save into a category that's nearing or over, not once a day.
// Rendered once by the app shell; with the switch off it draws nothing.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { expensesUrl, type ApiCache } from "@/lib/client";
import { alertFor, type Alert } from "@/lib/budget-alerts";
import { daysInMonth, localToday } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { useHomeCurrency, useMoney } from "./currency";
import { useExperiment } from "./experiments";
import { emptyRow, TodayBar, WarnMark } from "./screens/log";

export const BUDGET_ALERTS_ID = "budget-alerts";
const SHOW_FOR = 5000;
// The bar and ring fill just after the toast has slid in (.25s, alert-in in globals.css), Architecture decision 56
const FILL_AFTER = 400;
// 1.17.0 kept the alerts shown today on the device under this key; no longer used, so it's removed when the feature runs
const OLD_SHOWN_KEY = "hercules-budget-alerts";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scrolls the Log screen to a category's row under Today by category, just below the top band, and flashes it
function goToRow(name: string) {
  let tries = 0;
  const find = () => {
    const row = [...document.querySelectorAll<HTMLElement>(".cat")].find((el) => el.querySelector(".cat-top > span")?.firstChild?.textContent === name);
    if (!row) {
      if (++tries < 60) requestAnimationFrame(find); // the Log screen may still be drawing after switching tabs
      return;
    }
    const band = document.querySelector(".pinned-top")?.getBoundingClientRect().height ?? 0;
    window.scrollTo({ top: row.getBoundingClientRect().top + window.scrollY - band - 12, behavior: reduceMotion() ? "auto" : "smooth" });
    row.setAttribute("tabindex", "-1");
    row.focus({ preventScroll: true });
    row.classList.remove("budget-alert-flash");
    void row.offsetWidth; // restart the flash if it was already running
    row.classList.add("budget-alert-flash");
    row.addEventListener("animationend", () => row.classList.remove("budget-alert-flash"), { once: true });
  };
  requestAnimationFrame(find);
}

export function BudgetAlerts({ cache, categories, onLog }: { cache: ApiCache; categories: Category[]; onLog: () => void }) {
  const on = useExperiment(BUDGET_ALERTS_ID);
  const home = useHomeCurrency();
  const today = localToday();
  const list = cache.data[expensesUrl(today.slice(0, 7))] as Expense[] | undefined;
  // The last list that arrived, and the app's change count when it did: a new list counts only after a save, edit or delete in the app
  const last = useRef<{ list?: Expense[]; version: number }>({ version: cache.version });
  // Each alert gets a new number, so one that replaces another still slides in
  const [alert, setAlert] = useState<(Alert & { n: number }) | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!on) return;
    try {
      localStorage.removeItem(OLD_SHOWN_KEY);
    } catch {
      // Storage can be unavailable; nothing to remove then
    }
  }, [on]);

  useEffect(() => {
    const prev = last.current;
    if (list === prev.list) return;
    last.current = { list, version: cache.version };
    // A list fetched only because a screen opened, with no change made in the app since the last one, says nothing
    if (!on || !list || !prev.list || prev.version === cache.version) return;
    const inHome = (rows: Expense[]) => rows.filter((e) => e.currency === home);
    const found = alertFor(inHome(prev.list), inHome(list), categories, today, daysInMonth(today.slice(0, 7)));
    if (!found) return;
    setLeaving(false);
    setAlert((a) => ({ ...found, n: (a?.n ?? 0) + 1 }));
  }, [on, list, cache.version, categories, home, today]);

  // Stays about five seconds, then slides away
  useEffect(() => {
    if (!alert) return;
    const t = setTimeout(() => setLeaving(true), SHOW_FOR);
    return () => clearTimeout(t);
  }, [alert]);

  const close = () => setLeaving(true);
  const go = () => {
    const name = alert?.row.category;
    setAlert(null);
    onLog();
    if (name) goToRow(name);
  };

  // Swiping up closes it
  const startY = useRef<number | null>(null);

  if (!on) return null;
  return (
    <div className="budget-alert-region" role="status" aria-live="polite">
      {alert && (
        <div
          key={alert.n}
          className={`budget-alert${leaving ? " leaving" : ""}`}
          onAnimationEnd={() => leaving && setAlert(null)}
          onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
          onTouchMove={(e) => {
            if (startY.current != null && e.touches[0].clientY - startY.current < -30) {
              startY.current = null;
              close();
            }
          }}
        >
          <button className="budget-alert-go" onClick={go}>
            <AlertBody alert={alert} />
          </button>
          <button className="budget-alert-close" aria-label="Close" onClick={close}>×</button>
        </div>
      )}
    </div>
  );
}

function AlertBody({ alert: { level, row, before, monthSpent, budget } }: { alert: Alert }) {
  const money = useMoney();
  const allowance = row.allowance ?? 0;
  // Before the save; a category's first expense of the day starts from an empty bar (1.18.1)
  const start = before ?? emptyRow(row);
  const [title, detail] =
    level === 1
      ? [`${row.category} is nearing today's budget`, `${money(row.total)} of ${money(allowance)} · ${money(allowance - row.total)} left`]
      : level === 2
        ? [`${row.category} is over today's budget`, `${money(row.total)} of ${money(allowance)} · ${money(row.total - allowance)} over`]
        : [`${row.category} is over this month's budget`, `${money(monthSpent)} of ${money(budget)} this month · ${money(monthSpent - budget)} over`];
  return (
    <>
      {level === 1 ? <Ring share={allowance ? Math.min(row.total / allowance, 1) : 0} from={start.state === "ok" && start.allowance ? Math.min(start.total / start.allowance, 1) : undefined} /> : <span className={`budget-alert-mark ${level === 3 ? "over" : "warn"}`}><WarnMark /></span>}
      <span className="budget-alert-text">
        <span className="t">{title}</span>
        <span className="d">{detail}</span>
        <TodayBar row={row} from={start} delay={FILL_AFTER} />
      </span>
    </>
  );
}

// How much of today's budget is used, as a ring. With `from`, it fills from there with the bar (Architecture decision 56)
function Ring({ share, from }: { share: number; from?: number }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  const arc = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    const el = arc.current;
    if (!el || from == null || from >= share || reduceMotion()) return;
    el.setAttribute("stroke-dasharray", `${c * from} ${c}`);
    void el.getBoundingClientRect();
    setTimeout(() => {
      el.classList.add("grow");
      el.setAttribute("stroke-dasharray", `${c * share} ${c}`);
    }, FILL_AFTER);
  }, [share, from, c]);
  return (
    <svg className="budget-alert-ring" viewBox="0 0 22 22" aria-hidden="true">
      <circle className="bg" cx="11" cy="11" r={r} fill="none" strokeWidth="3" />
      <circle ref={arc} cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 11 11)" />
    </svg>
  );
}
