"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionPreferences } from "./motion-settings";
import { Monogram } from "./monogram";
import { ArrowUpRight, Menu, X } from "lucide-react";

export const sections = [
  ["work", "Work"], ["about", "About"], ["expertise", "Expertise"],
  ["experience", "Journey"], ["contact", "Contact"],
];

export function Nav({ home = false }: { home?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [drawName, setDrawName] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const targets = home ? sections.map(([id]) => document.getElementById(id)) : [];
    function update() {
      setScrolled(window.scrollY > 28);
      const section = targets.filter((node) => node && node.getBoundingClientRect().top <= 150).at(-1);
      setActive(section?.id ?? "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [home]);

  useEffect(() => {
    if (!home) return;
    try {
      if (sessionStorage.getItem("kyzenn:studio-name")) return;
      sessionStorage.setItem("kyzenn:studio-name", "1");
      setDrawName(true);
    } catch {}
  }, [home]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 881px)");
    function closeOnDesktop() {
      if (desktop.matches) setOpen(false);
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="site-header" data-ink-reveal={drawName || undefined} data-solid={!home || scrolled || open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell nav-inner">
        <Link className="identity" aria-label="Krishnendu Adak, home" href={home ? "#top" : "/"} onClick={() => setOpen(false)}>
          <Monogram />
        </Link>
        <button ref={toggle} className="nav-toggle button secondary" type="button"
          aria-expanded={open} aria-controls="site-nav" aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="site-nav" aria-label="Main" data-open={open}>
          {sections.map(([id, label]) => (
            <Link href={`${home ? "" : "/"}#${id}`} key={id} aria-current={active === id ? "location" : undefined}
              onClick={() => {
                if (open && home) {
                  document.getElementById(id)?.focus({ preventScroll: true });
                }
                setOpen(false);
              }}>{label}</Link>
          ))}
          {home && <MotionPreferences />}
          <Link className="button resume-link" href="/resume" onClick={() => setOpen(false)}>Resume <ArrowUpRight /></Link>
        </nav>
      </div>
    </header>
  );
}
