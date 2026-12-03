"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { Project } from "@/lib/data";
import { useCinematicPaused } from "./cinematic-story";

export const PreviewActivity = createContext(true);

export function ProjectPreview({ preview }: { preview: NonNullable<Project["preview"]> }) {
  const active = useContext(PreviewActivity);
  const paused = useCinematicPaused();
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let inView = false;
    let disposed = false;
    function sync() {
      if (inView && active && !paused && !document.hidden && !reduce.matches && !saveData) {
        if (!video!.getAttribute("src")) video!.src = preview.src;
        void video!.play().then(() => {
          if (!disposed && !video!.paused) video!.dataset.previewPlaying = "true";
        }).catch(() => undefined);
      } else {
        video!.pause();
        delete video!.dataset.previewPlaying;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold:.35 });
    observer.observe(video);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
      delete video.dataset.previewPlaying;
    };
  }, [active, paused, preview.src]);
  return <video ref={player} className="project-preview-video" muted playsInline loop preload="none" aria-hidden="true" />;
}
