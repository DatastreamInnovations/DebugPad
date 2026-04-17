"use client";

import { useState, useCallback } from "react";

/**
 * Returns `[copiedKey, copy]`.
 * - `copiedKey` is the label of the most recently copied item (or `null`).
 * - `copy(text, key)` writes `text` to the clipboard and sets `copiedKey`
 *   to `key` for 1.5 s.
 */
export function useCopyToClipboard(): [
  string | null,
  (text: string, key: string) => Promise<void>,
] {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard API unavailable (e.g. non-secure context)
    }
  }, []);

  return [copiedKey, copy];
}