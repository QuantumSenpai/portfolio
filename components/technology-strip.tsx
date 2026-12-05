"use client";

import { marqueeTools } from "@/lib/technology";
import { useRef, useLayoutEffect } from "react";

export function TechnologyStrip() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const items = track.querySelectorAll("li");
    if (items.length === 0) return;

    // Force layout to compute width
    viewport.style.display = "flex";

    const clone = track.cloneNode(true) as HTMLUListElement;
    clone.setAttribute("aria-hidden", "true");
    track.parentElement?.appendChild(clone);

    let trackWidth = 0;
    let duration = 0;

    const pause = () => {
      track.style.animationPlayState = "paused";
      clone.style.animationPlayState = "paused";
    };
    const resume = () => {
      track.style.animationPlayState = "running";
      clone.style.animationPlayState = "running";
    };

    // Wait for layout to settle
    requestAnimationFrame(() => {
      trackWidth = track.getBoundingClientRect().width;
      if (trackWidth === 0) return;

      duration = Math.max(20, trackWidth / 60); // ~60px/s, min 20s

      track.style.animation = `marquee ${duration}s linear infinite`;
      clone.style.animation = `marquee ${duration}s linear infinite`;
      clone.style.animationDelay = `-${duration / 2}s`;

      viewport.addEventListener("mouseenter", pause);
      viewport.addEventListener("mouseleave", resume);
      viewport.addEventListener("focusin", pause);
      viewport.addEventListener("focusout", resume);
      viewport.addEventListener("touchstart", pause, { passive: true });
      viewport.addEventListener("touchend", resume, { passive: true });
    });

    return () => {
      clone.remove();
      track.style.animation = "";
      viewport.style.display = "";
      viewport.removeEventListener("mouseenter", pause);
      viewport.removeEventListener("mouseleave", resume);
      viewport.removeEventListener("focusin", pause);
      viewport.removeEventListener("focusout", resume);
      viewport.removeEventListener("touchstart", pause);
      viewport.removeEventListener("touchend", resume);
    };
  }, []);

  const marks = marqueeTools.map(([name, asset]) => (
    <li key={asset}>
      <span className="technology-logo" aria-hidden="true" style={{ maskImage: `url(/technology/${asset}.svg)` }} />
      <span className="technology-name">{name}</span>
    </li>
  ));

  return (
    <div className="technology-strip shell" data-running="true">
      <div className="technology-viewport" ref={viewportRef} aria-hidden="true">
        <ul className="technology-track" ref={trackRef} role="list">{marks}</ul>
      </div>
    </div>
  );
}
