"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function AdminThemeToggle() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const theme = mounted ? (document.documentElement.classList.contains("dark") ? "dark" : "light") : "light";
  return (
    <button type="button" className="theme-control" role="switch" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      aria-checked={theme === "dark"} onClick={() => document.documentElement.classList.toggle("dark")}>
      <Sun className="theme-sun" aria-hidden="true" /><Moon className="theme-moon" aria-hidden="true" />
    </button>
  );
}