/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from "vitest";
import {
  validateXml,
  formatXml,
  minifyXml,
  executeXPath,
} from "./xml-utils";

const SIMPLE_XML = '<root><item id="1">Hello</item><item id="2">World</item></root>';

describe("validateXml", () => {
  it("validates well-formed XML", () => {
    expect(validateXml(SIMPLE_XML)).toEqual({ ok: true, data: "Valid XML" });
  });

  it("validates XML with declaration", () => {
    expect(validateXml('<?xml version="1.0"?><root/>')).toEqual({
      ok: true,
      data: "Valid XML",
    });
  });

  it("returns error for empty input", () => {
    const r = validateXml("");
    expect(r.ok).toBe(false);
  });

  it("returns error for malformed XML", () => {
    const r = validateXml("<root><unclosed>");
    expect(r.ok).toBe(false);
  });

  it("returns error for non-XML text", () => {
    const r = validateXml("just plain text");
    expect(r.ok).toBe(false);
  });
});

describe("formatXml", () => {
  it("formats compact XML with indentation", () => {
    const r = formatXml(SIMPLE_XML);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).toContain("\n");
      expect(r.data).toContain("  <item");
    }
  });

  it("returns empty for empty input", () => {
    expect(formatXml("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid XML", () => {
    const r = formatXml("<bad<>");
    expect(r.ok).toBe(false);
  });

  it("preserves self-closing tags", () => {
    const r = formatXml("<root><empty/></root>");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toContain("/>");
  });

  it("preserves XML declaration", () => {
    const r = formatXml('<?xml version="1.0"?><root><a>1</a></root>');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toMatch(/^<\?xml/);
  });
});

describe("minifyXml", () => {
  it("removes whitespace between tags", () => {
    const formatted = "<root>\n  <a>1</a>\n  <b>2</b>\n</root>";
    const r = minifyXml(formatted);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data).not.toContain("\n");
      expect(r.data).toContain("<a>1</a>");
    }
  });

  it("returns empty for empty input", () => {
    expect(minifyXml("")).toEqual({ ok: true, data: "" });
  });

  it("returns error for invalid XML", () => {
    const r = minifyXml("<bad<>");
    expect(r.ok).toBe(false);
  });

  it("preserves XML declaration", () => {
    const r = minifyXml('<?xml version="1.0"?>\n<root>\n  <a/>\n</root>');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toMatch(/^<\?xml/);
  });
});

describe("executeXPath", () => {
  it("selects elements by tag name", () => {
    const r = executeXPath(SIMPLE_XML, "//item");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(2);
    }
  });

  it("selects text content", () => {
    const r = executeXPath(SIMPLE_XML, "//item[1]/text()");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(1);
      expect(r.results[0]).toBe("Hello");
    }
  });

  it("selects attribute values", () => {
    const r = executeXPath(SIMPLE_XML, "//item/@id");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(2);
      expect(r.results).toContain("1");
      expect(r.results).toContain("2");
    }
  });

  it("evaluates count() as number", () => {
    const r = executeXPath(SIMPLE_XML, "count(//item)");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.count).toBe(1);
      expect(r.results[0]).toBe("2");
    }
  });

  it("evaluates string() function", () => {
    const r = executeXPath(SIMPLE_XML, "string(//item[1])");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.results[0]).toBe("Hello");
    }
  });

  it("returns empty for no matches", () => {
    const r = executeXPath(SIMPLE_XML, "//nonexistent");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.count).toBe(0);
  });

  it("returns error for empty input", () => {
    const r = executeXPath("", "//a");
    expect(r.ok).toBe(false);
  });

  it("returns error for empty XPath", () => {
    const r = executeXPath(SIMPLE_XML, "");
    expect(r.ok).toBe(false);
  });

  it("returns error for invalid XML", () => {
    const r = executeXPath("<bad<>", "//a");
    expect(r.ok).toBe(false);
  });

  it("returns error for invalid XPath", () => {
    const r = executeXPath(SIMPLE_XML, "///[[[");
    expect(r.ok).toBe(false);
  });
});
