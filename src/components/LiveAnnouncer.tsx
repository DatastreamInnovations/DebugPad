"use client";

import { useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ */
/*  Page-wide polite announcements for screen readers                  */
/* ------------------------------------------------------------------ */

type Announcement = { id: number; text: string };

let current: Announcement = { id: 0, text: "" };
const listeners = new Set<() => void>();

/**
 * Announce a short message to screen reader users without moving focus.
 * Use it for the outcome of an action that has no other text on the page,
 * such as "Copied to clipboard".
 */
export function announce(text: string) {
  // A new id re-mounts the text node, so repeating a message is announced again.
  current = { id: current.id + 1, text };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => current;

/** Rendered once in the root layout. Visually hidden, always in the DOM. */
export function LiveAnnouncer() {
  const { id, text } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <div role="status" className="sr-only" data-live-announcer>
      {text && <span key={id}>{text}</span>}
    </div>
  );
}
