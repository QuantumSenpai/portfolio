import { cmsDatabase } from "@/lib/cms/db";
import { hasOwnerSession } from "@/lib/cms/auth";
import { readImage } from "@/lib/cms/storage";
import { readCloudinaryImage } from "@/lib/cms/cloudinary";

const unavailable = (status: number) => new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = cmsDatabase();
  if (!db || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) return unavailable(404);

  try {
    const result = await db.query<{ object_key: string; provider: string; visible: boolean }>(
      `SELECT m.object_key, m.provider,
         COALESCE(e.published @> jsonb_build_object('images',jsonb_build_array(jsonb_build_object('objectId',$1::text))),false) AS visible
         FROM portfolio_media m JOIN portfolio_entry e USING(kind,slug) WHERE m.id = $1::uuid`, [id],
    );
    const file = result.rows[0];
    if (!file || (!file.visible && !(await hasOwnerSession(request.headers)))) return unavailable(404);
    let body: BodyInit | null = null;
    if (file.provider === "database") {
      const result = await db.query<{ image_bytes: Buffer | null }>("SELECT image_bytes FROM portfolio_media WHERE id=$1", [id]);
      if (result.rows[0]?.image_bytes) body = new Uint8Array(result.rows[0].image_bytes);
    } else if (file.provider === "cloudinary") {
      body = await readCloudinaryImage(file.object_key);
    } else {
      body = (await readImage(file.object_key)).Body?.transformToWebStream() ?? null;
    }
    if (!body) return unavailable(404);
    return new Response(body, {
      headers: { "Content-Type": "image/webp", "Cache-Control": file.visible ? "public, max-age=0, must-revalidate" : "private, no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return unavailable(503);
  }
}
