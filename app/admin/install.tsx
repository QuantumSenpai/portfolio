"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<{ outcome: string }> };

export function InstallAdmin() {
  const [prompt, setPrompt] = useState<InstallEvent>();
  const [manual, setManual] = useState("");
  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const installed = () => { setPrompt(undefined); setManual(""); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", installed);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/admin/sw.js", { scope: "/admin" }).catch(() => {});
    }
    const safari = /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (!matchMedia("(display-mode: standalone)").matches
      && !(navigator as Navigator & { standalone?: boolean }).standalone) {
      setManual(safari ? "In Safari, tap Share, then Add to Home Screen. Choose Open as Web App if shown."
        : "In Chrome or Edge, choose Install from the address bar or browser menu. On Android, look under Add to Home screen.");
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  if (prompt && manual) return <button className="admin-install" type="button" onClick={async () => {
    try {
      const result = await prompt.prompt();
      if (result.outcome === "accepted") setManual("");
    } catch {
      setManual("Open the browser menu and choose Install app or Add to Home screen.");
    } finally { setPrompt(undefined); }
  }}><Download size={16} aria-hidden="true" /> Install app</button>;
  if (manual) return <details className="admin-install-help">
    <summary><Download size={16} aria-hidden="true" /> Install app</summary>
    <p>{manual}</p>
  </details>;
  return null;
}
