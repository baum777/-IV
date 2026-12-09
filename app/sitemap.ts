import type { MetadataRoute } from "next";

import { getSnapshot } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://iv.uniterasystems.com";
  const snapshot = await getSnapshot();
  const routes = [
    "",
    "/observatory",
    "/agents",
    "/desk/research",
    "/desk",
    "/desk/market",
    "/desk/memetic",
    "/desk/ecosystem",
    "/desk/decisions",
    "/desk/positions",
    "/economy",
    "/treasury",
    "/explorer",
    "/research",
    "/system",
    "/docs",
  ];
  const dynamic = [
    ...snapshot.decisions.map((decision) => `/explorer/${decision.id}`),
    ...snapshot.research.runs.map((run) => `/research/${run.id}`),
  ];
  return [...routes, ...dynamic].map((path) => ({
    url: `${base}${path}`,
    lastModified: ["/","/observatory","/agents","/economy","/research","/docs",""].includes(path) ? undefined : new Date(snapshot.generated_at),
    changeFrequency: path === "" ? "daily" : "hourly",
    priority: path === "" ? 1 : 0.7,
  }));
}
