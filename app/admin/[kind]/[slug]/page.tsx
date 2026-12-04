import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { hasOwnerSession } from "@/lib/cms/auth";
import { getEntry, isKind, isSlug } from "@/lib/cms/entries";
import { galleryCategories, galleryCategory } from "@/lib/portfolio-content";
import { reorderImage, saveEntry, uploadImage } from "../../actions";
import { Submit } from "../../admin-ui";
import { Notice } from "../../notices";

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
      <div><Link href="/admin">All entries</Link><h1>{draft.title}</h1></div>
      <p>{entry.published ? "Published" : "Draft"}</p>
    </header>
    <Notice code={notice} />
    <div className="admin-panel">
      <form className="admin-form" id="entry-details" action={save}>
        <input type="hidden" name="revision" value={revision} />
        <label>Title<input name="title" maxLength={100} defaultValue={draft.title} required /></label>
        <label>Description<textarea name="description" rows={5} maxLength={3000} defaultValue={draft.description} /></label>
        <label>Position <small>Lower numbers appear first.</small><input name="position" type="number" min={0} max={9999} defaultValue={position} required /></label>
        {kind === "project" && <>
          <label>Live URL<input name="liveUrl" type="url" defaultValue={draft.liveUrl} /></label>
          <label>Source URL<input name="sourceUrl" type="url" defaultValue={draft.sourceUrl} /></label>
          <label className="admin-check"><input name="selected" type="checkbox" defaultChecked={draft.selected} />Selected project on homepage</label>
          <label className="admin-check"><input name="caseStudy" type="checkbox" defaultChecked={draft.caseStudy} />Public case study page</label>
        </>}
        {kind === "gallery" && <label>Gallery category
          <select name="category" defaultValue={galleryCategory(slug, draft)}>
            {Object.entries(galleryCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>}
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
    </div>
    <section className="admin-panel" aria-labelledby="images-title">
      <h2 id="images-title">Images</h2>
      {draft.images.length === 0 && <p>No images yet.</p>}
      <ol className="admin-images">{draft.images.map((image, index) => <li key={image.src}>
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="170px" unoptimized={Boolean(image.objectId)} />
        <div className="admin-form">
          <label>{`Image ${index + 1} alt text`}<input form="entry-details" name={`alt-${index}`} defaultValue={image.alt} maxLength={180} /></label>
          <label>{`Image ${index + 1} caption`}<input form="entry-details" name={`caption-${index}`} defaultValue={image.caption} maxLength={320} /></label>
        </div>
        <form className="actions" action={reorder}>
          <input type="hidden" name="revision" value={revision} />
          <input type="hidden" name="index" value={index} />
          <button className="button secondary" name="direction" value="up" disabled={index === 0}>Move up</button>
          <button className="button secondary" name="direction" value="down" disabled={index === draft.images.length - 1}>Move down</button>
          <button className="button secondary" name="direction" value="remove">Remove</button>
        </form>
      </li>)}</ol>
      {draft.images.length < 16
        ? <form className="admin-form" action={uploadImage.bind(null, kind, slug)}>
          <input type="hidden" name="revision" value={revision} />
          <label>Upload image <small>JPEG, PNG, WebP or AVIF. Up to 4 MB.</small><input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required /></label>
          <label>Alt text<input name="alt" maxLength={180} /></label>
          <label>Caption<input name="caption" maxLength={320} /></label>
          <Submit>Upload image</Submit>
        </form>
        : <p>This entry has reached its 16-image limit.</p>}
    </section>
  </main>;
}
