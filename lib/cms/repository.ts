import { unstable_cache } from "next/cache";
import { cmsDatabase, cmsDatabaseIdentity } from "./db";

export function repositoryName(input: string) {
  if (input.length > 300) return null;
  const path = input.match(/^(?:https:\/\/github\.com\/)?([a-z\d][a-z\d-]{0,38}\/[a-z\d_.-]{1,100})\/?$/i)?.[1];
  const name = path?.replace(/\.git$/i, "");
  return name && !["", ".", ".."].includes(name.split("/")[1]) ? name : null;
}

export async function getSelectedRepository() {
  const result = await cmsDatabase()?.query<{ github_repository: string }>(
    "SELECT github_repository FROM portfolio_settings WHERE id=true",
  );
  return result?.rows[0]?.github_repository ?? "";
}

export async function getPublicRepository(name: string, fresh = false) {
  if (!name || repositoryName(name) !== name) return null;
  try {
    const token = process.env.GITHUB_TOKEN;
    const response = await fetch(`https://api.github.com/repos/${name}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "kisu-portfolio",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 900 } }),
    });
    if (!response.ok) return null;
    const repo = await response.json();
    const fullName = typeof repo.full_name === "string" ? repositoryName(repo.full_name) : null;
    if (!fullName || repo.private !== false || repo.visibility !== "public") return null;
    return {
      name: fullName,
      url: `https://github.com/${fullName}`,
      description: typeof repo.description === "string" ? repo.description : "",
      language: typeof repo.language === "string" ? repo.language : "",
      pushedAt: typeof repo.pushed_at === "string" && Number.isFinite(Date.parse(repo.pushed_at)) ? repo.pushed_at : null,
    };
  } catch {
    return null;
  }
}

export async function getCurrentRepository() {
  try {
    const database = cmsDatabaseIdentity();
    if (!database) return null;
    const repository = await unstable_cache(getSelectedRepository, ["current-github-repository", database], {
      tags: ["current-github-repository"], revalidate: 3600,
    })();
    return await getPublicRepository(repository);
  } catch {
    console.warn("[cms] The current repository setting is unavailable.");
    return null;
  }
}
