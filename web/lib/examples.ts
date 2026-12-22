// The Log box's example text: the next one each time the app is opened (Specification Section 4 step 1, Architecture decision 66)
export const EXAMPLES: readonly string[] = [
  "e.g. Lunch at LJS for $4.50 yesterday",
  "e.g. Kopi at Ya Kun 1.80",
  "e.g. Grab home 14.20 last night",
  "e.g. NTUC groceries $52.35",
  "e.g. Dinner 86 with parents at Jumbo",
  "e.g. Pad thai in Bangkok 120 baht",
  "e.g. SP bill $98.60 on 3 Dec",
  "e.g. Movie tickets $27 last Friday",
  "e.g. Panadol at Guardian 8.90",
  "e.g. Netflix 19.98 monthly",
  "e.g. Birthday present for Mum $60",
  "e.g. Coffee USD 5.50 at the airport",
];

// The position to show, given the one saved from last time. Starts at the first if nothing sensible is saved
export function nextExample(saved: string | null): number {
  const last = saved === null || saved === "" ? NaN : Number(saved);
  return Number.isInteger(last) && last >= 0 ? (last + 1) % EXAMPLES.length : 0;
}
