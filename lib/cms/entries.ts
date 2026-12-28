import { cmsDatabase } from "./db";
import type { ContentDocument, EntryKind } from "../portfolio-content";

export type CmsEntry = {
  kind: EntryKind; slug: string; position: number; revision: number;
  draft: ContentDocument; published: ContentDocument | null;
};

export const trafficBucketPattern = "^studio-traffic-[1-7]$";
// Reserve a namespace within the two existing CMS kinds without changing the live schema.
export const experiencePattern = "^studio-experience-[a-f0-9-]{36}$";
export const experienceSlug = new RegExp(experiencePattern);
const reservedPattern = `${trafficBucketPattern}|${experiencePattern}`;
const reservedSlug = new RegExp(reservedPattern);

export const isKind = (kind: string): kind is EntryKind => kind === "project" || kind === "gallery";
export const isSlug = (slug: string) => slug.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !reservedSlug.test(slug);
export const editPath = (kind: EntryKind, slug: string) => `/admin/${kind}/${slug}`;

export async function listEntries(kind?: EntryKind) {
  const db = cmsDatabase();
  if (!db) return [];
  return (await db.query<CmsEntry>(
    "SELECT * FROM portfolio_entry WHERE ($1::text IS NULL OR kind=$1) AND slug !~ $2 ORDER BY kind, position, slug", [kind ?? null, reservedPattern],
  )).rows;
}

export async function getEntry(kind: EntryKind, slug: string) {
  const db = cmsDatabase();
  return (await db?.query<CmsEntry>("SELECT * FROM portfolio_entry WHERE kind=$1 AND slug=$2", [kind, slug]))?.rows[0];
}

export const blankDocument = (title: string): ContentDocument => ({
  title, description: "", images: [], cover: "", sourceUrl: "", liveUrl: "",
});
