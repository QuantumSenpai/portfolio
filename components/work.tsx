import { ArrowUpRight } from "lucide-react";
import type { PortfolioProject } from "@/lib/portfolio-content";
import { AnimatedDetails } from "./animated-details";
import { TechnologyStrip } from "./technology-strip";

const outcomes: Record<string, string> = {
  "kamui-cloud": "Pool your team’s machines to share storage and run ML jobs.",
  fraudlens: "Flag risky test payments for review before checkout.",
  bodhini: "Scan documents on Android and reuse verified details in forms.",
  pagesift: "Inspect pages and extract content locally in your browser.",
};

const contributors = [
  "Chandrima2507", "Akash-dutta-001", "mddanish-31", "PritamAddhya",
  "sristipriya449-source", "HarshitRaj31", "aniket-tech1005", "shrutisvoyage",
  "Shreyankita2006", "SAGETOAD-source", "Rudra-1612", "snehadas24062006-hue",
];

const contributions: Record<string, string> = {
  "snehadas24062006-hue": "Inference service and tests",
  "Akash-dutta-001": "Agent registration and heartbeat",
  "SAGETOAD-source": "Training script by Krishnendu Das",
};

function KamuiCredits() {
  return (
    <div className="kamui-credits">
      <p>Lead developer: Krishnendu Adak</p>
      <AnimatedDetails summary="Contributors">
        <ul className="project-list">
          {contributors.map(handle => (
            <li key={handle}>
              <a href={`https://github.com/${handle}`}>@{handle}</a>
              {contributions[handle] && ` · ${contributions[handle]}`}
            </li>
          ))}
        </ul>
      </AnimatedDetails>
    </div>
  );
}

function hasGithubUrl({ repoUrl }: PortfolioProject) {
  return repoUrl && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i.test(repoUrl);
}

export function Work({ projects }: { projects: PortfolioProject[] }) {
  const selected = projects.filter(project => Object.hasOwn(outcomes, project.slug));
  const rest = projects.filter(project => !Object.hasOwn(outcomes, project.slug));

  return (
    <section className="selected-projects" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="shell">
        <header className="work-lead">
          <h2 className="chapter-title" id="work-title" data-scroll-wipe>Selected work<span>.</span></h2>
        </header>
        {!projects.length && <p>Projects are currently unavailable.</p>}
        <ul className="project-accordion">
          {selected.map(project => (
            <li className="project-entry project-detail" id={project.slug} key={project.slug}>
              <div>
                <h3>{project.title}</h3>
                <p>{outcomes[project.slug]}</p>
              </div>
              {hasGithubUrl(project) && <a className="project-source" href={project.repoUrl} aria-label={`${project.title} on GitHub`}>GitHub <ArrowUpRight aria-hidden="true" /></a>}
              {project.slug === "kamui-cloud" && <KamuiCredits />}
            </li>
          ))}
        </ul>
        {!!rest.length && (
          <AnimatedDetails className="project-archive" id="project-archive" summary="More on GitHub">
            <ul className="project-list">
              {rest.map(project => (
                <li key={project.slug}>
                  {hasGithubUrl(project) ? <a href={project.repoUrl}>{project.title}</a> : project.title}
                </li>
              ))}
            </ul>
          </AnimatedDetails>
        )}
      </div>
      <div id="technology"><TechnologyStrip /></div>
    </section>
  );
}
