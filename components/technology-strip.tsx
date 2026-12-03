"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMotionPaused } from "./motion-settings";
import { marqueeTools } from "@/lib/technology";

export function TechnologyStrip() {
  const motionPaused = useMotionPaused();
  const strip = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = strip.current;
    if (!node) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <section ref={strip} className="technology-strip" aria-labelledby="technology-title" data-running={visible && !paused && !motionPaused}>
      <div className="shell technology-heading">
        <h2 id="technology-title" className="eyebrow">Tools of the trade</h2>
        <div className="technology-actions">
          <a className="text-link" href="#technology-index">Technology index</a>
          <button type="button" className="button secondary motion-button" disabled={motionPaused} onClick={() => setPaused(!paused)}
            aria-label={paused ? "Play technology marquee" : "Pause technology marquee"}>{paused ? <Play /> : <Pause />}</button>
        </div>
      </div>
      <div className="technology-viewport" tabIndex={0} role="region" aria-label="Technology names and logos">
        <div className="technology-track">
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} className="technology-group" aria-hidden={duplicate || undefined}>
              {marqueeTools.map(([name, asset]) => (
                <li key={asset}><span className="technology-logo" aria-hidden style={{ maskImage: `url(/technology/${asset}.svg)` }} />{name}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
