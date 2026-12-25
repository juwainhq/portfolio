import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Prefix a root-relative path with the deployment base path
 * ("/portfolio" in production builds, "" in dev). Mirrors the helper the
 * production export was built with.
 */
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")

export function withBase(path: string): string {
  if (!path.startsWith("/")) return path
  if (!BASE_PATH) return path
  if (path === BASE_PATH || path.startsWith(BASE_PATH + "/")) return path
  return BASE_PATH + path
}
