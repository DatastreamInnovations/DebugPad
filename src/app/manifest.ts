import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_SUMMARY } from "@/lib/seo";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_SUMMARY,
    start_url: "/",
    display: "browser",
    background_color: "#030712",
    theme_color: "#111827",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
  };
}
