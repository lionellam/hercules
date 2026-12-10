"use client";

// Daily Budget Alerts (Specification 4.14, Architecture decision 54), an experimental feature: after a change made in the app,
// a toast at the top of the screen when a category reaches 75% of today's budget, goes over it, or goes over its monthly budget.
// It carries the category's bar from Today by category; tapping it goes to that row on the Log screen, which flashes briefly.
// Rendered once by the app shell; with the switch off it draws nothing and keeps no record.
import { useEffect, useRef, useState } from "react";
import { expensesUrl, type ApiCache } from "@/lib/client";
import { alertFor, type Alert } from "@/lib/budget-alerts";
import { daysInMonth, localToday } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { useHomeCurrency, useMoney } from "./currency";
import { useExperiment } from "./experiments";
import { TodayBar, WarnMark } from "./screens/log";

export const BUDGET_ALERTS_ID = "budget-alerts";
const SHOWN_KEY = "hercules-budget-alerts"; // the alerts already shown today, by category, on this device
const SHOW_FOR = 5000;

// The highest alert already shown today for each category, so each is shown at most once a day
function readShown(today: string): Record<string, number> {
  try {
    const saved = JSON.parse(localStorage.getItem(SHOWN_KEY) ?? "{}");
    return saved?.date === today && saved.shown && typeof saved.shown === "object" ? saved.shown : {};
  } catch {
    return {};
  }
}
function recordShown(today: string, id: number, level: number) {
  try {
    localStorage.setItem(SHOWN_KEY, JSON.stringify({ date: today, shown: { ...readShown(today), [id]: level } }));
  } catch {
    // Storage can be unavailable; the alert may then be shown again
  }
}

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
  const [alert, setAlert] = useState<Alert | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prev = last.current;
    if (list === prev.list) return;
    last.current = { list, version: cache.version };
    // A list fetched only because a screen opened, with no change made in the app since the last one, says nothing
    if (!on || !list || !prev.list || prev.version === cache.version) return;
    const inHome = (rows: Expense[]) => rows.filter((e) => e.currency === home);
    const found = alertFor(inHome(prev.list), inHome(list), categories, today, daysInMonth(today.slice(0, 7)), readShown(today));
    if (!found) return;
    recordShown(today, found.row.id, found.level);
    setLeaving(false);
    setAlert(found);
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

function AlertBody({ alert: { level, row, monthSpent, budget } }: { alert: Alert }) {
  const money = useMoney();
  const allowance = row.allowance ?? 0;
  const [title, detail] =
    level === 1
      ? [`${row.category} is nearing today's budget`, `${money(row.total)} of ${money(allowance)} · ${money(allowance - row.total)} left`]
      : level === 2
        ? [`${row.category} is over today's budget`, `${money(row.total)} of ${money(allowance)} · ${money(row.total - allowance)} over`]
        : [`${row.category} is over this month's budget`, `${money(monthSpent)} of ${money(budget)} this month · ${money(monthSpent - budget)} over`];
  return (
    <>
      {level === 1 ? <Ring share={allowance ? Math.min(row.total / allowance, 1) : 0} /> : <span className={`budget-alert-mark ${level === 3 ? "over" : "warn"}`}><WarnMark /></span>}
      <span className="budget-alert-text">
        <span className="t">{title}</span>
        <span className="d">{detail}</span>
        <TodayBar row={row} />
      </span>
    </>
  );
}

// How much of today's budget is used, as a ring
function Ring({ share }: { share: number }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <svg className="budget-alert-ring" viewBox="0 0 22 22" aria-hidden="true">
      <circle className="bg" cx="11" cy="11" r={r} fill="none" strokeWidth="3" />
      <circle cx="11" cy="11" r={r} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 11 11)" />
    </svg>
  );
}
