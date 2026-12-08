"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

const RESET_DELAY_MS = 1500;

/**
 * Clipboard helper for one copy control.
 * - `state` is "copied" or "failed" for 1.5 s after an attempt, else "idle".
 * - `copy(text)` resolves to whether the text reached the clipboard. It can
 *   fail when the Clipboard API is unavailable (for example outside a secure
 *   context) or permission is denied, so callers must tell the user.
 */
export function useCopyToClipboard(): {
  state: CopyState;
  copy: (text: string) => Promise<boolean>;
} {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = useCallback(async (text: string) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setState(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), RESET_DELAY_MS);
    return ok;
  }, []);

  return { state, copy };
}
