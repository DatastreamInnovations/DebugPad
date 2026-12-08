import { describe, expect, it } from "vitest";
import { tools } from "@/lib/tools/registry";
import { absoluteUrl, buildMetadata, buildToolMetadata, SITE_NAME, SITE_URL } from "./seo";

describe("absoluteUrl", () => {
  it("returns the bare site URL for the home page", () => {
    expect(absoluteUrl("/")).toBe(SITE_URL);
  });

  it("appends other paths", () => {
    expect(absoluteUrl("/tools/jwt")).toBe(`${SITE_URL}/tools/jwt`);
  });
});

describe("buildMetadata", () => {
  it("sets canonical and og:url from the path", () => {
    const meta = buildMetadata("/about", { title: "About" });
    expect(meta.alternates?.canonical).toBe("/about");
    expect(meta.openGraph?.url).toBe("/about");
    expect(meta.metadataBase?.toString()).toBe(`${SITE_URL}/`);
  });

  it("omits canonical when the path is null", () => {
    const meta = buildMetadata(null);
    expect(meta.alternates).toBeUndefined();
    expect(meta.openGraph?.url).toBeUndefined();
  });

  it("adds the brand suffix to social titles", () => {
    const meta = buildMetadata("/about", { title: "About" });
    expect(meta.title).toBe("About");
    expect(meta.openGraph?.title).toBe(`About — ${SITE_NAME}`);
    expect(meta.twitter?.title).toBe(`About — ${SITE_NAME}`);
  });

  it("uses an absolute title unchanged", () => {
    const meta = buildMetadata("/", { title: { absolute: "Custom" } });
    expect(meta.openGraph?.title).toBe("Custom");
  });

  it("keeps page overrides such as og:type", () => {
    const meta = buildMetadata("/how-it-works", {
      title: "Guide",
      openGraph: { type: "article" },
    });
    expect(meta.openGraph).toMatchObject({ type: "article", url: "/how-it-works" });
  });

  it("includes a share image", () => {
    const meta = buildMetadata("/about", { title: "About" });
    expect(meta.openGraph?.images).toBeTruthy();
    expect(meta.twitter?.images).toBeTruthy();
  });
});

describe("buildToolMetadata", () => {
  it("prefers the registry SEO fields", () => {
    const meta = buildToolMetadata({
      slug: "x",
      name: "Name",
      description: "Description",
      seoTitle: "SEO title",
      seoDescription: "SEO description",
    });
    expect(meta.title).toBe("SEO title");
    expect(meta.description).toBe("SEO description");
    expect(meta.alternates?.canonical).toBe("/tools/x");
  });

  it("falls back to name and description", () => {
    const meta = buildToolMetadata({ slug: "x", name: "Name", description: "Description" });
    expect(meta.title).toBe("Name");
    expect(meta.description).toBe("Description");
  });

  it("keeps every tool title and description within search snippet limits", () => {
    for (const tool of tools) {
      const meta = buildToolMetadata(tool);
      expect(`${meta.title} — ${SITE_NAME}`.length, tool.slug).toBeLessThanOrEqual(60);
      expect((meta.description as string).length, tool.slug).toBeLessThanOrEqual(160);
    }
  });
});
