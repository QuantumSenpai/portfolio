import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, Cpu, Database, Network, Server } from "lucide-react";
import { ProjectPreview } from "./project-preview";
import type { Project } from "@/lib/data";

export function ProjectMedia({ project }: { project: Project }) {
  if (project.image) {
    return (
      <figure className="work-media screenshot">
        <Image src={project.image} alt={project.imageAlt ?? `${project.title} product interface`} fill sizes="(max-width: 767px) 92vw, 60vw" />
        {project.preview && <ProjectPreview preview={project.preview} />}
        <figcaption>{project.preview ? project.preview.label : project.slug === "ocquota" ? "Terminal preview · fixture data" : project.slug === "orbit" ? "Workspace screenshot · demo data" : "Product screenshot"}</figcaption>
      </figure>
    );
  }
  if (project.slug === "kamui-cloud") {
    return (
      <figure className="work-media kamui-art">
        <div className="kamui-grid" role="img" aria-label="A coordinator connects the Store, Run, Train and Infer services.">
          <div className="diagram-center"><Network /><span>Coordinator</span></div>
          <div className="diagram-branches">
            <span><Database />Store</span><span><Box />Run</span>
            <span><Cpu />Train</span><span><Server />Infer</span>
          </div>
        </div>
        <figcaption>Conceptual architecture</figcaption>
      </figure>
    );
  }
  if (project.slug === "bodhini") {
    return (
      <figure className="work-media bodhini-art">
        <div className="bodhini-phone" role="img" aria-label="Concept artwork showing Bodhini’s scan, review and save workflow with no identifying data.">
          <Image src="/work/bodhini-mark.webp" width={27} height={27} alt="" />
          <span>Scan &amp; review</span>
          <div className="bodhini-scan"><i /><i /><i /></div>
          <span className="bodhini-save">Review extracted fields</span>
        </div>
        <figcaption>Concept preview</figcaption>
      </figure>
    );
  }
  if (project.slug === "origintrace") {
    return (
      <figure className="work-media origin-art">
        <div className="origin-pair">
          <div><Image src="/work/origintrace.webp" alt="Repository sample image" fill sizes="(max-width: 767px) 43vw, 28vw" /><span>Original</span></div>
          <div><Image src="/work/origintrace.webp" alt="The same sample with a tighter crop" fill sizes="(max-width: 767px) 43vw, 28vw" /><span>Crop variant</span></div>
        </div>
        <figcaption>Concept comparison · repository sample</figcaption>
      </figure>
    );
  }
  return null;
}

export function ProjectLinks({ project, caseLink = true }: { project: Project; caseLink?: boolean }) {
  return (
    <div className="actions project-links">
      {caseLink && <Link className="text-link" href={`/work/${project.slug}`}>Case study <ArrowRight /></Link>}
      {project.repoUrl && <a className="text-link" href={project.repoUrl}>Repository <ArrowUpRight /></a>}
      {project.distribution?.map(({ label, url }) => <a key={url} className="text-link" href={url}>{label} <ArrowUpRight /></a>)}
      {project.liveUrl && <a className="text-link" href={project.liveUrl}>{project.slug === "orbit" ? "Hosted preview" : "Live demo"} <ArrowUpRight /></a>}
    </div>
  );
}
