import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { siteChinese } from "./siteChinese";

/** Every file of the interface's own code, tests left out. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return sources(file);
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [file] : [];
  });
}

describe("the interface in Chinese", () => {
  it("has Chinese for every sentence handed to t() outright", () => {
    const said = new Set<string>();
    for (const file of sources(path.join(process.cwd(), "src"))) {
      const text = readFileSync(file, "utf8");
      for (const call of text.matchAll(/\bt\(\s*([^()`]*)\)/g)) {
        for (const literal of call[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) said.add(literal[1]);
      }
    }
    expect(said.size).toBeGreaterThan(10);
    expect([...said].filter((sentence) => siteChinese(sentence) === null)).toEqual([]);
  });

  it("has Chinese for the labels the setup screens pass as plain text", () => {
    const labels = [
      "Back", "Guide", "Start local game", "Create room", "Mark ready", "Mark not ready", "Start game", "How to play", "Copy invite link",
      "Join the table", "Enter a different code", "Play your first game", "First time? Open the rulebook →", "Set the table", "Seats", "Board", "Pace",
      "Pass-and-play", "Local table", "Room lobby", "Boarding", "Station counter", "Online", "Join room", "You have a seat", "Human", "Bot", "Open", "Host",
      "Untimed", "Easy", "Standard", "Hard", "Waiting for one more player.", "Everyone is ready.", "Mark yourself ready."
    ];
    expect(labels.filter((label) => siteChinese(label) === null)).toEqual([]);
  });

  it("says sentences with a name or a number in them", () => {
    expect(siteChinese("1 human · 1 bot · New York Harbor")).toBe("1 位真人 · 1 个机器人 · New York Harbor");
    expect(siteChinese("New York Harbor · 20 stops · about 39 min · good first map")).toBe("New York Harbor · 20 座城 · 约 39 分钟 · 适合第一局");
    expect(siteChinese("20 stations · 32 routes · about 39 min")).toBe("20 座城 · 32 条线路 · 约 39 分钟");
    expect(siteChinese("Dana invited you to play")).toBe("Dana 邀请你来玩");
    expect(siteChinese("Waiting for Ada and Ben.")).toBe("等 Ada、Ben 准备。");
    expect(siteChinese("Easy bot")).toBe("简单机器人");
    expect(siteChinese("Seat 2")).toBe("2 号座");
  });

  it("keeps starting a game apart from opening a room", () => {
    expect(siteChinese("Start game")).toBe("开始游戏");
    expect(siteChinese("Host a room")).toBe("开房间");
    expect(siteChinese("1/2 occupied · 0/2 ready")).toBe("已入座 1/2 · 已准备 0/2");
  });

  it("leaves a sentence it does not know for the caller to show in English", () => {
    expect(siteChinese("A sentence nobody has translated.")).toBeNull();
  });
});
