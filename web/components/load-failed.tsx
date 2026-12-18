"use client";

// Shown in place of a screen's list when its expenses (or categories) couldn't be loaded and there are none to show yet (Specification 4.17),
// so a failed load never looks like a day or month with no expenses. Laid out as History's "No search results"
export function LoadFailed({ what = "expenses", online, onRetry }: { what?: "expenses" | "categories"; online: boolean; onRetry: () => void }) {
  return (
    <div className="no-results load-failed" role="status">
      <b>Couldn&apos;t load your {what}</b>
      {online ? (
        <>
          <span>The ones you&apos;ve saved are safe. Check your connection and try again.</span>
          <button className="btn btn-ghost" onClick={onRetry}>Try again</button>
        </>
      ) : (
        // Loaded again by itself once back online (useApiCache)
        <span>You&apos;re offline. They&apos;ll show here once you&apos;re back online.</span>
      )}
    </div>
  );
}

// In place of a total that isn't known
export function NoFigure() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="visually-hidden">Not available</span>
    </>
  );
}
