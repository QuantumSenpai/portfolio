"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const storageKey = "kyzenn:motion-paused";
const posterEntrance = `try {
  let paused = false;
  try { paused = localStorage.getItem(${JSON.stringify(storageKey)}) === "true"; } catch {}
  const studio = /^\\/admin(?:\\/|$)/.test(location.pathname);
  const home = location.pathname === "/" && !location.hash && window.scrollY === 0;
  if ((studio || home) && !paused && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.setAttribute("data-opening", "");
    const interrupts = ["wheel", "touchmove", "keydown", "hashchange", "pagehide"];
    const finish = () => {
      clearTimeout(timer);
      document.documentElement.removeAttribute("data-opening");
      document.removeEventListener("animationend", end);
      document.removeEventListener("animationcancel", end);
      for (const type of interrupts) window.removeEventListener(type, finish);
    };
    const end = (event) => {
      if (event.animationName === "entry-exit") finish();
    };
    const timer = setTimeout(finish, 1100);
    document.addEventListener("animationend", end);
    document.addEventListener("animationcancel", end);
    for (const type of interrupts) window.addEventListener(type, finish, { passive: true });
  }
} catch {}`;

const MotionContext = createContext<{ paused: boolean | null; reduced: boolean; setPaused: (paused: boolean) => void }>({
  paused: false, reduced: false, setPaused() {},
});

export function useMotionPaused() {
  const { paused, reduced } = useContext(MotionContext);
  return paused !== false || reduced;
}

export function useMotionSettings() {
  return useContext(MotionContext);
}

export function MotionSettings({ children }: { children: ReactNode }) {
  const [paused, updatePaused] = useState<boolean | null>(null);
  const [reduced, updateReduced] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => updateReduced(media.matches);
    sync();
    try {
      updatePaused(localStorage.getItem(storageKey) === "true");
    } catch {
      updatePaused(false);
    }
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused === null) return;
    document.documentElement.toggleAttribute("data-still", paused || reduced);
    if (paused || reduced) document.documentElement.removeAttribute("data-opening");
    return () => document.documentElement.removeAttribute("data-still");
  }, [paused, reduced]);

  return (
    <MotionContext.Provider value={{
      paused,
      reduced,
      setPaused(value) {
        updatePaused(value);
        try { localStorage.setItem(storageKey, String(value)); } catch {}
      },
    }}>
      <script dangerouslySetInnerHTML={{ __html: posterEntrance }} />
      {children}
    </MotionContext.Provider>
  );
}
