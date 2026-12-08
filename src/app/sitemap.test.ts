import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/seo";
import { tools } from "@/lib/tools/registry";
import sitemap from "./sitemap";

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("lists every tool and its guide", () => {
    for (const tool of tools) {
      expect(urls).toContain(`${SITE_URL}/tools/${tool.slug}`);
      expect(urls).toContain(`${SITE_URL}/tools/${tool.slug}/how-it-works`);
    }
  });

  it("lists the home page without a trailing slash", () => {
    expect(urls).toContain(SITE_URL);
  });

  it("has no duplicates and only absolute URLs on the site host", () => {
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url.startsWith(SITE_URL)).toBe(true);
  });
});
