import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/seo";
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  toolSchema,
} from "./structured-data";

describe("breadcrumbSchema", () => {
  it("numbers items from 1 and uses absolute URLs", () => {
    const schema = breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
    ]);
    expect(schema.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
    ]);
  });
});

describe("faqSchema", () => {
  it("maps each item to a Question with an accepted Answer", () => {
    const schema = faqSchema([{ question: "Q?", answer: "A." }]);
    expect(schema.mainEntity).toEqual([
      {
        "@type": "Question",
        name: "Q?",
        acceptedAnswer: { "@type": "Answer", text: "A." },
      },
    ]);
  });
});

describe("toolSchema and articleSchema", () => {
  it("use absolute URLs", () => {
    expect(toolSchema({ slug: "jwt", name: "N", description: "D" }).url).toBe(
      `${SITE_URL}/tools/jwt`,
    );
    expect(
      articleSchema({ path: "/how-it-works", headline: "H", description: "D" }).url,
    ).toBe(`${SITE_URL}/how-it-works`);
  });
});

describe("JsonLd", () => {
  it("escapes < so content cannot close the script element", () => {
    const html = renderToStaticMarkup(
      createElement(JsonLd, { data: { text: "</script><b>x" } }),
    );
    expect(html).not.toContain("</script><b>");
    expect(html).toContain("\\u003c/script>");
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });
});
