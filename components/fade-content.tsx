"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPaused } from "./motion-settings";

// React Bits Fade Content, adapted to native animation for the project showcase.
export function FadeContent({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const element = ref.current;
    if (!element || paused || !("IntersectionObserver" in window)) return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      animation = element.animate(
        [{ opacity: .76, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 390, easing: "cubic-bezier(.23,1,.32,1)" },
      );
    }, { threshold: .15 });
    observer.observe(element);
    return () => { observer.disconnect(); animation?.cancel(); };
  }, [paused]);

  return <div className={className} ref={ref}>{children}</div>;
}
