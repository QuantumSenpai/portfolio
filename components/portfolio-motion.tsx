"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPaused } from "./motion-settings";

export function PortfolioMotion({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    if (paused || !page.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const state = entry.target.hasAttribute("data-hand-note") ? "data-ink-drawn" : "data-scroll-entered";
        entry.target.setAttribute(state, "");
        observer.unobserve(entry.target);
      }
    }, { threshold: .3 });

    page.current.querySelectorAll("[data-hand-note]:not([data-ink-drawn]), :is([data-scroll-reveal], [data-scroll-wipe]):not([data-scroll-entered])")
      .forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [paused]);

  return <main ref={page} id="main" className="kinetic-home" tabIndex={-1}>{children}</main>;
}
