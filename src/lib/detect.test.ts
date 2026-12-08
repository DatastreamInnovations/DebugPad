import { describe, it, expect } from "vitest";
import { gzipSync, strToU8 } from "fflate";
import { detectContent } from "./detect";
import { generateSampleToken } from "@/features/jwt-tool/lib";

const kinds = (input: string) => detectContent(input).map((d) => d.kind);
const first = (input: string) => detectContent(input)[0];

describe("detectContent", () => {
  it("returns nothing for empty input", () => {
    expect(detectContent("")).toEqual([]);
    expect(detectContent("  \n ")).toEqual([]);
  });

  it("recognises a JWT, with surrounding whitespace", () => {
    expect(kinds(`  ${generateSampleToken()}\n`)).toEqual(["jwt"]);
  });

  it("does not call three dotted words a JWT", () => {
    expect(kinds("www.example.com")).toEqual(["text"]);
  });

  it("recognises an otpauth URI", () => {
    expect(first("otpauth://totp/Acme:ada?secret=JBSWY3DPEHPK3PXP")).toMatchObject({
      kind: "otpauth",
      certain: true,
    });
  });

  it("recognises JSON by its opening bracket, valid or not", () => {
    expect(kinds('{"a":1}')).toEqual(["json", "text"]);
    expect(kinds("[1,2,")).toEqual(["json", "text"]);
  });

  it("recognises XML", () => {
    expect(kinds('<?xml version="1.0"?><a/>')).toEqual(["xml", "text"]);
    expect(kinds("<store><name>x</name></store>")).toEqual(["xml", "text"]);
    expect(kinds("< 5 apples")).toEqual(["text"]);
  });

  it("recognises gzip inside Base64 by its magic bytes", () => {
    const gz = gzipSync(strToU8('{"hello":"world"}'));
    const b64 = btoa(String.fromCharCode(...gz));
    expect(first(b64)).toMatchObject({ kind: "base64-gzip", certain: true });
  });

  it("is certain about Base64 with padding or symbols, or of some length", () => {
    expect(first("SGVsbG8sIFdvcmxkIQ==")).toMatchObject({ kind: "base64", certain: true });
    expect(first("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")).toMatchObject({
      kind: "base64",
      certain: true,
    });
  });

  it("is uncertain about a short word that happens to be valid Base64", () => {
    expect(first("password")).toMatchObject({ kind: "base64", certain: false });
    expect(kinds("password")).toEqual(["base64", "text"]);
  });

  it("treats everything else as plain text", () => {
    expect(kinds("Hello, World!")).toEqual(["text"]);
    expect(kinds("test")).toEqual(["text"]);
    expect(kinds("hello")).toEqual(["text"]);
  });
});
