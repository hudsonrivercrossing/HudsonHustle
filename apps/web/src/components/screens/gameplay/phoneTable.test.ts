import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { foldsTableMenu } from "./phoneTable";

const tabletopCss = readFileSync(path.resolve(__dirname, "../../../styles/layout/tabletop.css"), "utf8");

describe("the table's menu folds into one button", () => {
  it("on a phone, however many are at the table", () => {
    expect(foldsTableMenu({ phone: true, narrowDesk: false, seatCount: 2 })).toBe(true);
  });

  it("at a table of three or four on a narrower desk, so each seat has room for its name and counts", () => {
    expect(foldsTableMenu({ phone: false, narrowDesk: true, seatCount: 3 })).toBe(true);
    expect(foldsTableMenu({ phone: false, narrowDesk: true, seatCount: 4 })).toBe(true);
  });

  it("not at a smaller table, nor on a wide desk", () => {
    expect(foldsTableMenu({ phone: false, narrowDesk: true, seatCount: 2 })).toBe(false);
    expect(foldsTableMenu({ phone: false, narrowDesk: false, seatCount: 4 })).toBe(false);
  });

  it("is folded by the screen's choice, not by a phone-only rule in the stylesheet", () => {
    expect(tabletopCss).toContain('.tabletop .tabletop__menu[data-fold="true"] .tabletop__menu-toggle.system-button');
    expect(tabletopCss).toContain('.tabletop__menu[data-fold="true"] .tabletop__menu-items {');
  });
});
