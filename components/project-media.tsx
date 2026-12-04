import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProjectPreview } from "./project-preview";
import type { Project } from "@/lib/data";

export function ProjectMedia({ project }: { project: Project }) {
  const alternate = {
    "kamui-cloud": { src: "/work/kamui-mark.webp", alt: "Original Kamui Cloud project mark", caption: "Original repository artwork" },
    bodhini: { src: "/work/bodhini-flow.svg", alt: "Bodhini’s five-step scan, read, verify, save and fill workflow", caption: "Original repository artwork" },
    origintrace: { src: "/work/origintrace.webp", alt: "Original image from the OriginTrace repository’s example data", caption: "Repository sample image" },
  }[project.slug];

  if (!project.image && !alternate) return null;
  const src = project.image ?? alternate?.src;
  if (!src) return null;
  const caption = project.preview?.label ?? alternate?.caption ?? (project.slug === "ocquota" ? "Terminal preview with fixture data" : project.slug === "orbit" ? "Workspace screenshot with demo data" : "Product screenshot");

  return (
    <figure className={`work-media media-${project.slug}`}>
      <div className="work-image">
        {project.preview ? <ProjectPreview preview={project.preview} poster={src} /> : (
          <Image src={src} alt={project.imageAlt ?? alternate?.alt ?? `${project.title} product interface`} fill sizes="(max-width: 760px) 90vw, 48vw" />
        )}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function ProjectLinks({ project, caseLink = true }: { project: Project; caseLink?: boolean }) {
  return (
    <div className="actions project-links">
      {caseLink && <Link prefetch={false} className="text-link" href={`/work/${project.slug}`}>Case study <ArrowRight /></Link>}
      {project.repoUrl && <a className="text-link" href={project.repoUrl}>Repository <ArrowUpRight /></a>}
      {project.distribution?.map(({ label, url }) => <a key={url} className="text-link" href={url}>{label} <ArrowUpRight /></a>)}
      {project.liveUrl && <a className="text-link" href={project.liveUrl}>{project.slug === "orbit" ? "Hosted preview" : "Live demo"} <ArrowUpRight /></a>}
    </div>
  );
}
