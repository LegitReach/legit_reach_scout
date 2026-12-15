import type { MetadataRoute } from "next";

const SITE = "https://www.legitreach.com";

const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/traction", priority: 0.8, changeFrequency: "weekly" },
  { path: "/legitbot", priority: 0.7, changeFrequency: "monthly" },
  { path: "/legitbot/pricing", priority: 0.6, changeFrequency: "monthly" },
  { path: "/legitbot/api", priority: 0.5, changeFrequency: "monthly" },
  { path: "/legitbot/legal", priority: 0.3, changeFrequency: "yearly" },
  { path: "/legitbot/legal/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/ai-disclosure", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/data-license", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/subprocessors", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/financial-information", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legitbot/legal/export-controls", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
