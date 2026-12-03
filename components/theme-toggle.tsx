"use client";

import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>Toggle theme</button>;
}
