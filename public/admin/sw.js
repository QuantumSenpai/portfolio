self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== "navigate" || event.request.method !== "GET" || url.origin !== self.location.origin
    || (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/"))) return;

  event.respondWith(fetch(event.request, { cache: "no-store" }).catch(() => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kisu Studio · Offline</title><body style="background:#121c2e;color:#f3f6fb;font:1rem system-ui;padding:10vw"><main><h1>Kisu Studio is offline</h1><p>Reconnect to edit and publish your portfolio.</p><a style="color:#a8cdff" href="/admin">Try again</a></main></body></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  )));
});
