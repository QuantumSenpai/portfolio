"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPaused } from "./motion-settings";

export function ExperienceTimeline({ children }: { children: ReactNode }) {
  const timeline = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const node = timeline.current;
    const rail = track.current;
    const activeRail = fill.current;
    if (!node || !rail || !activeRail) return;
    const marks = [...node.querySelectorAll<HTMLElement>(".timeline-mark")];
    if (marks.length < 2) return;

    let stops: number[] = [];
    let frame = 0;
    let inView = !("IntersectionObserver" in window);

    function paint() {
      if (!node || !activeRail) return;
      const start = stops[0];
      const length = stops[stops.length - 1] - start;
      const readingLine = window.innerHeight * .62 - node.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, (readingLine - start) / Math.max(length, 1)));
      activeRail.style.transform = `scaleY(${progress})`;
      marks.forEach((mark, index) => mark.toggleAttribute("data-reached", readingLine >= stops[index]));
    }

    function measure() {
      if (!node || !rail) return;
      const top = node.getBoundingClientRect().top;
      stops = marks.map(mark => {
        const box = mark.getBoundingClientRect();
        return box.top + box.height / 2 - top;
      });
      rail.style.top = `${stops[0]}px`;
      rail.style.height = `${stops[stops.length - 1] - stops[0]}px`;
      if (!paused && inView) paint();
    }

    function onScroll() {
      if (!inView || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    }

    measure();
    const resize = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    resize?.observe(node);
    window.addEventListener("resize", measure);
    const visibility = !paused && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) onScroll();
        }, { rootMargin: "120px" })
      : null;
    visibility?.observe(node);
    if (!paused) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      resize?.disconnect();
      visibility?.disconnect();
      cancelAnimationFrame(frame);
      activeRail.style.removeProperty("transform");
      marks.forEach(mark => mark.removeAttribute("data-reached"));
    };
  }, [paused]);

  return (
    <div className="experience-timeline" ref={timeline}>
      <div className="timeline-track" aria-hidden="true" ref={track}><span ref={fill} /></div>
      <ol className="experience-list">{children}</ol>
    </div>
  );
}
