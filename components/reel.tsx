"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Play, X } from "lucide-react";
import { reelSection, videos, type ReelVideo } from "@/lib/data";
import { closeDialog } from "./close-dialog";
import { useMotionPaused } from "./motion-settings";
import { HandNote } from "./hand-note";

const poster = (video: ReelVideo) => video.thumb ?? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
const featured = videos.filter(video => video.kind === "video");
const shorts = videos.filter(video => video.kind === "short");

export function Reel() {
  const paused = useMotionPaused();
  const [active, setActive] = useState<ReelVideo | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [lead, ...otherEdits] = featured;

  function openPlayer(video: ReelVideo, button: HTMLButtonElement) {
    trigger.current = button;
    setActive(video);
    dialog.current?.showModal();
  }

  return (
    <section className="shell reel-shell" aria-labelledby="reel-title">
      <div className="reel-heading">
        <div className="chapter-lockup">
          <h2 className="chapter-title" id="reel-title" data-scroll-wipe>Reel &amp; videos<span>.</span></h2>
          <HandNote arrow>A few cuts from the timeline</HandNote>
        </div>
        <a className="home-action" href={reelSection.channelUrl}>YouTube <ArrowUpRight aria-hidden="true" /></a>
      </div>
      <div className="reel-program">
        <figure className="reel-feature">
          <button className="reel-poster" type="button" aria-label={`Play edit: ${lead.title}`}
            onClick={event => openPlayer(lead, event.currentTarget)}>
            <Image src={poster(lead)} alt="" fill quality={85} sizes="(max-width: 920px) 90vw, min(60vw, 1080px)" />
            <span><Play aria-hidden="true" /> Play edit</span>
          </button>
          <figcaption><strong>{lead.title}</strong><span>{lead.caption}</span></figcaption>
        </figure>
        <div className="reel-selection">
          {otherEdits.map(video => (
            <figure key={video.id}>
              <button className="reel-poster" type="button" aria-label={`Play edit: ${video.title}`}
                onClick={event => openPlayer(video, event.currentTarget)}>
                <Image src={poster(video)} alt="" fill quality={85} sizes="(max-width: 660px) 90vw, (max-width: 920px) 45vw, min(30vw, 540px)" />
                <span><Play aria-hidden="true" /> Play edit</span>
              </button>
              <figcaption><strong>{video.title}</strong><span>{video.caption}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="shorts-section" id="shorts" aria-labelledby="shorts-title">
        <header><h3 id="shorts-title">Shorts<span>.</span></h3>
          <a className="home-action" href={`${reelSection.channelUrl}/shorts`}>More on YouTube <ArrowUpRight aria-hidden="true" /></a>
        </header>
        <ul className="shorts-grid">
          {shorts.map(video => {
            const title = video.title.replace(/\s+#.*$/, "");
            return <li key={video.id}>
              <button type="button" className="reel-poster shorts-poster" aria-label={`Open short: ${title}`}
                onClick={event => openPlayer(video, event.currentTarget)}>
                <Image src={poster(video)} alt="" fill sizes="(max-width: 550px) 44vw, (max-width: 920px) 22vw, min(11vw, 190px)" />
                <span><Play size={15} aria-hidden="true" /></span>
              </button>
              <p>{title}</p>
            </li>;
          })}
        </ul>
      </div>
      <dialog className={`portfolio-dialog reel-dialog${active?.kind === "short" ? " short-dialog" : ""}`} ref={dialog} aria-label={active?.title ?? "Video player"}
        onCancel={event => { event.preventDefault(); closeDialog(dialog.current, paused); }}
        onClose={() => { dialog.current?.removeAttribute("data-closing"); setActive(null); trigger.current?.focus({ preventScroll: true }); }}>
        <div className="dialog-head"><span>{active?.title}</span><button type="button" aria-label="Close player" onClick={() => closeDialog(dialog.current, paused)}><X aria-hidden="true" /></button></div>
        {active && <iframe src={`https://www.youtube-nocookie.com/embed/${active.id}?rel=0`} title={active.title}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />}
      </dialog>
    </section>
  );
}
