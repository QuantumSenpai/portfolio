"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Project } from "@/lib/data";
import { folders, isFolderSlug } from "@/lib/folders";
import { EngineeringArtifact } from "./engineering-artifact";
import { ProjectLinks } from "./project-media";

type Selection = { index: number; direction: number; media: boolean };
const covers = [5, 0, 4, 1, 6, 2, 3];

export function ProjectFolders({ projects, media }: { projects: Project[]; media: ReactNode[] }) {
  const [selection, setSelection] = useState<Selection>({ index: 0, direction: 1, media: false });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = projects[selection.index];
  const stock = current && isFolderSlug(current.slug) ? folders[current.slug] : undefined;

  useEffect(() => {
    const followHash = () => {
      const index = projects.findIndex(item => location.hash === `#${item.slug}`);
      if (index < 0) return;
      setSelection(previous => ({ index, direction: index >= previous.index ? 1 : -1, media: false }));
      const tab = tabs.current[index];
      const disclosure = tab?.closest("details");
      if (disclosure) disclosure.open = true;
      requestAnimationFrame(() => tab?.scrollIntoView({ block: "nearest" }));
    };
    window.addEventListener("hashchange", followHash);
    followHash();
    return () => window.removeEventListener("hashchange", followHash);
  }, [projects]);

  function select(index: number, allowCollapse = false) {
    const narrow = matchMedia("(max-width: 760px)").matches;
    setSelection(previous => {
      if (previous.index !== index) return { index, direction: index > previous.index ? 1 : -1, media: false };
      return narrow && allowCollapse ? { index: -1, direction: 1, media: false } : previous;
    });
    if (narrow) requestAnimationFrame(() => {
      const tab = tabs.current[index];
      if (tab && tab.getBoundingClientRect().top < 78) tab.scrollIntoView({ block: "start" });
    });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const move = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!move && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? projects.length - 1 : (index + (move ?? 0) + projects.length) % projects.length;
    select(next);
    tabs.current[next]?.focus({ preventScroll: true });
  }

  return (
    <div className="folder-stack" style={{ "--open-stock": stock?.stock, "--open-edge": stock?.edge } as CSSProperties}>
      {projects.map((project, index) => {
        if (!isFolderSlug(project.slug)) return null;
        const identity = folders[project.slug];
        const panelId = `folder-sheet-${project.slug}`;
        const open = selection.index === index;
        return (
          <div className="folder-file" data-active={open} key={project.slug} style={{
            "--stock": identity.stock, "--stock-edge": identity.edge, "--tab-rise": `${covers[index] * 3}px`, "--tab-col": index + 1,
          } as CSSProperties}>
            <button className="folder-tab" id={project.slug} aria-expanded={open} aria-controls={panelId}
              type="button" ref={node => { tabs.current[index] = node; }} onClick={() => select(index, true)} onKeyDown={event => navigate(event, index)}>
              <span>{project.title}</span><ChevronDown aria-hidden="true" />
            </button>
            <div className="folder-pocket" id={panelId} hidden={!open} role="region" aria-labelledby={project.slug}>
              {open && <div className="folder-sheet" key={project.slug} style={{ "--page-direction": selection.direction } as CSSProperties}>
                <div className="folder-copy">
                  <span className="folder-stamp" aria-hidden="true">{identity.letter}</span>
                  <p className="eyebrow">{project.discipline}</p>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <p className="folder-status"><span />{project.status}</p>
                  <p className="tech">{project.tags.join(" / ")}</p>
                  <ProjectLinks project={project} />
                </div>
                <div className="folder-visual">
                  <div className="folder-visual-switch" role="group" aria-label={`Media for ${project.title}`}>
                    <button aria-pressed={!selection.media} type="button" onClick={() => setSelection(value => ({ ...value, media: false }))}>How it works</button>
                    <button aria-pressed={selection.media} type="button" onClick={() => setSelection(value => ({ ...value, media: true }))}>{project.preview ? "Walkthrough" : "Project media"}</button>
                  </div>
                  {selection.media ? media[index] : <EngineeringArtifact slug={project.slug} />}
                </div>
                <span className="folder-sweep" aria-hidden="true" />
              </div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
