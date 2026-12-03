"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Monogram } from "./monogram";
import { sceneAct, through, unit, type StoryAct } from "@/lib/cinematic-timeline";
import type { createCinematicEngine } from "@/lib/cinematic-engine";

const MotionControl = createContext({ paused:false, systemReduced:false, toggle() {} });

export function useCinematicPaused(){return useContext(MotionControl).paused;}

export function MotionPreferences(){
  const motion=useContext(MotionControl);
  return (
    <details className="motion-preferences" onKeyDown={event=>{
      if(event.key==="Escape"&&event.currentTarget.open){
        event.stopPropagation();
        event.currentTarget.open=false;
        event.currentTarget.querySelector("summary")?.focus();
      }
    }}>
      <summary aria-label="Motion preferences"><SlidersHorizontal size={16} /></summary>
      <div className="motion-menu">
        <label><input type="checkbox" checked={!motion.paused && !motion.systemReduced} disabled={motion.systemReduced} onChange={motion.toggle} /> Allow decorative motion</label>
        {motion.systemReduced && <p>Reduced motion is enabled on your device.</p>}
        <a href="#world-beyond" onClick={event=>{const menu=event.currentTarget.closest("details");if(menu)menu.open=false;}}>Skip cinematic experience</a>
      </div>
    </details>
  );
}

export function CinematicStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const refresh = useRef(() => {});
  const paused = useRef(false);
  const [isPaused, setPaused] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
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
    let wind = 0, px = 0, py = 0, tx = 0, ty = 0;
    let pointerX = -1, pointerY = -1, touchGustUntil = 0;
    let touchStart: {x:number;y:number} | null = null;
    let shot: "arrival" | "return" | null = null;
    let stage: HTMLElement | null = null;
    let progress = 0, width = 0, height = 0, needsMeasure = true;
    let introTimer = 0, showIntro = false;
    const poster = arrival.querySelector("img");
    let hasReachedOpening = !location.hash && scrollY < innerHeight*.5;
    setSystemReduced(reduce.matches);
    try {
      paused.current = localStorage.getItem("kyzenn:motion-paused") === "true";
    } catch {}
    if (paused.current) {
      setPaused(true);
      node.dataset.paused = "true";
      document.documentElement.dataset.motionPaused = "true";
    }

    function mark(act: StoryAct) {
      if (node!.dataset.act !== act) node!.dataset.act = act;
    }

    if (!paused.current && !reduce.matches && connectionAllowsMotion && hasReachedOpening && !document.hidden) {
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
        px = py = tx = ty = 0;
        pointerX = pointerY = -1;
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
          void Promise.resolve(poster?.decode().catch(() => undefined)).then(
            () => import("@/lib/cinematic-engine"),
          ).then(({ createCinematicEngine: make }) => make(fallback, abort.signal)).then((result) => {
            if (disposed) { result?.dispose(); return; }
            engine = result;
            if (!engine) { fallback(); return; }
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
      const doorHover=pointerX>=0&&engine.portalHit(pointerX,pointerY);
      const windTarget=shot==="arrival"?(doorHover||now<touchGustUntil?1:0)*(1-through(progress,.77,.95)):0;
      wind+=(windTarget-wind)*(1-Math.exp(-dt*(windTarget>wind?3.5:2.25)));
      px += (tx-px)*(1-Math.exp(-dt*5.5));
      py += (ty-py)*(1-Math.exp(-dt*5.5));
      engine.attach(stage,width,height);
      engine.paint({ stage:shot, progress,time: shot === "arrival" ? time : time-phaseAt,wind,px,py,frameGap:gap });
      if (shot === "arrival") {
        stage.style.setProperty("--text-away", String(through(progress,.23,.73)));
        stage.style.setProperty("--door-exposure", String(through(progress,.75,.962) * .94));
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
      delete node!.dataset.cinematic;
      mark("CONTENT_WORLD");
    }

    function preferences() {
      setSystemReduced(reduce.matches);
      if (reduce.matches) {
        stop();
        engine?.attach(null);
        setIntro(false);
        delete node!.dataset.cinematic;
      }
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
      pointerX=event.clientX;
      pointerY=event.clientY;
    }
    function leave(){tx=ty=0;pointerX=pointerY=-1;}
    function touchDown(event:PointerEvent){
      if(event.pointerType==="touch"&&!(event.target as HTMLElement).closest("a,button,summary,input"))
        touchStart={x:event.clientX,y:event.clientY};
    }
    function touchUp(event:PointerEvent){
      if(touchStart&&event.pointerType==="touch"&&Math.hypot(event.clientX-touchStart.x,event.clientY-touchStart.y)<12&&engine?.portalHit(event.clientX,event.clientY))touchGustUntil=performance.now()+1700;
      touchStart=null;
    }
    function touchCancel(){touchStart=null;}

    refresh.current = () => {
      node.dataset.paused = String(paused.current);
      document.documentElement.dataset.motionPaused = String(paused.current);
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
    arrival.addEventListener("pointerdown", touchDown, {passive:true});
    arrival.addEventListener("pointerup", touchUp, {passive:true});
    arrival.addEventListener("pointercancel", touchCancel);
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
      arrival.removeEventListener("pointerdown", touchDown);
      arrival.removeEventListener("pointerup", touchUp);
      arrival.removeEventListener("pointercancel", touchCancel);
      delete document.documentElement.dataset.motionPaused;
      reduce.removeEventListener("change", preferences);
      document.removeEventListener("visibilitychange", visibility);
      refresh.current = () => {};
    };
  }, []);

  return (
    <MotionControl.Provider value={{
      paused:isPaused,
      systemReduced,
      toggle() {
        paused.current = !paused.current;
        setPaused(paused.current);
        try {
          localStorage.setItem("kyzenn:motion-paused", String(paused.current));
        } catch {}
        refresh.current();
      },
    }}>
      <div ref={root} className="cinematic-story" data-act="BOOT">
        {intro && <div aria-hidden="true" className="logo-intro"><Monogram /></div>}
        {children}
      </div>
    </MotionControl.Provider>
  );
}
