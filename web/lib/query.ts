"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Search and filters live in the web address, so a filtered page can be shared. */
const listeners = new Set<() => void>();
export const queryChanged = () => listeners.forEach((notify) => notify());

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("popstate", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("popstate", notify);
  };
}

export function useQuery() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function setQuery(params: URLSearchParams) {
  const search = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (search && `?${search}`));
  queryChanged();
}
