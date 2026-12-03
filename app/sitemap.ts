import { projects } from "@/lib/data";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.SITE_URL ?? "https://getkisu.tech";

  return [
    { url: `${siteUrl}/resume` },
    ...projects.filter((project) => project.featured).map(({ slug }) => ({ url: `${siteUrl}/work/${slug}` })),
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
