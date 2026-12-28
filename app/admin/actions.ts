"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { cmsDatabase } from "@/lib/cms/db";
import { hasOwnerSession } from "@/lib/cms/auth";
import { blankDocument, editPath, experiencePattern, isKind, isSlug, trafficBucketPattern, type CmsEntry } from "@/lib/cms/entries";
import { hasS3Storage, maxImageBytes, normalizeUpload, putImage, removeImage } from "@/lib/cms/storage";
import { hasCloudinaryStorage, putCloudinaryImage, removeCloudinaryImage } from "@/lib/cms/cloudinary";
import { cloudinaryImageDimensions, driveFile, importImage } from "@/lib/cms/media-links";
import { cloudinaryImageSource } from "@/lib/cloudinary-image";
import { getPublicRepository, repositoryName } from "@/lib/cms/repository";
import { portfolioCacheTag } from "@/lib/cms-public";
import { galleryCategory, isGalleryCategory, type EntryKind, type MediaAsset } from "@/lib/portfolio-content";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const limited = (form: FormData, key: string, limit: number) => value(form, key).slice(0, limit);

async function authorize() {
  if (!(await hasOwnerSession(await headers()))) redirect("/admin/login");
  return cmsDatabase()!;
}

function status(kind: EntryKind, slug: string, notice: string): never {
  redirect(`${editPath(kind, slug)}?notice=${notice}`);
}

function refresh() {
  revalidateTag(portfolioCacheTag);
  revalidatePath("/");
}

function link(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return value.length <= 1000 && url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const validId = (id: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);

function requestedRank(form: FormData) {
  const rank = value(form, "rank");
  return rank && /^\d{1,4}$/.test(rank) ? Number(rank) : rank ? NaN : null;
}

export async function saveExperience(id: string, revision: number, form: FormData) {
  const db = await authorize();
  if (!validId(id) || !Number.isSafeInteger(revision) || revision < 0) notFound();
  const slug = `studio-experience-${id}`;
  const title = value(form, "org");
  const role = value(form, "role");
  const dates = value(form, "dates");
  const description = value(form, "description");
  const liveUrl = link(value(form, "url"));
  const intent = value(form, "intent");
  if (intent !== "publish" && !(revision && intent === "unpublish")) return "Choose a valid action.";
  const publish = intent === "publish";
  if (!title || title.length > 120 || !role || role.length > 120 || dates.length > 70 || !description || description.length > 1000)
    return "Enter the organization, role and a short description.";
  if (liveUrl === null) return "Use an HTTPS link or leave the link blank.";
  const doc = JSON.stringify({ ...blankDocument(title), description, liveUrl, experience: { role, dates } });
  try {
    const result = revision === 0
      ? await db.query(
          `INSERT INTO portfolio_entry(kind,slug,position,published_position,draft,published)
           SELECT 'project',$1,rank,rank,$2::jsonb,$2::jsonb FROM (
             SELECT LEAST(COALESCE(MAX(position),0)+1,9999) AS rank FROM portfolio_entry WHERE kind='project' AND slug ~ $3
           ) placement ON CONFLICT (kind,slug) DO NOTHING`, [slug, doc, experiencePattern])
      : await db.query(
          `UPDATE portfolio_entry SET draft=$2::jsonb, published=CASE WHEN $3 THEN $2::jsonb END,
             published_position=CASE WHEN $3 THEN position END, revision=revision+1
           WHERE kind='project' AND slug=$1 AND revision=$4`, [slug, doc, publish, revision]);
    if (!result.rowCount) return "This entry has changed. Reload to see the latest version.";
  } catch {
    return "Couldn’t save. Check your connection and try again.";
  }
  refresh();
  revalidatePath("/resume");
  revalidatePath("/admin/experience");
  return null;
}

export async function publishProject(id: string, form: FormData) {
  const db = await authorize();
  const title = value(form, "title");
  const description = value(form, "description");
  const repository = value(form, "repository");
  const repo = repositoryName(repository);
  const liveUrl = link(value(form, "liveUrl"));
  const rank = requestedRank(form);
  if (!validId(id) || !title || title.length > 100 || !description || description.length > 3000 || Number.isNaN(rank)) return "Check the name, description, and rank.";
  if ((repository && !repo) || liveUrl === null) return "Enter a GitHub URL or owner/repo, and an HTTPS live URL if available.";
  // The UUID stays fixed for this form, including a retry after a lost response.
  const slug = `project-${id}`;
  const publish = value(form, "intent") !== "draft";
  const entry = { ...blankDocument(title), description, liveUrl, sourceUrl: repo ? `https://github.com/${repo}` : "" };
  const result = await db.query(
    `WITH placement AS (
       SELECT COALESCE($3::int,LEAST(MAX(position)+1,9999),0) AS position FROM portfolio_entry WHERE kind='project' AND slug !~ $5
     ) INSERT INTO portfolio_entry(kind,slug,position,published_position,draft,published)
       SELECT 'project',$1,position,CASE WHEN $4 THEN position END,$2::jsonb,CASE WHEN $4 THEN $2::jsonb END FROM placement
       ON CONFLICT (kind,slug) DO NOTHING`, [slug, JSON.stringify(entry), rank, publish, experiencePattern],
  ).catch(() => null);
  if (!result) return "Couldn't publish this project. Please try again.";
  refresh();
  revalidatePath("/admin/projects");
  return null;
}

export async function saveRank(kind: EntryKind, slug: string, revision: number, form: FormData) {
  const db = await authorize();
  if (!isKind(kind) || !isSlug(slug)) notFound();
  const section = value(form, "section");
  const list = `/admin/${kind === "project" ? "projects" : "gallery"}`;
  const notice = (code: string) => `${list}?notice=${code}${kind === "gallery" && isGalleryCategory(section) ? `&section=${section}` : ""}`;
  const rank = requestedRank(form);
  if (rank === null || Number.isNaN(rank) || !Number.isInteger(revision)) redirect(notice("rank-invalid"));
  const result = await db.query(
    `UPDATE portfolio_entry SET position=$4::integer, published_position=CASE WHEN published IS NULL THEN NULL ELSE $4::integer END, revision=revision+1
     WHERE kind=$1 AND slug=$2 AND revision=$3`, [kind, slug, revision, rank],
  ).catch(() => null);
  if (!result) redirect(notice("retry"));
  if (!result.rowCount) redirect(notice("conflict"));
  refresh();
  revalidatePath(list);
  redirect(notice("rank-saved"));
}

export async function publishGalleryPhoto(id: string, form: FormData) {
  const db = await authorize();
  const title = value(form, "title");
  const description = value(form, "description");
  const category = value(form, "category");
  const alt = value(form, "alt");
  const source = value(form, "imageUrl");
  const rank = requestedRank(form);
  const file = form.get("image");
  const hasFile = file instanceof File && file.size > 0;
  if (!validId(id) || !isGalleryCategory(category) || Number.isNaN(rank)
    || !title || title.length > 100 || !description || description.length > 3000 || alt.length > 180) {
    return "Check the section, title, and description.";
  }
  if (hasFile === Boolean(source)) return "Choose one source.";
  const credentialUrl = source ? driveFile(source)?.view ?? "" : "";

  const slug = `photo-${id}`;
  const saved = () => {
    refresh();
    revalidatePath("/admin/gallery");
    return null;
  };

  try {
    const existing = await db.query("SELECT 1 FROM portfolio_entry WHERE kind='gallery' AND slug=$1", [slug]);
    if (existing.rowCount) return saved();

    let bytes: Buffer | null = null;
    let asset: MediaAsset | undefined;
    if (hasFile) {
      const image = file.size <= maxImageBytes ? await normalizeUpload(await file.arrayBuffer()).catch(() => null) : null;
      if (!image) return "Choose a JPEG, PNG, WebP, or AVIF photo.";
      bytes = image.bytes;
      asset = { src: `/api/media/${id}`, objectId: id, width: image.width, height: image.height, alt: alt || title, caption: "" };
    } else if (!credentialUrl) {
      const src = cloudinaryImageSource(source);
      const size = src ? await cloudinaryImageDimensions(src).catch(() => null) : null;
      if (!src || !size) return "Use a public Cloudinary image delivery URL. Check that image resizing is enabled for it.";
      asset = { src, ...size, alt: alt || title, caption: "" };
    }

    const entry = {
      ...blankDocument(title), description, category, credentialUrl,
      images: asset ? [asset] : [], cover: asset?.src ?? "",
    };
    await db.query(
      `WITH placement AS (
         SELECT COALESCE($6::int,LEAST(MAX(position)+1,9999),0) AS position FROM portfolio_entry WHERE kind='gallery' AND slug !~ $7
       ), added AS (
         INSERT INTO portfolio_entry(kind,slug,position,published_position,draft,published)
         SELECT 'gallery',$1,position,position,$2::jsonb,$2::jsonb FROM placement
         ON CONFLICT (kind,slug) DO NOTHING RETURNING kind,slug
       ) INSERT INTO portfolio_media(id,kind,slug,object_key,provider,image_bytes)
         SELECT $3::uuid,kind,slug,$4,'database',$5::bytea FROM added WHERE $5::bytea IS NOT NULL`,
      [slug, JSON.stringify(entry), id, `portfolio/${id}.webp`, bytes, rank, trafficBucketPattern],
    );
    return saved();
  } catch {
    return "Couldn't publish the photo. Please try again.";
  }
}

export async function saveRepository(form: FormData) {
  const db = await authorize();
  const input = value(form, "repository");
  const name = repositoryName(input);
  const repo = name ? await getPublicRepository(name, true) : null;
  if (input && !repo) redirect("/admin/projects?notice=repository#integration");
  try {
    await db.query(
      `INSERT INTO portfolio_settings (id,github_repository) VALUES (true,$1)
       ON CONFLICT (id) DO UPDATE SET github_repository=EXCLUDED.github_repository`, [repo?.name ?? ""],
    );
  } catch {
    redirect("/admin/projects?notice=retry#integration");
  }
  revalidateTag("current-github-repository");
  revalidatePath("/");
  redirect("/admin/projects?notice=repository-saved#integration");
}

export async function saveEntry(kind: EntryKind, slug: string, form: FormData) {
  const db = await authorize();
  if (!isKind(kind) || !isSlug(slug)) notFound();
  const action = value(form, "intent");
  const revision = Number(value(form, "revision"));
  if (!Number.isInteger(revision) || revision < 1) status(kind, slug, "invalid");
  if (!["save", "publish", "unpublish"].includes(action)) status(kind, slug, "invalid");
  if (action === "unpublish") {
    const result = await db.query(
      "UPDATE portfolio_entry SET published=NULL,published_position=NULL,revision=revision+1 WHERE kind=$1 AND slug=$2 AND revision=$3",
      [kind, slug, revision],
    ).catch(() => null);
    if (!result) status(kind, slug, "retry");
    if (!result.rowCount) status(kind, slug, "conflict");
    refresh();
    status(kind, slug, "unpublished");
  }
  const entry = (await db.query<CmsEntry>(
    "SELECT * FROM portfolio_entry WHERE kind=$1 AND slug=$2 AND revision=$3", [kind, slug, revision],
  ).catch(() => null))?.rows[0];
  if (!entry) status(kind, slug, "conflict");

  const position = Number(value(form, "position"));
  const title = limited(form, "title", 100);
  const description = limited(form, "description", 3000);
  const liveUrl = link(value(form, "liveUrl"));
  const sourceUrl = link(value(form, "sourceUrl"));
  const credential = kind === "gallery" ? value(form, "credentialUrl") : "";
  const credentialUrl = credential ? driveFile(credential)?.view : "";
  if (!title || !Number.isInteger(position) || position < 0 || position > 9999 || liveUrl === null || sourceUrl === null || credentialUrl === undefined) status(kind, slug, "invalid");

  const images = entry.draft.images.map((image, i) => ({
    ...image, alt: limited(form, `alt-${i}`, 180), caption: limited(form, `caption-${i}`, 320),
  }));
  const cover = value(form, "cover");
  if (cover && !images.some(image => image.src === cover)) status(kind, slug, "invalid");
  if (action === "publish" && (!description || (kind === "gallery" && !images.length && !credentialUrl))) status(kind, slug, "incomplete");
  const requestedCategory = value(form, "category");
  if (kind === "gallery" && requestedCategory && !isGalleryCategory(requestedCategory)) status(kind, slug, "invalid");

  const draft = {
    title, description, images, cover, sourceUrl, liveUrl,
    ...(kind === "gallery" && {
      category: isGalleryCategory(requestedCategory) ? requestedCategory : galleryCategory(slug, entry.draft),
      credentialUrl,
    }),
  };
  const result = await db.query(
    `UPDATE portfolio_entry SET draft=$4::jsonb, position=$5, revision=revision+1,
      published=CASE WHEN $6 THEN $4::jsonb ELSE published END,
      published_position=CASE WHEN $6 THEN $5 ELSE published_position END
      WHERE kind=$1 AND slug=$2 AND revision=$3`,
    [kind, slug, revision, JSON.stringify(draft), position, action === "publish"],
  ).catch(() => null);
  if (!result) status(kind, slug, "retry");
  if (!result.rowCount) status(kind, slug, "conflict");
  if (action === "publish") refresh();
  status(kind, slug, action === "publish" ? "published" : "saved");
}

export async function reorderImage(kind: EntryKind, slug: string, form: FormData) {
  const db = await authorize();
  if (!isKind(kind) || !isSlug(slug)) notFound();
  const revision = Number(value(form, "revision"));
  const index = Number(value(form, "index"));
  const direction = value(form, "direction");
  if (!Number.isInteger(index) || !Number.isInteger(revision) || !["up", "down", "remove"].includes(direction)) status(kind, slug, "invalid");
  const entry = (await db.query<CmsEntry>(
    "SELECT * FROM portfolio_entry WHERE kind=$1 AND slug=$2 AND revision=$3", [kind, slug, revision],
  ).catch(() => null))?.rows[0];
  if (!entry) status(kind, slug, "conflict");

  const images = [...entry.draft.images];
  const target = index + (direction === "up" ? -1 : 1);
  if (!images[index] || (direction !== "remove" && !images[target])) status(kind, slug, "invalid");
  const [image] = images.splice(index, 1);
  if (direction !== "remove") images.splice(target, 0, image);
  const cover = images.some(item => item.src === entry.draft.cover) ? entry.draft.cover : images[0]?.src ?? "";
  const result = await db.query(
    "UPDATE portfolio_entry SET draft=$4::jsonb,revision=revision+1 WHERE kind=$1 AND slug=$2 AND revision=$3",
    [kind, slug, revision, JSON.stringify({ ...entry.draft, images, cover })],
  ).catch(() => null);
  if (!result) status(kind, slug, "retry");
  if (!result.rowCount) status(kind, slug, "conflict");
  status(kind, slug, direction === "remove" ? "removed" : "ordered");
}

export async function uploadImage(kind: EntryKind, slug: string, form: FormData) {
  const db = await authorize();
  if (!isKind(kind) || !isSlug(slug)) notFound();
  const revision = Number(value(form, "revision"));
  const file = form.get("image");
  const source = value(form, "imageUrl");
  const hasFile = file instanceof File && file.size > 0;
  if (!Number.isInteger(revision) || revision < 1 || hasFile === Boolean(source)) status(kind, slug, "image-source");
  if (hasFile && file.size > maxImageBytes) status(kind, slug, "file");
  const bytes = hasFile ? await file.arrayBuffer() : await importImage(source).catch(() => null);
  const normalized = bytes ? await normalizeUpload(bytes).catch(() => null) : null;
  if (!normalized) status(kind, slug, source ? "image-link" : "file");
  const id = randomUUID();
  const provider = value(form, "provider") === "cloudinary" ? "cloudinary" : hasS3Storage() ? "s3" : "database";
  if (provider === "cloudinary" && !hasCloudinaryStorage()) status(kind, slug, "cloudinary");
  const key = provider === "cloudinary" ? `portfolio/${id}` : `portfolio/${id}.webp`;
  const asset = {
    src: `/api/media/${id}`, objectId: id, width: normalized.width, height: normalized.height,
    alt: limited(form, "alt", 180), caption: limited(form, "caption", 320),
  };

  let notice = "retry";
  try {
    if (provider === "s3") await putImage(key, normalized.bytes);
    if (provider === "cloudinary") await putCloudinaryImage(key, normalized.bytes);
    const result = await db.query<{ id: string }>(
      `WITH changed AS (
        UPDATE portfolio_entry
        SET draft=jsonb_set(draft,'{images}',(draft->'images') || jsonb_build_array($4::jsonb)), revision=revision+1
        WHERE kind=$1 AND slug=$2 AND revision=$3 AND jsonb_array_length(draft->'images')<16
        RETURNING kind,slug
      ) INSERT INTO portfolio_media(id,kind,slug,object_key,provider,image_bytes)
      SELECT $5,kind,slug,$6,$7,$8 FROM changed RETURNING id`,
      [kind, slug, revision, JSON.stringify(asset), id, key, provider, provider === "database" ? normalized.bytes : null],
    );
    notice = result.rowCount ? "uploaded" : "conflict";
  } catch {
    console.warn("[cms] Upload transaction could not be confirmed.");
  }
  if (notice !== "uploaded" && provider !== "database") {
    try {
      const existing = await db.query("SELECT 1 FROM portfolio_media WHERE id=$1", [id]);
      if (existing.rowCount) notice = "uploaded";
      else if (provider === "cloudinary") await removeCloudinaryImage(key);
      else await removeImage(key);
    } catch {
      console.warn("[cms] An unconfirmed upload may require storage cleanup.");
    }
  }
  status(kind, slug, notice);
}

export type BulkUploadItem = {
  id: string;
  file: File | null;
  title: string;
  description: string;
  alt: string;
  caption: string;
  category: string;
  rank: number;
};

export type BulkUploadResult = { id: string; slug?: string; error?: string };

export async function uploadBulkPhotos(items: BulkUploadItem[]): Promise<BulkUploadResult[]> {
  const db = await authorize();
  if (!Array.isArray(items) || items.length > 20) throw new Error("Choose up to 20 photos.");
  const results: BulkUploadResult[] = [];

  for (const item of items) {
    const hasFile = item.file instanceof File && item.file.size > 0;
    if (!hasFile || !validId(item.id) || !isGalleryCategory(item.category) ||
        !Number.isInteger(item.rank) || item.rank < 0 || item.rank > 9999 || !item.title.trim() ||
        item.title.length > 100 || item.description.length > 3000 || item.alt.length > 180 || item.caption.length > 320) {
      results.push({ id: item.id, error: "Check the photo, title, category and rank." });
      continue;
    }

    try {
      const slug = `photo-${item.id}`;
      const existing = await db.query("SELECT 1 FROM portfolio_entry WHERE kind='gallery' AND slug=$1", [slug]);
      if (existing.rowCount) {
        results.push({ id: item.id, slug });
        continue;
      }
      const bytes = await item.file!.arrayBuffer();
      const normalized = await normalizeUpload(bytes);
      const provider = hasS3Storage() ? "s3" : "database";
      const key = `portfolio/${randomUUID()}.webp`;
      const asset = {
        src: `/api/media/${item.id}`, objectId: item.id, width: normalized.width, height: normalized.height,
        alt: item.alt || item.title, caption: item.caption,
      };

      if (provider === "s3") await putImage(key, normalized.bytes);

      const result = await db.query(
        `WITH placement AS (
           SELECT COALESCE($7::int,LEAST(MAX(position)+1,9999),0) AS position
           FROM portfolio_entry WHERE kind='gallery' AND slug !~ $8
         ), added AS (
           INSERT INTO portfolio_entry(kind,slug,position,published_position,draft,published)
           SELECT 'gallery',$1,position,position,$2::jsonb,$2::jsonb FROM placement
           ON CONFLICT (kind,slug) DO NOTHING RETURNING kind,slug
         ) INSERT INTO portfolio_media(id,kind,slug,object_key,provider,image_bytes)
           SELECT $3::uuid,kind,slug,$4,$5,$6::bytea FROM added`,
        [slug, JSON.stringify({
          ...blankDocument(item.title),
          description: item.description,
          category: item.category,
          images: [asset],
          cover: asset.src,
          credentialUrl: "",
        }), item.id, key, provider, provider === "database" ? normalized.bytes : null, item.rank, trafficBucketPattern],
      );

      if (!result.rowCount && provider === "s3") await removeImage(key);
      results.push({ id: item.id, slug });
    } catch (err) {
      console.error("[cms] Bulk upload error for", item.id, err);
      results.push({ id: item.id, error: "Upload failed" });
    }
  }

  refresh();
  revalidatePath("/admin/gallery");

  return results;
}
