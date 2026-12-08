import { absoluteUrl, SITE_NAME, SITE_SUMMARY } from "@/lib/seo";

export interface Crumb {
  name: string;
  /** Site path such as "/tools/jwt". */
  path: string;
}

export interface FaqItem {
  question: string;
  /** Plain text: the same string is rendered on the page and in JSON-LD. */
  answer: string;
}

const CONTEXT = "https://schema.org";

export function websiteSchema() {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_SUMMARY,
    inLanguage: "en",
  };
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function toolSchema(tool: {
  slug: string;
  name: string;
  description: string;
}) {
  return {
    "@context": CONTEXT,
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.description,
    url: absoluteUrl(`/tools/${tool.slug}`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
}

export function articleSchema(article: {
  path: string;
  headline: string;
  description: string;
}) {
  return {
    "@context": CONTEXT,
    "@type": "Article",
    headline: article.headline,
    description: article.description,
    url: absoluteUrl(article.path),
    mainEntityOfPage: absoluteUrl(article.path),
    inLanguage: "en",
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
