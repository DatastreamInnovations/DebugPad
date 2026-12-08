import { describe, it, expect } from "vitest";
import {
  base64EncodeUtf8,
  base64DecodeUtf8,
  gzipThenBase64EncodeUtf8,
  base64DecodeThenGunzipUtf8,
} from "./lib";

describe("base64EncodeUtf8", () => {
  it("encodes ASCII to known value", () => {
    expect(base64EncodeUtf8("Hello")).toEqual({ ok: true, data: "SGVsbG8=" });
  });

  it("returns empty for empty string", () => {
    expect(base64EncodeUtf8("")).toEqual({ ok: true, data: "" });
  });

  it("encodes UTF-8 emoji", () => {
    const r = base64EncodeUtf8("\u{1F30D}");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(base64DecodeUtf8(r.data)).toEqual({ ok: true, data: "\u{1F30D}" });
    }
  });

  it("encodes CJK characters", () => {
    const r = base64EncodeUtf8("\u4F60\u597D\u4E16\u754C");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(base64DecodeUtf8(r.data)).toEqual({
        ok: true,
        data: "\u4F60\u597D\u4E16\u754C",
      });
    }
  });
});

describe("base64DecodeUtf8", () => {
  it("decodes known value", () => {
    expect(base64DecodeUtf8("SGVsbG8=")).toEqual({ ok: true, data: "Hello" });
  });

  it("returns empty for empty string", () => {
    expect(base64DecodeUtf8("")).toEqual({ ok: true, data: "" });
  });

  it("returns empty for whitespace-only input", () => {
    expect(base64DecodeUtf8("   ")).toEqual({ ok: true, data: "" });
  });

  it("strips whitespace before decoding", () => {
    expect(base64DecodeUtf8("  SGVs\nbG8=  ")).toEqual({
      ok: true,
      data: "Hello",
    });
  });

  it("returns error for invalid base64", () => {
    const r = base64DecodeUtf8("not-valid!!!");
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toContain("not valid Base64");
    }
  });
});

describe("gzipThenBase64EncodeUtf8", () => {
  it("encodes and produces a non-empty string", () => {
    const r = gzipThenBase64EncodeUtf8("Hello");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.length).toBeGreaterThan(0);
  });

  it("returns empty for empty string", () => {
    expect(gzipThenBase64EncodeUtf8("")).toEqual({ ok: true, data: "" });
  });

  it("round-trips ASCII through gzip", () => {
    const input = "Hello, World!";
    const encoded = gzipThenBase64EncodeUtf8(input);
    expect(encoded.ok).toBe(true);
    if (encoded.ok) {
      expect(base64DecodeThenGunzipUtf8(encoded.data)).toEqual({
        ok: true,
        data: input,
      });
    }
  });

  it("round-trips UTF-8 emoji through gzip", () => {
    const input = "\u{1F389}\u{1F30D}\u{1F680} Testing gzip";
    const encoded = gzipThenBase64EncodeUtf8(input);
    expect(encoded.ok).toBe(true);
    if (encoded.ok) {
      expect(base64DecodeThenGunzipUtf8(encoded.data)).toEqual({
        ok: true,
        data: input,
      });
    }
  });
});

describe("base64DecodeThenGunzipUtf8", () => {
  it("returns error for invalid base64", () => {
    const r = base64DecodeThenGunzipUtf8("not-valid!!!");
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toContain("not valid Base64");
    }
  });

  it("returns error for valid base64 but not gzip", () => {
    const r = base64DecodeThenGunzipUtf8("SGVsbG8=");
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.toLowerCase()).toMatch(/gzip|decompress/);
    }
  });

  it("returns empty for empty string", () => {
    expect(base64DecodeThenGunzipUtf8("")).toEqual({ ok: true, data: "" });
  });

  it("round-trips a long string", () => {
    const input = "a]b[c".repeat(200);
    const encoded = gzipThenBase64EncodeUtf8(input);
    expect(encoded.ok).toBe(true);
    if (encoded.ok) {
      expect(base64DecodeThenGunzipUtf8(encoded.data)).toEqual({
        ok: true,
        data: input,
      });
    }
  });
});

describe("Base64URL input", () => {
  it("decodes the URL-safe alphabet, padded or not", () => {
    // "<<???>>" is PDw/Pz8+Pg== in Base64 and PDw_Pz8-Pg in Base64URL.
    expect(base64DecodeUtf8("PDw_Pz8-Pg")).toEqual({ ok: true, data: "<<???>>" });
    expect(base64DecodeUtf8("PDw_Pz8-Pg==")).toEqual({ ok: true, data: "<<???>>" });
    expect(base64DecodeUtf8("PDw/Pz8+Pg==")).toEqual({ ok: true, data: "<<???>>" });
  });
});
