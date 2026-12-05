import type { Metadata, Viewport } from "next";
import Link from "next/link";
import React from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Sun, Moon } from "lucide-react";
import Image from "next/image";
import { EntryCover } from "@/components/entry-cover";
import { InstallAdmin } from "./install";
import { StudioNav } from "./studio-nav";
import { studioSession } from "@/lib/cms/auth";
import "./admin.css";

export const metadata: Metadata = {
  title: "Kisu Studio · Portfolio admin",
  description: "Manage the Kisu portfolio.",
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Kisu Studio", statusBarStyle: "black-translucent" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#121c2e" };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const authenticated = await studioSession();
  return (
    <div className={`admin-surface${authenticated ? " studio-authenticated" : ""}`}>
      <EntryCover />
      <div className="admin-shell">
        <nav className="admin-nav" aria-label="Admin">
          <Link className="admin-brand" href="/admin"><Image src="/icon-192.png" alt="" width={38} height={38} /><span>Kisu Studio</span></Link>
          <div className="admin-nav-actions">
            <InstallAdmin />
            {authenticated && <AdminThemeToggle />}
            <Link href="/" aria-label="View portfolio"><span>Portfolio</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </nav>
        {authenticated && <StudioNav />}
        {children}
      </div>
    </div>
  );
}

function AdminThemeToggle() {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const theme = mounted ? (document.documentElement.classList.contains("dark") ? "dark" : "light") : "light";
  return (
    <button type="button" className="theme-control" role="switch" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      aria-checked={theme === "dark"} onClick={() => document.documentElement.classList.toggle("dark")}>
      <Sun className="theme-sun" aria-hidden="true" /><Moon className="theme-moon" aria-hidden="true" />
    </button>
  );
}
