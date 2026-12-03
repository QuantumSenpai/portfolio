import { ArrowDown, ArrowUpRight } from "lucide-react";
import { exhibitionOrder, projects, reposSection } from "@/lib/data";
import { ProjectFolders } from "./project-folders";
import { ProjectLinks, ProjectMedia } from "./project-media";
import { ProjectPreview } from "./project-preview";

const exhibits = exhibitionOrder.flatMap((slug) => projects.filter((project) => project.slug === slug));

export function Work() {
  const archive = projects.filter((project) => !exhibits.includes(project));
  return (
    <section className="shell section" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-head gallery-heading">
        <div>
          <p className="eyebrow">The project collection</p>
          <h2 id="work-title">Things I’ve been building.</h2>
          <p>Open a folder for the idea, how it works, and where it stands.</p>
        </div>
        <a href="#project-archive" className="text-link">Project archive <ArrowDown /></a>
      </div>
      <ProjectFolders projects={exhibits} media={exhibits.map((project) => <ProjectMedia key={project.slug} project={project} />)} />
      <details className="project-archive" id="project-archive">
        <summary>Project archive and repositories</summary>
        <div id="all-projects">
          <h3 className="archive-heading">Featured case studies</h3>
          <ul className="repo-list">
            {exhibits.map((project) => <li key={project.slug}><a className="text-link" href={`/work/${project.slug}`}>{project.title} <ArrowUpRight /></a></li>)}
          </ul>
        </div>
        <ul className="archive-list">
          {archive.map((project) => <li key={project.slug}><div><h3>{project.title}</h3><p>{project.description}</p><p className="tech">{[project.status, ...project.tags].filter(Boolean).join(" / ")}</p></div>{project.preview && <details className="archive-preview"><summary>{project.preview.label}</summary><ProjectPreview preview={project.preview} poster={project.image} autoplay={false} /></details>}<ProjectLinks project={project} caseLink={project.featured} /></li>)}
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
