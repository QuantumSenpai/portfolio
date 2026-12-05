import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource-variable/geist-mono/wght.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MotionSettings } from "@/components/motion-settings";
import { PageView } from "@/components/page-view";
import { SakugaMotion } from "@/components/sakuga-motion";
import "./globals.css";
import "./portfolio.css";
import "./sakuga.css";

import { canonical, homeTitle, homeDescription, ogSize, origin, siteName } from "@/lib/seo";

const generalSans = localFont({
  src: [
    { path: "../fonts/GeneralSans-Regular.woff2", weight: "400" },
    { path: "../fonts/GeneralSans-Medium.woff2", weight: "500" },
    { path: "../fonts/GeneralSans-Semibold.woff2", weight: "600" },
  ],
  variable: "--general-sans",
  display: "swap",
});

const caveat = localFont({
  src: "../fonts/Caveat-Latin.woff2",
  weight: "500 700",
  variable: "--handwritten",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: homeTitle,
  description: homeDescription,
  authors: [{ name: siteName, url: canonical("/") }],
  creator: siteName,
  icons: {
    icon: [
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    url: canonical("/"),
    siteName,
    locale: "en_IN",
    title: homeTitle,
    description: homeDescription,
    images: [{ url: "/opengraph-image", ...ogSize, alt: homeTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: [{ url: "/opengraph-image", ...ogSize, alt: homeTitle }],
  },
};

export const viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#edf2f6" }, { media: "(prefers-color-scheme: dark)", color: "#11151b" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${generalSans.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body><ThemeProvider><MotionSettings>{children}<PageView /><SakugaMotion /></MotionSettings></ThemeProvider></body>
    </html>
  );
}
