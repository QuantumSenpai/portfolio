import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./admin.css";

export const metadata: Metadata = { title: "Portfolio admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-shell shell">
      <nav className="admin-nav" aria-label="Admin">
        <Link href="/admin">Portfolio admin</Link><Link href="/">View portfolio</Link>
      </nav>
      {children}
    </div>
  );
}
