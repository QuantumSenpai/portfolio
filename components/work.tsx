import { ArrowDown, ArrowUpRight } from "lucide-react";
import { exhibitionOrder, projects, reposSection } from "@/lib/data";
import { ProjectGallery } from "./project-gallery";
import { ProjectLinks, ProjectMedia } from "./project-media";

const exhibits = exhibitionOrder.flatMap((slug) => projects.filter((project) => project.slug === slug));

export function Work() {
  const archive = projects.filter((project) => !exhibits.includes(project));
  return (
    <section className="shell section" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-head gallery-heading">
        <div>
          <p className="eyebrow">01 / Work</p>
          <h2 id="work-title">Selected work</h2>
          <p>A selection of systems, tools, and experiments, from private cloud infrastructure to on-device document processing.</p>
        </div>
        <a href="#all-projects" className="text-link">View all projects <ArrowDown /></a>
      </div>
      <ProjectGallery projects={exhibits} media={exhibits.map((project) => <ProjectMedia key={project.slug} project={project} />)} />
      <details className="project-archive">
        <summary>Project archive and repositories</summary>
        <div id="all-projects">
          <h3 className="archive-heading">Featured case studies</h3>
          <ul className="repo-list">
            {exhibits.map((project) => <li key={project.slug}><a className="text-link" href={`/work/${project.slug}`}>{project.title} <ArrowUpRight /></a></li>)}
          </ul>
        </div>
        <ul className="archive-list">
          {archive.map((project) => <li key={project.slug}><div><h3>{project.title}</h3><p>{project.description}</p><p className="tech">{[project.status, ...project.tags].filter(Boolean).join(" / ")}</p></div>{project.preview && <details className="archive-preview"><summary>{project.preview.label}</summary><video controls playsInline preload="none" poster={project.image}><source src={project.preview.src} type={project.preview.type} /></video></details>}<ProjectLinks project={project} caseLink={project.featured} /></li>)}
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
