import { gzipSync, gunzipSync } from "fflate";

export type Result =
  | { ok: true; data: string }
  | { ok: false; error: string };

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8(base64: string): Uint8Array {
  // Accept Base64URL too ("-" and "_", as in JWTs and URLs). The two
  // alphabets differ only in those two characters, so this is unambiguous.
  const binary = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function base64EncodeUtf8(input: string): Result {
  try {
    if (!input) return { ok: true, data: "" };
    const bytes = new TextEncoder().encode(input);
    return { ok: true, data: uint8ToBase64(bytes) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Encoding failed" };
  }
}

export function base64DecodeUtf8(input: string): Result {
  try {
    const trimmed = input.replace(/\s/g, "");
    if (!trimmed) return { ok: true, data: "" };
    const bytes = base64ToUint8(trimmed);
    return { ok: true, data: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch (e) {
    return { ok: false, error: friendlyBase64Error(e, "decode") };
  }
}

export function gzipThenBase64EncodeUtf8(input: string): Result {
  try {
    if (!input) return { ok: true, data: "" };
    const bytes = new TextEncoder().encode(input);
    const compressed = gzipSync(bytes);
    return { ok: true, data: uint8ToBase64(compressed) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Compression failed" };
  }
}

export function base64DecodeThenGunzipUtf8(input: string): Result {
  try {
    const trimmed = input.replace(/\s/g, "");
    if (!trimmed) return { ok: true, data: "" };
    const bytes = base64ToUint8(trimmed);
    const decompressed = gunzipSync(bytes);
    return { ok: true, data: new TextDecoder("utf-8", { fatal: true }).decode(decompressed) };
  } catch (e) {
    return { ok: false, error: friendlyBase64Error(e, "decompress") };
  }
}

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                   */
/* ------------------------------------------------------------------ */

/** Translate raw browser errors into actionable messages. */
function friendlyBase64Error(e: unknown, operation: "decode" | "decompress"): string {
  if (!(e instanceof Error)) {
    return operation === "decode"
      ? "The input is not valid Base64."
      : "The input is not valid Base64+Gzip data.";
  }
  const msg = e.message.toLowerCase();

  // atob / Base64 errors
  if (msg.includes("atob") || msg.includes("not correctly encoded") || msg.includes("invalid character")) {
    return "The input is not valid Base64. Check for typos or unsupported characters.";
  }

  // fflate / gzip errors
  if (msg.includes("gzip") || msg.includes("invalid") && operation === "decompress") {
    return "The input decoded from Base64, but is not valid Gzip data. Make sure the original content was compressed with Gzip before encoding.";
  }

  // TextDecoder UTF-8 errors
  if (msg.includes("utf") || msg.includes("decod")) {
    return "The decoded bytes are not valid UTF-8 text. The input may contain binary data that cannot be displayed as text.";
  }

  return operation === "decode"
    ? `Could not decode the input: ${e.message}`
    : `Could not decompress the input: ${e.message}`;
}
