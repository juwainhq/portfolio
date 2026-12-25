/**
 * Copy the static export (out/) to the repository root.
 *
 * This branch doubles as the GitHub Pages tree: the built site lives at the
 * root (index.html, _next/, work/, …) while the source lives in src/, public/,
 * tools/ and the config files. Run after `next build`:
 *
 *   NEXT_PUBLIC_BASE_PATH=/portfolio next build && node tools/sync-export.mjs
 *   (or simply: npm run ship)
 */
import { cpSync, readdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, "out");

if (!existsSync(out)) {
  console.error("sync-export: out/ does not exist — run `next build` first.");
  process.exit(1);
}

for (const entry of readdirSync(out)) {
  const src = join(out, entry);
  const dst = join(root, entry);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
  console.log(`synced ${entry}`);
}

console.log("sync-export: export copied to repository root.");
