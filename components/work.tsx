import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { projects as seedProjects } from "@/lib/data";
import type { PortfolioProject } from "@/lib/portfolio-content";
import { HandNote } from "./hand-note";
import { TechnologyStrip } from "./technology-strip";
import { AnimatedDetails } from "./animated-details";

const descriptions: Record<string, string> = {
  fraudlens: "A fraud screening gateway that uses transaction rules and model scores to approve, review, or block test payments.",
  pagesift: "A browser overlay for inspecting pages and extracting content locally, with optional bring-your-own-key AI.",
  "desulpherisers-site": "A 3D website for a passive wristband dosimeter that detects hydrogen sulfide exposure.",
};

function ProjectRow({ project, open = false }: { project: PortfolioProject; open?: boolean }) {
  const { slug, title, tags, repoUrl, featured } = project;
  const seedDescription = seedProjects.find(item => item.slug === slug)?.description;
  const description = project.description === seedDescription ? descriptions[slug] ?? project.description : project.description;
  const github = repoUrl && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i.test(repoUrl) ? repoUrl : undefined;

  return (
    <li id={slug}>
      <AnimatedDetails className="project-entry" name="portfolio-project" initiallyOpen={open} summary={<>
          <h3>{title}</h3>
          <span className="project-indicator" aria-hidden="true"><Plus /><Minus /></span>
        </>}>
        <div className="project-detail">
          <div>
            <p>{description}</p>
            {!!tags.length && <ul className="project-stack">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
          </div>
          <div className="project-links-inline">
            {featured && <Link className="home-action" prefetch={false} href={`/work/${slug}`}>Case study <ArrowUpRight aria-hidden="true" /></Link>}
            {github && <a className="project-source" href={github} aria-label={`${title} on GitHub`}>GitHub <ArrowUpRight aria-hidden="true" /></a>}
          </div>
        </div>
      </AnimatedDetails>
    </li>
  );
}

export function Work({ projects }: { projects: PortfolioProject[] }) {
  const selected = projects.filter(project => project.selected);
  const rest = projects.filter(project => !project.selected);
  const flagship = selected.find(project => project.slug === "kamui-cloud") ?? selected[0];
  const ordered = flagship ? [flagship, ...selected.filter(project => project !== flagship)] : selected;

  return (
    <section className="selected-projects" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="shell">
        <header className="work-lead">
          <div className="chapter-lockup">
            <h2 className="chapter-title" id="work-title" data-scroll-wipe>Selected work<span>.</span></h2>
            <HandNote arrow>Open a project to see how it works.</HandNote>
          </div>
        </header>
        {!projects.length && <p>Projects are currently unavailable.</p>}
        {!!ordered.length && <ul className="project-accordion">{ordered.map(project => <ProjectRow key={project.slug} project={project} open={project === flagship} />)}</ul>}
        {!!rest.length && (
          <AnimatedDetails className="project-archive" id="project-archive" summary="More projects">
            <ul className="project-accordion">{rest.map(project => <ProjectRow key={project.slug} project={project} />)}</ul>
          </AnimatedDetails>
        )}
      </div>
      <div id="technology"><TechnologyStrip /></div>
    </section>
  );
}
