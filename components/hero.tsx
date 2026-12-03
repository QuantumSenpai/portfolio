import { ArrowDown, ArrowUpRight } from "lucide-react";
import { githubSection, heroCopy } from "@/lib/data";
import { TechnologyStrip } from "./technology-strip";
import { StudioLandscape } from "./studio-landscape";

export function Hero() {
  return (
    <>
      <section id="top" className="shell hero" aria-labelledby="hero-title">
        <div className="hero-content">
          <p className="eyebrow hero-intro"><span aria-hidden="true" /> Hi, I’m Krishnendu Adak</p>
          <h1 id="hero-title">{heroCopy.headline.first}<br />{heroCopy.headline.second}</h1>
          <p className="hero-summary">{heroCopy.subcopy}</p>
          <div className="actions hero-actions">
            <a className="button primary" href="#work">Explore my work <ArrowDown /></a>
            <a className="button secondary" href={githubSection.profileUrl}>GitHub <ArrowUpRight /></a>
          </div>
          <a href="#work" className="hero-annotation" aria-label="Browse my project collection">
            <svg viewBox="0 0 73 46" width="65" height="41" aria-hidden="true"><path d="M68 4C47 1 19 7 12 33m-7-9 7 11 13-9" /></svg>
            <span>made with curiosity</span>
          </a>
        </div>
        <StudioLandscape />
      </section>
      <TechnologyStrip />
    </>
  );
}
