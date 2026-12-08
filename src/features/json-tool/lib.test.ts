import { describe, it, expect } from "vitest";
import {
  parseJsonSafely,
  validateJson,
  formatJson,
  minifyJson,
  friendlyJsonError,
  jsonErrorOffset,
} from "./lib";

/* ------------------------------------------------------------------ */
/*  parseJsonSafely                                                    */
/* ------------------------------------------------------------------ */

describe("parseJsonSafely", () => {
  it("parses a valid object", () => {
    const r = parseJsonSafely('{"a":1}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual({ a: 1 });
  });

  it("parses a valid array", () => {
    const r = parseJsonSafely("[1,2,3]");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toEqual([1, 2, 3]);
  });

  it("parses a primitive string", () => {
    const r = parseJsonSafely('"hello"');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe("hello");
  });

  it("parses a primitive number", () => {
    const r = parseJsonSafely("42");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(42);
  });

  it("parses null", () => {
    const r = parseJsonSafely("null");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBeNull();
  });

  it("parses boolean", () => {
    expect(parseJsonSafely("true").ok).toBe(true);
    expect(parseJsonSafely("false").ok).toBe(true);
  });

  it("trims whitespace before parsing", () => {
    const r = parseJsonSafely("  { \"a\": 1 }  ");
    expect(r.ok).toBe(true);
  });

  it("returns error for empty input", () => {
    const r = parseJsonSafely("");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("Empty input");
  });

  it("returns error for whitespace-only input", () => {
    const r = parseJsonSafely("   \n\t  ");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("Empty input");
  });

  it("returns a friendly error for invalid JSON", () => {
    const r = parseJsonSafely("{invalid}");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Invalid JSON");
  });

  it("returns a friendly error for trailing comma", () => {
    const r = parseJsonSafely('{"a":1,}');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Invalid JSON");
  });

  it("handles Unicode content", () => {
    const r = parseJsonSafely('{"emoji":"\\u{1F600}","name":"José"}');
    // This should either parse or give an error depending on engine
    // but should not throw
    expect(typeof r.ok).toBe("boolean");
  });

  it("parses deeply nested objects", () => {
    const deep = '{"a":{"b":{"c":{"d":{"e":1}}}}}';
    const r = parseJsonSafely(deep);
    expect(r.ok).toBe(true);
    if (r.ok) expect((r.value as Record<string, unknown>)).toEqual({
      a: { b: { c: { d: { e: 1 } } } },
    });
  });
});

/* ------------------------------------------------------------------ */
/*  validateJson                                                       */
/* ------------------------------------------------------------------ */

describe("validateJson", () => {
  it("returns success for valid JSON", () => {
    const r = validateJson('{"key":"value"}');
    expect(r).toEqual({ ok: true, data: "Valid JSON" });
  });

  it("returns error for invalid JSON", () => {
    const r = validateJson("not json");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("Invalid JSON");
  });

  it("returns error for empty input", () => {
    const r = validateJson("");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("Empty input");
  });
});

/* ------------------------------------------------------------------ */
/*  formatJson                                                         */
/* ------------------------------------------------------------------ */

describe("formatJson", () => {
  it("pretty-prints a compact object", () => {
    const r = formatJson('{"a":1,"b":2}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{\n  "a": 1,\n  "b": 2\n}');
    }
  });

  it("supports custom indent", () => {
    const r = formatJson('{"a":1}', 4);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{\n    "a": 1\n}');
    }
  });

  it("returns empty string for empty input", () => {
    expect(formatJson("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid JSON", () => {
    const r = formatJson("{bad}");
    expect(r.ok).toBe(false);
  });

  it("normalises already-formatted JSON", () => {
    const input = '{\n    "a":    1\n}';
    const r = formatJson(input);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{\n  "a": 1\n}');
    }
  });

  it("formats arrays", () => {
    const r = formatJson("[1,2,3]");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe("[\n  1,\n  2,\n  3\n]");
    }
  });

  it("preserves Unicode characters", () => {
    const r = formatJson('{"name":"José","emoji":"🌍"}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toContain("José");
      expect(r.data).toContain("🌍");
    }
  });

  it("handles nested objects", () => {
    const r = formatJson('{"a":{"b":1}}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{\n  "a": {\n    "b": 1\n  }\n}');
    }
  });
});

/* ------------------------------------------------------------------ */
/*  minifyJson                                                         */
/* ------------------------------------------------------------------ */

describe("minifyJson", () => {
  it("minifies a formatted object", () => {
    const input = '{\n  "a": 1,\n  "b": 2\n}';
    const r = minifyJson(input);
    expect(r).toEqual({ ok: true, data: '{"a":1,"b":2}' });
  });

  it("returns empty string for empty input", () => {
    expect(minifyJson("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid JSON", () => {
    const r = minifyJson("{bad}");
    expect(r.ok).toBe(false);
  });

  it("minifies arrays", () => {
    const r = minifyJson("[\n  1,\n  2,\n  3\n]");
    expect(r).toEqual({ ok: true, data: "[1,2,3]" });
  });

  it("preserves Unicode characters", () => {
    const r = minifyJson('{\n  "name": "José"\n}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toBe('{"name":"José"}');
    }
  });

  it("is idempotent on already-minified input", () => {
    const input = '{"a":1}';
    const r = minifyJson(input);
    expect(r).toEqual({ ok: true, data: '{"a":1}' });
  });

  it("handles null", () => {
    const r = minifyJson("null");
    expect(r).toEqual({ ok: true, data: "null" });
  });
});
/* ------------------------------------------------------------------ */
/*  friendlyJsonError                                                  */
/* ------------------------------------------------------------------ */

describe("friendlyJsonError", () => {
  it("states the location once for current V8 messages", () => {
    const e = new SyntaxError(
      "Expected double-quoted property name in JSON at position 14 (line 1 column 15)",
    );
    expect(friendlyJsonError(e)).toBe(
      "Invalid JSON at line 1, column 15: expected double-quoted property name",
    );
  });

  it("falls back to the position for older V8 messages", () => {
    const e = new SyntaxError("Unexpected token } in JSON at position 14");
    expect(friendlyJsonError(e)).toBe(
      "Invalid JSON at position 14: unexpected token }",
    );
  });

  it("handles Firefox messages", () => {
    const e = new SyntaxError(
      "JSON.parse: expected property name or '}' at line 1 column 2 of the JSON data",
    );
    expect(friendlyJsonError(e)).toBe(
      "Invalid JSON at line 1, column 2: expected property name or '}'",
    );
  });

  it("handles messages without a location", () => {
    const e = new SyntaxError("JSON Parse error: Unexpected EOF");
    expect(friendlyJsonError(e)).toBe("Invalid JSON: unexpected EOF");
  });

  it("returns a generic message for other errors", () => {
    expect(friendlyJsonError(new Error("boom"))).toBe("Invalid JSON");
  });
});

/* ------------------------------------------------------------------ */
/*  jsonErrorOffset                                                    */
/* ------------------------------------------------------------------ */

describe("jsonErrorOffset", () => {
  it("converts line and column to an offset", () => {
    const input = '{\n  "a": 1,\n  b: 2\n}';
    const offset = jsonErrorOffset(input, "Invalid JSON at line 3, column 3: x");
    expect(offset).toBe(input.indexOf("b: 2"));
  });

  it("uses a bare position", () => {
    expect(jsonErrorOffset('{"a":1,}', "Invalid JSON at position 7: x")).toBe(7);
  });

  it("accounts for leading whitespace removed before parsing", () => {
    const input = '  \n{"a":1,}';
    expect(jsonErrorOffset(input, "Invalid JSON at position 7: x")).toBe(10);
  });

  it("points at the real fault for an engine-reported error", () => {
    const input = '{"name":"Ada",}';
    const result = validateJson(input);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const offset = jsonErrorOffset(input, result.error);
    expect(offset).not.toBeNull();
    expect(input[offset as number]).toBe("}");
  });

  it("returns null without a location or beyond the last line", () => {
    expect(jsonErrorOffset("{", "Invalid JSON: unexpected EOF")).toBeNull();
    expect(jsonErrorOffset("{", "Invalid JSON at line 5, column 1: x")).toBeNull();
  });

  it("never points past the end of the input", () => {
    expect(jsonErrorOffset("{", "Invalid JSON at position 99: x")).toBe(1);
  });
});
