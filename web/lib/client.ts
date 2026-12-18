// Screen-side helpers: calling the app's API, the in-memory cache, the online check and money formatting
import { useCallback, useEffect, useRef, useState } from "react";

export const fmt = (n: number) => n.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  // JSON unless the caller says otherwise; any headers passed in are kept
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401) {
    window.location.href = "/signin";
    throw new Error("Not signed in");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data as T;
}

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

export const expensesUrl = (month: string) => `/api/expenses?month=${month}`;
export const summaryUrl = (month: string) => `/api/summary?month=${month}`;

// Holds API responses in memory only, so they are gone once the app closes or the user signs out
export function useApiCache() {
  const [data, setData] = useState<Record<string, unknown>>({});
  // URLs whose load failed with nothing loaded before to show, so a screen can say so instead of looking empty (Specification 4.17)
  const [failed, setFailed] = useState<Record<string, true>>({});
  // The newest request for each URL still in flight; older responses are ignored so they can't overwrite newer data
  const pending = useRef(new Map<string, object>());

  const load = useCallback((url: string, force = false) => {
    if (!force && pending.current.has(url)) return;
    const request = {};
    pending.current.set(url, request);
    const isNewest = () => pending.current.get(url) === request;
    const clearFailed = () =>
      setFailed((f) => {
        if (!(url in f)) return f;
        const next = { ...f };
        delete next[url];
        return next;
      });
    // Trying again: back to the placeholders meanwhile
    clearFailed();
    api<unknown>(url)
      .then((result) => {
        if (isNewest()) setData((d) => ({ ...d, [url]: result }));
      })
      .catch(() => {
        // Anything already loaded stays on screen: useCached and hasFailed look at the data first
        if (isNewest()) setFailed((f) => ({ ...f, [url]: true }));
      })
      .finally(() => {
        if (isNewest()) pending.current.delete(url);
      });
  }, []);

  // Loads again whatever failed: on Try again, and by itself once the device is back online
  const retryFailed = useCallback(() => {
    for (const url of Object.keys(failed)) load(url);
  }, [failed, load]);
  useEffect(() => {
    window.addEventListener("online", retryFailed);
    return () => window.removeEventListener("online", retryFailed);
  }, [retryFailed]);

  // Goes up with every save, edit or delete in the app, so anything prepared from the data can tell it's out of date
  const [version, setVersion] = useState(0);

  const reloadAll = () => {
    setVersion((v) => v + 1);
    for (const url of new Set([...Object.keys(data), ...Object.keys(failed), ...pending.current.keys()])) load(url, true);
  };

  return { data, failed, load, retryFailed, reloadAll, version };
}
export type ApiCache = ReturnType<typeof useApiCache>;

// Returns the last-loaded response straight away, and fetches a fresh copy each time a screen opens.
// Pass null to skip loading (hooks can't be called conditionally).
export function useCached<T>({ data, load }: ApiCache, url: string | null) {
  useEffect(() => {
    if (url) load(url);
  }, [load, url]);
  return url ? (data[url] as T | undefined) : undefined;
}

// True when a URL's load failed and nothing was loaded before, so there's nothing to show for it
export const hasFailed = ({ data, failed }: ApiCache, url: string) => url in failed && !(url in data);
