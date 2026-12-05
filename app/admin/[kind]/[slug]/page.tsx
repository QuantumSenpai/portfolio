import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/cms/auth";
import { getEntry, isKind, isSlug } from "@/lib/cms/entries";
import { galleryCategories, galleryCategory } from "@/lib/portfolio-content";
import { hasCloudinaryStorage } from "@/lib/cms/cloudinary";
import { ArrowLeft, Images } from "lucide-react";
import { reorderImage, saveEntry, uploadImage } from "../../actions";
import { Submit } from "../../admin-ui";
import { Notice } from "../../notices";
import { ImageUpload } from "../../image-upload";

type Props = { params: Promise<{ kind: string; slug: string }>; searchParams: Promise<{ notice?: string }> };

export default async function EditEntry({ params, searchParams }: Props) {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  const { kind, slug } = await params;
  const { notice } = await searchParams;
  if (!isKind(kind) || !isSlug(slug)) notFound();
  const entry = await getEntry(kind, slug);
  if (!entry) notFound();
  const { draft, position, revision } = entry;
  const save = saveEntry.bind(null, kind, slug);
  const reorder = reorderImage.bind(null, kind, slug);
  return <main>
    <header className="admin-bar">
      <div><Link className="admin-back" href={kind === "project" ? "/admin#projects" : "/admin#gallery"}><ArrowLeft size={16} aria-hidden="true" /> All {kind === "project" ? "projects" : "gallery entries"}</Link><h1>{draft.title}</h1></div>
      <div className="admin-editor-actions">
        <p className={`admin-status${entry.published ? " is-live" : ""}`}>{entry.published ? "Published" : "Draft"}</p>
        <a className="admin-back" href="#entry-images"><Images size={16} aria-hidden="true" /> Images</a>
      </div>
    </header>
    <Notice code={notice} />
    <div className="admin-editor">
    <section className="admin-panel" aria-labelledby="editor-details">
      <h2 id="editor-details">Details</h2>
      <form className="admin-form" id="entry-details" action={save}>
        <input type="hidden" name="revision" value={revision} />
        <label>Title<input name="title" maxLength={100} defaultValue={draft.title} required /></label>
        <label>Description<textarea name="description" rows={5} maxLength={3000} defaultValue={draft.description} /></label>
        <label>Display order<input name="position" type="number" min={0} max={9999} defaultValue={position} required /></label>
        {kind === "project" && <>
          <label>Live URL<input name="liveUrl" type="url" defaultValue={draft.liveUrl} /></label>
          <label>Source URL<input name="sourceUrl" type="url" defaultValue={draft.sourceUrl} /></label>
          <label className="admin-check"><input name="selected" type="checkbox" defaultChecked={draft.selected} />Show in selected work</label>
          <label className="admin-check"><input name="caseStudy" type="checkbox" defaultChecked={draft.caseStudy} />Enable case study</label>
        </>}
        {kind === "gallery" && <>
          <label>Gallery category
            <select name="category" defaultValue={galleryCategory(slug, draft)}>
              {Object.entries(galleryCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>Document link
            <small>Use a public Google Drive link.</small>
            <input type="url" name="credentialUrl" defaultValue={draft.credentialUrl} maxLength={1000} placeholder="https://drive.google.com/file/d/…" />
          </label>
        </>}
        <label>Cover image<select name="cover" defaultValue={draft.cover}>
          <option value="">First image</option>
          {draft.images.map((image, i) => <option key={image.src} value={image.src}>{i + 1}. {image.alt || image.caption || "Image"}</option>)}
        </select></label>
        <div className="actions">
          <Submit intent="save" className="button secondary">Save draft</Submit>
          <Submit intent="publish">Publish</Submit>
        </div>
      </form>
      {entry.published && <form action={save} className="admin-unpublish">
        <input type="hidden" name="revision" value={revision} />
        <Submit intent="unpublish" className="button secondary">Unpublish</Submit>
      </form>}
    </section>
    <section className="admin-panel" id="entry-images" aria-labelledby="images-title">
      <h2 id="images-title"><Images size={20} aria-hidden="true" /> Images</h2>
      {draft.images.length < 16
        ? <ImageUpload revision={revision} action={uploadImage.bind(null, kind, slug)}>
          {hasCloudinaryStorage() && <label>Storage
            <select name="provider"><option value="cloudinary">Cloudinary</option><option value="portfolio">Portfolio storage</option></select>
          </label>}
        </ImageUpload>
        : <p>16-image limit reached.</p>}
      <ol className="admin-images">{draft.images.map((image, index) => <li key={image.src}>
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="170px" unoptimized={Boolean(image.objectId)} />
        <div className="admin-form">
          <label>Alt text<input aria-label={`Image ${index + 1} alt text`} form="entry-details" name={`alt-${index}`} defaultValue={image.alt} maxLength={180} /></label>
          <label>Caption<input aria-label={`Image ${index + 1} caption`} form="entry-details" name={`caption-${index}`} defaultValue={image.caption} maxLength={320} /></label>
        </div>
        <form className="actions" action={reorder}>
          <input type="hidden" name="revision" value={revision} />
          <input type="hidden" name="index" value={index} />
          <button className="button secondary" name="direction" value="up" disabled={index === 0}>Move up</button>
          <button className="button secondary" name="direction" value="down" disabled={index === draft.images.length - 1}>Move down</button>
          <button className="button secondary" name="direction" value="remove">Remove</button>
        </form>
      </li>)}</ol>
    </section>
    </div>
  </main>;
}
