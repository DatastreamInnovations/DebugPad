import { describe, it, expect } from "vitest";
import {
  validateJson,
  formatJson,
  minifyJson,
  executeJsonPath,
} from "./json-utils";

describe("validateJson", () => {
  it("validates a simple object", () => {
    expect(validateJson('{"a":1}')).toEqual({ ok: true, data: "Valid JSON" });
  });

  it("validates an array", () => {
    expect(validateJson("[1,2,3]")).toEqual({ ok: true, data: "Valid JSON" });
  });

  it("returns error for empty input", () => {
    const r = validateJson("");
    expect(r.ok).toBe(false);
  });

  it("returns error for invalid JSON", () => {
    const r = validateJson("{bad}");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBeTruthy();
  });

  it("trims whitespace before parsing", () => {
    expect(validateJson('  {"a":1}  ')).toEqual({ ok: true, data: "Valid JSON" });
  });
});

describe("formatJson", () => {
  it("pretty-prints a compact object", () => {
    const r = formatJson('{"a":1,"b":2}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{\n  "a": 1,\n  "b": 2\n}');
    }
  });

  it("returns empty for empty input", () => {
    expect(formatJson("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid JSON", () => {
    const r = formatJson("not json");
    expect(r.ok).toBe(false);
  });

  it("preserves Unicode", () => {
    const r = formatJson('{"emoji":"\u{1F30D}"}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toContain("\u{1F30D}");
  });

  it("accepts custom indent", () => {
    const r = formatJson('{"a":1}', 4);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toContain("    ");
  });
});

describe("minifyJson", () => {
  it("minifies a formatted object", () => {
    const r = minifyJson('{\n  "a": 1,\n  "b": 2\n}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toBe('{"a":1,"b":2}');
  });

  it("returns empty for empty input", () => {
    expect(minifyJson("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid JSON", () => {
    const r = minifyJson("{bad}");
    expect(r.ok).toBe(false);
  });
});

describe("executeJsonPath", () => {
  const DATA = '{"store":{"books":[{"title":"A"},{"title":"B"}]}}';

  it("queries a nested value", () => {
    const r = executeJsonPath(DATA, "$.store.books[0].title");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(1);
      expect(r.results[0]).toBe("A");
    }
  });

  it("queries multiple values", () => {
    const r = executeJsonPath(DATA, "$.store.books[*].title");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(2);
      expect(r.results).toContain("A");
      expect(r.results).toContain("B");
    }
  });

  it("returns objects as formatted JSON", () => {
    const r = executeJsonPath(DATA, "$.store.books[0]");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.results[0]).toContain('"title"');
    }
  });

  it("returns empty results for non-matching path", () => {
    const r = executeJsonPath(DATA, "$.nonexistent");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.count).toBe(0);
  });

  it("returns error for empty input", () => {
    const r = executeJsonPath("", "$.a");
    expect(r.ok).toBe(false);
  });

  it("returns error for empty path", () => {
    const r = executeJsonPath(DATA, "");
    expect(r.ok).toBe(false);
  });

  it("returns error for invalid JSON", () => {
    const r = executeJsonPath("{bad}", "$.a");
    expect(r.ok).toBe(false);
  });
});
