"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Wind } from "lucide-react";
import { Monogram } from "./monogram";
import { ramp, sceneAct, through, unit, type StoryAct } from "@/lib/cinematic-timeline";
import type { createCinematicEngine } from "@/lib/cinematic-engine";

const MotionControl = createContext({ available: false, paused: false, gust: false, toggle() {}, toggleWind() {} });

export function useCinematicPaused() { return useContext(MotionControl).paused; }

export function StoryControls({ finale = false }: { finale?: boolean }) {
  const motion = useContext(MotionControl);
  if (!motion.available) return null;
  return (
    <div className={`story-controls ${finale ? "story-controls-return" : ""}`}>
      {!finale && !motion.paused && (
        <button className="button secondary" type="button" aria-label="Increase doorway wind" aria-pressed={motion.gust} onClick={motion.toggleWind}><Wind /> <span>Portal wind</span></button>
      )}
      <button className="button secondary motion-button" type="button" onClick={motion.toggle}
        aria-label={motion.paused ? "Resume cinematic motion" : "Pause cinematic motion"}>
        {motion.paused ? <Play /> : <Pause />}
      </button>
    </div>
  );
}

export function CinematicStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const refresh = useRef(() => {});
  const paused = useRef(false);
  const windControl = useRef(false);
  const [showControls, setShowControls] = useState(false);
  const [isPaused, setPaused] = useState(false);
  const [gustEnabled, setGustEnabled] = useState(false);
  const [intro, setIntro] = useState(false);

  useEffect(() => {
    const node = root.current;
    const arrival = node?.querySelector<HTMLElement>("[data-shot=arrival]");
    const runway = node?.querySelector<HTMLElement>(".cinematic-runway");
    const finale = node?.querySelector<HTMLElement>("[data-shot=return]");
    if (!node || !arrival || !runway || !finale) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const connectionAllowsMotion = !network?.saveData;
    const quality = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const abort = new AbortController();
    let engine: Awaited<ReturnType<typeof createCinematicEngine>> = null;
    let failed = false, loading = false, disposed = false;
    let frame = 0, previous = 0, phaseAt = 0, time = 0;
    let wind = 0, px = 0, py = 0, tx = 0, ty = 0, hover = 0;
    let shot: "arrival" | "return" | null = null;
    let stage: HTMLElement | null = null;
    let progress = 0, width = 0, height = 0, needsMeasure = true;
    let introTimer = 0, showIntro = false;
    const plate = new window.Image();
    const poster = arrival.querySelector("img");
    let hasReachedOpening = !location.hash && scrollY < innerHeight*.5;

    function mark(act: StoryAct) {
      if (node!.dataset.act !== act) node!.dataset.act = act;
    }

    if (!reduce.matches && connectionAllowsMotion && hasReachedOpening && !document.hidden) {
      try {
        if (!sessionStorage.getItem("kyzenn:intro")) {
          sessionStorage.setItem("kyzenn:intro", "1");
          showIntro = true;
          mark("LOGO_REVEAL");
          setIntro(true);
          introTimer = window.setTimeout(() => {
            showIntro = false;
            setIntro(false);
            schedule();
          }, 820);
        }
      } catch {
        // The poster and page are usable when storage is unavailable.
      }
    }

    function measure() {
      needsMeasure = false;
      const ground = runway!.getBoundingClientRect();
      const entry = arrival!.getBoundingClientRect();
      const end = finale!.getBoundingClientRect();
      if (ground.top > -18 && ground.top < innerHeight*.15) hasReachedOpening = true;
      if (engine && hasReachedOpening && !reduce.matches && ground.top > -42) node!.dataset.cinematic = "on";
      const stageNow: HTMLElement | null = entry.bottom > Math.min(132,innerHeight*.18) && entry.top < innerHeight - 36 ? arrival! :
        end.bottom > 36 && end.top < innerHeight - 36 ? finale! : null;
      if (stage !== stageNow) {
        stage = stageNow;
        shot = stage === arrival ? "arrival" : stage ? "return" : null;
        px = py = tx = ty = hover = 0;
        phaseAt = time;
      }
      if (!stage) {
        progress = 0;
        if (!showIntro) mark("CONTENT_WORLD");
        engine?.attach(null);
        return;
      }
      const bounds = stage === arrival ? entry : end;
      width = Math.round(bounds.width);
      height = Math.round(bounds.height);
      const stageTravel = Math.max(0,ground.height-entry.height);
      progress = stage === arrival
        ? stageTravel > 5 ? unit(-ground.top / stageTravel) : 0
        : unit((innerHeight*.49-end.top)/Math.min(end.height*.68,innerHeight*.49));
    }

    function tick(now: number) {
      frame = 0;
      if (needsMeasure) measure();
      if (!stage || !shot || document.hidden || reduce.matches || paused.current || failed) return;
      if (!engine) {
        if (!loading && quality >= 2 && connectionAllowsMotion) {
          loading = true;
          plate.src = "/cinematic/portal-plate.webp";
          void Promise.all([plate.decode(), poster?.decode().catch(() => undefined)]).then(
            () => import("@/lib/cinematic-engine"),
          ).then(({ createCinematicEngine: make }) => make(fallback, abort.signal)).then((result) => {
            if (disposed) { result?.dispose(); return; }
            engine = result;
            if (!engine) { fallback(); return; }
            setShowControls(true);
            invalidate();
          }).catch((error: unknown) => {
            if (process.env.NODE_ENV === "development" && !disposed) console.warn("Cinematic scene fell back to its poster.", error);
            fallback();
          });
        }
        if (!showIntro) mark(sceneAct(shot,progress,0));
        return;
      }
      const gap = previous ? Math.min(now-previous,80) : 16.7;
      previous = now;
      time += Math.min(gap,48)/1000;
      const dt = Math.min(gap,48)/1000;
      const windTarget = shot === "arrival" ? Math.max(hover, Number(windControl.current)*.86)*(1-through(progress,.53,.84)) : 0;
      wind += (windTarget-wind)*(1-Math.exp(-dt*2.15));
      px += (tx-px)*(1-Math.exp(-dt*5.5));
      py += (ty-py)*(1-Math.exp(-dt*5.5));
      engine.attach(stage,width,height);
      engine.paint({ stage:shot, progress,time: shot === "arrival" ? time : time-phaseAt,wind,px,py,frameGap:gap });
      if (shot === "arrival") {
        stage.style.setProperty("--text-away", String(through(progress,.12,.67)));
        stage.style.setProperty("--door-exposure", String(through(progress,.68,.91)*(.77+.23*through(progress,.92,1))));
      } else {
        stage.style.setProperty("--return-light", String(1-through(progress,.02,.34)));
      }
      if (!showIntro) mark(sceneAct(shot,progress,wind));
      schedule();
    }

    function schedule() {
      if (!frame && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function invalidate() {
      needsMeasure = true;
      schedule();
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    }

    function fallback() {
      if (disposed) return;
      failed = true;
      stop();
      engine?.dispose();
      engine = null;
      setShowControls(false);
      delete node!.dataset.cinematic;
      mark("CONTENT_WORLD");
    }

    function preferences() {
      if (reduce.matches) {
        stop();
        engine?.attach(null);
        setShowControls(false);
        setIntro(false);
        delete node!.dataset.cinematic;
      } else if (engine) setShowControls(true);
      invalidate();
    }

    function visibility() {
      if (document.hidden) stop();
      else invalidate();
    }

    function pointer(event: PointerEvent) {
      if (event.pointerType === "touch" || !stage || stage !== arrival) return;
      const box = arrival!.getBoundingClientRect();
      tx = 2*(event.clientX-box.left)/box.width-1;
      ty = 2*(event.clientY-box.top)/box.height-1;
      const x = (tx+1)/2, y = (ty+1)/2;
      const portalX = width < 768 ? .64 : .79;
      hover = (1-ramp(Math.hypot((x-portalX)*2.25,y-.51),.07,.40));
    }

    function leave() { tx = ty = hover = 0; }

    refresh.current = () => {
      node.dataset.paused = String(paused.current);
      if (paused.current) stop();
      else invalidate();
    };
    const resize = new ResizeObserver(invalidate);
    resize.observe(arrival);
    resize.observe(finale);
    window.addEventListener("scroll", invalidate, { passive:true });
    window.addEventListener("hashchange", invalidate);
    window.addEventListener("pageshow", invalidate);
    arrival.addEventListener("pointermove", pointer, { passive:true });
    arrival.addEventListener("pointerleave", leave);
    reduce.addEventListener("change", preferences);
    document.addEventListener("visibilitychange", visibility);
    invalidate();
    return () => {
      disposed = true;
      stop();
      abort.abort();
      clearTimeout(introTimer);
      resize.disconnect();
      engine?.dispose();
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("hashchange", invalidate);
      window.removeEventListener("pageshow", invalidate);
      arrival.removeEventListener("pointermove", pointer);
      arrival.removeEventListener("pointerleave", leave);
      reduce.removeEventListener("change", preferences);
      document.removeEventListener("visibilitychange", visibility);
      refresh.current = () => {};
    };
  }, []);

  return (
    <MotionControl.Provider value={{
      available:showControls, paused:isPaused, gust:gustEnabled,
      toggle() {
        paused.current = !paused.current;
        setPaused(paused.current);
        refresh.current();
      },
      toggleWind() {
        windControl.current = !windControl.current;
        setGustEnabled(windControl.current);
      },
    }}>
      <div ref={root} className="cinematic-story" data-act="BOOT">
        {intro && <div aria-hidden="true" className="logo-intro"><Monogram /></div>}
        {children}
      </div>
    </MotionControl.Provider>
  );
}
