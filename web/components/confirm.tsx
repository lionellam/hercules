"use client";

// The app's own confirmation sheet and "… · Undo" bar (Specification Section 4.2)
import { createContext, useCallback, useEffect, useRef, useState } from "react";

type ShowUndo = (message: string, undo: () => Promise<void>) => void;
export const UndoContext = createContext<ShowUndo>(() => {});

// One "… · Undo" bar at a time, above the tab bar, for about five seconds
export function useUndoBar() {
  const [bar, setBar] = useState<{ message: string; undo?: () => Promise<void> } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((message: string, undo?: () => Promise<void>, ms = 5000) => {
    clearTimeout(timer.current);
    setBar({ message, undo });
    timer.current = setTimeout(() => setBar(null), ms);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const showUndo = useCallback<ShowUndo>((message, undo) => show(message, undo), [show]);
  const element = bar && (
    <div className="undo-bar" role="status">
      <span>{bar.message}</span>
      {bar.undo && (
        <button
          onClick={() => {
            const undo = bar.undo!;
            setBar(null);
            undo().catch(() => show("Couldn't undo. Please try again.", undefined, 3000));
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
  return { showUndo, element };
}

// Sheets slide (or fade) away before they're removed (Specification 4.2). `leave(then)` starts the closing
// movement and runs `then` once it has finished; `leaving` adds the "leaving" class that plays it.
export const LEAVE_MS = 200;
export function useLeave() {
  const [leaving, setLeaving] = useState(false);
  const leave = useCallback((then: () => void) => {
    setLeaving(true);
    setTimeout(() => {
      then();
      setLeaving(false);
    }, LEAVE_MS);
  }, []);
  return [leaving, leave] as const;
}

// Escape does what tapping outside does, on the card or confirmation on top (Specification 4.2, 1.21.0). Each card turns it off
// while its confirmation shows or while it slides away (`enabled`), so one press acts on one layer only. A press that something
// else has already handled (an open picker, History's search) is left alone
export function useEscape(handler: () => void, enabled = true) {
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}

// The app's own confirmation, used instead of the browser's prompt (which some browsers switch off).
// Confirming runs onConfirm, then the sheet slides away and onCancel removes it
export function ConfirmSheet({ title, body, detail, confirmLabel, cancelLabel = "Cancel", danger = true, onConfirm, onCancel }: {
  title: string;
  body?: React.ReactNode;
  detail?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [leaving, leave] = useLeave();
  // Escape is Cancel (or Keep editing), as tapping outside is; not while it's busy
  useEscape(() => leave(onCancel), !busy && !leaving);
  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      leave(onCancel);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <div className={`confirm-backdrop${leaving ? " leaving" : ""}`} onClick={(ev) => { ev.stopPropagation(); if (!busy) leave(onCancel); }}>
      <div className="confirm-sheet" role="alertdialog" aria-modal="true" aria-label={title} onClick={(ev) => ev.stopPropagation()}>
        <h2>{title}</h2>
        {body && <div className="confirm-body">{body}</div>}
        {detail}
        {error && <p className="error">{error}</p>}
        <div className="confirm-actions">
          <button className={`btn ${danger ? "btn-red" : "btn-primary"}`} disabled={busy} onClick={confirm}>{busy ? "Please wait…" : confirmLabel}</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => leave(onCancel)}>{cancelLabel}</button>
        </div>
      </div>
    </div>
  );
}
