import { describe, expect, it } from "vitest";
import { placeBeside } from "./FloatingBuildPanel";

const screen = { width: 1440, height: 900 };
const size = { width: 340, height: 300 };

describe("placeBeside", () => {
  it("opens to the right of the route when there is room, level with the tap", () => {
    const place = placeBeside({ left: 400, top: 300, right: 520, bottom: 340 }, size, screen, { x: 460, y: 320 });
    expect(place).toEqual({ left: 536, top: 170 });
  });

  it("goes to the left when the right would run off the screen", () => {
    const place = placeBeside({ left: 1000, top: 300, right: 1300, bottom: 340 }, size, screen, { x: 1150, y: 320 });
    expect(place).toEqual({ left: 644, top: 170 });
  });

  it("goes under a route that spans the width, and over it when there is no room under", () => {
    const wide = { left: 100, top: 200, right: 1340, bottom: 260 };
    expect(placeBeside(wide, size, screen, { x: 700, y: 230 })).toEqual({ left: 530, top: 276 });
    const low = { left: 100, top: 700, right: 1340, bottom: 760 };
    expect(placeBeside(low, size, screen, { x: 700, y: 730 })).toEqual({ left: 530, top: 384 });
  });

  it("never covers the route: it gives up when no side fits", () => {
    expect(placeBeside({ left: 100, top: 100, right: 1340, bottom: 800 }, size, screen, { x: 700, y: 400 })).toBeNull();
  });

  it("stays on the screen when the tap is near an edge", () => {
    const place = placeBeside({ left: 400, top: 10, right: 520, bottom: 60 }, size, screen, { x: 460, y: 30 });
    expect(place).toEqual({ left: 536, top: 12 });
  });
});
