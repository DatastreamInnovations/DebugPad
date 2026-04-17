import { JSONPath } from "jsonpath-plus";
import type { FormatResult, QueryResult } from "./types";

export function validateJson(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Empty input" };
  try {
    JSON.parse(trimmed);
    return { ok: true, data: "Valid JSON" };
  } catch (e) {
    return { ok: false, error: friendlyJsonError(e) };
  }
}

export function formatJson(input: string, indent = 2): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const parsed = JSON.parse(trimmed);
    return { ok: true, data: JSON.stringify(parsed, null, indent) };
  } catch (e) {
    return { ok: false, error: friendlyJsonError(e) };
  }
}

export function minifyJson(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const parsed = JSON.parse(trimmed);
    return { ok: true, data: JSON.stringify(parsed) };
  } catch (e) {
    return { ok: false, error: friendlyJsonError(e) };
  }
}

export function executeJsonPath(input: string, path: string): QueryResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "No JSON input" };
  if (!path.trim()) return { ok: false, error: "No JSONPath expression" };

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    return { ok: false, error: friendlyJsonError(e) };
  }

  try {
    const results = JSONPath({
      path: path.trim(),
      json: parsed as object,
      resultType: "value",
    });
    const formatted = (results as unknown[]).map((r) =>
      typeof r === "object" && r !== null
        ? JSON.stringify(r, null, 2)
        : String(r),
    );
    return { ok: true, results: formatted, count: formatted.length };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid JSONPath expression",
    };
  }
}

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                   */
/* ------------------------------------------------------------------ */

/** Translate raw JSON.parse errors into user-friendly messages. */
function friendlyJsonError(e: unknown): string {
  if (!(e instanceof SyntaxError)) return "Invalid JSON";
  const msg = e.message;

  // V8: "... at position 42"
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

function cleanMessage(msg: string): string {
  return msg
    .replace(/^JSON\.parse:\s*/, "")
    .replace(/^Unexpected/, "unexpected")
    .replace(/^Expected/, "expected");
}
