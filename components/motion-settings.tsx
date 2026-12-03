"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";

const storageKey = "kyzenn:motion-paused";
const MotionContext = createContext<{ paused: boolean; reduced: boolean; setPaused: (paused: boolean) => void }>({
  paused: false, reduced: false, setPaused() {},
});

export function useMotionPaused() {
  const { paused, reduced } = useContext(MotionContext);
  return paused || reduced;
}

export function MotionSettings({ children }: { children: ReactNode }) {
  const [paused, updatePaused] = useState(false);
  const [reduced, updateReduced] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => updateReduced(media.matches);
    sync();
    try { updatePaused(localStorage.getItem(storageKey) === "true"); } catch {}
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", paused || reduced);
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
    }}>{children}</MotionContext.Provider>
  );
}

export function MotionPreferences() {
  const { paused, reduced, setPaused } = useContext(MotionContext);
  return (
    <details className="motion-preferences" onKeyDown={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }}>
      <summary aria-label="Motion preferences"><SlidersHorizontal size={17} /></summary>
      <div className="motion-menu">
        <label><input type="checkbox" checked={!paused && !reduced} disabled={reduced} onChange={event => setPaused(!event.target.checked)} /> Allow decorative motion</label>
        {reduced && <p>Your device is set to reduced motion.</p>}
      </div>
    </details>
  );
}
