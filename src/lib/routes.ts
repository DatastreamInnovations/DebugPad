import { getLiveTools } from "@/lib/tools/registry";

/** Static pages that are not derived from the tool registry. */
const STATIC_PATHS = [
  "/",
  "/tools",
  "/how-it-works",
  "/about",
  "/accessibility",
  "/contact",
  "/privacy",
  "/terms",
];

/** Pages that exist but carry `noindex`, so they stay out of the sitemap. */
export const NOINDEX_PATHS = ["/impressum"];

/** Every indexable path of the site. Used to build the sitemap. */
export function getIndexablePaths(): string[] {
  return [
    ...STATIC_PATHS,
    ...getLiveTools().flatMap((tool) => [
      `/tools/${tool.slug}`,
      `/tools/${tool.slug}/how-it-works`,
    ]),
  ];
}
