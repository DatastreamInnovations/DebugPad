import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

/* ------------------------------------------------------------------ */
/*  Contrast of the semantic colour tokens in globals.css              */
/*                                                                     */
/*  Every role pairing the components use must meet WCAG 2.2 AA:       */
/*  4.5:1 for text (1.4.3), 3:1 for control boundaries (1.4.11).       */
/* ------------------------------------------------------------------ */

const css = readFileSync(path.resolve(__dirname, "globals.css"), "utf8");

function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in globals.css`);
  const block = css.slice(start, css.indexOf("}", start));
  const out: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    out[name] = value;
  }
  return out;
}

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const v = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = ["ink", "label", "muted", "link", "link-hover"];
const BACKGROUNDS = ["page", "surface", "sunken"];

describe.each([
  ["light", tokens(":root")],
  ["dark", tokens(".dark")],
])("%s theme tokens", (_theme, t) => {
  it("defines every token", () => {
    for (const name of [...TEXT, ...BACKGROUNDS, "line", "control", "signal", "on-signal"]) {
      expect(t[name], name).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it.each(TEXT.flatMap((text) => BACKGROUNDS.map((bg) => [text, bg])))(
    "text %s on %s is at least 4.5:1",
    (text, bg) => {
      expect(contrast(t[text], t[bg])).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(BACKGROUNDS)("control borders on %s are at least 3:1", (bg) => {
    expect(contrast(t.control, t[bg])).toBeGreaterThanOrEqual(3);
  });

  it("text on the signal colour is at least 4.5:1", () => {
    expect(contrast(t["on-signal"], t.signal)).toBeGreaterThanOrEqual(4.5);
  });
});
