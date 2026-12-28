import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { aboutSection } from "@/lib/data";
import { Fragment, type CSSProperties } from "react";
import { HandNote } from "./hand-note";
import { HeroStamp } from "./hero-stamp";
import { KisuMark } from "./kisu-mark";
import { EntryCover } from "./entry-cover";

const roles = "Full-stack Developer & Video Editor.";

export function Hero() {
  return (
    <section id="top" className="portfolio-hero" tabIndex={-1} aria-labelledby="hero-title">
      <EntryCover />
      <div className="hero-portrait">
        <Image src={aboutSection.portrait.src} alt={aboutSection.portrait.alt} fill priority
          sizes="(max-width: 660px) 100vw, (max-width: 920px) 57vw, 54vw" />
      </div>
      <div className="shell hero-layout">
        <div className="hero-location"><HandNote>From West Bengal, India</HandNote></div>
        <div className="hero-intro">
          <h1 id="hero-title" className="hero-wordmark">
            <span className="hero-line"><span>KRISHNENDU<span className="hero-period" aria-hidden="true">.</span></span></span>
          </h1>
          <p className="hero-roles">
            {/* Word-by-word soft focus adapted from React Bits Blur Text. */}
            {roles.split(" ").map((word, index) => (
              <Fragment key={word}><span style={{ "--word": index } as CSSProperties}>{word}</span>{" "}</Fragment>
            ))}
          </p>
          <p className="hero-description">I build web applications, experiment with AI, and tell stories through video editing and motion design.</p>
          <div className="hero-cta">
            <a className="home-action" href="#work">Projects <ArrowDownRight aria-hidden="true" /></a>
            <a className="home-action" href="#contact">Get in touch <ArrowRight aria-hidden="true" /></a>
          </div>
        </div>
        <div className="hero-imprint"><KisuMark /><span>Kisu <small>Code &amp; motion</small></span></div>
        <HeroStamp />
      </div>
    </section>
  );
}
