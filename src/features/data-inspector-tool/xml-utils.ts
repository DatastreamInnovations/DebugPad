import type { FormatResult, QueryResult } from "./types";

export function validateXml(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Empty input" };
  try {
    const doc = new DOMParser().parseFromString(trimmed, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) return { ok: false, error: cleanXmlError(err) };
    return { ok: true, data: "Valid XML" };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Failed to parse XML",
    };
  }
}

export function formatXml(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const doc = new DOMParser().parseFromString(trimmed, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) return { ok: false, error: cleanXmlError(err) };

    let result = "";
    const declMatch = trimmed.match(/^<\?xml[^?]*\?>/);
    if (declMatch) result += declMatch[0] + "\n";

    result += serializeNode(doc.documentElement, 0);
    return { ok: true, data: result };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Failed to format XML",
    };
  }
}

export function minifyXml(input: string): FormatResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: true, data: "" };
  try {
    const doc = new DOMParser().parseFromString(trimmed, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) return { ok: false, error: cleanXmlError(err) };

    stripWhitespace(doc.documentElement);

    const serializer = new XMLSerializer();
    let result = serializer.serializeToString(doc.documentElement);

    const declMatch = trimmed.match(/^<\?xml[^?]*\?>/);
    if (declMatch) result = declMatch[0] + result;

    return { ok: true, data: result };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Failed to minify XML",
    };
  }
}

export function executeXPath(input: string, xpath: string): QueryResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "No XML input" };
  if (!xpath.trim()) return { ok: false, error: "No XPath expression" };

  try {
    const doc = new DOMParser().parseFromString(trimmed, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err)
      return {
        ok: false,
        error: "Invalid XML: " + cleanXmlError(err),
      };

    const anyResult = doc.evaluate(
      xpath.trim(),
      doc.documentElement,
      null,
      XPathResult.ANY_TYPE,
      null,
    );

    switch (anyResult.resultType) {
      case XPathResult.NUMBER_TYPE:
        return {
          ok: true,
          results: [String(anyResult.numberValue)],
          count: 1,
        };
      case XPathResult.STRING_TYPE:
        return { ok: true, results: [anyResult.stringValue], count: 1 };
      case XPathResult.BOOLEAN_TYPE:
        return {
          ok: true,
          results: [String(anyResult.booleanValue)],
          count: 1,
        };
      default: {
        const snapshot = doc.evaluate(
          xpath.trim(),
          doc.documentElement,
          null,
          XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
          null,
        );
        const results: string[] = [];
        for (let i = 0; i < snapshot.snapshotLength; i++) {
          const node = snapshot.snapshotItem(i);
          if (!node) continue;
          results.push(serializeXPathNode(node));
        }
        return { ok: true, results, count: results.length };
      }
    }
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid XPath expression",
    };
  }
}

/* ------------------------------------------------------------------ */
/*  Internal helpers                                                   */
/* ------------------------------------------------------------------ */

/**
 * Extract a concise, user-friendly error from a DOMParser parsererror element.
 * Browsers produce verbose multi-line dumps — we keep only the first
 * meaningful line (the actual error description with position info).
 */
function cleanXmlError(el: Element): string {
  const raw = el.textContent?.trim() || "";
  if (!raw) return "Invalid XML";

  // Chrome: "This page contains the following errors:\nerror on line 3 at column 5: ..."
  // Firefox: "XML Parsing Error: mismatched tag\nLocation: ...\nLine Number 3, Column 5:"
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    // Chrome: grab the "error on line X at column Y: description" line
    if (/^error on line/i.test(line)) {
      return "Invalid XML: " + line.charAt(0).toUpperCase() + line.slice(1);
    }
    // Firefox: grab the "XML Parsing Error: ..." line
    if (/^XML Parsing Error/i.test(line)) {
      return line;
    }
  }

  // Fallback: first line only, capped for display
  const first = lines[0];
  if (first.length > 120) return first.slice(0, 120) + "\u2026";
  return first;
}

const INDENT = "  ";

function serializeNode(node: Node, depth: number): string {
  const pad = INDENT.repeat(depth);

  if (node.nodeType === 1) {
    const el = node as Element;
    let attrs = "";
    for (const attr of Array.from(el.attributes)) {
      attrs += ` ${attr.name}="${escapeAttr(attr.value)}"`;
    }

    const children = Array.from(el.childNodes).filter(isSignificant);

    if (children.length === 0) {
      return `${pad}<${el.tagName}${attrs} />`;
    }

    if (children.length === 1 && children[0].nodeType === 3) {
      return `${pad}<${el.tagName}${attrs}>${escapeText(children[0].textContent || "")}</${el.tagName}>`;
    }

    const inner = children
      .map((c) => serializeNode(c, depth + 1))
      .join("\n");
    return `${pad}<${el.tagName}${attrs}>\n${inner}\n${pad}</${el.tagName}>`;
  }

  if (node.nodeType === 3) {
    const text = (node.textContent || "").trim();
    return text ? `${pad}${escapeText(text)}` : "";
  }

  if (node.nodeType === 8) {
    return `${pad}<!--${node.textContent || ""}-->`;
  }

  if (node.nodeType === 4) {
    return `${pad}<![CDATA[${node.textContent || ""}]]>`;
  }

  return "";
}

function isSignificant(node: Node): boolean {
  if (node.nodeType === 3) return (node.textContent || "").trim().length > 0;
  return true;
}

function escapeText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripWhitespace(el: Element): void {
  const toRemove: Node[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 3 && (child.textContent || "").trim() === "") {
      toRemove.push(child);
    } else if (child.nodeType === 1) {
      stripWhitespace(child as Element);
    }
  }
  toRemove.forEach((n) => el.removeChild(n));
}

function serializeXPathNode(node: Node): string {
  if (node.nodeType === 2) return (node as Attr).value;
  if (node.nodeType === 3) return node.textContent || "";
  if (node.nodeType === 1)
    return new XMLSerializer().serializeToString(node);
  return node.textContent || "";
}
