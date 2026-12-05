"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

const storageKey = "kyzenn:motion-paused";
declare global {
  interface Window { replayKisuOpening?: () => void }
}

const posterEntrance = `(() => {
  if (window.replayKisuOpening) return;
  const root = document.documentElement;
  let timer;
  const home = () => location.pathname === "/";
  const studio = () => /^\\/admin(?:\\/|$)/.test(location.pathname);
  const finish = () => {
    clearTimeout(timer);
    root.removeAttribute("data-opening");
  };
  const replay = window.replayKisuOpening = () => {
    if (root.hasAttribute("data-opening") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!studio() && !home()) return;
    try { if (localStorage.getItem(${JSON.stringify(storageKey)}) === "true") return; } catch {}
    clearTimeout(timer);
    root.setAttribute("data-opening", "");
    timer = setTimeout(finish, 1100);
  };

  document.addEventListener("animationend", event => {
    if (event.animationName === "entry-exit") finish();
  });
  window.addEventListener("pagehide", finish);
  window.addEventListener("pageshow", event => { if (event.persisted) replay(); });
  window.addEventListener("hashchange", () => {
    if (!home()) return;
    if (location.hash === "#top") replay();
    else if (location.hash) finish();
  });
  document.addEventListener("click", event => {
    if (!home() || location.hash !== "#top" || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target?.closest?.('a[href="#top"], a[href="/#top"]')) replay();
  });
  replay();
})();`;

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
  const pathname = usePathname();
  const lastPath = useRef(pathname);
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

  useEffect(() => {
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (pathname === previous) return;
    document.documentElement.removeAttribute("data-opening");
    if (pathname === "/" || (pathname === "/admin" && !previous?.startsWith("/admin"))) window.replayKisuOpening?.();
  }, [pathname]);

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
