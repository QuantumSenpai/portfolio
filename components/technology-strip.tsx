"use client";

import { marqueeTools } from "@/lib/technology";
import { useEffect, useRef } from "react";

export function TechnologyStrip() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const items = track.querySelectorAll("li");
    if (items.length === 0) return;

    const clone = track.cloneNode(true) as HTMLUListElement;
    track.parentElement?.appendChild(clone);

    const width = track.getBoundingClientRect().width;
    const duration = Math.max(30, width / 80);

    track.style.animation = `marquee ${duration}s linear infinite`;
    clone.style.animation = `marquee ${duration}s linear infinite`;
    clone.style.animationDelay = `-${duration / 2}s`;

    viewport.addEventListener("mouseenter", () => {
      track.style.animationPlayState = "paused";
      clone.style.animationPlayState = "paused";
    });
    viewport.addEventListener("mouseleave", () => {
      track.style.animationPlayState = "running";
      clone.style.animationPlayState = "running";
    });
    viewport.addEventListener("focusin", () => {
      track.style.animationPlayState = "paused";
      clone.style.animationPlayState = "paused";
    });
    viewport.addEventListener("focusout", () => {
      track.style.animationPlayState = "running";
      clone.style.animationPlayState = "running";
    });

    return () => {
      clone.remove();
      track.style.animation = "";
    };
  }, []);

  const marks = marqueeTools.map(([name, asset]) => (
    <li key={asset}>
      <span className="technology-logo" aria-hidden="true" style={{ maskImage: `url(/technology/${asset}.svg)` }} />
      <span>{name}</span>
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
