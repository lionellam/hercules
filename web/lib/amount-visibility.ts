// Hiding the two headline totals (Specification 4.23, Architecture decision 71): where each choice is saved on the device,
// and how what's saved is read. Only "hidden" or "shown" is ever saved, never an amount

export const SPENDING_KEY = "hercules-hide-spending";
export const BUDGET_KEY = "hercules-hide-budget";
export type AmountKey = typeof SPENDING_KEY | typeof BUDGET_KEY;

// Stand-ins for a saved value: before storage has been read, and when reading it fails
export const NOT_READ = "not-read";
export const UNREADABLE = "unreadable";

// Shown only when nothing is saved (null) or the saved word is "shown"; anything else hides
export const isHidden = (saved: string | null) => saved !== null && saved !== "shown";

// The same six dots whatever the amount, after its currency
export const maskedAmount = (symbol: string) => `${symbol} ••••••`;

// An amount with every digit as 0: as wide as the amount itself (the digits are all one width), for laying out the row
export const zeroed = (amount: string) => amount.replace(/\d/g, "0");
