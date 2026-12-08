/** Kinds of pasted content the site can recognise. See @/lib/detect. */
export type ContentKind =
  | "jwt"
  | "otpauth"
  | "json"
  | "xml"
  | "base64"
  | "base64-gzip"
  | "text";

export interface ToolMeta {
  slug: string;
  name: string;
  /** Compact label for tight spaces such as the header tool switcher. */
  shortName: string;
  /** Content this tool can open, most natural fit first. */
  accepts: ContentKind[];
  description: string;
  category: string;
  tags: string[];
  featured?: boolean;
  status?: "stable" | "beta" | "coming-soon";
  /** Search-facing <title>, without the site suffix. Falls back to `name`. */
  seoTitle?: string;
  /** Search-facing meta description. Falls back to `description`. */
  seoDescription?: string;
  /** Page heading on the tool page. Falls back to `name`. */
  h1?: string;
}

export const tools: ToolMeta[] = [
  {
    slug: "base64",
    name: "Base64 Encode/Decode",
    shortName: "Base64",
    accepts: ["base64", "base64-gzip", "text"],
    description:
      "Encode and decode Base64 strings, with optional gzip compression. Supports UTF-8.",
    category: "Encoding",
    tags: ["base64", "encode", "decode", "gzip", "text", "binary"],
    featured: true,
    status: "stable",
    seoTitle: "Base64 Encode & Decode Online with Gzip",
    seoDescription:
      "Encode text to Base64 or decode it back in your browser. Optional gzip compression for compressed payloads, with full UTF-8 support.",
    h1: "Base64 Encoder & Decoder",
  },
  {
    slug: "jwt",
    name: "JWT Inspector",
    shortName: "JWT",
    accepts: ["jwt"],
    description:
      "Decode and inspect JSON Web Tokens. View header, payload, and claims with human-readable timestamps.",
    category: "Auth",
    tags: ["jwt", "token", "authentication", "claims", "decode"],
    featured: true,
    status: "stable",
    seoTitle: "JWT Decoder & Inspector Online",
    seoDescription:
      "Paste a JSON Web Token to decode its header and payload in your browser. See standard claims and expiry as readable dates.",
    h1: "JWT Decoder & Inspector",
  },
  {
    slug: "totp",
    name: "TOTP Generator",
    shortName: "TOTP",
    accepts: ["otpauth"],
    description:
      "Generate time-based one-time passwords from a secret. Configure digits, period, and algorithm, and check adjacent time windows.",
    category: "Auth",
    tags: ["totp", "otp", "2fa", "authentication", "token", "hmac"],
    featured: true,
    status: "stable",
    seoTitle: "TOTP Generator: 2FA Codes from a Secret",
    seoDescription:
      "Generate TOTP codes from a Base32 secret or otpauth URI in your browser. Set digits, period, and algorithm, and see the previous and next code.",
  },
  {
    slug: "data-inspector",
    name: "JSON / XML Inspector",
    shortName: "Inspector",
    accepts: ["json", "xml"],
    description:
      "Run JSONPath or XPath queries against JSON and XML documents. Also formats, minifies, and validates both in the browser.",
    category: "Data",
    tags: ["json", "xml", "format", "minify", "validate", "jsonpath", "xpath", "query"],
    featured: true,
    status: "stable",
    seoTitle: "JSONPath & XPath Tester for JSON and XML",
    seoDescription:
      "Run JSONPath queries on JSON and XPath queries on XML in your browser. Also formats, minifies, and validates both formats.",
    h1: "JSON / XML Inspector with JSONPath & XPath",
  },
  {
    slug: "json",
    name: "JSON Formatter & Validator",
    shortName: "JSON",
    accepts: ["json"],
    description:
      "Validate, pretty-print, and minify JSON with friendly error messages. Runs entirely in the browser.",
    category: "Data",
    tags: ["json", "format", "pretty-print", "minify", "validate", "lint"],
    featured: true,
    status: "stable",
    seoTitle: "JSON Formatter & Validator Online",
    seoDescription:
      "Format, validate, and minify JSON in your browser. Syntax errors are reported with a readable message.",
  },
];

/** All categories present in the registry, in alphabetical order. */
export function getCategories(): string[] {
  return [...new Set(tools.map((t) => t.category))].sort();
}

/** Tools marked as featured (or all if none are flagged). */
export function getFeaturedTools(): ToolMeta[] {
  const featured = tools.filter((t) => t.featured);
  return featured.length > 0 ? featured : tools;
}

/** Tools that have a page: everything except "coming-soon" entries. */
export function getLiveTools(): ToolMeta[] {
  return tools.filter((t) => t.status !== "coming-soon");
}

/**
 * Live tools that can open the given kind of content. A tool that lists the
 * kind first comes before one that merely also handles it; among equals,
 * the more specialised tool (fewer kinds) wins.
 */
export function getToolsAccepting(kind: ContentKind): ToolMeta[] {
  return getLiveTools()
    .filter((t) => t.accepts.includes(kind))
    .sort(
      (a, b) =>
        a.accepts.indexOf(kind) - b.accepts.indexOf(kind) ||
        a.accepts.length - b.accepts.length,
    );
}

/** Look up a single tool by slug. */
export function getToolBySlug(slug: string): ToolMeta | undefined {
  return tools.find((t) => t.slug === slug);
}

/**
 * Related tools ranked by relevance to the given slug.
 *
 * Scoring: +2 for same category, +1 per shared tag.
 * Results are sorted by score (descending) then by name, capped at `max`.
 */
export function getRelatedTools(slug: string, max = 3): ToolMeta[] {
  const source = tools.find((t) => t.slug === slug);
  if (!source) return tools.slice(0, max);

  const sourceTags = new Set(source.tags);

  return tools
    .filter((t) => t.slug !== slug)
    .map((t) => {
      const sharedTags = t.tags.filter((tag) => sourceTags.has(tag)).length;
      const categoryBonus = t.category === source.category ? 2 : 0;
      return { tool: t, score: categoryBonus + sharedTags };
    })
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .slice(0, max)
    .map((entry) => entry.tool);
}
