import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, Cpu, Database, Network, Server } from "lucide-react";
import { projects, reposSection, type Project } from "@/lib/data";

const exhibitionOrder = ["kamui-cloud", "orbit", "fraudlens"];
const exhibits = exhibitionOrder.flatMap((slug) => projects.filter((project) => project.slug === slug));

export function ProjectMedia({ project }: { project: Project }) {
  if (project.image) {
    return (
      <figure className="work-media screenshot">
        <Image src={project.image} alt={`${project.title} product interface`} fill sizes="(max-width: 767px) 92vw, 60vw" />
        <figcaption>Product screenshot</figcaption>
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
  if (project.slug === "orbit") {
    return (
      <figure className="work-media orbit-art">
        <div className="orbit-rings" aria-hidden="true">
          <Image src="/work/orbit.svg" width={128} height={128} alt="" unoptimized />
        </div>
        <figcaption>Concept artwork · Orbit mark</figcaption>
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
      {project.liveUrl && <a className="text-link" href={project.liveUrl}>{project.slug === "orbit" ? "Hosted preview" : "Live demo"} <ArrowUpRight /></a>}
    </div>
  );
}

export function Work() {
  const archive = projects.filter((project) => project.featured && !exhibitionOrder.includes(project.slug));
  return (
    <section className="shell section" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-head">
        <div><p className="eyebrow">01 / Work</p><h2 id="work-title">Selected work</h2></div>
        <nav className="work-index" aria-label="Featured projects">
          {exhibits.map((project, index) => <a key={project.slug} href={`#${project.slug}`} aria-label={project.title}>{String(index + 1).padStart(2, "0")}</a>)}
        </nav>
      </div>
      {exhibits.map((project, index) => (
        <article id={project.slug} className={`exhibit ${index % 2 ? "reverse" : ""}`} key={project.slug}>
          <div className="exhibit-copy">
            <div className="exhibit-meta"><span className="exhibit-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span className="eyebrow">{project.status}</span></div>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className="tech">{project.tags.join(" / ")}</p>
            <ProjectLinks project={project} />
          </div>
          <ProjectMedia project={project} />
        </article>
      ))}
      <details className="project-archive">
        <summary>More projects and repositories</summary>
        <ul className="archive-list">
          {archive.map((project) => <li key={project.slug}><div><h3>{project.title}</h3><p>{project.description}</p><p className="tech">{[project.status, ...project.tags].filter(Boolean).join(" / ")}</p></div><ProjectLinks project={project} /></li>)}
        </ul>
        <h3 className="archive-heading">{reposSection.heading}</h3>
        <ul className="repo-list">
          {reposSection.repos.map((repo) => <li key={repo.url}><a className="text-link" href={repo.url}>{repo.name} <ArrowUpRight /></a></li>)}
        </ul>
        <a className="text-link" href={reposSection.viewAllUrl}>{reposSection.viewAllLabel} <ArrowUpRight /></a>
      </details>
    </section>
  );
}
