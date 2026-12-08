export type JsonResult =
  | { ok: true; data: string }
  | { ok: false; error: string };

/**
 * Parse JSON safely and return the parsed value, or a friendly error
 * with position information when available.
 */
export function parseJsonSafely(
  input: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Empty input" };
  try {
    return { ok: true, value: JSON.parse(trimmed) };
  } catch (e) {
    return { ok: false, error: friendlyJsonError(e) };
  }
}

/** Validate JSON and return a success or error message. */
export function validateJson(input: string): JsonResult {
  const result = parseJsonSafely(input);
  if (result.ok) return { ok: true, data: "Valid JSON" };
  return { ok: false, error: result.error };
}

/** Pretty-print JSON with the given indent (default 2 spaces). */
export function formatJson(input: string, indent = 2): JsonResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  const result = parseJsonSafely(trimmed);
  if (!result.ok) return result;
  return { ok: true, data: JSON.stringify(result.value, null, indent) };
}

/** Minify JSON by removing all unnecessary whitespace. */
export function minifyJson(input: string): JsonResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  const result = parseJsonSafely(trimmed);
  if (!result.ok) return result;
  return { ok: true, data: JSON.stringify(result.value) };
}

/**
 * Character offset in `input` of the location named in a message produced
 * by `friendlyJsonError`, or null when the message carries no location.
 * Used to move the caret to the fault.
 *
 * The parse functions trim the input first, so engine positions count from
 * the first non-whitespace character; the leading whitespace is added back.
 */
export function jsonErrorOffset(input: string, error: string): number | null {
  const lead = input.length - input.trimStart().length;
  const text = input.slice(lead);

  const lineCol = error.match(/at line (\d+), column (\d+)/);
  if (lineCol) {
    const line = Number(lineCol[1]);
    const column = Number(lineCol[2]);
    let lineStart = 0;
    for (let current = 1; current < line; current++) {
      const next = text.indexOf("\n", lineStart);
      if (next === -1) return null;
      lineStart = next + 1;
    }
    return Math.min(lead + lineStart + column - 1, input.length);
  }

  const position = error.match(/at position (\d+)/);
  if (position) return Math.min(lead + Number(position[1]), input.length);

  return null;
}

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Extract a user-friendly message from a JSON parse error.
 * Engines report the location differently ("at position N", "at line L
 * column C", or both); the location is stated once, line and column first.
 */
export function friendlyJsonError(e: unknown): string {
  if (!(e instanceof SyntaxError)) return "Invalid JSON";
  const msg = e.message;
  const detail = cleanMessage(msg);
  const suffix = detail ? `: ${detail}` : "";

  // Firefox, and V8 since Node 20 / Chrome 114: "... line 3 column 5"
  const lineColMatch = msg.match(/line (\d+) column (\d+)/);
  if (lineColMatch) {
    return `Invalid JSON at line ${lineColMatch[1]}, column ${lineColMatch[2]}${suffix}`;
  }

  // Older V8: "... at position 42"
  const posMatch = msg.match(/at position (\d+)/);
  if (posMatch) {
    return `Invalid JSON at position ${posMatch[1]}${suffix}`;
  }

  return `Invalid JSON${suffix}`;
}

/** Strip the engine-specific prefix and location from the error message. */
function cleanMessage(msg: string): string {
  return msg
    .replace(/^JSON\.parse:\s*/, "")
    .replace(/^JSON Parse error:\s*/, "")
    .replace(/\s+(in JSON )?at position \d+.*$/, "")
    .replace(/\s+at line \d+ column \d+.*$/, "")
    .replace(/^Unexpected/, "unexpected")
    .replace(/^Expected/, "expected");
}
