import { useSyncExternalStore } from "react";

/** True inside the hidden copy of the report that "Download PDF" opens to take its pictures. */
export function isPdfMode() {
  return typeof window !== "undefined" && window.parent !== window && new URLSearchParams(window.location.search).has("pdf");
}

const noSubscribe = () => () => {};

export function usePdfMode() {
  return useSyncExternalStore(noSubscribe, isPdfMode, () => false);
}
