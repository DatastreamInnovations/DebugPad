"use client";

import { useSyncExternalStore } from "react";

/*
 * Current Unix time in whole seconds, as an external store. The server
 * snapshot is null, so the statically exported HTML contains no time and
 * hydration cannot mismatch.
 */
let clockSeconds: number | null = null;

function readClock(): number {
  return Math.floor(Date.now() / 1000);
}

function subscribeClock(onChange: () => void): () => void {
  clockSeconds = readClock();
  const id = setInterval(() => {
    const next = readClock();
    if (next !== clockSeconds) {
      clockSeconds = next;
      onChange();
    }
  }, 200);
  return () => {
    clearInterval(id);
    // Do not serve an old time to the next mount.
    clockSeconds = null;
  };
}

/** Current Unix time in whole seconds; null during server rendering. */
export function useNowSeconds(): number | null {
  return useSyncExternalStore(
    subscribeClock,
    () => clockSeconds,
    () => null,
  );
}
