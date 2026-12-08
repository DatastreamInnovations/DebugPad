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
 * Parse JSON safely and return the parsed value, or a friendly error
 * with position information.
 */
export function parseJsonSafely(
  input: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  if (!input.trim()) return { ok: false, error: "Empty input" };
  const error = validateLossless(input);
  if (error) return { ok: false, error: describeError(error) };
  return { ok: true, value: JSON.parse(input) };
}

/** Validate JSON and return a success or error message. */
export function validateJson(input: string): JsonResult {
  if (!input.trim()) return { ok: false, error: "Empty input" };
  const error = validateLossless(input);
  if (error) return { ok: false, error: describeError(error), offset: error.offset };
  return { ok: true, data: "Valid JSON" };
}

/**
 * Pretty-print JSON with the given indent (default 2 spaces).
 * Only whitespace changes: see ./engine.
 */
export function formatJson(input: string, indent = 2): JsonResult {
  if (!input.trim()) return { ok: true, data: "" };
  return toResult(formatLossless(input, indent));
}

/** Minify JSON by removing all unnecessary whitespace. */
export function minifyJson(input: string): JsonResult {
  if (!input.trim()) return { ok: true, data: "" };
  return toResult(minifyLossless(input));
}

function toResult(result: EngineResult): JsonResult {
  return result.ok
    ? result
    : { ok: false, error: describeError(result.error), offset: result.error.offset };
}
