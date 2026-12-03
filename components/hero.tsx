import { ArrowDown, ArrowUpRight } from "lucide-react";
import { githubSection, heroCopy } from "@/lib/data";
import { TechnologyStrip } from "./technology-strip";
import { PortalMotion } from "./portal-motion";

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title" id="top">
        <PortalMotion />
        <div className="shell hero-content">
          <p className="eyebrow">Engineering portfolio</p>
          <h1 id="hero-title">{heroCopy.headline.first}<br />{heroCopy.headline.second}</h1>
          <p className="hero-summary">{heroCopy.subcopy}</p>
          <div className="actions">
            <a className="button primary" href="#work">Explore my work <ArrowDown /></a>
            <a className="button secondary" href={githubSection.profileUrl}>GitHub <ArrowUpRight /></a>
          </div>
        </div>
      </section>
      <TechnologyStrip />
    </>
  );
}
