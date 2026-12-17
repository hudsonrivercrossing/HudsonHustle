import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableSeats } from "./TableSeats";

const seatsCss = readFileSync(path.resolve(__dirname, "../../../styles/game/table-seats.css"), "utf8");

function ruleFor(selector: string): string {
  const start = seatsCss.indexOf(`${selector} {`);
  expect(start, `${selector} has a rule`).toBeGreaterThanOrEqual(0);
  return seatsCss.slice(start, seatsCss.indexOf("}", start));
}

describe("a seat's counts line", () => {
  const html = renderToStaticMarkup(
    <TableSeats
      seats={[{ id: "p1", name: "Ava", color: "red", trainsLeft: 32, stationsLeft: 3, ticketCount: 2, score: 14 }]}
      activePlayerId="p1"
      viewerPlayerId="p1"
      playerPalette={{ red: "oklch(60% 0.2 25)" }}
    />
  );

  it("keeps the whole line on hover, for when the seat is too narrow to show it", () => {
    expect(html).toMatch(/class="table-seat__counts" title="32 trains · 3 stations · 2 tickets"/);
  });

  it("is cut short in its own column instead of running under the score", () => {
    const rule = ruleFor(".table-seat__counts");
    expect(rule).toContain("overflow: hidden");
    expect(rule).toContain("text-overflow: ellipsis");
  });
});
