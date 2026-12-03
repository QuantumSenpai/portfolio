"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/lib/data";
import { useMotionPaused } from "./motion-settings";

export function ProjectPreview({ preview, poster, autoplay = true }: { preview: NonNullable<Project["preview"]>; poster?: string; autoplay?: boolean }) {
  const paused = useMotionPaused();
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let visible = false;
    function sync() {
      if (!visible || document.hidden) video?.pause();
      else if (autoplay && !paused && !reduced.matches && !saveData) void video?.play().catch(() => undefined);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .35;
      sync();
    }, { threshold: .35 });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [autoplay, paused, preview.src]);

  return <video ref={player} poster={poster} aria-label={preview.label} muted playsInline controls loop={autoplay} preload="none">
    <source src={preview.src} type={preview.type} />
  </video>;
}
