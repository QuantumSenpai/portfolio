"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useMotionPaused } from "./motion-settings";

const current = new WeakMap<HTMLDetailsElement, Animation>();

function animateDetails(element: HTMLDetailsElement, opening: boolean) {
  const name = element.dataset.disclosureGroup;
  const start = element.getBoundingClientRect().height;
  current.get(element)?.cancel();
  const summary = element.querySelector<HTMLElement>(":scope > summary")!;
  const style = getComputedStyle(element);
  const collapsed = summary.getBoundingClientRect().height
    + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);

  if (!opening && name) element.removeAttribute("name");
  const content = summary.nextElementSibling as HTMLElement;
  if (!opening && content.contains(document.activeElement)) summary.focus();
  content.inert = !opening;
  element.open = true;
  if (opening && name) element.setAttribute("name", name);
  element.toggleAttribute("data-disclosure-closing", !opening);
  element.toggleAttribute("data-disclosure-opening", opening);
  const end = opening ? element.getBoundingClientRect().height : collapsed;
  element.style.overflow = "clip";

  const motion = element.animate({ height: [`${start}px`, `${end}px`] }, {
    duration: opening ? 280 : 210,
    easing: "cubic-bezier(.23, 1, .32, 1)",
  });
  current.set(element, motion);
  motion.onfinish = () => {
    if (current.get(element) !== motion) return;
    element.open = opening;
    content.inert = false;
    if (name) element.setAttribute("name", name);
    element.style.removeProperty("overflow");
    element.removeAttribute("data-disclosure-closing");
    element.removeAttribute("data-disclosure-opening");
    current.delete(element);
  };
}

type Props = {
  id?: string;
  className?: string;
  name?: string;
  initiallyOpen?: boolean;
  summary: ReactNode;
  summaryLabel?: string;
  closeOnEscape?: boolean;
  children: ReactNode;
};

export function AnimatedDetails({ id, className, name, initiallyOpen, summary, summaryLabel, closeOnEscape = true, children }: Props) {
  const contentId = useId();
  const ref = useRef<HTMLDetailsElement>(null);
  const paused = useMotionPaused();

  useEffect(() => {
    const node = ref.current;
    if (node && paused) current.get(node)?.finish();
  }, [paused]);

  return (
    <details id={id} className={className} name={name} data-disclosure-group={name} open={initiallyOpen || undefined} ref={ref}
      onKeyDown={event => {
        const element = event.currentTarget;
        if (!closeOnEscape || !element.open || event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        if (element.hasAttribute("data-disclosure-closing")) return;
        element.querySelector<HTMLElement>(":scope > summary")?.focus();
        if (paused || !element.animate) element.open = false;
        else animateDetails(element, false);
      }}>
      <summary aria-controls={contentId} aria-label={summaryLabel} onClick={event => {
        const element = ref.current;
        if (!element || paused || !element.animate) return;
        event.preventDefault();
        const opening = !element.open || element.hasAttribute("data-disclosure-closing");
        if (opening && name) {
          for (const peer of document.querySelectorAll<HTMLDetailsElement>("details[data-disclosure-group][open]")) {
            if (peer === element || peer.dataset.disclosureGroup !== name || peer.hasAttribute("data-disclosure-closing")) continue;
            if (peer.getClientRects().length) animateDetails(peer, false);
            else peer.open = false;
          }
        }
        animateDetails(element, opening);
      }}>{summary}</summary>
      <div id={contentId} className="disclosure-body">{children}</div>
    </details>
  );
}
