"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useMotionPaused } from "./motion-settings";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const paused = useMotionPaused();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  function toggleTheme() {
    const root = document.documentElement;
    const next = resolvedTheme === "dark" ? "light" : "dark";
    if (root.hasAttribute("data-theme-swap")) return;
    if (paused) {
      setTheme(next);
      return;
    }
    if (typeof document.startViewTransition === "function") {
      root.dataset.themeSwap = "view";
      const clear = () => root.removeAttribute("data-theme-swap");
      void document.startViewTransition(() => flushSync(() => setTheme(next))).finished.then(clear, clear);
      return;
    }
    root.dataset.themeSwap = "colors";
    setTheme(next);
    window.setTimeout(() => root.removeAttribute("data-theme-swap"), 260);
  }

  return (
    <button type="button" className="theme-control" role="switch" aria-label="Dark mode"
      aria-checked={mounted && resolvedTheme === "dark"}
      onClick={toggleTheme}>
      <Sun className="theme-sun" aria-hidden="true" /><Moon className="theme-moon" aria-hidden="true" />
    </button>
  );
}
