"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Theme context for the header sun/moon toggle. Matches the production
 * build exactly: class attribute on <html>, dark default, no system
 * switching (the inline no-flash script in <head> is rendered by
 * next-themes during SSR).
 */
export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
    >
      {children}
    </NextThemesProvider>
  );
}
