"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function PageView() {
  const path = usePathname();
  const last = useRef("");

  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    if (!/^\/(?:work\/[a-z0-9-]+|resume|privacy)?$/.test(path)) return;
    if (!navigator.sendBeacon?.("/api/page-view")) {
      void fetch("/api/page-view", { method: "POST", keepalive: true }).catch(() => {});
    }
  }, [path]);

  return null;
}
