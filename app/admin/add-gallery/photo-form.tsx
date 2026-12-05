"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { galleryCategories, type GalleryCategory } from "@/lib/portfolio-content";
import { photoTypes, preparePhoto } from "../image-upload";

export function GalleryPhotoForm({ category, action }: {
  category: GalleryCategory;
  action: (form: FormData) => Promise<string | null>;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const pendingForm = useRef<FormData | null>(null);
  const busy = useRef(false);
  const [source, setSource] = useState<"local" | "link" | "document">("local");
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    setMessage("");
    pendingForm.current = new FormData(event.currentTarget);
    dialog.current?.showModal();
  }

  async function publish() {
    const form = pendingForm.current;
    if (!form || busy.current) return;
    busy.current = true;
    setPublishing(true);
    setMessage("");
    let complete = false;
    try {
      const file = form.get("image");
      if (file instanceof File && file.size > 0) {
        try {
          form.set("image", await preparePhoto(file));
        } catch {
          setMessage("Couldn't read that photo. Choose a JPEG, PNG, WebP, or AVIF image.");
          return;
        }
      }
      const error = await action(form);
      if (error) {
        setMessage(error);
        return;
      }
      router.replace(`/admin?notice=${source === "document" ? "document-published" : "photo-published"}&section=${category}#gallery-${category}`);
      complete = true;
    } catch {
      setMessage("Couldn't publish the photo. Please try again.");
    } finally {
      pendingForm.current = null;
      if (!complete) {
        dialog.current?.close();
        busy.current = false;
        setPublishing(false);
      }
    }
  }

  return <>
    <form className="admin-panel admin-form admin-photo-form" onSubmit={review}>
      <input type="hidden" name="category" value={category} />
      <fieldset className="admin-photo-source">
        <legend>Source</legend>
        <label><input type="radio" name="source" checked={source === "local"} onChange={() => setSource("local")} /> Photo library</label>
        <label><input type="radio" name="source" checked={source === "link"} onChange={() => setSource("link")} /> Cloudinary link</label>
        <label><input type="radio" name="source" checked={source === "document"} onChange={() => setSource("document")} /> Google Drive document</label>
      </fieldset>
      {source === "local" && <label>Choose photo<input name="image" type="file" accept={photoTypes} required /></label>}
      {source === "link" && <label>Public image URL<input name="imageUrl" type="url" placeholder="https://res.cloudinary.com/…" maxLength={1000} required /></label>}
      {source === "document" && <label>Public document URL<input name="credentialUrl" type="url" placeholder="https://drive.google.com/…" maxLength={1000} required /></label>}
      <label>Title<input name="title" maxLength={100} required /></label>
      <label>Description<textarea name="description" rows={3} maxLength={3000} required /></label>
      {source !== "document" && <label>Alt text <small>Optional</small><input name="alt" maxLength={180} /></label>}
      {message && <p role="alert">{message}</p>}
      <button className="button primary" type="submit" disabled={publishing}>Review &amp; publish</button>
    </form>
    <dialog ref={dialog} className="admin-photo-confirm" aria-labelledby="photo-confirm-title"
      onCancel={event => { if (busy.current) event.preventDefault(); }}>
      <h2 id="photo-confirm-title">Publish this {source === "document" ? "document" : "photo"}?</h2>
      <p>It will appear in {galleryCategories[category]} on your portfolio.</p>
      <div className="actions">
        <button className="button secondary" type="button" autoFocus disabled={publishing} onClick={() => dialog.current?.close()}>No, go back</button>
        <button className="button primary" type="button" disabled={publishing} onClick={publish}>{publishing ? "Publishing…" : "Yes, publish"}</button>
      </div>
    </dialog>
  </>;
}
