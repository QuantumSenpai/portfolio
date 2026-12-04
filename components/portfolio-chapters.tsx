import { ArrowUpRight } from "lucide-react";
import { githubSection } from "@/lib/data";
import { HandNote } from "./hand-note";

export function GithubChapter({ children }: { children: React.ReactNode }) {
  return (
    <section className="github-chapter" id="github" tabIndex={-1} aria-labelledby="github-title">
      <div className="shell">
        <header className="github-heading">
          <div className="chapter-lockup">
            <h2 className="chapter-title" id="github-title">GitHub<span>.</span></h2>
            <HandNote arrow>One commit at a time</HandNote>
          </div>
          <a className="home-action" href={githubSection.profileUrl}>{githubSection.username} <ArrowUpRight aria-hidden="true" /></a>
        </header>
        {children}
      </div>
    </section>
  );
}
