// How Summary's Share of spend groups categories and words percentages (Specification 4.16), used by the pie chart
// and by the doughnut that replaces it with Interactive Spending Breakdown on (Specification 4.22)

export const MAX_SLICES = 6;

// Takes rows sorted largest first; beyond six, the smallest are grouped as "Everything else" so each slice stays readable
export function groupRows<T>(rows: T[]) {
  const shown = rows.length > MAX_SLICES ? rows.slice(0, MAX_SLICES - 1) : rows;
  return { shown, rest: rows.slice(shown.length) };
}

export function sharePercent(value: number, total: number) {
  const p = (value / total) * 100;
  if (p < 1) return "<1%";
  return p > 99 && p < 100 ? ">99%" : `${Math.round(p)}%`;
}
