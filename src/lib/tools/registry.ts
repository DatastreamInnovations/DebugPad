export interface ToolMeta {
  slug: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  featured?: boolean;
  status?: "stable" | "beta" | "coming-soon";
}

export const tools: ToolMeta[] = [
  {
    slug: "base64",
    name: "Base64 Encode/Decode",
    description:
      "Encode and decode Base64 strings, with optional gzip compression. Supports UTF-8.",
    category: "Encoding",
    tags: ["base64", "encode", "decode", "gzip", "text", "binary"],
    featured: true,
    status: "stable",
  },
  {
    slug: "jwt",
    name: "JWT Inspector",
    description:
      "Decode and inspect JSON Web Tokens. View header, payload, and claims with human-readable timestamps.",
    category: "Auth",
    tags: ["jwt", "token", "authentication", "claims", "decode"],
    featured: true,
    status: "stable",
  },
  {
    slug: "totp",
    name: "TOTP Generator",
    description:
      "Generate time-based one-time passwords from a secret. Configure digits, period, and algorithm, and check adjacent time windows.",
    category: "Auth",
    tags: ["totp", "otp", "2fa", "authentication", "token", "hmac"],
    featured: true,
    status: "stable",
  },
  {
    slug: "data-inspector",
    name: "JSON / XML Inspector",
    description:
      "Format, minify, and validate JSON or XML. Run JSONPath or XPath queries to inspect documents in the browser.",
    category: "Data",
    tags: ["json", "xml", "format", "minify", "validate", "jsonpath", "xpath", "query"],
    featured: true,
    status: "stable",
  },
  {
    slug: "json",
    name: "JSON Formatter & Validator",
    description:
      "Validate, pretty-print, and minify JSON with friendly error messages. Runs entirely in the browser.",
    category: "Data",
    tags: ["json", "format", "pretty-print", "minify", "validate", "lint"],
    featured: false,
    status: "stable",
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
