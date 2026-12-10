import type { MetadataRoute } from "next";

// Canonical public origin and routes. Legacy archival surfaces (/desk/*,
// /treasury, /explorer, /system) are excluded from the canonical sitemap;
// they carry route-specific noindex instead. Build timestamps are never used
// as publication timestamps.
const SITE_ORIGIN = "https://iv.uniterasystems.com";
const CANONICAL_ROUTES = ["/", "/observatory", "/agents", "/economy", "/research", "/docs"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return CANONICAL_ROUTES.map((path) => ({
    url: `${SITE_ORIGIN}${path}`,
    lastModified: undefined,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}