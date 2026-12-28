"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusiness, FolderGit2, Images, LayoutDashboard } from "lucide-react";

const tabs = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/experience", label: "Experience", icon: BriefcaseBusiness },
];

function NavigationProgress() {
  const { pending } = useLinkStatus();
  return pending ? <span className="studio-nav-progress" aria-hidden="true" /> : null;
}

export function StudioNav() {
  const path = usePathname();
  return <nav className="studio-tabs" aria-label="Studio">
    {tabs.map(({ href, label, icon: Icon }) => {
      const active = href === "/admin" ? path === href
        : path === href || path.startsWith(href + "/")
          || (href.endsWith("projects") && path.startsWith("/admin/project/"))
          || (href.endsWith("gallery") && path.startsWith("/admin/add-gallery"));
      return <Link href={href} key={href} aria-current={active ? "page" : undefined}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span><NavigationProgress />
      </Link>;
    })}
  </nav>;
}
