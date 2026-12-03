"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { createPortalRenderer } from "@/lib/portal-renderer";
import { HeroScene } from "./hero-scene";

export function PortalMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paused = useRef(false);
  const update = useRef<() => void>(() => {});
  const [isPaused, setPaused] = useState(false);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    const poster = node?.closest(".hero-scene")?.querySelector("img");
    if (!node || !poster) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    let engine: ReturnType<typeof createPortalRenderer> = null;
    let visible = false, loading = false, failed = false, disposed = false;

    function sync() {
      const allowed = !reduce.matches && !connection?.saveData && (memory === undefined || memory >= 2);
      const running = allowed && visible && !document.hidden && !paused.current;
      setAvailable(allowed && !failed);
      if (engine) {
        engine.setRunning(running);
        node!.toggleAttribute("data-static", !allowed);
      }
      if (running && !engine && !loading && !failed) {
        loading = true;
        void poster!.decode().then(() => import("@/lib/portal-renderer")).then(({ createPortalRenderer }) => {
          if (disposed || reduce.matches || !visible || document.hidden || paused.current) return;
          engine = createPortalRenderer(node!, poster!, () => { failed = true; setAvailable(false); });
          failed = !engine;
          sync();
        }).catch(() => {
          if (disposed) return;
          failed = true;
          setAvailable(false);
        }).finally(() => { loading = false; });
      }
    }

    update.current = sync;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .1 });
    observer.observe(node);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      disposed = true;
      engine?.dispose();
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      update.current = () => {};
    };
  }, []);

  return (
    <>
      <HeroScene><canvas ref={canvas} className="portal-canvas" aria-hidden="true" /></HeroScene>
      {available && <button type="button" className="button secondary motion-button portal-toggle"
        aria-label={isPaused ? "Play hero motion" : "Pause hero motion"}
        onClick={() => {
          paused.current = !paused.current;
          setPaused(paused.current);
          update.current();
        }}>{isPaused ? <Play /> : <Pause />}</button>}
    </>
  );
}
