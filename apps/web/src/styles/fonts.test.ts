import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A font file keeps its name when it is cut again, and browsers keep a font for days. Each address
// carries the file's own version, so a new cut is a new address and no browser draws from an old one.
// After cutting a font: node scripts/config/font-versions.mjs

const webDir = path.resolve(__dirname, "../..");
const version = (file: string) => createHash("sha256").update(readFileSync(path.join(webDir, "public", file))).digest("hex").slice(0, 10);

function fontAddresses(text: string): string[] {
  return [...text.matchAll(/["(](\/fonts\/[^"')\s]+\.woff2[^"')\s]*)/g)].map((match) => match[1]);
}

describe("font addresses", () => {
  for (const [name, file] of [
    ["fonts.css", path.join(webDir, "src/styles/fonts.css")],
    ["index.html", path.join(webDir, "index.html")]
  ] as const) {
    it(`in ${name} carry the version of the file they name`, () => {
      const addresses = fontAddresses(readFileSync(file, "utf8"));
      expect(addresses.length).toBeGreaterThan(0);
      for (const address of addresses) {
        const [pathname, query = ""] = address.split("?");
        expect(query, address).toBe(`v=${version(pathname)}`);
      }
    });
  }
});
