import { describe, it, expect } from "vitest";
import {
  base64UrlDecode,
  splitToken,
  parseJwt,
  formatTimestamp,
  isExpired,
  generateSampleToken,
  reindentJson,
  formatDuration,
} from "./lib";

/* ------------------------------------------------------------------ */
/*  base64UrlDecode                                                   */
/* ------------------------------------------------------------------ */

describe("base64UrlDecode", () => {
  it("decodes a simple ASCII string", () => {
    // "Hello" = SGVsbG8 in Base64URL (no padding)
    expect(base64UrlDecode("SGVsbG8")).toBe("Hello");
  });

  it("handles 2-character padding", () => {
    // "Hi" = SGk in Base64URL
    expect(base64UrlDecode("SGk")).toBe("Hi");
  });

  it("handles 1-character padding", () => {
    // "Hel" = SGVs in Base64URL (pad 0 → no padding needed)
    expect(base64UrlDecode("SGVs")).toBe("Hel");
  });

  it("decodes a JWT header with Base64URL chars", () => {
    const decoded = base64UrlDecode("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    expect(JSON.parse(decoded)).toEqual({ alg: "HS256", typ: "JWT" });
  });

  it("handles strings containing - and _", () => {
    // These map to + and / in standard Base64
    const input = "eyJuYW1lIjoiSm9zw6kifQ";
    const decoded = base64UrlDecode(input);
    expect(decoded).toBe('{"name":"Jos\u00e9"}');
  });

  it("throws on invalid Base64URL (bad characters)", () => {
    expect(() => base64UrlDecode("!!!")).toThrow();
  });

  it("throws on length % 4 === 1 (structurally invalid)", () => {
    expect(() => base64UrlDecode("A")).toThrow("Invalid Base64URL string");
  });

  it("decodes an empty string", () => {
    expect(base64UrlDecode("")).toBe("");
  });
});

/* ------------------------------------------------------------------ */
/*  splitToken                                                        */
/* ------------------------------------------------------------------ */

describe("splitToken", () => {
  it("splits a valid 3-part token", () => {
    expect(splitToken("aaa.bbb.ccc")).toEqual({
      header: "aaa",
      payload: "bbb",
      signature: "ccc",
    });
  });

  it("returns null for 2-part string", () => {
    expect(splitToken("aaa.bbb")).toBeNull();
  });

  it("returns null for 4-part string", () => {
    expect(splitToken("a.b.c.d")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(splitToken("")).toBeNull();
  });

  it("returns null when any part is empty", () => {
    expect(splitToken("a..c")).toBeNull();
    expect(splitToken(".b.c")).toBeNull();
    expect(splitToken("a.b.")).toBeNull();
  });

  it("trims surrounding whitespace", () => {
    expect(splitToken("  a.b.c  ")).toEqual({
      header: "a",
      payload: "b",
      signature: "c",
    });
  });
});

/* ------------------------------------------------------------------ */
/*  parseJwt                                                          */
/* ------------------------------------------------------------------ */

describe("parseJwt", () => {
  // Classic jwt.io example token
  const VALID_TOKEN =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    "eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ." +
    "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

  it("parses a valid JWT", () => {
    const result = parseJwt(VALID_TOKEN);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.header).toEqual({ alg: "HS256", typ: "JWT" });
    expect(result.data.payload).toEqual({
      sub: "1234567890",
      name: "John Doe",
      iat: 1516239022,
    });
    expect(result.data.signature).toBe(
      "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    );
  });

  it("includes raw decoded JSON strings", () => {
    const result = parseJwt(VALID_TOKEN);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(JSON.parse(result.data.rawHeader)).toEqual(result.data.header);
    expect(JSON.parse(result.data.rawPayload)).toEqual(result.data.payload);
  });

  it("parses token with surrounding whitespace", () => {
    expect(parseJwt(`  ${VALID_TOKEN}  `).ok).toBe(true);
  });

  it("returns error for empty input", () => {
    const r = parseJwt("");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("three dot-separated parts");
  });

  it("returns error for 2-part token", () => {
    const r = parseJwt("abc.def");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("three dot-separated parts");
  });

  it("returns error for invalid Base64URL in header", () => {
    const r = parseJwt("!!!.eyJ0ZXN0IjoxfQ.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("header");
  });

  it("returns error for non-JSON header", () => {
    // Base64URL of "not json" = bm90IGpzb24
    const r = parseJwt("bm90IGpzb24.eyJ0ZXN0IjoxfQ.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("header");
  });

  it("returns error for array header", () => {
    // Base64URL of [1,2,3] = WzEsMiwzXQ
    const r = parseJwt("WzEsMiwzXQ.eyJ0ZXN0IjoxfQ.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("header");
  });

  it("returns error for invalid Base64URL in payload", () => {
    const r = parseJwt("eyJhbGciOiJIUzI1NiJ9.!!!.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("payload");
  });

  it("returns error for non-JSON payload", () => {
    const r = parseJwt("eyJhbGciOiJIUzI1NiJ9.bm90IGpzb24.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("payload");
  });

  it("returns error for array payload", () => {
    const r = parseJwt("eyJhbGciOiJIUzI1NiJ9.WzEsMiwzXQ.sig");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("payload");
  });
});

/* ------------------------------------------------------------------ */
/*  formatTimestamp                                                    */
/* ------------------------------------------------------------------ */

describe("formatTimestamp", () => {
  it("formats epoch 0", () => {
    expect(formatTimestamp(0)).toBe("1970-01-01 00:00:00 UTC");
  });

  it("formats a known timestamp", () => {
    expect(formatTimestamp(1516239022)).toBe("2018-01-18 01:30:22 UTC");
  });

  it("handles negative epoch", () => {
    expect(formatTimestamp(-1)).toBe("1969-12-31 23:59:59 UTC");
  });

  it("returns 'Invalid date' for NaN", () => {
    expect(formatTimestamp(NaN)).toBe("Invalid date");
  });
});

/* ------------------------------------------------------------------ */
/*  isExpired                                                         */
/* ------------------------------------------------------------------ */

describe("isExpired", () => {
  it("returns null for undefined", () => {
    expect(isExpired(undefined)).toBeNull();
  });

  it("returns null for string", () => {
    expect(isExpired("not-a-number")).toBeNull();
  });

  it("returns null for null", () => {
    expect(isExpired(null)).toBeNull();
  });

  it("returns true for a timestamp in the past", () => {
    expect(isExpired(0)).toBe(true);
    expect(isExpired(1000000000)).toBe(true);
  });

  it("returns false for a timestamp far in the future", () => {
    expect(isExpired(9999999999)).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  generateSampleToken                                               */
/* ------------------------------------------------------------------ */

describe("generateSampleToken", () => {
  it("produces a parseable JWT", () => {
    const token = generateSampleToken();
    const result = parseJwt(token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.header.alg).toBe("HS256");
    expect(result.data.payload.sub).toBe("user-42");
    expect(result.data.payload.exp).toBeDefined();
    expect(result.data.payload.iat).toBeDefined();
    expect(result.data.payload.nbf).toBeDefined();
    expect(result.data.payload.jti).toBe("tok_abc123");
  });

  it("produces a non-expired token", () => {
    const token = generateSampleToken();
    const result = parseJwt(token);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(isExpired(result.data.payload.exp)).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  reindentJson                                                      */
/* ------------------------------------------------------------------ */

describe("reindentJson", () => {
  it("matches JSON.stringify for ordinary documents", () => {
    const value = {
      sub: "user-42",
      roles: ["admin", "dev"],
      nested: { a: 1, b: [true, false, null] },
    };
    expect(reindentJson(JSON.stringify(value))).toBe(
      JSON.stringify(value, null, 2),
    );
  });

  it("keeps integers above 2^53 exactly as written", () => {
    const raw = '{"id":12345678901234567890,"exp":1796820958}';
    expect(reindentJson(raw)).toBe(
      '{\n  "id": 12345678901234567890,\n  "exp": 1796820958\n}',
    );
  });

  it("keeps number notation, duplicate keys and key order", () => {
    const raw = '{"b":1.0,"a":1e2,"b":2}';
    expect(reindentJson(raw)).toBe('{\n  "b": 1.0,\n  "a": 1e2,\n  "b": 2\n}');
  });

  it("leaves structural characters inside strings alone", () => {
    const raw = '{"a":"x, {y}: [z] \\" \\\\","b":"é\\u00e9"}';
    expect(reindentJson(raw)).toBe(
      '{\n  "a": "x, {y}: [z] \\" \\\\",\n  "b": "é\\u00e9"\n}',
    );
  });

  it("keeps empty containers on one line and drops source whitespace", () => {
    expect(reindentJson('{ "a" : { } , "b" : [\n] }')).toBe(
      '{\n  "a": {},\n  "b": []\n}',
    );
  });
});

/* ------------------------------------------------------------------ */
/*  formatDuration                                                    */
/* ------------------------------------------------------------------ */

describe("formatDuration", () => {
  it("uses the two largest units", () => {
    expect(formatDuration(12)).toBe("12s");
    expect(formatDuration(252)).toBe("4m 12s");
    expect(formatDuration(3 * 3600 + 12 * 60 + 5)).toBe("3h 12m");
    expect(formatDuration(2 * 86400 + 3 * 3600 + 59)).toBe("2d 3h");
  });

  it("clamps negative and fractional input", () => {
    expect(formatDuration(-5)).toBe("0s");
    expect(formatDuration(59.9)).toBe("59s");
  });
});
