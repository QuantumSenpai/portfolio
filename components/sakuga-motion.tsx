"use client";

import { useEffect } from "react";
import { useMotionPaused } from "./motion-settings";

type Point = { x: number; y: number };
type Sakuga = {
  calm: boolean;
  P: { fill: string; shade: string; line: string; accent: string; ink: string; sfx: [string, string] };
  Spring: new (value: number, stiffness: number, damping: number) => { to: number; step: (seconds: number) => number };
  at: (element: Element, x?: number, y?: number) => Point;
  burst: (x: number, y: number, options: { r: number; spikes: number; life: number }) => void;
  puff: (x: number, y: number, options: { n: number; size: number; vx: number; vy: number; life: number }) => void;
  slash: (x: number, y: number, options: { len: number; ang: number; life: number; thick: number; col?: string }) => void;
  ticks: (x: number, y: number, options: { n: number; r: number; len: number; dir: number; life: number }) => void;
  kira: (x: number, y: number, options: { r: number; life: number }) => void;
  sfx: (word: string, x: number, y: number, options: { size: number; life: number }) => void;
};

declare global {
  interface Window { SakugaFX?: Sakuga }
}

let loading: Promise<Sakuga | undefined> | undefined;
const activePresses = new WeakMap<HTMLElement, Animation>();
const mainAction = ".hero-cta .home-action:first-child, .contact-submit .button";
const switches = ".theme-control, .gallery-filters button, .studio-tabs a, .studio-sections a";
const controls = [
  ".kinetic-header :is(button, summary, .drawer-links a)",
  ".home-footer :is(button, .home-action)",
  ".kinetic-home :is(.home-action, .project-source, details > summary, .gallery-filters button, .gallery-tile, .gallery-preview-close, .reel-poster, .copy-email)",
  ".admin-surface :is(.button, .admin-install, .admin-disclosure > summary, .studio-tabs a, .studio-sections a, .studio-content-cards a)",
  "main.subpage :is(.text-link, .button, .media-trigger)",
].join(", ");

function loadSakuga() {
  if (window.SakugaFX) return Promise.resolve(window.SakugaFX);
  loading ??= new Promise(resolve => {
    const script = document.createElement("script");
    script.src = "/sakuga-vfx/core.js";
    script.onload = () => resolve(window.SakugaFX);
    script.onerror = () => {
      script.remove();
      loading = undefined;
      resolve(undefined);
    };
    document.head.append(script);
  });
  return loading;
}

function palette(fx: Sakuga) {
  const dark = document.documentElement.classList.contains("dark");
  Object.assign(fx.P, {
    fill: "#f7faff",
    shade: dark ? "#8096da" : "#a7bdee",
    line: dark ? "#32487a" : "#36538e",
    accent: "#ed78ad",
    ink: "#172344",
    sfx: ["#172344", "#eef5ff"],
  });
}

function rebound(fx: Sakuga, target: HTMLElement, strong: boolean) {
  if (!target.animate || target.matches("summary, .gallery-tile, .reel-poster")) return;
  const spring = new fx.Spring(strong ? .89 : .95, 460, 19);
  spring.to = 1;
  const frames = Array.from({ length: 17 }, (_, index) => {
    const y = spring.step(index ? .016 : 0);
    return { scale: `${1 + (1 - y) * .48} ${y}` };
  });
  frames.push({ scale: "1 1" });
  activePresses.get(target)?.cancel();
  activePresses.set(target, target.animate(frames, { duration: 270, easing: "linear" }));
}

export function SakugaMotion() {
  const paused = useMotionPaused();

  useEffect(() => {
    if (paused) return;
    const root = document.documentElement;
    let watching = true;
    let loaded = false;
    const load = () => { if (!loaded) { loaded = true; void loadSakuga(); } };

    function triggerLoad(event: Event) {
      if (loaded) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(controls) || target.closest(mainAction) || target.closest(switches)) {
        load();
      }
    }

    document.addEventListener("pointerdown", triggerLoad, { passive: true, once: true });
    document.addEventListener("keydown", triggerLoad, { passive: true, once: true });
    document.addEventListener("touchstart", triggerLoad, { passive: true, once: true });

    function enabled(target: HTMLElement, fx: Sakuga | undefined): fx is Sakuga {
      return Boolean(watching && fx && !fx.calm && target.isConnected && !root.hasAttribute("data-still"));
    }

    function click(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(controls);
      if (!target || target.matches(":disabled, [aria-disabled=true]")) return;

      const strong = target.matches(mainAction);
      const switching = target.matches(switches);
      void loadSakuga().then(fx => {
        if (!enabled(target, fx)) return;
        rebound(fx, target, strong);
        // The native dialog is in the top layer. Its controls get the spring and CSS accents.
        if (target.closest("dialog[open]")) return;
        palette(fx);
        const edge = fx.at(target, target.matches("summary, .gallery-tile, .reel-poster") ? .89 : .82, strong ? 0 : .25);
        const direction = edge.x - window.scrollX > window.innerWidth - 65 ? -1 : 1;
        const x = edge.x + direction * 9;
        const y = edge.y - (strong ? 13 : 6);
        if (strong) {
          fx.burst(x, y, { r: 24, spikes: 11, life: .3 });
          fx.puff(x + direction * 12, y - 8, { n: 3, size: 7, vx: direction * 45, vy: -27, life: .46 });
          const wordX = Math.min(window.scrollX + window.innerWidth - 34, Math.max(window.scrollX + 34, x + direction * 23));
          fx.sfx("don", wordX, y - 8, { size: 34, life: .56 });
        } else if (switching) {
          fx.slash(x, y, { len: 35, ang: direction === 1 ? -.55 : -2.55, life: .24, thick: 4 });
          fx.kira(x + direction * 12, y - 8, { r: 5, life: .35 });
        } else {
          fx.ticks(x, y, { n: 3, r: 9, len: 6, dir: direction === 1 ? -.85 : -2.3, life: .31 });
        }
      });
    }

    function change(event: Event) {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.checked ||
        !target.matches(".contact-choice input, .kinetic-home input[type=checkbox], .admin-surface input:is([type=checkbox], [type=radio])")) return;
      void loadSakuga().then(fx => {
        if (!enabled(target, fx) || target.closest("dialog[open]")) return;
        if (target.closest(".contact-choice")) {
          const { x, y } = fx.at(target, .93, .65);
          if (y >= scrollY && y <= scrollY + innerHeight) {
            fx.slash(x, y, { len: 22, ang: -.65, life: .22, thick: 2, col: "#a9cbed" });
          }
          return;
        }
        palette(fx);
        const { x, y } = fx.at(target, .88, .2);
        fx.ticks(x, y, { n: 3, r: 7, len: 5, dir: -.8, life: .26 });
        fx.kira(x + 7, y - 5, { r: 4, life: .31 });
      });
    }

    document.addEventListener("click", click, true);
    document.addEventListener("change", change, true);
    return () => {
      watching = false;
      document.removeEventListener("pointerdown", triggerLoad, true);
      document.removeEventListener("keydown", triggerLoad, true);
      document.removeEventListener("touchstart", triggerLoad, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("change", change, true);
    };
  }, [paused]);

  return null;
}
