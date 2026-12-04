import { notFound } from "next/navigation";
import { getPortfolio } from "@/lib/cms-public";
import { shareImage } from "@/components/share-image";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function ProjectImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { projects } = await getPortfolio();
  const project = projects.find(item => item.slug === slug && item.featured);
  if (!project) notFound();
  const description = project.discipline || project.status || project.description;
  return shareImage(project.title, description.length > 135 ? `${description.slice(0, 132).trimEnd()}…` : description);
}
