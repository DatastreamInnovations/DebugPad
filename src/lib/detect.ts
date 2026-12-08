import { parseJwt } from "@/features/jwt-tool/lib";
import type { ContentKind } from "@/lib/tools/registry";

export interface Detection {
  kind: ContentKind;
  /** How the content is named to the user, e.g. "a JWT". */
  label: string;
  /**
   * False when the text merely could be this (short Base64 looks like any
   * word). Uncertain detections are offered as a choice, never assumed.
   */
  certain: boolean;
}

const BASE64 = /^[A-Za-z0-9+/_-]+={0,2}$/;

/**
 * Work out what a piece of pasted text is, most likely reading first.
 * Pure and synchronous. It never throws and never sends the text anywhere.
 * Plain text is always a last, uncertain candidate: anything can be encoded.
 */
export function detectContent(input: string): Detection[] {
  const text = input.trim();
  if (!text) return [];

  if (/^otpauth:\/\//i.test(text)) {
    return [{ kind: "otpauth", label: "an otpauth:// URI", certain: true }];
  }

  // A JWT is three Base64URL parts whose first two decode to JSON objects.
  if (parseJwt(text).ok) {
    return [{ kind: "jwt", label: "a JWT", certain: true }];
  }

  const asText: Detection = { kind: "text", label: "plain text", certain: false };

  if (text[0] === "{" || text[0] === "[") {
    return [{ kind: "json", label: "JSON", certain: true }, asText];
  }

  if (text[0] === "<" && /^<[?!A-Za-z]/.test(text)) {
    return [{ kind: "xml", label: "XML", certain: true }, asText];
  }

  // Base64 may be wrapped over several lines, but never contains spaces.
  const compact = text.replace(/[\r\n]+/g, "");
  if (compact.length >= 8 && compact.length % 4 !== 1 && BASE64.test(compact)) {
    const decoded = decode(compact);
    if (decoded !== null) {
      // Gzip streams start with the bytes 1f 8b.
      if (decoded.charCodeAt(0) === 0x1f && decoded.charCodeAt(1) === 0x8b) {
        return [{ kind: "base64-gzip", label: "gzip-compressed Base64", certain: true }, asText];
      }
      // Almost any run of letters, digits, "-" or "/" is valid Base64 (a
      // UUID, a path, a word). Only call it Base64 with confidence when it
      // decodes to readable text; otherwise it is one possibility of two.
      return [{ kind: "base64", label: "Base64", certain: isReadableText(decoded) }, asText];
    }
  }

  return [asText];
}

/** Longest prefix examined. Enough to judge, and bounded for huge pastes. */
const SAMPLE_LENGTH = 4096;

/** Decode (a prefix of) a Base64 or Base64URL string to a byte string, or null. */
function decode(compact: string): string | null {
  const sample = compact.length > SAMPLE_LENGTH ? compact.slice(0, SAMPLE_LENGTH) : compact;
  try {
    return atob(sample.replace(/-/g, "+").replace(/_/g, "/"));
  } catch {
    return null;
  }
}

/** True if the bytes are valid UTF-8 without control characters. */
function isReadableText(byteString: string): boolean {
  const bytes = Uint8Array.from(byteString, (ch) => ch.charCodeAt(0));
  let text: string;
  try {
    // A sampled prefix may end inside a multi-byte character: allow that.
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes, {
      stream: byteString.length >= (SAMPLE_LENGTH / 4) * 3,
    });
  } catch {
    return false;
  }
  return text.length > 0 && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text);
}
