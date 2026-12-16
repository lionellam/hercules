"use client";

// An expense in a list, and the sheet for editing or deleting it (used by Log and History)
import { useContext, useState } from "react";
import { api, fmt } from "@/lib/client";
import { dayMonth } from "@/lib/dates";
import type { Category, Expense } from "@/lib/types";
import { ConfirmSheet, UndoContext, useEscape, useLeave } from "./confirm";
import { useHomeCurrency, useMoney } from "./currency";
import ReviewCard, { type Fields } from "./review-card";

// Wraps each occurrence of the search words in <mark>, ignoring capitals
function Highlight({ text, words }: { text: string; words?: string[] }) {
  if (!words?.length) return <>{text}</>;
  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}

export function ExpenseRow({ e, onClick, highlight }: { e: Expense; onClick?: () => void; highlight?: string[] }) {
  const home = useHomeCurrency();
  return (
    <button className="item" onClick={onClick}>
      <div>
        <div className="m"><Highlight text={e.merchant || e.raw_input} words={highlight} /></div>
        <div className="c">
          <Highlight text={e.category} words={highlight} />
          {e.was_edited && <span className="edited">edited</span>}
        </div>
      </div>
      <div className="a">
        {/* Amounts in the default currency show the number alone (Specification 4.6) */}
        {e.currency !== home && `${e.currency} `}
        <Highlight text={fmt(e.amount)} words={highlight} />
      </div>
    </button>
  );
}

export function EditSheet({ expense, categories, online, onClose, onChanged }: { expense: Expense; categories: Category[]; online: boolean; onClose: () => void; onChanged: () => void }) {
  // An expense in a retired category can keep it; no other expense is offered a retired category
  const options =
    categories.length > 0 && !categories.some((c) => c.id === expense.category_id)
      ? [...categories, { id: expense.category_id, name: `${expense.category} (retired)` }]
      : categories;

  // Every way of closing slides the sheet away first (Specification 4.2)
  const [leaving, leave] = useLeave();
  const close = () => leave(onClose);

  async function save(fields: Fields, edited: boolean) {
    await api(`/api/expenses/${expense.id}`, { method: "PATCH", body: JSON.stringify({ ...fields, was_edited: edited }) });
    leave(() => {
      onClose();
      onChanged();
    });
  }

  const showUndo = useContext(UndoContext);
  const home = useHomeCurrency();
  const money = useMoney();
  const [dirty, setDirty] = useState(false);
  const [asking, setAsking] = useState<"delete" | "discard" | null>(null);
  const requestClose = () => (dirty ? setAsking("discard") : close());
  // Escape does what tapping outside does; while a confirmation shows, Escape is the confirmation's
  useEscape(requestClose, !asking && !leaving);

  async function remove() {
    await api(`/api/expenses/${expense.id}`, { method: "DELETE" });
    leave(() => {
      onClose();
      onChanged();
      showUndo("Expense deleted", async () => {
        await api(`/api/expenses/${expense.id}/restore`, { method: "POST" });
        onChanged();
      });
    });
  }

  return (
    <div className={`sheet-backdrop${leaving ? " leaving" : ""}`} onClick={requestClose}>
      <div className="sheet" onClick={(ev) => ev.stopPropagation()}>
        <ReviewCard
          title="Edit expense"
          rawInput={expense.raw_input}
          initial={expense}
          categories={options}
          onSave={save}
          onCancel={requestClose}
          cancelLabel="Cancel"
          onDelete={() => setAsking("delete")}
          disabled={!online}
          onDirtyChange={setDirty}
        />
      </div>
      {asking === "delete" && (
        <ConfirmSheet
          title="Delete this expense?"
          body="It will be removed from History and Summary."
          detail={
            <div className="confirm-ref">
              <div>
                <div>{expense.merchant || expense.raw_input}</div>
                <div className="c">
                  {expense.category} · {dayMonth(expense.date)}
                </div>
              </div>
              {/* Another currency shows its code, so a US dollar amount isn't read as the default's "$" (Specification 4.2) */}
              <b>{expense.currency === home ? money(expense.amount) : `${expense.currency} ${fmt(expense.amount)}`}</b>
            </div>
          }
          confirmLabel="Delete expense"
          onConfirm={remove}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking === "discard" && (
        <ConfirmSheet
          title="Discard changes?"
          body="Your changes to this expense won't be saved."
          confirmLabel="Discard changes"
          cancelLabel="Keep editing"
          onConfirm={close}
          onCancel={() => setAsking(null)}
        />
      )}
    </div>
  );
}
