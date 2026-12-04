import { cmsDatabase } from "@/lib/cms/db";
import { hasOwnerSession } from "@/lib/cms/auth";
import { readImage } from "@/lib/cms/storage";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = cmsDatabase();
  if (!db || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) return new Response(null, { status: 404 });

  try {
    const result = await db.query<{ object_key: string; visible: boolean }>(
      `SELECT m.object_key,
         COALESCE(e.published @> jsonb_build_object('images',jsonb_build_array(jsonb_build_object('objectId',$1::text))),false) AS visible
         FROM portfolio_media m JOIN portfolio_entry e USING(kind,slug) WHERE m.id = $1::uuid`, [id],
    );
    const file = result.rows[0];
    if (!file || (!file.visible && !(await hasOwnerSession(request.headers)))) return new Response(null, { status: 404 });
    const object = await readImage(file.object_key);
    if (!object.Body) return new Response(null, { status: 404 });
    return new Response(object.Body.transformToWebStream(), {
      headers: { "Content-Type": "image/webp", "Cache-Control": file.visible ? "public, max-age=0, must-revalidate" : "private, no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
