"use client";

import { useEffect, useRef } from "react";
import { marqueeTools } from "@/lib/technology";

function TechnologyGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      className="technology-group"
      role={hidden ? undefined : "list"}
      aria-hidden={hidden || undefined}
    >
      {marqueeTools.map(([name, asset]) => (
        <li key={asset} className="technology-item">
          <span
            className="technology-logo"
            aria-hidden="true"
            style={{
              WebkitMaskImage: `url(/technology/${asset}.svg)`,
              maskImage: `url(/technology/${asset}.svg)`,
            }}
          />
          <span className="technology-name">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export function TechnologyStrip() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        track.dataset.offscreen = entry.isIntersecting ? "false" : "true";
      },
      { rootMargin: "120px" }
    );

    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="technology-strip-wrap shell">
      <div className="technology-strip" aria-hidden="true">
        <div className="technology-viewport">
          <div className="technology-track" ref={trackRef} data-offscreen="false">
            <TechnologyGroup />
            <TechnologyGroup hidden />
          </div>
        </div>
      </div>
    </div>
  );
}
