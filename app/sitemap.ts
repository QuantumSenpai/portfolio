import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/cms-public";
import { canonical } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getPortfolio();
  return [
    ...["/", "/resume", "/privacy"].map(path => ({ url: canonical(path) })),
    ...projects.filter(project => project.featured).map(project => ({ url: canonical(`/work/${project.slug}`) })),
  ];
}
