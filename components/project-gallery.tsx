"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { Project } from "@/lib/data";
import { PreviewActivity } from "./project-preview";
import { ProjectLinks } from "./project-media";

const number = (value: number) => String(value).padStart(2, "0");
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

type Gesture = {
  pointer: number;
  x: number;
  y: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  dragging: boolean;
};

export function ProjectGallery({ projects, media }: { projects: Project[]; media: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const [outgoing, setOutgoing] = useState<{ index: number; x: number; angle: number } | null>(null);
  const [direction, setDirection] = useState(1);
  const stack = useRef<HTMLDivElement>(null);
  const activePanel = useRef<HTMLAnchorElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const count = projects.length;
  const wrap = (value: number) => (value + count) % count;
  const project = projects[active];

  useEffect(() => {
    if (outgoing === null) return;
    const timeout = window.setTimeout(() => setOutgoing(null), 590);
    return () => window.clearTimeout(timeout);
  }, [outgoing, active]);

  useEffect(() => {
    function followProjectHash() {
      const index = projects.findIndex(({ slug }) => location.hash === `#${slug}`);
      if (index < 0) return;
      setOutgoing(null);
      setActive(index);
    }
    followProjectHash();
    window.addEventListener("hashchange", followProjectHash);
    return () => window.removeEventListener("hashchange", followProjectHash);
  }, [projects]);

  function select(index: number, sign: number, dragDistance = 0) {
    const next = wrap(index);
    if (next === active) return;
    if (stack.current?.contains(document.activeElement)) stack.current.focus({ preventScroll: true });
    setDirection(sign);
    setOutgoing({ index: active, x: clamp(dragDistance * .55, 84), angle: clamp(dragDistance / 42, 3) });
    setActive(next);
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    gesture.current = {
      pointer: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastTime: event.timeStamp, velocity: 0, dragging: false,
    };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    const panel = activePanel.current;
    if (!drag || drag.pointer !== event.pointerId || !panel) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.dragging) {
      if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      drag.dragging = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      panel.dataset.dragging = "true";
    }
    const elapsed = event.timeStamp - drag.lastTime;
    if (elapsed > 0) drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
    panel.style.translate = `${clamp(dx * .55, 84)}px 0`;
    panel.style.rotate = `${clamp(dx / 42, 3)}deg`;
    event.currentTarget.dataset.swipe = dx < 0 ? "next" : "previous";
  }

  function finish(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.swipe;
    const panel = activePanel.current;
    if (panel) {
      delete panel.dataset.dragging;
      panel.style.translate = "";
      panel.style.rotate = "";
    }
    if (!drag.dragging || cancelled) return;
    const dx = event.clientX - drag.x;
    const velocity = event.timeStamp - drag.lastTime < 100 ? drag.velocity : 0;
    const threshold = Math.min(80, event.currentTarget.clientWidth * .2);
    if (Math.abs(dx) >= threshold || (Math.abs(dx) >= 26 && Math.abs(velocity) > .48 && Math.sign(dx) === Math.sign(velocity))) {
      const sign = dx < 0 ? 1 : -1;
      select(active + sign, sign, dx);
    }
  }

  return (
    <div className="gallery" role="region" aria-roledescription="carousel" aria-label="Featured projects"
      onKeyDown={(event) => {
        if (event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const sign = event.key === "ArrowRight" ? 1 : -1;
        select(active + sign, sign);
      }}>
      <div className="gallery-info" key={project.slug}>
        <p className="eyebrow">{project.status}</p>
        <h3>{project.title}</h3>
        <p className="gallery-description">{project.description}</p>
        <p className="tech">{project.tags.join(" / ")}</p>
        <ProjectLinks project={project} />
      </div>
      <div className="gallery-stack" ref={stack} tabIndex={0} aria-label="Project cards. Use left and right arrow keys to browse."
        onPointerDown={begin} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={(event) => finish(event, true)} onLostPointerCapture={(event) => { if (event.target === event.currentTarget) finish(event, true); }}
        onPointerLeave={(event) => { if (!gesture.current?.dragging) finish(event, true); }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}>
        {projects.map((item, index) => {
          const depth = index === active ? "front" : index === wrap(active + 1) ? "next" : index === wrap(active - 1) ? "previous" : "hidden";
          const leaving = index === outgoing?.index ? (direction > 0 ? "left" : "right") : undefined;
          return (
            <Link key={item.slug} id={item.slug} href={`/work/${item.slug}`} prefetch={false} data-depth={depth} data-exit={leaving}
              style={leaving && outgoing ? { "--exit-x": `${outgoing.x}px`, "--exit-angle": `${outgoing.angle}deg` } as CSSProperties : undefined}
              ref={depth === "front" ? activePanel : undefined} inert={depth !== "front"} draggable={false}
              className={`gallery-card gallery-${item.slug}`} aria-label={`${item.title} case study`}>
              {(depth !== "hidden" || leaving) && <PreviewActivity.Provider value={depth === "front"}>{media[index]}</PreviewActivity.Provider>}
              <div className="gallery-caption">
                <div><strong>{item.title}</strong><span>{item.discipline}</span></div>
                <span className="gallery-card-id">{number(index + 1)} <ArrowUpRight /></span>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="gallery-nav">
        <button className="button secondary" aria-label="Previous project" type="button" onClick={() => select(active - 1, -1)}><ArrowLeft /></button>
        <p className="gallery-count tech" aria-live="polite">{number(active + 1)} / {number(count)}<span className="sr-only">, {project.title}</span></p>
        <button className="button secondary" aria-label="Next project" type="button" onClick={() => select(active + 1, 1)}><ArrowRight /></button>
        <nav className="work-index" aria-label="Select a featured project">
          {projects.map((item, index) => (
            <button key={item.slug} type="button" aria-current={index === active ? "true" : undefined}
              aria-label={`Show ${item.title}`} onClick={() => select(index, index > active ? 1 : -1)}>{number(index + 1)}</button>
          ))}
        </nav>
      </div>
    </div>
  );
}
