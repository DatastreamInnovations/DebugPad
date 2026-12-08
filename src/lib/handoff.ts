import type { ContentKind } from "@/lib/tools/registry";

/**
 * Hand a piece of text from one page to a tool page.
 *
 * It travels through sessionStorage: it stays in this tab, is gone when the
 * tab closes, and is deleted as soon as the tool has read it. It is never
 * put in the URL, where it would end up in history, logs and shared links.
 */
export interface Handoff {
  /** Slug of the tool the text is meant for. */
  tool: string;
  kind: ContentKind;
  text: string;
}

const KEY = "debugpad:handoff";

/** Store text for a tool. Returns false if the browser refused (e.g. too large). */
export function writeHandoff(handoff: Handoff): boolean {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(handoff));
    return true;
  } catch {
    return false;
  }
}

/** Read and delete the pending handoff if it is addressed to `tool`. */
export function takeHandoff(tool: string): Handoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const handoff = JSON.parse(raw) as Partial<Handoff>;
    if (handoff.tool !== tool) return null;
    sessionStorage.removeItem(KEY);
    return typeof handoff.text === "string" && typeof handoff.kind === "string"
      ? (handoff as Handoff)
      : null;
  } catch {
    return null;
  }
}
