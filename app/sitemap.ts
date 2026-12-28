import type { MetadataRoute } from "next";
import { canonical } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/resume", "/privacy"].map(path => ({ url: canonical(path) }));
}
