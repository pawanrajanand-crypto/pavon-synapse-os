import type { MetadataRoute } from "next";
import carcData from "@/data/carc-rarc.json";

const BASE_URL = "https://denial-control-room-os.netlify.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/dashboard`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/denial-codes`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${BASE_URL}/platform/denial-prevention`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/platform/root-cause-analysis`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/roi`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/security`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const carcRoutes: MetadataRoute.Sitemap = (carcData as { code: string }[]).map((c) => {
    const slug = c.code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {
      url: `${BASE_URL}/denial-codes/${slug}`,
      changeFrequency: "monthly",
      priority: 0.85,
    };
  });

  return [...staticRoutes, ...carcRoutes];
}
