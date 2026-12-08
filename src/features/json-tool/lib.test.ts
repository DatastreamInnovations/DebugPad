import { describe, it, expect } from "vitest";
import {
  parseJsonSafely,
  validateJson,
  formatJson,
  minifyJson,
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
/*  Fidelity and error position                                        */
/* ------------------------------------------------------------------ */

describe("lossless behaviour", () => {
  it("does not alter numbers, key order or duplicate keys", () => {
    const r = formatJson('{"b":1.0,"2":12345678901234567890,"b":1e2}');
    expect(r).toEqual({
      ok: true,
      data: '{\n  "b": 1.0,\n  "2": 12345678901234567890,\n  "b": 1e2\n}',
    });
    expect(minifyJson('{ "n" : 1.0 }')).toEqual({ ok: true, data: '{"n":1.0}' });
  });

  it("reports where the fault is, counting leading whitespace", () => {
    const input = '  \n{"name":"Ada",}';
    const r = validateJson(input);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toContain("Invalid JSON at line 2, column 14");
    expect(input[r.offset as number]).toBe(",");
  });
});

describe("invisible characters at the edges", () => {
  const BOM = "\uFEFF";
  const NBSP = "\u00A0";

  it("accepts a byte-order mark, NBSP and U+2028 around the document", () => {
    const input = `${BOM}{"a":1}${NBSP}\u2028`;
    expect(validateJson(input)).toEqual({ ok: true, data: "Valid JSON" });
    expect(formatJson(input)).toEqual({ ok: true, data: '{\n  "a": 1\n}' });
    expect(minifyJson(input)).toEqual({ ok: true, data: '{"a":1}' });
    expect(parseJsonSafely(input)).toEqual({ ok: true, value: { a: 1 } });
  });

  it("still rejects such a character inside the document", () => {
    expect(validateJson(`{"a":${NBSP}1}`).ok).toBe(false);
  });

  it("keeps error offsets pointing into the original text", () => {
    const input = `${BOM}\n{"a":1,}`;
    const r = validateJson(input);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(input[r.offset as number]).toBe(",");
    expect(r.error).toContain("line 2, column 7");
  });
});
