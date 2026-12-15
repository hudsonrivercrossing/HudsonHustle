// Turns a basemap drawn as SVG into its file. Shared by every `<map>-basemap.mjs`: the drawing is
// rendered by the Chromium that Playwright installs, and `cwebp` writes the webp.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

/**
 * Renders `svg` at `width` by `height` pixels. With `previewPath` the PNG is written there and
 * nothing else happens; otherwise the sheet is written to `outPath` as webp. `name` labels the
 * temporary folder.
 */
export async function renderSheet({ rootDir, svg, width, height, name, outPath, previewPath }) {
  const require = createRequire(path.join(rootDir, "apps/web/package.json"));
  const { chromium } = require("@playwright/test");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  await browser.close();

  if (previewPath) {
    writeFileSync(previewPath, png);
    return;
  }
  const pngPath = path.join(mkdtempSync(path.join(os.tmpdir(), `${name}-basemap-`)), "sheet.png");
  writeFileSync(pngPath, png);
  execFileSync("cwebp", ["-quiet", "-q", "78", "-m", "6", pngPath, "-o", outPath]);
  console.log(`wrote ${path.relative(rootDir, outPath)} (${Math.round(readFileSync(outPath).length / 1024)} KB)`);
}
