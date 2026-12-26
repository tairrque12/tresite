import type { MetadataRoute } from "next";

const DISALLOW = ["/admin", "/admin/", "/api", "/api/"];

const SEARCH_AND_AI_CRAWLERS = [
  "*",
  "Googlebot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: SEARCH_AND_AI_CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: DISALLOW,
    })),
    sitemap: "https://www.storyssummit.net/sitemap.xml",
    host: "https://www.storyssummit.net",
  };
}