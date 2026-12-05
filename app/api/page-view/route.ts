import { recordPageView } from "@/lib/cms/traffic";
import { origin } from "@/lib/seo";

export async function POST(request: Request) {
  const expectedOrigin = process.env.VERCEL === "1" ? origin : new URL(process.env.CMS_AUTH_URL ?? request.url).origin;
  if (request.headers.get("origin") !== expectedOrigin || request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 403 });
  }

  try {
    await recordPageView();
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
