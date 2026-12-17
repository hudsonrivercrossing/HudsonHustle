// Stamps every font address in fonts.css and index.html with the version of the file it names
// (`/fonts/x.woff2?v=<sha256, 10 hex>`). Browsers keep a font for days under its address, so a font
// cut again under the same name needs a new address, or players keep drawing from the old file.
//   node scripts/config/font-versions.mjs
// Run it after any font file in apps/web/public/fonts changes; apps/web/src/styles/fonts.test.ts fails until you do.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../apps/web");
const version = (file) => createHash("sha256").update(readFileSync(path.join(webDir, "public", file))).digest("hex").slice(0, 10);

for (const file of ["src/styles/fonts.css", "index.html"]) {
  const full = path.join(webDir, file);
  const before = readFileSync(full, "utf8");
  const after = before.replace(/(\/fonts\/[^"')\s?]+\.woff2)(\?v=[0-9a-f]*)?/g, (_, pathname) => `${pathname}?v=${version(pathname)}`);
  writeFileSync(full, after);
  console.log(`${file}: ${before === after ? "already current" : "stamped"}`);
}
