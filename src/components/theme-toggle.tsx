"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

/**
 * Header sun/moon theme toggle — byte-for-byte behavior of the production
 * build: theme-anim class for the 550ms crossfade, SSR-hidden icons until
 * mount, exact aria/title strings.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-mount resolvedTheme is undefined → treat as dark (production does
  // `"light" !== resolvedTheme`).
  const isDark = "light" !== resolvedTheme;
  const showSun = mounted && isDark;
  const showMoon = mounted && !isDark;

  const handleClick = () => {
    const root = document.documentElement;
    root.classList.add("theme-anim");
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
    window.setTimeout(() => root.classList.remove("theme-anim"), 550);
  };

  return (
    <button
      onClick={handleClick}
      aria-label={
        mounted
          ? isDark
            ? "Switch to light theme"
            : "Switch to dark theme"
          : "Toggle color theme"
      }
      title={mounted ? (isDark ? "Light mode" : "Dark mode") : "Toggle theme"}
      className={`group relative p-1.5 hover:opacity-50 transition-opacity duration-300 ${className}`}
    >
      <span className="relative block w-[18px] h-[18px]">
        <Sun
          size={18}
          strokeWidth={1.5}
          className={`absolute inset-0 transition-all duration-500 ease-out ${
            showSun
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 -rotate-90 scale-50"
          }`}
        />
        <Moon
          size={18}
          strokeWidth={1.5}
          className={`absolute inset-0 transition-all duration-500 ease-out ${
            showMoon
              ? "opacity-100 rotate-0 scale-100"
              : "opacity-0 rotate-90 scale-50"
          }`}
        />
      </span>
    </button>
  );
}
