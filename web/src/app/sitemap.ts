import type { MetadataRoute } from "next";
import { ARCHETYPES } from "@/lib/archetypes";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: `${base}${path}`,
    changeFrequency,
    priority,
  });
  return [
    page("", 1, "weekly"),
    page("/quiz", 0.9),
    page("/archetypes", 0.9),
    ...ARCHETYPES.map((a) => page(`/result/${a.slug}`, 0.8)),
    page("/report/sample", 0.7),
    page("/pricing", 0.6, "monthly"),
    page("/contact", 0.2, "yearly"),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
    page("/refunds", 0.2, "yearly"),
  ];
}
