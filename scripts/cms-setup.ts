import { readFile } from "node:fs/promises";
import { getMigrations } from "better-auth/db/migration";
import { createCmsAuth, ownerEmail } from "../lib/cms/auth";
import { cmsDatabase } from "../lib/cms/db";
import { portfolioSeed } from "../lib/portfolio-content";

async function setup() {
  const db = cmsDatabase();
  const auth = createCmsAuth(true);
  if (!db || !auth) throw new Error("Configure the development database, app URL, owner email, and auth secret first.");

  const migration = await getMigrations(auth.options);
  await migration.runMigrations();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(await readFile(new URL("../lib/cms/schema.sql", import.meta.url), "utf8"));
    for (const entry of portfolioSeed) {
      await client.query(
        `INSERT INTO portfolio_entry (kind,slug,position,published_position,draft,published)
         VALUES ($1,$2,$3,$3,$4::jsonb,$4::jsonb) ON CONFLICT (kind,slug) DO NOTHING`,
        [entry.kind, entry.slug, entry.position, JSON.stringify(entry.document)],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const email = ownerEmail()!;
  const { rowCount } = await db.query('SELECT 1 FROM "user" WHERE lower(email) = $1', [email]);
  if (!rowCount) {
    const password = process.env.CMS_BOOTSTRAP_PASSWORD;
    if (!password) throw new Error("The database is seeded. Provide CMS_BOOTSTRAP_PASSWORD once to create the owner login.");
    await auth.api.signUpEmail({ body: { email, password, name: "Portfolio owner" } });
  }
  console.log("CMS migrations, seed, and owner account are ready.");
}

setup().catch(error => {
  console.error(error instanceof Error ? error.message : "CMS setup failed.");
  process.exitCode = 1;
}).finally(() => cmsDatabase()?.end());
