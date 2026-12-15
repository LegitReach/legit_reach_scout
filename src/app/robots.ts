import type { MetadataRoute } from "next";

const SITE = "https://www.legitreach.com";

const PRIVATE_PATHS = ["/api/", "/legitbot/admin", "/legitbot/checkout", "/cpo/dashboard"];

// AI answer engines are allowed explicitly so LegitBot can be cited in their answers.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
