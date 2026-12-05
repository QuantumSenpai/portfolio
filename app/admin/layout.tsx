import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { EntryCover } from "@/components/entry-cover";
import { InstallAdmin } from "./install";
import "./admin.css";

export const metadata: Metadata = {
  title: "Kisu Studio · Portfolio admin",
  description: "Manage the Kisu portfolio.",
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Kisu Studio", statusBarStyle: "black-translucent" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-surface">
      <EntryCover />
      <div className="admin-shell">
        <nav className="admin-nav" aria-label="Admin">
          <Link className="admin-brand" href="/admin"><Image src="/icon-192.png" alt="" width={38} height={38} /><span>Kisu Studio</span></Link>
          <div className="admin-nav-actions">
            <InstallAdmin />
            <Link href="/">View portfolio <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </nav>
        {children}
      </div>
    </div>
  );
}
