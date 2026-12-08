import { createHmac } from "node:crypto";
import { describe, it, expect } from "vitest";
import {
  base32Decode,
  base32Encode,
  hexDecode,
  decodeSecret,
  validateDigits,
  validatePeriod,
  counterFor,
  generateHotp,
  generateTotp,
  generateSecret,
  isOtpauthUri,
  parseOtpauthUri,
  buildOtpauthUri,
} from "./lib";
import type { Bytes, TotpAlgorithm } from "./types";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function ascii(text: string): Bytes {
  return new Uint8Array(new TextEncoder().encode(text));
}

function text(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

/** Independent HOTP reference built on node:crypto. */
function referenceHotp(
  key: Uint8Array,
  counter: number,
  digits: number,
  hash: "sha1" | "sha256" | "sha512",
): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const mac = createHmac(hash, key).update(message).digest();
  const offset = mac[mac.length - 1] & 0x0f;
  const binary = mac.readUInt32BE(offset) & 0x7fffffff;
  return (binary % 10 ** digits).toString().padStart(digits, "0");
}

const KEY_SHA1 = ascii("12345678901234567890");
const KEY_SHA256 = ascii("12345678901234567890123456789012");
const KEY_SHA512 = ascii(
  "1234567890123456789012345678901234567890123456789012345678901234",
);

/* ------------------------------------------------------------------ */
/*  Base32                                                             */
/* ------------------------------------------------------------------ */

describe("base32Decode", () => {
  const vectors: [string, string][] = [
    ["MY======", "f"],
    ["MZXQ====", "fo"],
    ["MZXW6===", "foo"],
    ["MZXW6YQ=", "foob"],
    ["MZXW6YTB", "fooba"],
    ["MZXW6YTBOI======", "foobar"],
  ];

  it.each(vectors)("decodes RFC 4648 vector %s", (encoded, expected) => {
    const r = base32Decode(encoded);
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe(expected);
  });

  it("accepts missing padding", () => {
    const r = base32Decode("MZXW6YTBOI");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("foobar");
  });

  it("accepts lower case, spaces and hyphens", () => {
    const r = base32Decode(" mzxw 6ytb-oi ");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("foobar");
  });

  it("decodes a typical authenticator secret", () => {
    const r = base32Decode("JBSWY3DPEHPK3PXP");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(Array.from(r.data)).toEqual([
        0x48, 0x65, 0x6c, 0x6c, 0x6f, 0x21, 0xde, 0xad, 0xbe, 0xef,
      ]);
    }
  });

  it("returns no bytes for empty input", () => {
    const r = base32Decode("");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toHaveLength(0);
  });

  it("names the first invalid character", () => {
    const r = base32Decode("MZXW1YTB");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('"1"');
  });

  it.each(["\u00df", "\u0131", "\u017f"])(
    "rejects non-ASCII letter %s that upper-cases to an ASCII letter",
    (char) => {
      const r = base32Decode(`JBSWY3DP${char}`);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toContain(`"${char}"`);
    },
  );

  it("rejects padding in the middle", () => {
    const r = base32Decode("MZ=XW6YTB");
    expect(r.ok).toBe(false);
  });

  it.each(["M", "MZX", "MZXW6Y"])("rejects impossible length: %s", (input) => {
    const r = base32Decode(input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/length/i);
  });
});

describe("base32Encode", () => {
  it("encodes RFC 4648 vectors with padding", () => {
    expect(base32Encode(ascii(""), true)).toBe("");
    expect(base32Encode(ascii("f"), true)).toBe("MY======");
    expect(base32Encode(ascii("fo"), true)).toBe("MZXQ====");
    expect(base32Encode(ascii("foo"), true)).toBe("MZXW6===");
    expect(base32Encode(ascii("foob"), true)).toBe("MZXW6YQ=");
    expect(base32Encode(ascii("fooba"), true)).toBe("MZXW6YTB");
    expect(base32Encode(ascii("foobar"), true)).toBe("MZXW6YTBOI======");
  });

  it("omits padding by default", () => {
    expect(base32Encode(ascii("foobar"))).toBe("MZXW6YTBOI");
  });

  it("round-trips every byte value", () => {
    const bytes = new Uint8Array(256);
    for (let i = 0; i < 256; i++) bytes[i] = i;
    const r = base32Decode(base32Encode(bytes));
    expect(r.ok).toBe(true);
    if (r.ok) expect(Array.from(r.data)).toEqual(Array.from(bytes));
  });
});

/* ------------------------------------------------------------------ */
/*  Hex and secret decoding                                            */
/* ------------------------------------------------------------------ */

describe("hexDecode", () => {
  it("decodes upper and lower case", () => {
    const r = hexDecode("48656c6C6F");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("Hello");
  });

  it("ignores spaces, colons and hyphens", () => {
    const r = hexDecode("48:65 6c-6c 6f");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("Hello");
  });

  it("rejects an odd number of digits", () => {
    const r = hexDecode("486");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/even/i);
  });

  it("names the first non-hex character", () => {
    const r = hexDecode("48zz");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain('"z"');
  });
});

describe("decodeSecret", () => {
  it("decodes Base32", () => {
    const r = decodeSecret("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", "base32");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("12345678901234567890");
  });

  it("decodes hex", () => {
    const r = decodeSecret("3132333435363738393031323334353637383930", "hex");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("12345678901234567890");
  });

  it("uses UTF-8 bytes for plain text, including non-ASCII", () => {
    const r = decodeSecret("passé", "utf8");
    expect(r.ok).toBe(true);
    if (r.ok) expect(Array.from(r.data)).toEqual([112, 97, 115, 115, 0xc3, 0xa9]);
  });

  it("keeps surrounding spaces of plain text out of the key", () => {
    const r = decodeSecret("  abc  ", "utf8");
    expect(r.ok).toBe(true);
    if (r.ok) expect(text(r.data)).toBe("abc");
  });

  it.each(["base32", "hex", "utf8"] as const)("rejects an empty %s secret", (format) => {
    const r = decodeSecret("   ", format);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/empty/i);
  });

  it("rejects Base32 that is only padding", () => {
    const r = decodeSecret("====", "base32");
    expect(r.ok).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  Parameter validation                                               */
/* ------------------------------------------------------------------ */

describe("validateDigits", () => {
  it.each([1, 6, 8, 10])("accepts %d", (n) => {
    expect(validateDigits(n)).toBeNull();
  });

  it.each([0, 11, -1, 6.5, Number.NaN, Number.POSITIVE_INFINITY])("rejects %d", (n) => {
    expect(validateDigits(n)).toEqual(expect.any(String));
  });
});

describe("validatePeriod", () => {
  it.each([1, 30, 60, 86400])("accepts %d", (n) => {
    expect(validatePeriod(n)).toBeNull();
  });

  it.each([0, 86401, -30, 0.5, Number.NaN])("rejects %d", (n) => {
    expect(validatePeriod(n)).toEqual(expect.any(String));
  });
});

describe("counterFor", () => {
  it("counts whole periods since the epoch", () => {
    expect(counterFor(0, 30)).toBe(0);
    expect(counterFor(29_999, 30)).toBe(0);
    expect(counterFor(30_000, 30)).toBe(1);
    expect(counterFor(59_000, 30)).toBe(1);
    expect(counterFor(1_111_111_109_000, 30)).toBe(37037036);
    expect(counterFor(120_000, 60)).toBe(2);
  });
});

/* ------------------------------------------------------------------ */
/*  HOTP                                                               */
/* ------------------------------------------------------------------ */

describe("generateHotp", () => {
  const rfc4226 = [
    "755224", "287082", "359152", "969429", "338314",
    "254676", "287922", "162583", "399871", "520489",
  ];

  it.each(rfc4226.map((code, counter) => [counter, code] as const))(
    "matches RFC 4226 vector for counter %d",
    async (counter, code) => {
      const r = await generateHotp(KEY_SHA1, counter, 6, "SHA-1");
      expect(r).toEqual({ ok: true, data: code });
    },
  );

  it("handles a counter above 2^32", async () => {
    const counter = 2 ** 32 + 5;
    const r = await generateHotp(KEY_SHA1, counter, 6, "SHA-1");
    expect(r).toEqual({ ok: true, data: referenceHotp(KEY_SHA1, counter, 6, "sha1") });
    const low = await generateHotp(KEY_SHA1, 5, 6, "SHA-1");
    expect(low.ok && r.ok && low.data !== r.data).toBe(true);
  });

  it.each([1, 7, 9, 10])("matches the reference for %d digits", async (digits) => {
    for (let counter = 0; counter < 20; counter++) {
      const r = await generateHotp(KEY_SHA256, counter, digits, "SHA-256");
      expect(r).toEqual({
        ok: true,
        data: referenceHotp(KEY_SHA256, counter, digits, "sha256"),
      });
      if (r.ok) expect(r.data).toHaveLength(digits);
    }
  });

  it("keeps leading zeros", async () => {
    // RFC 6238: T = 1111111109, SHA-1, 8 digits
    const r = await generateHotp(KEY_SHA1, 37037036, 8, "SHA-1");
    expect(r).toEqual({ ok: true, data: "07081804" });
  });

  it("rejects an empty key", async () => {
    const r = await generateHotp(new Uint8Array(0), 0, 6, "SHA-1");
    expect(r.ok).toBe(false);
  });

  it.each([-1, 1.5, Number.NaN, 2 ** 53])("rejects counter %d", async (counter) => {
    const r = await generateHotp(KEY_SHA1, counter, 6, "SHA-1");
    expect(r.ok).toBe(false);
  });

  it("rejects digits outside 1-10", async () => {
    expect((await generateHotp(KEY_SHA1, 0, 0, "SHA-1")).ok).toBe(false);
    expect((await generateHotp(KEY_SHA1, 0, 11, "SHA-1")).ok).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  TOTP                                                               */
/* ------------------------------------------------------------------ */

describe("generateTotp", () => {
  // RFC 6238 Appendix B: time (s), SHA-1, SHA-256, SHA-512
  const rfc6238: [number, string, string, string][] = [
    [59, "94287082", "46119246", "90693936"],
    [1111111109, "07081804", "68084774", "25091201"],
    [1111111111, "14050471", "67062674", "99943326"],
    [1234567890, "89005924", "91819424", "93441116"],
    [2000000000, "69279037", "90698825", "38618901"],
    [20000000000, "65353130", "77737706", "47863826"],
  ];

  const keys: [TotpAlgorithm, Bytes][] = [
    ["SHA-1", KEY_SHA1],
    ["SHA-256", KEY_SHA256],
    ["SHA-512", KEY_SHA512],
  ];

  it.each(rfc6238)("matches RFC 6238 vectors at T=%d", async (seconds, ...codes) => {
    for (let i = 0; i < keys.length; i++) {
      const [algorithm, key] = keys[i];
      const r = await generateTotp({
        key,
        digits: 8,
        period: 30,
        algorithm,
        timestampMs: seconds * 1000,
      });
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data.code).toBe(codes[i]);
    }
  });

  it("reports counter and window bounds", async () => {
    const r = await generateTotp({
      key: KEY_SHA1,
      digits: 8,
      period: 30,
      algorithm: "SHA-1",
      timestampMs: 59_999,
    });
    expect(r).toEqual({
      ok: true,
      data: { code: "94287082", counter: 1, validFrom: 30_000, validUntil: 60_000 },
    });
  });

  it("changes the code exactly at the period boundary", async () => {
    const at = (timestampMs: number) =>
      generateTotp({ key: KEY_SHA1, digits: 6, period: 30, algorithm: "SHA-1", timestampMs });
    const before = await at(59_999);
    const after = await at(60_000);
    expect(before.ok && after.ok).toBe(true);
    if (before.ok && after.ok) {
      expect(before.data.counter).toBe(1);
      expect(after.data.counter).toBe(2);
      expect(after.data.code).toBe("359152");
    }
  });

  it("honours a custom period", async () => {
    const r = await generateTotp({
      key: KEY_SHA1,
      digits: 6,
      period: 60,
      algorithm: "SHA-1",
      timestampMs: 185_000,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.counter).toBe(3);
      expect(r.data.code).toBe("969429");
      expect(r.data.validFrom).toBe(180_000);
      expect(r.data.validUntil).toBe(240_000);
    }
  });

  it("rejects an invalid period, digits or timestamp", async () => {
    const base = { key: KEY_SHA1, digits: 6, period: 30, algorithm: "SHA-1" as const, timestampMs: 0 };
    expect((await generateTotp({ ...base, period: 0 })).ok).toBe(false);
    expect((await generateTotp({ ...base, digits: 11 })).ok).toBe(false);
    expect((await generateTotp({ ...base, timestampMs: -1 })).ok).toBe(false);
    expect((await generateTotp({ ...base, timestampMs: Number.NaN })).ok).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  Secret generation                                                  */
/* ------------------------------------------------------------------ */

describe("generateSecret", () => {
  it("returns 32 Base32 characters for the default 20 bytes", () => {
    const secret = generateSecret();
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    const r = base32Decode(secret);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toHaveLength(20);
  });

  it("honours the byte length", () => {
    const r = base32Decode(generateSecret(32));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toHaveLength(32);
  });

  it("returns a different secret on each call", () => {
    expect(generateSecret()).not.toBe(generateSecret());
  });
});

/* ------------------------------------------------------------------ */
/*  otpauth:// URIs                                                    */
/* ------------------------------------------------------------------ */

describe("isOtpauthUri", () => {
  it("detects the scheme, ignoring case and leading space", () => {
    expect(isOtpauthUri("otpauth://totp/x?secret=MY")).toBe(true);
    expect(isOtpauthUri("  OTPAUTH://totp/x?secret=MY")).toBe(true);
    expect(isOtpauthUri("JBSWY3DPEHPK3PXP")).toBe(false);
    expect(isOtpauthUri("https://example.com")).toBe(false);
  });
});

describe("parseOtpauthUri", () => {
  it("parses a full URI", () => {
    const r = parseOtpauthUri(
      "otpauth://totp/Example:alice@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example&algorithm=SHA256&digits=8&period=60",
    );
    expect(r).toEqual({
      ok: true,
      data: {
        secret: "JBSWY3DPEHPK3PXP",
        issuer: "Example",
        account: "alice@example.com",
        digits: 8,
        period: 60,
        algorithm: "SHA-256",
      },
    });
  });

  it("falls back to SHA-1, 6 digits and 30 seconds", () => {
    const r = parseOtpauthUri("otpauth://totp/alice?secret=JBSWY3DPEHPK3PXP");
    expect(r).toEqual({
      ok: true,
      data: {
        secret: "JBSWY3DPEHPK3PXP",
        issuer: "",
        account: "alice",
        digits: 6,
        period: 30,
        algorithm: "SHA-1",
      },
    });
  });

  it("decodes a percent-encoded label with an issuer prefix", () => {
    const r = parseOtpauthUri(
      "otpauth://totp/My%20Corp:%20bob%40corp.io?secret=JBSWY3DPEHPK3PXP",
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.issuer).toBe("My Corp");
      expect(r.data.account).toBe("bob@corp.io");
    }
  });

  it("prefers the issuer parameter over the label prefix", () => {
    const r = parseOtpauthUri(
      "otpauth://totp/Old:carol?secret=JBSWY3DPEHPK3PXP&issuer=New",
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.issuer).toBe("New");
      expect(r.data.account).toBe("carol");
    }
  });

  it("uses the label prefix when the issuer parameter is empty", () => {
    const r = parseOtpauthUri("otpauth://totp/Acme:bob?secret=JBSWY3DPEHPK3PXP&issuer=");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.issuer).toBe("Acme");
      expect(r.data.account).toBe("bob");
    }
  });

  it("splits a label whose colon is percent-encoded", () => {
    const r = parseOtpauthUri("otpauth://totp/Example%3Aalice?secret=JBSWY3DPEHPK3PXP");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.issuer).toBe("Example");
      expect(r.data.account).toBe("alice");
    }
  });

  it("rejects a secret with a non-ASCII letter", () => {
    const r = parseOtpauthUri("otpauth://totp/a?secret=JBSWY3DP%C3%9F");
    expect(r.ok).toBe(false);
  });

  it("normalises the secret", () => {
    const r = parseOtpauthUri("otpauth://totp/a?secret=jbsw%20y3dp-ehpk3pxp%3D%3D%3D%3D");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.secret).toBe("JBSWY3DPEHPK3PXP");
  });

  it("accepts algorithm names in any case, with or without a hyphen", () => {
    const parse = (algorithm: string) =>
      parseOtpauthUri(`otpauth://totp/a?secret=JBSWY3DPEHPK3PXP&algorithm=${algorithm}`);
    expect(parse("sha1")).toMatchObject({ ok: true, data: { algorithm: "SHA-1" } });
    expect(parse("SHA-512")).toMatchObject({ ok: true, data: { algorithm: "SHA-512" } });
  });

  it("rejects HOTP URIs with a clear message", () => {
    const r = parseOtpauthUri("otpauth://hotp/alice?secret=JBSWY3DPEHPK3PXP&counter=1");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/hotp/i);
  });

  it("rejects a missing secret", () => {
    const r = parseOtpauthUri("otpauth://totp/alice?issuer=Example");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/secret/i);
  });

  it("rejects an invalid secret", () => {
    const r = parseOtpauthUri("otpauth://totp/alice?secret=not-base32!");
    expect(r.ok).toBe(false);
  });

  it.each([
    "algorithm=MD5",
    "digits=0",
    "digits=six",
    "digits=11",
    "period=0",
    "period=1.5",
    "period=86401",
  ])("rejects %s", (param) => {
    const r = parseOtpauthUri(`otpauth://totp/alice?secret=JBSWY3DPEHPK3PXP&${param}`);
    expect(r.ok).toBe(false);
  });

  it.each(["", "JBSWY3DPEHPK3PXP", "https://example.com/totp", "otpauth://"])(
    "rejects non-otpauth input: %s",
    (input) => {
      expect(parseOtpauthUri(input).ok).toBe(false);
    },
  );

  it("rejects a malformed percent escape in the label", () => {
    const r = parseOtpauthUri("otpauth://totp/%E0%A4%A?secret=JBSWY3DPEHPK3PXP");
    expect(r.ok).toBe(false);
  });
});

describe("buildOtpauthUri", () => {
  it("builds a URI with issuer prefix and all parameters", () => {
    expect(
      buildOtpauthUri({
        secret: "JBSWY3DPEHPK3PXP",
        issuer: "Example",
        account: "alice@example.com",
        digits: 6,
        period: 30,
        algorithm: "SHA-1",
      }),
    ).toBe(
      "otpauth://totp/Example:alice%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example&algorithm=SHA1&digits=6&period=30",
    );
  });

  it("omits the issuer when it is empty", () => {
    expect(
      buildOtpauthUri({
        secret: "JBSWY3DPEHPK3PXP",
        issuer: "",
        account: "user",
        digits: 8,
        period: 60,
        algorithm: "SHA-512",
      }),
    ).toBe("otpauth://totp/user?secret=JBSWY3DPEHPK3PXP&algorithm=SHA512&digits=8&period=60");
  });

  it("round-trips through parseOtpauthUri, including special characters", () => {
    const params = {
      secret: "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ",
      issuer: "Acme & Sons: EU",
      account: "jürgen+test@example.com",
      digits: 7,
      period: 45,
      algorithm: "SHA-256" as const,
    };
    expect(parseOtpauthUri(buildOtpauthUri(params))).toEqual({ ok: true, data: params });
  });
});
