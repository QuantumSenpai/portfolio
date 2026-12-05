"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<{ outcome: string }> };

export function InstallAdmin() {
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const installed = () => { setPrompt(undefined); setManual(false); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", installed);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/admin/sw.js", { scope: "/admin" }).catch(() => {});
    }
    const safari = /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (safari && !matchMedia("(display-mode: standalone)").matches
      && !(navigator as Navigator & { standalone?: boolean }).standalone) setManual(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (prompt) return <button className="admin-install" type="button" onClick={async () => {
    try { await prompt.prompt(); } finally { setPrompt(undefined); }
  }}><Download size={16} aria-hidden="true" /> Install app</button>;
  if (manual) return <details className="admin-install-help">
    <summary>Install app</summary>
    <p>In Safari, tap Share, then choose Add to Home Screen.</p>
  </details>;
  return null;
}
