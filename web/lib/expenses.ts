import "server-only";
import { z } from "zod";
import { isRealDate, monthRange, shiftDays } from "./dates";
import { query } from "./db";
import type { Category, Expense, SummaryRow } from "./types";

export const DAILY_PARSE_LIMIT = 100;
export const MAX_CATEGORIES = 50;

export const realDate = z.string().refine(isRealDate);

export const expenseInput = z.object({
  amount: z.number().positive().max(10_000_000),
  currency: z.string().regex(/^[A-Z]{3}$/),
  category_id: z.number().int(),
  merchant: z.string().trim().max(200).nullable(),
  date: realDate,
  remarks: z.string().trim().max(1000).nullable(),
  was_edited: z.boolean(),
});

export const categoryInput = z.object({
  name: z.string().trim().min(1).max(50).regex(/^[^\r\n]+$/),
  monthly_budget: z.number().positive().max(10_000_000).nullable(),
});

// "Other" always sorts last; the Log screen falls back to the last category
export function getCategories(userId: string) {
  return query<Category>(
    `SELECT id, name, is_other, monthly_budget FROM categories
     WHERE user_id = $1 AND is_active ORDER BY is_other, sort_order, name`,
    [userId],
  );
}

// Retired categories, for the Categories screen's "Retired" group. "Other" is never retired.
export function getRetiredCategories(userId: string) {
  return query<Category>(
    `SELECT id, name, is_other, monthly_budget FROM categories
     WHERE user_id = $1 AND NOT is_active ORDER BY name`,
    [userId],
  );
}

// SQL condition: the user (parameter $user) has fewer active categories than the limit (parameter $limit)
const underLimit = (user: string, limit: string) =>
  `(SELECT COUNT(*) FROM categories WHERE user_id = ${user}::uuid AND is_active) < ${limit}`;

// Adding a name that matches a retired category (ignoring case) restores it, with the budget given.
// Returns null if the name is taken by an active category or the user has reached the category limit.
export async function createCategory(userId: string, input: z.infer<typeof categoryInput>) {
  const restored = await query<{ id: number }>(
    `UPDATE categories SET is_active = TRUE, monthly_budget = $3::numeric
     WHERE user_id = $1::uuid AND NOT is_active AND lower(name) = lower($2::text) AND ${underLimit("$1", "$4")}
     RETURNING id`,
    [userId, input.name, input.monthly_budget, MAX_CATEGORIES],
  );
  if (restored.length) return { id: restored[0].id, restored: true };
  const rows = await query<{ id: number }>(
    `INSERT INTO categories (user_id, name, is_default, monthly_budget, sort_order)
     SELECT $1::uuid, $2::text, FALSE, $3::numeric,
            COALESCE((SELECT MAX(sort_order) FROM categories WHERE user_id = $1::uuid), 0) + 1
     WHERE NOT EXISTS (SELECT 1 FROM categories WHERE user_id = $1::uuid AND lower(name) = lower($2::text))
       AND ${underLimit("$1", "$4")}
     ON CONFLICT DO NOTHING RETURNING id`,
    [userId, input.name, input.monthly_budget, MAX_CATEGORIES],
  );
  return rows.length ? { id: rows[0].id, restored: false } : null;
}

// Retiring keeps the row, so past expenses keep their category. Returns false for "Other" or if not found.
export async function retireCategory(userId: string, id: number) {
  const rows = await query(
    "UPDATE categories SET is_active = FALSE WHERE id = $1 AND user_id = $2 AND is_active AND NOT is_other RETURNING id",
    [id, userId],
  );
  return rows.length > 0;
}

// Returns false if not found, not retired, or the user has reached the category limit.
export async function restoreCategory(userId: string, id: number) {
  const rows = await query(
    `UPDATE categories SET is_active = TRUE
     WHERE id = $2 AND user_id = $1::uuid AND NOT is_active AND ${underLimit("$1", "$3")}
     RETURNING id`,
    [userId, id, MAX_CATEGORIES],
  );
  return rows.length > 0;
}

// "Other" keeps its name because the parser falls back to it by name; its budget can still change.
// Returns false if the category isn't found or the new name is taken (ignoring case).
export async function updateCategory(userId: string, id: number, input: z.infer<typeof categoryInput>) {
  const rows = await query(
    `UPDATE categories c SET name = CASE WHEN c.is_other THEN c.name ELSE $3::text END, monthly_budget = $4::numeric
     WHERE c.id = $1 AND c.user_id = $2 AND c.is_active
       AND (c.is_other OR NOT EXISTS (
         SELECT 1 FROM categories o WHERE o.user_id = $2 AND lower(o.name) = lower($3::text) AND o.id <> $1
       ))
     RETURNING c.id`,
    [id, userId, input.name, input.monthly_budget],
  );
  return rows.length > 0;
}

async function ownsCategory(userId: string, categoryId: number) {
  const rows = await query("SELECT 1 FROM categories WHERE id = $1 AND user_id = $2 AND is_active", [
    categoryId,
    userId,
  ]);
  return rows.length > 0;
}

// Experiment: known-merchants. Intelligent Merchant Selection (Architecture decision 40): merchants on this month's and last month's expenses (`month`
// and the calendar month before it), counting names that differ only in capitals or spaces as one and keeping the
// spelling used most; at most the 50 used most across both months
export const MAX_KNOWN_MERCHANTS = 50;
export async function monthMerchants(userId: string, month: string) {
  const [start] = monthRange(shiftDays(`${month}-01`, -1).slice(0, 7));
  const [, end] = monthRange(month);
  const rows = await query<{ name: string }>(
    `SELECT mode() WITHIN GROUP (ORDER BY regexp_replace(btrim(merchant), '\\s+', ' ', 'g')) AS name
     FROM expenses
     WHERE user_id = $1 AND deleted_at IS NULL AND date >= $2 AND date < $3 AND btrim(COALESCE(merchant, '')) <> ''
     GROUP BY lower(regexp_replace(btrim(merchant), '\\s+', ' ', 'g'))
     ORDER BY COUNT(*) DESC, name
     LIMIT $4`,
    [userId, start, end, MAX_KNOWN_MERCHANTS],
  );
  return rows.map((r) => r.name);
}

// Experiment: parse-without-ai. Each merchant on the person's expenses with the category used most for it (in a tie, the
// one used most recently), counting names that differ only in capitals or spaces as one. The merchants used most come first,
// then the latest used (Architecture decision 74)
export function savedMerchants(userId: string) {
  return query<{ name: string; category: string }>(
    `SELECT name, category FROM (
     SELECT DISTINCT ON (key) name, category, total, latest, newest
     FROM (
       SELECT lower(regexp_replace(btrim(e.merchant), '\\s+', ' ', 'g')) AS key,
              mode() WITHIN GROUP (ORDER BY regexp_replace(btrim(e.merchant), '\\s+', ' ', 'g')) AS name,
              c.name AS category, COUNT(*) AS uses, MAX(e.date) AS latest, MAX(e.id) AS newest,
              SUM(COUNT(*)) OVER (PARTITION BY lower(regexp_replace(btrim(e.merchant), '\\s+', ' ', 'g'))) AS total
       FROM expenses e JOIN categories c ON c.id = e.category_id
       WHERE e.user_id = $1 AND e.deleted_at IS NULL AND btrim(COALESCE(e.merchant, '')) <> ''
       GROUP BY 1, c.name
     ) used
     ORDER BY key, uses DESC, latest DESC, newest DESC
     ) merchants
     ORDER BY total DESC, latest DESC, newest DESC`,
    [userId],
  );
}

export function listExpenses(userId: string, month: string) {
  const [start, end] = monthRange(month);
  return query<Expense>(
    `SELECT e.id, e.raw_input, e.amount, e.currency, e.category_id, c.name AS category,
            e.merchant, e.date, e.remarks, e.was_edited
     FROM expenses e JOIN categories c ON c.id = e.category_id
     WHERE e.user_id = $1 AND e.deleted_at IS NULL AND e.date >= $2 AND e.date < $3
     ORDER BY e.date DESC, e.created_at DESC`,
    [userId, start, end],
  );
}

// Everything the CSV download needs, oldest first (Specification 4.5)
export function exportExpenses(userId: string, month: string) {
  const [start, end] = monthRange(month);
  return query<Omit<Expense, "id" | "category_id"> & { logged_at: string }>(
    `SELECT e.date, c.name AS category, e.merchant, e.amount, e.currency, e.remarks, e.raw_input, e.was_edited,
            to_char(e.created_at AT TIME ZONE 'Asia/Singapore', 'YYYY-MM-DD HH24:MI') AS logged_at
     FROM expenses e JOIN categories c ON c.id = e.category_id
     WHERE e.user_id = $1 AND e.deleted_at IS NULL AND e.date >= $2 AND e.date < $3
     ORDER BY e.date, e.created_at, e.id`,
    [userId, start, end],
  );
}

export function monthSummary(userId: string, month: string) {
  const [start, end] = monthRange(month);
  // Budgets aren't included: Summary only compares against budgets for the current month, which it works out on the device
  return query<SummaryRow>(
    // One row per category and currency, so the screen can count the default currency only (Specification 4.6)
    `SELECT c.name AS category, e.currency, SUM(e.amount)::numeric(12,2) AS total, COUNT(*)::int AS count
     FROM expenses e JOIN categories c ON c.id = e.category_id
     WHERE e.user_id = $1 AND e.deleted_at IS NULL AND e.date >= $2 AND e.date < $3
     GROUP BY c.name, e.currency ORDER BY total DESC`,
    [userId, start, end],
  );
}

export async function createExpense(userId: string, rawInput: string, input: z.infer<typeof expenseInput>) {
  if (!(await ownsCategory(userId, input.category_id))) return null;
  const rows = await query<{ id: number }>(
    `INSERT INTO expenses (user_id, raw_input, amount, currency, category_id, merchant, date, remarks, was_edited)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [userId, rawInput, input.amount, input.currency, input.category_id, input.merchant || null, input.date, input.remarks || null, input.was_edited],
  );
  return rows[0].id;
}

// The category must be one of the user's active categories, or the expense's own category even if retired.
export async function updateExpense(userId: string, id: number, input: z.infer<typeof expenseInput>) {
  const rows = await query(
    `UPDATE expenses SET amount = $3, currency = $4, category_id = $5, merchant = $6, date = $7, remarks = $8,
            was_edited = was_edited OR $9, updated_at = now()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       AND EXISTS (SELECT 1 FROM categories c
                   WHERE c.id = $5 AND c.user_id = $2 AND (c.is_active OR c.id = expenses.category_id))
     RETURNING id`,
    [id, userId, input.amount, input.currency, input.category_id, input.merchant || null, input.date, input.remarks || null, input.was_edited],
  );
  return rows.length > 0;
}

export async function softDeleteExpense(userId: string, id: number) {
  const rows = await query(
    "UPDATE expenses SET deleted_at = now() WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL RETURNING id",
    [id, userId],
  );
  return rows.length > 0;
}

// Undo for a delete: brings back the user's own deleted expense.
export async function restoreExpense(userId: string, id: number) {
  const rows = await query(
    "UPDATE expenses SET deleted_at = NULL WHERE id = $1 AND user_id = $2 AND deleted_at IS NOT NULL RETURNING id",
    [id, userId],
  );
  return rows.length > 0;
}

// Records the attempt and returns false once the user has hit today's limit (rolling 24 hours).
export async function claimParse(userId: string) {
  const rows = await query<{ n: number }>(
    "SELECT COUNT(*)::int AS n FROM parse_events WHERE user_id = $1 AND created_at > now() - interval '24 hours'",
    [userId],
  );
  if (rows[0].n >= DAILY_PARSE_LIMIT) return false;
  await query("INSERT INTO parse_events (user_id) VALUES ($1)", [userId]);
  return true;
}
