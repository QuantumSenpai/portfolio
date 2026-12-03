import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MotionSettings } from "@/components/motion-settings";
import "./globals.css";

const siteUrl = process.env.SITE_URL ?? "https://getkisu.tech";

const title = "A little world of things I build — Krishnendu Adak";
const description =
  "Krishnendu Adak (Kisu) — CSE student, web developer, video editor and NLP/ML enthusiast from Ghatal, West Bengal.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: {
    icon: [
      { url: "/kyzenn.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Kisu",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport = { themeColor: "#F6F4EE" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><svg className="absolute size-0 pointer-events-none" aria-hidden="true">
    <defs>
      <filter id="horizontal-paper-blur"><feGaussianBlur stdDeviation="7 0.6" /></filter>
      <filter id="vertical-paper-blur"><feGaussianBlur stdDeviation="0.5 4" /></filter>
    </defs>
  </svg><ThemeProvider><MotionSettings>{children}</MotionSettings></ThemeProvider></body></html>;
}
