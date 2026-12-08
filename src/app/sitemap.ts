import type { MetadataRoute } from "next";
import { getIndexablePaths } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return getIndexablePaths().map((path) => ({ url: absoluteUrl(path) }));
}
