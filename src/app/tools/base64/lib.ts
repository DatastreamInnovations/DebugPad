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
  const binary = atob(base64);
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
    return { ok: false, error: e instanceof Error ? e.message : "Invalid Base64 input" };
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
    return { ok: false, error: e instanceof Error ? e.message : "Invalid Base64+Gzip input" };
  }
}
