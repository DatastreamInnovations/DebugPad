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

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Extract a user-friendly message from a JSON parse error.
 * Most engines include "at position N" or "at line L column C" —
 * we normalise those into a consistent format.
 */
function friendlyJsonError(e: unknown): string {
  if (!(e instanceof SyntaxError)) return "Invalid JSON";
  const msg = e.message;

  // V8 / Node / Chrome: "... at position 42"
  const posMatch = msg.match(/at position (\d+)/);
  if (posMatch) {
    return `Invalid JSON at position ${posMatch[1]}: ${cleanMessage(msg)}`;
  }

  // Firefox: "... at line 3 column 5"
  const lineColMatch = msg.match(/at line (\d+) column (\d+)/);
  if (lineColMatch) {
    return `Invalid JSON at line ${lineColMatch[1]}, column ${lineColMatch[2]}: ${cleanMessage(msg)}`;
  }

  return `Invalid JSON: ${cleanMessage(msg)}`;
}

/** Strip the engine-specific prefix from the error message. */
function cleanMessage(msg: string): string {
  return msg
    .replace(/^JSON\.parse:\s*/, "")
    .replace(/^Unexpected/, "unexpected")
    .replace(/^Expected/, "expected");
}