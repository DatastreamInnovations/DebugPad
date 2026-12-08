import { JSONPath } from "jsonpath-plus";
import { parseJsonSafely } from "@/features/json-tool/lib";
import type { QueryResult } from "./types";

// One implementation for both JSON pages: see @/features/json-tool/lib.
export { validateJson, formatJson, minifyJson } from "@/features/json-tool/lib";

export function executeJsonPath(input: string, path: string): QueryResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "No JSON input" };
  if (!path.trim()) return { ok: false, error: "No JSONPath expression" };

  const checked = parseJsonSafely(trimmed);
  if (!checked.ok) return checked;
  const parsed = checked.value;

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
