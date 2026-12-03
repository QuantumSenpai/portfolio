"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { reelSection, videos, type ReelVideo } from "@/lib/data";

type Playback = { active: string | null; setActive: (value: string | null) => void };

function VideoPrint({ video, active, setActive }: { video: ReelVideo } & Playback) {
  const frame = useRef<HTMLDivElement>(null);
  const playing = active === video.id;
  const vertical = video.kind === "short";
  const [portraitPosterUnavailable, setPortraitPosterUnavailable] = useState(false);
  const thumbnail = video.thumb ?? `https://i.ytimg.com/vi/${video.id}/${vertical && !portraitPosterUnavailable ? "oar2.jpg" : "hqdefault.jpg"}`;

  useEffect(() => {
    if (!playing || !frame.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setActive(null);
    }, { threshold: .05 });
    observer.observe(frame.current);
    const stop = () => { if (document.hidden) setActive(null); };
    document.addEventListener("visibilitychange", stop);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", stop); };
  }, [playing, setActive]);

  return (
    <article>
      <div ref={frame} className="reel-media" data-vertical={vertical || undefined} style={{ aspectRatio: vertical ? "9 / 16" : "16 / 9" }}>
        {playing ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`} title={video.title}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
        ) : (
          <button type="button" onClick={() => setActive(video.id)} aria-label={`Open player: ${video.title}`}>
            <Image src={thumbnail} alt="" onError={() => { if (vertical) setPortraitPosterUnavailable(true); }} fill sizes={vertical ? "(max-width: 760px) 156px, 245px" : "(max-width: 760px) 92vw, 42vw"} />
            <span className="reel-play"><Play aria-hidden="true" /> Play</span>
          </button>
        )}
      </div>
      {vertical ? <h4>{video.title}</h4> : <h3>{video.title}</h3>}
      {video.caption && <p>{video.caption}</p>}
    </article>
  );
}

export function Reel() {
  const [active, setActive] = useState<string | null>(null);
  const shortsRail = useRef<HTMLDivElement>(null);
  const edits = videos.filter(video => video.id && video.kind === "video");
  const shorts = videos.filter(video => video.id && video.kind === "short");
  return (
    <section className="shell reel-shell" aria-labelledby="reel-title">
      <div className="section-head">
        <div><p className="eyebrow">Motion &amp; editing</p><h2 id="reel-title">{reelSection.heading}</h2></div>
        <a className="text-link" href={reelSection.channelUrl}>YouTube channel <ArrowUpRight /></a>
      </div>
      <div className="reel-edits">{edits.map(video => <VideoPrint key={video.id} video={video} active={active} setActive={setActive} />)}</div>
      <div className="reel-shorts">
        <div className="section-head">
          <h3>Short edits</h3>
          <div className="actions">
            {[-1, 1].map(direction => <button className="button secondary" type="button" key={direction} aria-label={direction === -1 ? "Previous short" : "Next short"} onClick={() => {
              shortsRail.current?.scrollBy({ left: direction * Math.min(500, shortsRail.current.clientWidth) });
            }}>{direction === -1 ? <ArrowLeft /> : <ArrowRight />}</button>)}
          </div>
        </div>
        <div ref={shortsRail} className="reel-short-rail">{shorts.map(video => <VideoPrint key={video.id} video={video} active={active} setActive={setActive} />)}</div>
      </div>
    </section>
  );
}
