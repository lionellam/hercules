// Made-up expenses and categories for the tests
import type { Category, Expense } from "@/lib/types";

export const category = (id: number, name: string, monthly_budget: number | null): Category => ({ id, name, is_other: false, monthly_budget });

let nextId = 1;
export const expense = (c: Category, amount: number, date: string, more: Partial<Expense> = {}): Expense => ({
  id: nextId++,
  raw_input: "[TEST]",
  amount,
  currency: "SGD",
  category_id: c.id,
  category: c.name,
  merchant: null,
  date,
  remarks: null,
  was_edited: false,
  ...more,
});
