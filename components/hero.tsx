import { ArrowDown, ArrowUpRight } from "lucide-react";
import { githubSection, heroCopy } from "@/lib/data";
import { HeroScene } from "./hero-scene";

export function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title" id="top">
        <HeroScene />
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
      <div className="focus-strip">
        <ul className="shell" aria-label="Areas of interest">
          <li>Software Engineering</li><li>Intelligent Systems</li><li>Cybersecurity</li><li>Cloud Infrastructure</li>
        </ul>
      </div>
    </>
  );
}
