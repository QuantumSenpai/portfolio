"use client";

import { useEffect, useRef, useState } from "react";
import type CircularText from "./circular-text";
import { useMotionPaused } from "./motion-settings";
import { HandNote } from "./hand-note";
import { KisuMark } from "./kisu-mark";

const LETTERS = "KISU • CODE & MOTION • ";
const SIZE = 112;

function StaticStamp() {
  return (
    <div className="circular-text static-stamp" role="img" aria-label={LETTERS} style={{ width: SIZE, height: SIZE }}>
      <svg className="static-stamp-lettering" aria-hidden="true" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r="43" fill="none" stroke="currentColor" />
        {Array.from(LETTERS).map((glyph, index) => (
          <text key={index} x="56" y="8.5" textAnchor="middle" transform={`rotate(${index * 360 / LETTERS.length} 56 56)`}>{glyph}</text>
        ))}
      </svg>
      <div className="circular-text__center"><KisuMark /></div>
    </div>
  );
}

export function HeroStamp() {
  const area = useRef<HTMLDivElement>(null);
  const [Ring, setRing] = useState<typeof CircularText | null>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const node = area.current;
    if (!node || paused || Ring || !("IntersectionObserver" in window)) return;
    let live = true;
    let cancel = () => {};
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      function load() {
        void import("./circular-text").then(({ default: Component }) => {
          if (live) setRing(() => Component);
        }).catch(() => {});
      }
      if ("requestIdleCallback" in window) {
        const id = window.requestIdleCallback(load, { timeout: 1400 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(load, 130);
        cancel = () => clearTimeout(id);
      }
    });
    observer.observe(node);
    return () => { live = false; observer.disconnect(); cancel(); };
  }, [paused, Ring]);

  return (
    <div className="hero-stamp" ref={area}>
      {Ring && !paused ? (
        <Ring text={LETTERS} spinDuration={26} onHover="speedUp" size={SIZE} fontSize={9}
          fontWeight={600} draggable hoverTilt={7} ring ringColor="currentColor"><KisuMark /></Ring>
      ) : <StaticStamp />}
      <HandNote arrow>also, Kisu</HandNote>
    </div>
  );
}
