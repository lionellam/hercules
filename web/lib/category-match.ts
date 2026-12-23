// The person's own category for the name in Claude's reply (Specification Section 4 step 4). Claude is asked for one of the
// listed names, but nothing enforces it, and it can return one in different capitals (Architecture decision 5). Ignoring
// capitals is safe, as no two of a person's categories differ only in capitals. "Other" when none matches
export function matchCategory(returned: string, categories: string[]): string {
  if (categories.includes(returned)) return returned;
  const plain = (name: string) => name.trim().toLowerCase();
  return categories.find((c) => plain(c) === plain(returned)) ?? "Other";
}
