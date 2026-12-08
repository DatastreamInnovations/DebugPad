import type { JwtHeader, JwtPayload, ParsedJwt } from "./types";

export type ParseResult =
  | { ok: true; data: ParsedJwt }
  | { ok: false; error: string };

/**
 * Decode a Base64URL-encoded string to a UTF-8 string.
 */
export function base64UrlDecode(input: string): string {
  let base64 = input.replace(/-/g, "+").replace(/_/g, "/");

  const pad = base64.length % 4;
  if (pad === 2) base64 += "==";
  else if (pad === 3) base64 += "=";
  else if (pad === 1) throw new Error("Invalid Base64URL string");

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/**
 * Split a JWT string into its three Base64URL parts.
 * Returns null if the token does not have exactly three non-empty parts.
 */
export function splitToken(
  token: string,
): { header: string; payload: string; signature: string } | null {
  const trimmed = token.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3) return null;
  if (parts.some((p) => p.length === 0)) return null;
  return { header: parts[0], payload: parts[1], signature: parts[2] };
}

/**
 * Parse a JWT token string into its decoded header, payload, and signature.
 */
export function parseJwt(token: string): ParseResult {
  const parts = splitToken(token);
  if (!parts) {
    return {
      ok: false,
      error:
        "Invalid JWT format: expected three dot-separated parts (header.payload.signature)",
    };
  }

  let headerJson: string;
  try {
    headerJson = base64UrlDecode(parts.header);
  } catch {
    return {
      ok: false,
      error: "Invalid JWT header: failed to decode Base64URL",
    };
  }

  let header: JwtHeader;
  try {
    header = JSON.parse(headerJson);
    if (typeof header !== "object" || header === null || Array.isArray(header)) {
      return {
        ok: false,
        error: "Invalid JWT header: expected a JSON object",
      };
    }
  } catch {
    return { ok: false, error: "Invalid JWT header: not valid JSON" };
  }

  let payloadJson: string;
  try {
    payloadJson = base64UrlDecode(parts.payload);
  } catch {
    return {
      ok: false,
      error: "Invalid JWT payload: failed to decode Base64URL",
    };
  }

  let payload: JwtPayload;
  try {
    payload = JSON.parse(payloadJson);
    if (
      typeof payload !== "object" ||
      payload === null ||
      Array.isArray(payload)
    ) {
      return {
        ok: false,
        error: "Invalid JWT payload: expected a JSON object",
      };
    }
  } catch {
    return { ok: false, error: "Invalid JWT payload: not valid JSON" };
  }

  return {
    ok: true,
    data: {
      header,
      payload,
      signature: parts.signature,
      rawHeader: headerJson,
      rawPayload: payloadJson,
    },
  };
}

/**
 * Indent a valid JSON document without parsing it into values.
 *
 * Only whitespace between tokens changes: numbers, string escapes, key order
 * and duplicate keys are emitted exactly as written. `JSON.stringify` cannot
 * be used here because it rewrites integers above 2^53.
 * The input must already be valid JSON.
 */
export function reindentJson(json: string, indent = 2): string {
  const newline = (depth: number) => "\n" + " ".repeat(depth * indent);
  let out = "";
  let depth = 0;

  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    switch (ch) {
      case '"': {
        // Copy the whole string literal, including escapes, untouched.
        const start = i;
        i++;
        while (i < json.length && json[i] !== '"') {
          if (json[i] === "\\") i++;
          i++;
        }
        out += json.slice(start, i + 1);
        break;
      }
      case "{":
      case "[": {
        let next = i + 1;
        while (next < json.length && isJsonWhitespace(json[next])) next++;
        const close = ch === "{" ? "}" : "]";
        if (json[next] === close) {
          out += ch + close;
          i = next;
        } else {
          depth++;
          out += ch + newline(depth);
        }
        break;
      }
      case "}":
      case "]":
        depth--;
        out += newline(depth) + ch;
        break;
      case ",":
        out += ch + newline(depth);
        break;
      case ":":
        out += ": ";
        break;
      default:
        if (!isJsonWhitespace(ch)) out += ch;
    }
  }

  return out;
}

function isJsonWhitespace(ch: string): boolean {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r";
}

/**
 * Format a Unix timestamp (seconds since epoch) to a human-readable UTC string.
 */
export function formatTimestamp(epoch: number): string {
  try {
    const date = new Date(epoch * 1000);
    if (isNaN(date.getTime())) return "Invalid date";
    return date.toISOString().replace("T", " ").replace(".000Z", " UTC");
  } catch {
    return "Invalid date";
  }
}

/**
 * Format a span of seconds with its two largest units: "2d 3h", "3h 12m",
 * "4m 12s", "12s". Used for the time until or since a token's expiry.
 */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

/**
 * Check whether a token is expired based on the `exp` claim.
 * Returns null if exp is not a number, true if expired, false if still valid.
 */
export function isExpired(exp: unknown): boolean | null {
  if (typeof exp !== "number") return null;
  return Date.now() / 1000 > exp;
}

/**
 * Generate a sample JWT with current timestamps for demonstration.
 * The signature is fake — this does not produce a cryptographically valid token.
 */
export function generateSampleToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    sub: "user-42",
    name: "Jane Doe",
    iss: "https://auth.example.com",
    aud: "debug-tools",
    iat: now - 3600,
    exp: now + 86400,
    nbf: now - 3600,
    jti: "tok_abc123",
  };

  const enc = (obj: object) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${enc(header)}.${enc(payload)}.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`;
}
