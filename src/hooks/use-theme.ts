import { useTheme as useNextTheme } from "next-themes";

/** Named useTheme returning exactly what the compiled toggle destructures. */
export function useTheme() {
  const { resolvedTheme, setTheme } = useNextTheme();
  return { resolvedTheme, setTheme };
}
