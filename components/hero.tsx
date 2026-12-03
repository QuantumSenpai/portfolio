import { ArrowDown, ArrowUpRight } from "lucide-react";
import { githubSection, heroCopy } from "@/lib/data";
import { TechnologyStrip } from "./technology-strip";
import { HeroScene } from "./hero-scene";
import { StoryControls } from "./cinematic-story";

export function Hero() {
  return (
    <>
      <div className="cinematic-runway" id="top">
      <section data-shot="arrival" className="hero cinematic-stage" aria-labelledby="hero-title">
        <HeroScene />
        <div className="shell hero-content">
          <p className="eyebrow">Engineering portfolio</p>
          <h1 id="hero-title"><span className="hero-line"><span>{heroCopy.headline.first}</span></span><span className="hero-line"><span>{heroCopy.headline.second}</span></span></h1>
          <p className="hero-summary">{heroCopy.subcopy}</p>
          <div className="actions">
            <a className="button primary" href="#work">Explore my work <ArrowDown /></a>
            <a className="button secondary" href={githubSection.profileUrl}>GitHub <ArrowUpRight /></a>
          </div>
        </div>
        <div className="shell story-entry-actions">
          <a className="text-link cinematic-skip" href="#world-beyond">Skip cinematic experience <ArrowDown /></a>
          <StoryControls />
        </div>
      </section>
      </div>
      <div id="world-beyond" tabIndex={-1} />
      <TechnologyStrip />
    </>
  );
}
