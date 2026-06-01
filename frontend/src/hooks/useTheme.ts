import { useEffect, useState } from "react";
import type { ThemeMode } from "../types";
import { loadTheme, saveTheme } from "../lib/storage";

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme() ?? "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    saveTheme(theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return { theme, toggle };
}
