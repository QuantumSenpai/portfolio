import type { MetadataRoute } from "next";

export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/admin",
    name: "Kisu Studio",
    short_name: "Kisu Studio",
    description: "Manage projects, achievements, and gallery media.",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    background_color: "#121c2e",
    theme_color: "#121c2e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
