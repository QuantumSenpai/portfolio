import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  compress: true,
  // Chromium discovers the admin manifest only when its link is inside the head.
  htmlLimitedBots: /.*/,
  experimental: {
    optimizePackageImports: ["framer-motion"],
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    minimumCacheTTL: 86400,
    qualities: [75, 85],
    remotePatterns: [
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },

    ],
  },
  async redirects() {
    return [{ source: "/work/:path((?!.*\\.(?:webp|svg|webm|mp4)$).*)?", destination: "/#work", permanent: true }];
  },
  async headers() {
    return [
      { source: "/admin/:path*", headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Cache-Control", value: "private, no-store" },
      ] },
      { source: "/admin/sw.js", headers: [{ key: "Service-Worker-Allowed", value: "/admin" }] },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
