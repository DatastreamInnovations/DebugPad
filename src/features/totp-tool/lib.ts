import type {
  Bytes,
  OtpauthParams,
  Result,
  SecretFormat,
  TotpAlgorithm,
  TotpCode,
  TotpParams,
} from "./types";

export type { Result } from "./types";

/* ------------------------------------------------------------------ */
/*  Limits                                                             */
/* ------------------------------------------------------------------ */

export const MIN_DIGITS = 1;
/** HOTP truncation yields a 31-bit number, which has at most 10 digits. */
export const MAX_DIGITS = 10;
export const MIN_PERIOD = 1;
export const MAX_PERIOD = 86400;

export const DEFAULT_DIGITS = 6;
export const DEFAULT_PERIOD = 30;
export const DEFAULT_ALGORITHM: TotpAlgorithm = "SHA-1";

/* ------------------------------------------------------------------ */
/*  Base32 (RFC 4648)                                                  */
/* ------------------------------------------------------------------ */

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Drop spaces, hyphens and trailing padding. */
function stripBase32(input: string): string {
  return input.replace(/[\s-]/g, "").replace(/=+$/, "");
}

/** Upper-case the input and drop spaces, hyphens and trailing padding. */
function normalizeBase32(input: string): string {
  return stripBase32(input).toUpperCase();
}

/**
 * Decode Base32. Ignores case, whitespace, hyphens and trailing `=` padding.
 */
export function base32Decode(input: string): Result<Bytes> {
  const stripped = stripBase32(input);

  // Check before upper-casing: toUpperCase() maps some non-ASCII letters to
  // ASCII ones ("\u00df" becomes "SS"), which would hide an invalid character.
  for (const char of stripped) {
    if (!/^[A-Za-z2-7]$/.test(char)) {
      return {
        ok: false,
        error: `Invalid Base32 character "${char}". Base32 uses the letters A-Z and the digits 2-7.`,
      };
    }
  }

  const clean = stripped.toUpperCase();

  // 8 characters carry 5 bytes; these remainders cannot encode whole bytes.
  const remainder = clean.length % 8;
  if (remainder === 1 || remainder === 3 || remainder === 6) {
    return {
      ok: false,
      error: `Invalid Base32 length: ${clean.length} characters cannot encode whole bytes. The secret may be truncated.`,
    };
  }

  const bytes = new Uint8Array(Math.floor((clean.length * 5) / 8));
  let buffer = 0;
  let bits = 0;
  let index = 0;
  for (const char of clean) {
    buffer = (buffer << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes[index++] = (buffer >>> bits) & 0xff;
      buffer &= (1 << bits) - 1;
    }
  }
  return { ok: true, data: bytes };
}

/** Encode bytes as upper-case Base32, without padding unless `pad` is set. */
export function base32Encode(bytes: Uint8Array, pad = false): string {
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      output += BASE32_ALPHABET[(buffer >>> bits) & 0x1f];
      buffer &= (1 << bits) - 1;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(buffer << (5 - bits)) & 0x1f];
  }
  if (pad) {
    while (output.length % 8 !== 0) output += "=";
  }
  return output;
}

/* ------------------------------------------------------------------ */
/*  Hex and secret decoding                                            */
/* ------------------------------------------------------------------ */

/** Decode hex. Ignores whitespace, colons and hyphens between bytes. */
export function hexDecode(input: string): Result<Bytes> {
  const clean = input.replace(/[\s:-]/g, "");

  for (const char of clean) {
    if (!/[0-9a-fA-F]/.test(char)) {
      return {
        ok: false,
        error: `Invalid hex character "${char}". Hex uses the digits 0-9 and the letters A-F.`,
      };
    }
  }
  if (clean.length % 2 !== 0) {
    return {
      ok: false,
      error: `Invalid hex length: ${clean.length} digits. Hex needs an even number of digits.`,
    };
  }

  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return { ok: true, data: bytes };
}

/** Turn the text of the secret field into key bytes. */
export function decodeSecret(input: string, format: SecretFormat): Result<Bytes> {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Secret is empty." };

  let result: Result<Bytes>;
  if (format === "base32") {
    result = base32Decode(trimmed);
  } else if (format === "hex") {
    result = hexDecode(trimmed);
  } else {
    result = { ok: true, data: new Uint8Array(new TextEncoder().encode(trimmed)) };
  }

  if (result.ok && result.data.length === 0) {
    return { ok: false, error: "Secret is empty." };
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Parameter validation                                               */
/* ------------------------------------------------------------------ */

/** Returns an error message, or `null` if `digits` is valid. */
export function validateDigits(digits: number): string | null {
  if (!Number.isInteger(digits) || digits < MIN_DIGITS || digits > MAX_DIGITS) {
    return `Digits must be a whole number from ${MIN_DIGITS} to ${MAX_DIGITS}.`;
  }
  return null;
}

/** Returns an error message, or `null` if `period` (seconds) is valid. */
export function validatePeriod(period: number): string | null {
  if (!Number.isInteger(period) || period < MIN_PERIOD || period > MAX_PERIOD) {
    return `Period must be a whole number of seconds from ${MIN_PERIOD} to ${MAX_PERIOD}.`;
  }
  return null;
}

/** Number of whole periods between the Unix epoch and `timestampMs`. */
export function counterFor(timestampMs: number, period: number): number {
  return Math.floor(timestampMs / 1000 / period);
}

/* ------------------------------------------------------------------ */
/*  HOTP (RFC 4226) and TOTP (RFC 6238)                                */
/* ------------------------------------------------------------------ */

/** Compute the HOTP code for a counter value. */
export async function generateHotp(
  key: Bytes,
  counter: number,
  digits: number,
  algorithm: TotpAlgorithm,
): Promise<Result<string>> {
  if (key.length === 0) return { ok: false, error: "Secret is empty." };
  const digitsError = validateDigits(digits);
  if (digitsError) return { ok: false, error: digitsError };
  if (!Number.isSafeInteger(counter) || counter < 0) {
    return { ok: false, error: "Counter must be a whole number that is not negative." };
  }

  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    return {
      ok: false,
      error:
        "Web Crypto is not available. Open this page over HTTPS or on localhost.",
    };
  }

  // 8-byte big-endian counter, written as two 32-bit halves.
  const message = new ArrayBuffer(8);
  const view = new DataView(message);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);

  let mac: Uint8Array;
  try {
    const cryptoKey = await subtle.importKey(
      "raw",
      key,
      { name: "HMAC", hash: algorithm },
      false,
      ["sign"],
    );
    mac = new Uint8Array(await subtle.sign("HMAC", cryptoKey, message));
  } catch {
    return { ok: false, error: `Could not compute HMAC-${algorithm} in this browser.` };
  }

  // Dynamic truncation (RFC 4226, section 5.3).
  const offset = mac[mac.length - 1] & 0x0f;
  const binary =
    ((mac[offset] & 0x7f) * 2 ** 24) +
    (mac[offset + 1] << 16) +
    (mac[offset + 2] << 8) +
    mac[offset + 3];
  const code = (binary % 10 ** digits).toString().padStart(digits, "0");
  return { ok: true, data: code };
}

/** Compute the TOTP code for a point in time. */
export async function generateTotp(params: TotpParams): Promise<Result<TotpCode>> {
  const { key, digits, period, algorithm, timestampMs } = params;

  const periodError = validatePeriod(period);
  if (periodError) return { ok: false, error: periodError };
  if (!Number.isFinite(timestampMs) || timestampMs < 0) {
    return { ok: false, error: "Timestamp must be a number that is not negative." };
  }

  const counter = counterFor(timestampMs, period);
  const hotp = await generateHotp(key, counter, digits, algorithm);
  if (!hotp.ok) return hotp;

  const validFrom = counter * period * 1000;
  return {
    ok: true,
    data: { code: hotp.data, counter, validFrom, validUntil: validFrom + period * 1000 },
  };
}

/* ------------------------------------------------------------------ */
/*  Secret generation                                                  */
/* ------------------------------------------------------------------ */

/** Random secret as Base32. 20 bytes (160 bits) gives 32 characters. */
export function generateSecret(byteLength = 20): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return base32Encode(bytes);
}

/* ------------------------------------------------------------------ */
/*  otpauth:// URIs                                                    */
/* ------------------------------------------------------------------ */

const URI_ALGORITHMS: Record<string, TotpAlgorithm> = {
  SHA1: "SHA-1",
  SHA256: "SHA-256",
  SHA512: "SHA-512",
};

/** True if the text looks like an otpauth:// URI. */
export function isOtpauthUri(input: string): boolean {
  return /^\s*otpauth:\/\//i.test(input);
}

function parseIntegerParam(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  return /^\d+$/.test(value) ? Number(value) : Number.NaN;
}

/** Parse an `otpauth://totp/...` URI as used in authenticator QR codes. */
export function parseOtpauthUri(input: string): Result<OtpauthParams> {
  const match = /^otpauth:\/\/([^/?#]*)\/?([^?#]*)(?:\?([^#]*))?/i.exec(input.trim());
  if (!match || !match[1]) {
    return { ok: false, error: "Not an otpauth:// URI. Expected otpauth://totp/LABEL?secret=..." };
  }

  const type = match[1].toLowerCase();
  if (type === "hotp") {
    return {
      ok: false,
      error: "This is an HOTP (counter-based) URI. This tool supports TOTP only.",
    };
  }
  if (type !== "totp") {
    return { ok: false, error: `Unsupported otpauth type "${match[1]}". Expected "totp".` };
  }

  let label: string;
  try {
    label = decodeURIComponent(match[2]);
  } catch {
    return { ok: false, error: "The label in the otpauth URI is not valid percent-encoding." };
  }

  const query = new URLSearchParams(match[3] ?? "");

  const rawSecret = query.get("secret");
  if (!rawSecret || !rawSecret.trim()) {
    return { ok: false, error: "The otpauth URI has no secret parameter." };
  }
  const decoded = base32Decode(rawSecret);
  if (!decoded.ok) return { ok: false, error: `Secret in otpauth URI: ${decoded.error}` };
  if (decoded.data.length === 0) {
    return { ok: false, error: "The otpauth URI has no secret parameter." };
  }

  const rawAlgorithm = query.get("algorithm");
  const algorithm =
    rawAlgorithm === null
      ? DEFAULT_ALGORITHM
      : URI_ALGORITHMS[rawAlgorithm.toUpperCase().replace("-", "")];
  if (!algorithm) {
    return {
      ok: false,
      error: `Unsupported algorithm "${rawAlgorithm}" in otpauth URI. Supported: SHA1, SHA256, SHA512.`,
    };
  }

  const digits = parseIntegerParam(query.get("digits"), DEFAULT_DIGITS);
  const digitsError = validateDigits(digits);
  if (digitsError) return { ok: false, error: `otpauth URI: ${digitsError}` };

  const period = parseIntegerParam(query.get("period"), DEFAULT_PERIOD);
  const periodError = validatePeriod(period);
  if (periodError) return { ok: false, error: `otpauth URI: ${periodError}` };

  // Label is "Issuer:account" or just "account". A non-empty issuer
  // parameter wins over the label prefix. The colon may be percent-encoded,
  // so a label without issuer whose account contains ":" is read as
  // "Issuer:account"; the format cannot tell the two apart.
  const issuerParam = query.get("issuer")?.trim() || null;
  let issuer = issuerParam ?? "";
  let account = label;
  if (issuerParam && label.startsWith(`${issuerParam}:`)) {
    account = label.slice(issuerParam.length + 1);
  } else {
    const colon = label.indexOf(":");
    if (colon !== -1) {
      if (issuerParam === null) issuer = label.slice(0, colon);
      account = label.slice(colon + 1);
    }
  }

  return {
    ok: true,
    data: {
      secret: normalizeBase32(rawSecret),
      issuer: issuer.trim(),
      account: account.trim(),
      digits,
      period,
      algorithm,
    },
  };
}

/** Build an `otpauth://totp/...` URI. `secret` must be Base32. */
export function buildOtpauthUri(params: OtpauthParams): string {
  const { issuer, account, digits, period, algorithm } = params;
  const label = issuer
    ? `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`
    : encodeURIComponent(account);

  const query = [`secret=${normalizeBase32(params.secret)}`];
  if (issuer) query.push(`issuer=${encodeURIComponent(issuer)}`);
  query.push(`algorithm=${algorithm.replace("-", "")}`);
  query.push(`digits=${digits}`);
  query.push(`period=${period}`);

  return `otpauth://totp/${label}?${query.join("&")}`;
}
