import {
  describeError,
  formatLossless,
  minifyLossless,
  validateLossless,
  type EngineResult,
} from "./engine";

export type JsonResult =
  | { ok: true; data: string }
  /** `offset` is the character position of the fault in the input, when known. */
  | { ok: false; error: string; offset?: number };

/**
 * Pasted and uploaded text often starts with a byte-order mark or ends with
 * a non-breaking space. JSON's grammar allows only space, tab, LF and CR
 * around a value, but rejecting a document for an invisible character at
 * its edge helps nobody. Each such character in the leading and trailing
 * whitespace becomes a space: same length, so error offsets, lines and
 * columns still point into the user's text. Whitespace inside the document
 * is not touched.
 */
function normaliseEdges(input: string): string {
  const toSpaces = (run: string) => run.replace(/[^ \t\n\r]/g, " ");
  return input.replace(/^\s+/, toSpaces).replace(/\s+$/, toSpaces);
}

/**
 * Parse JSON safely and return the parsed value, or a friendly error
 * with position information.
 */
export function parseJsonSafely(
  input: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  if (!input.trim()) return { ok: false, error: "Empty input" };
  const source = normaliseEdges(input);
  const error = validateLossless(source);
  if (error) return { ok: false, error: describeError(error) };
  return { ok: true, value: JSON.parse(source) };
}

/** Validate JSON and return a success or error message. */
export function validateJson(input: string): JsonResult {
  if (!input.trim()) return { ok: false, error: "Empty input" };
  const error = validateLossless(normaliseEdges(input));
  if (error) return { ok: false, error: describeError(error), offset: error.offset };
  return { ok: true, data: "Valid JSON" };
}

/**
 * Pretty-print JSON with the given indent (default 2 spaces).
 * Only whitespace changes: see ./engine.
 */
export function formatJson(input: string, indent = 2): JsonResult {
  if (!input.trim()) return { ok: true, data: "" };
  return toResult(formatLossless(normaliseEdges(input), indent));
}

/** Minify JSON by removing all unnecessary whitespace. */
export function minifyJson(input: string): JsonResult {
  if (!input.trim()) return { ok: true, data: "" };
  return toResult(minifyLossless(normaliseEdges(input)));
}

function toResult(result: EngineResult): JsonResult {
  return result.ok
    ? result
    : { ok: false, error: describeError(result.error), offset: result.error.offset };
}
