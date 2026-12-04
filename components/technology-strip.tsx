"use client";

import { useEffect, useRef, useState } from "react";
import { marqueeTools } from "@/lib/technology";
import { useMotionPaused } from "./motion-settings";

export function TechnologyStrip() {
  const [inView, setInView] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const node = viewport.current;
    if (!node || paused) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [paused]);

  const marks = marqueeTools.map(([name, asset]) => (
    <li key={asset}>
      <span className="technology-logo" aria-hidden="true" style={{ maskImage: `url(/technology/${asset}.svg)` }} />
      <span>{name}</span>
    </li>
  ));

  return (
    <div className="tech-display shell">
      <div ref={viewport} className="tech-tools" data-loop={paused ? undefined : ""}
        tabIndex={paused ? 0 : undefined} role="region" aria-label="Technology preview">
        <a className="tech-track" href="#expertise" aria-label="Explore the technology stack" data-moving={inView ? "" : undefined}>
          <ul className="tech-tools-list">{marks}</ul>
          {!paused && <ul className="tech-tools-list" aria-hidden="true">{marks}</ul>}
        </a>
      </div>
    </div>
  );
}
