import { JSONPath } from "jsonpath-plus";
import type { FormatResult, QueryResult } from "./types";

export function validateJson(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Empty input" };
  try {
    JSON.parse(trimmed);
    return { ok: true, data: "Valid JSON" };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
  }
}

export function formatJson(input: string, indent = 2): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const parsed = JSON.parse(trimmed);
    return { ok: true, data: JSON.stringify(parsed, null, indent) };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
  }
}

export function minifyJson(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const parsed = JSON.parse(trimmed);
    return { ok: true, data: JSON.stringify(parsed) };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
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
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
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
