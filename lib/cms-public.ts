import "server-only";
import { unstable_cache } from "next/cache";
import { asProject, portfolioSeed, type PublishedEntry } from "./portfolio-content";
import { cmsDatabase } from "./cms/db";

export const portfolioCacheTag = "published-portfolio";

const readPublished = unstable_cache(async () => {
  const db = cmsDatabase();
  if (!db) return portfolioSeed;
  const result = await db.query<PublishedEntry>(
    `SELECT kind, slug, published_position AS position, published AS document
       FROM portfolio_entry WHERE published IS NOT NULL
       ORDER BY published_position, slug`,
  );
  return result.rows;
}, ["published-portfolio-v4"], { tags: [portfolioCacheTag], revalidate: 3600 });

export async function getPortfolio() {
  let entries: PublishedEntry[];
  try {
    entries = await readPublished();
  } catch {
    console.warn("[portfolio] Published CMS data is temporarily unavailable.");
    entries = [];
  }
  return {
    projects: entries.filter(entry => entry.kind === "project").map(asProject),
    gallery: entries.filter(entry => entry.kind === "gallery"),
  };
}
