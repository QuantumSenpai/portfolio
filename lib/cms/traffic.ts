import { cmsDatabase } from "./db";
import { trafficBucketPattern } from "./entries";

type Day = { day: string; views: number };

export async function recordPageView() {
  await cmsDatabase()?.query(`
    WITH clock AS (SELECT timezone('UTC', now())::date AS day)
    INSERT INTO portfolio_entry(kind, slug, draft)
    SELECT 'gallery', 'studio-traffic-' || extract(isodow FROM day)::int, jsonb_build_object('day', day, 'views', 1)
    FROM clock
    ON CONFLICT (kind, slug) DO UPDATE SET draft = CASE
      WHEN portfolio_entry.draft->>'day' = EXCLUDED.draft->>'day'
        THEN jsonb_set(portfolio_entry.draft, '{views}', to_jsonb((portfolio_entry.draft->>'views')::bigint + 1))
      ELSE EXCLUDED.draft END
    WHERE portfolio_entry.published IS NULL AND portfolio_entry.draft->>'day' <= EXCLUDED.draft->>'day'
  `);
}

export async function readTraffic() {
  try {
    const result = await cmsDatabase()?.query<Day>(`
      SELECT to_char(calendar.day, 'YYYY-MM-DD') AS day, COALESCE((bucket.draft->>'views')::int, 0) AS views
      FROM generate_series(timezone('UTC', now())::date - 6, timezone('UTC', now())::date, interval '1 day') calendar(day)
      LEFT JOIN portfolio_entry bucket ON bucket.kind='gallery' AND bucket.slug ~ $1
        AND bucket.draft->>'day' = to_char(calendar.day, 'YYYY-MM-DD')
      ORDER BY calendar.day
    `, [trafficBucketPattern]);
    return result?.rows ?? null;
  } catch {
    return null;
  }
}
