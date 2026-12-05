import { ArrowUpRight, GitBranch } from "lucide-react";
import { githubSection } from "@/lib/data";
import { getCurrentRepository } from "@/lib/cms/repository";
import { HandNote } from "./hand-note";

export function GithubChapter({ children }: { children: React.ReactNode }) {
  return (
    <section className="github-chapter" id="github" tabIndex={-1} aria-labelledby="github-title">
      <div className="shell">
        <header className="github-heading">
          <div className="chapter-lockup">
            <h2 className="chapter-title chapter-outline" id="github-title" data-scroll-wipe>GitHub<span>.</span></h2>
            <HandNote arrow>One commit at a time</HandNote>
          </div>
          <a className="home-action" href={githubSection.profileUrl}>{githubSection.username} <ArrowUpRight aria-hidden="true" /></a>
        </header>
        {children}
      </div>
    </section>
  );
}

export async function CurrentRepository() {
  const repo = await getCurrentRepository();
  if (!repo) return null;
  return (
    <article className="current-repo">
      <div>
        <h3><GitBranch size={16} aria-hidden="true" /> Currently working on</h3>
        <a href={repo.url}>{repo.name} <ArrowUpRight size={18} aria-hidden="true" /></a>
        {repo.description && <p>{repo.description}</p>}
      </div>
      {(repo.language || repo.pushedAt) && <div className="current-repo-meta">
        {repo.language && <span>{repo.language}</span>}
        {repo.pushedAt && <span>Last push <time dateTime={repo.pushedAt}>{new Date(repo.pushedAt).toLocaleDateString("en-IN", {
          day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
        })}</time></span>}
      </div>}
    </article>
  );
}
