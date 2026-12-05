import { cmsDatabase } from "./db";
import type { ContentDocument, EntryKind } from "../portfolio-content";

export type CmsEntry = {
  kind: EntryKind; slug: string; position: number; revision: number;
  draft: ContentDocument; published: ContentDocument | null;
};

export const trafficBucketPattern = "^studio-traffic-[1-7]$";
const trafficBucket = new RegExp(trafficBucketPattern);

export const isKind = (kind: string): kind is EntryKind => kind === "project" || kind === "gallery";
export const isSlug = (slug: string) => slug.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !trafficBucket.test(slug);
export const editPath = (kind: EntryKind, slug: string) => `/admin/${kind}/${slug}`;

export async function listEntries(kind?: EntryKind) {
  const db = cmsDatabase();
  if (!db) return [];
  return (await db.query<CmsEntry>(
    "SELECT * FROM portfolio_entry WHERE ($1::text IS NULL OR kind=$1) AND slug !~ $2 ORDER BY kind, position, slug", [kind ?? null, trafficBucketPattern],
  )).rows;
}

export async function getEntry(kind: EntryKind, slug: string) {
  const db = cmsDatabase();
  return (await db?.query<CmsEntry>("SELECT * FROM portfolio_entry WHERE kind=$1 AND slug=$2", [kind, slug]))?.rows[0];
}

export const blankDocument = (title: string, kind: EntryKind): ContentDocument => ({
  title, description: "", images: [], cover: "", sourceUrl: "", liveUrl: "", selected: false, caseStudy: kind === "project",
});
