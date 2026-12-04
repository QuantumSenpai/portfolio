"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { email } from "@/lib/data";
import { KisuMark } from "./kisu-mark";
import { Monogram } from "./monogram";
import { useMotionSettings } from "./motion-settings";
import { AnimatedDetails } from "./animated-details";
import { ThemeToggle } from "./theme-toggle";

const chapters = [
  ["top", "Home"], ["work", "Projects"], ["about", "About"], ["experience", "Experience"], ["github", "GitHub"],
  ["gallery", "Achievements & gallery"], ["reel", "Reel & videos"], ["contact", "Contact"],
] as const;

function MotionPreferences() {
  const { paused, reduced, setPaused } = useMotionSettings();
  return (
    <AnimatedDetails className="motion-preferences" closeOnEscape summaryLabel="Motion preferences"
      summary={<SlidersHorizontal size={17} aria-hidden="true" />}>
      <div className="motion-menu">
        <label><input type="checkbox" checked={!paused && !reduced} disabled={reduced}
          onChange={event => setPaused(!event.target.checked)} /> Allow decorative motion</label>
        {reduced && <p>Your device is set to reduced motion.</p>}
      </div>
    </AnimatedDetails>
  );
}

export function HomeNav({ home = false }: { home?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<string>("top");

  function openMenu() {
    const drawer = dialog.current;
    if (!drawer || drawer.open) return;
    const section = chapters.filter(([id]) => {
      const element = document.getElementById(id);
      return element && element.getBoundingClientRect().top < Math.max(145, window.innerHeight * .26);
    }).at(-1);
    setActive(section?.[0] ?? (location.pathname.startsWith("/work/") ? "work" : "top"));
    setExpanded(true);
    drawer.showModal();
    drawer.querySelector<HTMLButtonElement>("[data-drawer-close]")?.focus({ preventScroll: true });
  }

  function navigate(id: string) {
    dialog.current?.close();
    if (home) requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
  }

  return (
    <header className="site-header kinetic-header">
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell nav-inner">
        <a className="identity" aria-label="Krishnendu Adak, home" href={home ? "#top" : "/#top"}><Monogram /></a>
        <div className="header-controls">
          <ThemeToggle />
          <button type="button" className="drawer-toggle" aria-label="Open navigation" aria-expanded={expanded} aria-controls="chapter-drawer"
            onClick={openMenu} ref={menuButton}>
            <span>Menu</span><span className="drawer-glyph" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>
      <dialog id="chapter-drawer" ref={dialog} className="chapter-drawer" aria-label="Site menu"
        onClose={() => { setExpanded(false); menuButton.current?.focus({ preventScroll: true }); }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right) event.currentTarget.close();
        }}>
        <div className="drawer-inner">
          <div className="drawer-top">
            <a href={home ? "#top" : "/#top"} aria-label="Krishnendu Adak, home" onClick={() => navigate("top")}><Monogram /></a>
            <button type="button" data-drawer-close className="drawer-toggle" aria-label="Close navigation" onClick={() => dialog.current?.close()}>
              <span>Close</span><span className="drawer-glyph" aria-hidden="true"><i /><i /></span>
            </button>
          </div>
          <nav aria-label="Main" className="drawer-links" onKeyDown={event => {
            if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
            const links = [...event.currentTarget.querySelectorAll("a")];
            const index = links.indexOf(document.activeElement as HTMLAnchorElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1
              : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
            event.preventDefault();
            links[next]?.focus();
          }}>
            {chapters.map(([id, name]) => <a key={id} href={`${home ? "" : "/"}#${id}`} onClick={() => navigate(id)} aria-current={active === id ? "location" : undefined}>
              {name}<ArrowRight aria-hidden="true" />
            </a>)}
          </nav>
          <div className="drawer-end">
            <a className="drawer-email" href={`mailto:${email}`}>{email} <ArrowUpRight aria-hidden="true" /></a>
            <div className="drawer-preferences">
              <Link prefetch={false} href="/resume" onClick={() => dialog.current?.close()}>Résumé <ArrowUpRight aria-hidden="true" /></Link>
              <MotionPreferences />
            </div>
          </div>
          <KisuMark className="drawer-watermark" />
        </div>
      </dialog>
    </header>
  );
}
