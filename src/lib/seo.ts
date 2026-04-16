import type { Metadata } from "next";

const SITE_NAME = "DebugTools";
const SITE_URL = "https://debugtools.dev";
const SITE_DESCRIPTION =
  "Free, fast, client-side developer tools. No tracking, no data sent to servers.";

export function buildMetadata(overrides: Metadata = {}): Metadata {
  const {
    openGraph: ogOverrides,
    twitter: twOverrides,
    ...restOverrides
  } = overrides;

  const title = overrides.title ?? SITE_NAME;
  const description =
    (overrides.description as string | undefined) ?? SITE_DESCRIPTION;

  return {
    ...restOverrides,
    title,
    description,
    metadataBase: new URL(SITE_URL),
    openGraph: {
      title: typeof title === "string" ? title : SITE_NAME,
      description,
      siteName: SITE_NAME,
      type: "website",
      ...(typeof ogOverrides === "object" ? ogOverrides : {}),
    },
    twitter: {
      card: "summary",
      title: typeof title === "string" ? title : SITE_NAME,
      description,
      ...(typeof twOverrides === "object" ? twOverrides : {}),
    },
  };
}

export function buildToolMetadata(tool: {
  name: string;
  description: string;
}): Metadata {
  return buildMetadata({
    title: tool.name,
    description: tool.description,
  });
}

export { SITE_NAME, SITE_URL, SITE_DESCRIPTION };
