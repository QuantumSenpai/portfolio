import { cmsAuth } from "@/lib/cms/auth";
import { readLimitedBody } from "@/lib/request-body";

const methods: Record<string, string> = { "/sign-in/email": "POST", "/get-session": "GET", "/sign-out": "POST" };
const noStore = { "Cache-Control": "private, no-store" };

async function handler(request: Request) {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth/, "");
  if (methods[path] !== request.method) return new Response(null, { status: 404, headers: noStore });
  const origin = request.headers.get("origin");
  if (request.method === "POST" && (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== (process.env.CMS_AUTH_URL ? new URL(process.env.CMS_AUTH_URL).origin : null))
  )) return new Response(null, { status: 403, headers: noStore });
  const auth = cmsAuth();
  if (!auth) return new Response(null, { status: 503, headers: noStore });

  let boundedRequest = request;
  if (request.method === "POST" && request.body) {
    try {
      const bytes = await readLimitedBody(request, 8 * 1024);
      if (!bytes) return new Response(null, { status: 413, headers: noStore });
      boundedRequest = new Request(request.url, {
        method: request.method,
        headers: request.headers,
        signal: request.signal,
        body: bytes,
      });
    } catch {
      return new Response(null, { status: 400, headers: noStore });
    }
  }
  const response = await auth.handler(boundedRequest);
  response.headers.set("Cache-Control", noStore["Cache-Control"]);
  return response;
}

export const GET = handler;
export const POST = handler;
