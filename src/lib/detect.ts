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

  const compact = text.replace(/\s+/g, "");
  if (compact.length >= 8 && compact.length % 4 !== 1 && BASE64.test(compact)) {
    const bytes = decodeStart(compact);
    if (bytes) {
      // Gzip streams start with the bytes 1f 8b.
      if (bytes.charCodeAt(0) === 0x1f && bytes.charCodeAt(1) === 0x8b) {
        return [{ kind: "base64-gzip", label: "gzip-compressed Base64", certain: true }, asText];
      }
      // Letters and digits alone are valid Base64 but usually just a word.
      const certain = /[+/=_-]/.test(compact) || compact.length >= 24;
      return [{ kind: "base64", label: "Base64", certain }, asText];
    }
  }

  return [asText];
}

/** Decode the first bytes of a Base64 or Base64URL string, or null if it is not one. */
function decodeStart(compact: string): string | null {
  const head = compact.slice(0, 8).replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  try {
    return atob(head.padEnd(Math.ceil(head.length / 4) * 4, "="));
  } catch {
    return null;
  }
}
