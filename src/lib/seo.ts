import type { Metadata } from "next";

const SITE_NAME = "DebugPad";
// Single source for canonical URLs, the sitemap, Open Graph and JSON-LD.
// Change this one value if the site moves to another domain.
const SITE_URL = "https://debugpad.dev";
const SITE_DESCRIPTION =
  "Free, fast, client-side developer tools. No ads, no cookies; your input stays in your browser.";
/** Neutral summary for structured data and the web manifest. */
const SITE_SUMMARY = "Free developer tools that run in your browser.";
const OG_IMAGE = "/og.png";

/** Absolute URL for a site path such as "/tools/jwt". */
export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** The title as it appears in <title>, including the brand suffix. */
function socialTitle(title: Metadata["title"]): string {
  if (typeof title === "string") return `${title} — ${SITE_NAME}`;
  if (title && typeof title === "object" && "absolute" in title) {
    return title.absolute;
  }
  return SITE_NAME;
}

/**
 * Build page metadata.
 *
 * `path` is the canonical path of the page ("/", "/tools/jwt"). Pass `null`
 * only where no canonical URL applies, such as the root layout defaults.
 */
export function buildMetadata(
  path: string | null,
  overrides: Metadata = {},
): Metadata {
  const {
    openGraph: ogOverrides,
    twitter: twOverrides,
    ...restOverrides
  } = overrides;

  const title = overrides.title ?? SITE_NAME;
  const description =
    (overrides.description as string | undefined) ?? SITE_DESCRIPTION;
  const shareTitle = socialTitle(title);

  return {
    ...restOverrides,
    title,
    description,
    metadataBase: new URL(SITE_URL),
    ...(path !== null
      ? { alternates: { ...restOverrides.alternates, canonical: path } }
      : {}),
    openGraph: {
      title: shareTitle,
      description,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
      ...(path !== null ? { url: path } : {}),
      ...(typeof ogOverrides === "object" ? ogOverrides : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [OG_IMAGE],
      ...(typeof twOverrides === "object" ? twOverrides : {}),
    },
  };
}

export function buildToolMetadata(tool: {
  slug: string;
  name: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
}): Metadata {
  return buildMetadata(`/tools/${tool.slug}`, {
    title: tool.seoTitle ?? tool.name,
    description: tool.seoDescription ?? tool.description,
  });
}

export { SITE_NAME, SITE_URL, SITE_DESCRIPTION, SITE_SUMMARY };
