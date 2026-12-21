import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/api", "/api/"],
    },
    sitemap: "https://www.storyssummit.net/sitemap.xml",
    host: "https://www.storyssummit.net",
  };
}
