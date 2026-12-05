import "server-only";
import { unstable_cache } from "next/cache";
import { asProject, portfolioSeed, type PublishedEntry } from "./portfolio-content";
import { cmsDatabase, cmsDatabaseIdentity } from "./cms/db";

export const portfolioCacheTag = "published-portfolio";

async function readPublished() {
  const db = cmsDatabase()!;
  const result = await db.query<PublishedEntry>(
    `SELECT kind, slug, published_position AS position, published AS document
       FROM portfolio_entry WHERE published IS NOT NULL
       ORDER BY published_position, slug`,
  );
  return result.rows;
}

export async function getPortfolio() {
  let entries: PublishedEntry[];
  try {
    const database = cmsDatabaseIdentity();
    entries = database
      ? await unstable_cache(readPublished, ["published-portfolio-v5", database], { tags: [portfolioCacheTag], revalidate: 3600 })()
      : portfolioSeed;
  } catch {
    console.warn("[portfolio] Published CMS data is temporarily unavailable.");
    entries = [];
  }
  return {
    projects: entries.filter(entry => entry.kind === "project").map(asProject),
    gallery: entries.filter(entry => entry.kind === "gallery"),
  };
}
