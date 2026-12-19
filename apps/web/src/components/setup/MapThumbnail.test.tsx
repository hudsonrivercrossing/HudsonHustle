import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { hudsonHustleConfigRegistry, hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { MapThumbnail, mapThumbnailKindByConfigId } from "./SetupPrimitives";

const setupCss = readFileSync(path.resolve(__dirname, "../../styles/screens/setup.css"), "utf8");
const NEW_YORK_IDS = ["v0.3-atlantic-hoboken", "v0.4-flushing-newark-airport", "v0.5-river-crossings"];

/** What the picker showed for each map before the lookup was a table, so the table cannot drift from it. */
const shown: Record<string, { className: string; label: string }> = {
  "v0.5-river-crossings": { className: "map-thumbnail--hudson", label: "NYC / NJ" },
  berlin: { className: "map-thumbnail--berlin", label: "Berlin" },
  henan: { className: "map-thumbnail--henan", label: "河南" },
  china: { className: "map-thumbnail--china", label: "中国" },
  japan: { className: "map-thumbnail--japan", label: "日本" },
  xiyou: { className: "map-thumbnail--xiyou", label: "西游记" },
  sanguo: { className: "map-thumbnail--sanguo", label: "三国" },
  "eighty-days": { className: "map-thumbnail--eighty-days", label: "80 Days" },
  "western-regions": { className: "map-thumbnail--western-regions", label: "西域" },
  "eurasia-ring": { className: "map-thumbnail--eurasia-ring", label: "丝路" }
};

describe("the map picker's thumbnails", () => {
  it("has a picture for every map a player can pick, and for every map a saved room can be on", () => {
    const releaseIds = Object.values(hudsonHustleConfigRegistry)
      .filter((bundle) => bundle.mode === "release")
      .map((bundle) => bundle.configId);
    expect(releaseIds.filter((id) => !(id in mapThumbnailKindByConfigId))).toEqual([]);
  });

  it("gives only New York the New York picture", () => {
    const borrowed = hudsonHustleReleasedConfigs
      .map((config) => config.configId)
      .filter((id) => mapThumbnailKindByConfigId[id] === "hudson" && !NEW_YORK_IDS.includes(id));
    expect(borrowed).toEqual([]);
  });

  it.each(hudsonHustleReleasedConfigs.map((config) => config.configId))("draws %s with a class setup.css styles", (configId) => {
    const html = renderToStaticMarkup(<MapThumbnail configId={configId} mapName="Any name" version="v1" />);
    const className = /class="map-thumbnail (map-thumbnail--[a-z-]+)"/.exec(html)?.[1];
    expect(className).toBeDefined();
    expect(setupCss).toContain(`.${className} {`);
    if (shown[configId]) {
      expect(className).toBe(shown[configId].className);
      expect(html).toContain(`<strong>${shown[configId].label}</strong>`);
    }
  });

  it("no longer guesses from the name", () => {
    const html = renderToStaticMarkup(<MapThumbnail configId="not-a-map" mapName="Berlin" />);
    expect(html).toContain("map-thumbnail--hudson");
  });
});
