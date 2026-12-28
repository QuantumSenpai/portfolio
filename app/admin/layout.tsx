import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { InstallAdmin } from "./install";
import { StudioNav } from "./studio-nav";
import { ThemeToggle } from "@/components/theme-toggle";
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
      <div className="admin-shell">
        <nav className="admin-nav" aria-label="Admin">
          <Link className="admin-brand" aria-label="Kisu Studio" href="/admin"><Image src="/kyzenn.svg" alt="" width={38} height={38} /><span>Kisu Studio</span></Link>
          <div className="admin-nav-actions">
            <InstallAdmin />
            {authenticated && <ThemeToggle />}
            <Link href="/" prefetch={false} target="_blank" rel="noopener noreferrer" aria-label="View portfolio"><span>Portfolio</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </nav>
        {authenticated && <StudioNav />}
        {children}
      </div>
    </div>
  );
}
