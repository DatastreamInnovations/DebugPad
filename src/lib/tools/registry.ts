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

/** All tools except the one with the given slug. */
export function getRelatedTools(slug: string): ToolMeta[] {
  return tools.filter((t) => t.slug !== slug);
}
