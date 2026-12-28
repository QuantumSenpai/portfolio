import "server-only";
import { unstable_cache } from "next/cache";
import { asProject, portfolioSeed, type PublishedEntry } from "./portfolio-content";
import { experiences, type ExperienceEntry } from "./data";
import { experienceSlug } from "./cms/entries";
import { cmsDatabase, cmsDatabaseIdentity } from "./cms/db";

const retiredProjects = new Set(["sakura-timer", "sort-anime", "dev-card", "midsem-rush", "cyber-type", "wraith"]);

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
    experiences: [
      ...entries.flatMap<ExperienceEntry>(({ slug, document }) => {
        if (!experienceSlug.test(slug) || !document.experience) return [];
        return [{
          id: slug, org: document.title, ...document.experience,
          bullets: [document.description], tags: [],
          work: document.liveUrl ? { url: document.liveUrl, label: "View work" } : undefined,
        }];
      }).reverse(),
      ...experiences,
    ],
    projects: entries.filter(entry => entry.kind === "project" && !experienceSlug.test(entry.slug) && !retiredProjects.has(entry.slug)).map(asProject),
    gallery: entries.filter(entry =>
      entry.kind === "gallery" && entry.slug !== "certificates" &&
      !/^certificate of (participation|attendance)$/i.test(entry.document.title.trim())
    ),
  };
}
