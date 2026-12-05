"use client";

import Image from "next/image";
import { ArrowUpRight, FileBadge, Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";
import { entryCover, galleryCategories, galleryCategory, type GalleryCategory, type MediaAsset, type PublishedEntry } from "@/lib/portfolio-content";
import { HandNote } from "./hand-note";
import { useMotionPaused } from "./motion-settings";
import { cloudinaryImageLoader, cloudinaryImageSource } from "@/lib/cloudinary-image";

function deliveryOptions(image: MediaAsset) {
  const optimized = cloudinaryImageSource(image.src) === image.src;
  return { unoptimized: Boolean(image.objectId), loader: optimized ? cloudinaryImageLoader : undefined };
}

const filters = { all: "All", ...galleryCategories };
const categoryIds = Object.keys(filters) as (keyof typeof filters)[];

type GalleryFrame = {
  slug: string;
  category: GalleryCategory;
  title: string;
  description: string;
  cover?: MediaAsset;
  credentialUrl?: string;
  extra: MediaAsset[];
};

export function Gallery({ entries }: { entries: PublishedEntry[] }) {
  const [filter, setFilter] = useState<keyof typeof filters>("all");
  const [active, setActive] = useState<GalleryFrame | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const paused = useMotionPaused();

  function openPreview(frame: GalleryFrame, button: HTMLButtonElement) {
    trigger.current = button;
    setActive(frame);
    dialog.current?.showModal();
  }

  function closePreview() {
    const panel = dialog.current;
    if (!panel?.open || panel.hasAttribute("data-closing")) return;
    if (paused || !panel.animate) {
      panel.close();
      return;
    }
    const { opacity, transform } = getComputedStyle(panel);
    panel.dataset.closing = "";
    const motion = panel.animate([
      { opacity, transform },
      { opacity: 0, transform: "translateY(12px) scale(.98)" },
    ], { duration: 170, easing: "cubic-bezier(.23, 1, .32, 1)", fill: "forwards" });
    const finish = () => {
      panel.close();
      motion.cancel();
    };
    void motion.finished.then(finish, finish);
  }

  const frames = entries.flatMap<GalleryFrame>(({ slug, document }) => {
    const images = document.images.filter(image => !/^\/(work|covers)\//.test(image.src));
    const cover = entryCover({ ...document, images });
    if (!cover && !document.credentialUrl) return [];
    return [{
      slug,
      title: document.title,
      category: galleryCategory(slug, document),
      description: document.description,
      cover,
      credentialUrl: document.credentialUrl,
      extra: images.filter(image => image.src !== cover?.src),
    }];
  });
  const visible = frames.filter(frame => filter === "all" || frame.category === filter);

  return (
    <section className="portfolio-gallery" id="gallery" tabIndex={-1} aria-labelledby="gallery-title">
      <div className="shell" id="notebook">
        <header className="gallery-heading" id="memories">
          <div className="chapter-lockup" id="achievements">
            <h2 id="gallery-title" className="chapter-title chapter-outline" data-scroll-wipe>Achievements<span>.</span></h2>
            <HandNote arrow className="gallery-note">+ a little gallery</HandNote>
          </div>
        </header>
        <div className="gallery-filters" role="group" aria-label="Filter gallery">
          {categoryIds.map(category => (
            <button type="button" key={category} aria-pressed={filter === category}
              onClick={() => setFilter(category)}>{filters[category]}</button>
          ))}
        </div>
        <p role="status" className={visible.length ? "sr-only" : "gallery-empty"}>
          {visible.length ? `${visible.length} gallery ${visible.length === 1 ? "entry" : "entries"}` : "No entries in this category yet."}
        </p>
        <div className="gallery-layout">
          {visible.map((frame, index) => (
            <article className={frame.category === "certificates" ? "gallery-frame certificate-frame" : "gallery-frame"}
              id={frame.slug === "certificates" ? "certificates" : undefined} key={frame.slug}>
              <button type="button" className={`gallery-tile${frame.cover ? "" : " gallery-document"}`} aria-haspopup="dialog"
                aria-label={`Preview ${frame.title}`} onClick={event => openPreview(frame, event.currentTarget)}>
                {frame.cover ? <Image src={frame.cover.src} alt="" fill {...deliveryOptions(frame.cover)}
                  sizes={index === 0 ? "(max-width: 920px) 92vw, 62vw" : "(max-width: 550px) 92vw, (max-width: 920px) 45vw, 31vw"} />
                  : <FileBadge className="gallery-document-icon" size={56} strokeWidth={1.15} aria-hidden="true" />}
                <span className="gallery-tile-label">
                  <small>{galleryCategories[frame.category]}</small>
                  <strong>{frame.title}</strong>
                </span>
                <span className="gallery-tile-icon"><Maximize2 size={17} aria-hidden="true" /></span>
              </button>
            </article>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className="gallery-preview" aria-labelledby="gallery-preview-title"
        onClose={() => {
          dialog.current?.removeAttribute("data-closing");
          setActive(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onCancel={event => { event.preventDefault(); closePreview(); }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const box = event.currentTarget.getBoundingClientRect();
          if (event.clientX < box.left || event.clientX > box.right ||
              event.clientY < box.top || event.clientY > box.bottom) closePreview();
        }}>
        <div className="gallery-preview-head">
          <div>
            {active && <p>{galleryCategories[active.category]}</p>}
            <h3 id="gallery-preview-title">{active?.title}</h3>
          </div>
          <button type="button" className="gallery-preview-close" aria-label="Close preview" onClick={closePreview}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        {active && <div className="gallery-preview-content">
          {active.cover && <figure>
            <Image src={active.cover.src} alt={active.cover.alt}
              width={active.cover.width} height={active.cover.height} {...deliveryOptions(active.cover)}
              sizes="(max-width: 640px) 90vw, 510px" />
            {active.cover.caption && active.cover.caption !== active.description && <figcaption>{active.cover.caption}</figcaption>}
          </figure>}
          {active.description && <p>{active.description}</p>}
          {active.credentialUrl && <a className="home-action" href={active.credentialUrl}>Open file on Google Drive <ArrowUpRight size={16} aria-hidden="true" /></a>}
          {active.extra.map(item => (
            <figure key={item.src}>
              <Image src={item.src} alt={item.alt} width={item.width} height={item.height}
                {...deliveryOptions(item)} sizes="(max-width: 640px) 90vw, 510px" />
              {item.caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          ))}
        </div>}
      </dialog>
    </section>
  );
}
