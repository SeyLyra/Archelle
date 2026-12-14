import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or personal pages: admin, APIs, shop redirects, and anyone's own report.
      disallow: ["/admin", "/api/", "/go/", "/r/", "/report/mine", "/report/create"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
