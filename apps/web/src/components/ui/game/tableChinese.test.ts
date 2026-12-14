import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coachHints } from "../../shared/coachHints";
import { mapWords } from "./mapWords";

const xiyou = mapWords(
  { train: "脚力", locomotive: "七十二变", ticket: "通关文牒", station: "土地庙", cards: { crimson: "袈裟", rose: "蟠桃", ivory: "人参果" } },
  { lang: "zh-Hans", typeLabels: { tunnel: "劫难", ferry: "筋斗云" } }
);
const plain = mapWords(undefined, { lang: "zh" });

/** Every file of the table's own code, tests left out. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return sources(file);
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [file] : [];
  });
}

describe("a table in Chinese", () => {
  it("has Chinese for every sentence the components say outright", () => {
    const said = new Set<string>();
    for (const file of sources(path.join(process.cwd(), "src/components"))) {
      const text = readFileSync(file, "utf8");
      // reword("...") and reword(x ? "..." : "..."): the sentences written straight into the code.
      for (const call of text.matchAll(/reword\(([^()`]*)\)/g)) {
        // A string that something is compared with is not a sentence.
        const spoken = call[1].replace(/===\s*"[^"]*"/g, "");
        for (const literal of spoken.matchAll(/"((?:[^"\\]|\\.)*)"/g)) said.add(literal[1].replace(/\\'/g, "'"));
      }
    }
    expect(said.size).toBeGreaterThan(60);
    expect([...said].filter((sentence) => plain.reword(sentence) === sentence && /[A-Za-z]{2}/.test(sentence))).toEqual([]);
  });

  it("has Chinese for every tip", () => {
    const lines = Object.values(coachHints).flatMap((hint) => [hint.eyebrow, hint.title, hint.body]);
    expect(lines.filter((line) => /[A-Za-z]{3}/.test(plain.reword(line)))).toEqual([]);
  });

  it("uses the map's own words where it has them and the usual Chinese ones where it has not", () => {
    expect(xiyou.reword("Draw tickets")).toBe("抽通关文牒");
    expect(plain.reword("Draw tickets")).toBe("抽车票");
    expect(xiyou.reword("Draw cards, claim a route, build a station, or draw tickets.")).toBe("抽牌、占线路、建土地庙，或者抽通关文牒。");
    expect(xiyou.card("crimson")).toBe("袈裟");
    expect(xiyou.card("emerald")).toBe("翠绿");
    expect(xiyou.cardFace("locomotive")).toBe("七十二变");
    expect(plain.cardFace("locomotive")).toBe("百搭");
    expect(`${36} ${xiyou.train(36)} · ${3} ${xiyou.station(3)}`).toBe("36 脚力 · 3 土地庙");
  });

  it("leaves a sentence alone when it only starts like a button", () => {
    expect(xiyou.reword("Claim 袈裟")).toBe("用袈裟占");
    expect(xiyou.reword("Build 袈裟")).toBe("用袈裟建");
    // The guide's own sentences: not buttons, and not to be half translated.
    for (const sentence of ["Claim routes for points right away.", "Claim one route.", "Build one station.", "Take one action"]) {
      expect(plain.reword(sentence)).toBe(sentence);
    }
  });

  it("says what a tunnel risks and why a station would be wasted", () => {
    expect(xiyou.reword("Three cards are turned over when you claim. Each one in your color, and each 七十二变 card, costs one more card.")).toBe(
      "占的时候翻三张牌。翻出的每一张和你付的同一种的牌，以及每一张七十二变，都要多付一张。"
    );
    expect(xiyou.reword("You can cover 2 extra cards.")).toBe("你还付得起 2 张加价。");
    expect(xiyou.reword("No rival route reaches this city yet, so a station here would not help you now. It uses your turn and gives up the 4 points an unbuilt station scores.")).toBe(
      "还没有对手的线路通到这个站，现在在这里建土地庙帮不上你。它要用掉这一回合，还会少掉没建的土地庙值的 4 分。"
    );
    expect(xiyou.reword("End turn")).toBe("结束回合");
  });

  it("plays out a tunnel in Chinese on a map with no lines of its own for it", () => {
    expect(plain.reword("Ava digs")).toBe("Ava 过隧道");
    expect(plain.reword("Paying in 琥珀. Each 琥珀 or 百搭 card adds one.")).toBe("用琥珀付。翻出琥珀或百搭，每张多付一张。");
    expect(plain.reword("Clear. No extra cost.")).toBe("通过，没有加价。");
    expect(plain.reword("2 extra cards, paid.")).toBe("多付了 2 张，占下了。");
    expect(plain.reword("1 extra card needed. The claim fails.")).toBe("要多付 1 张，付不出。这次没占成。");
  });

  it("says whose turn it is and how long is left", () => {
    expect(xiyou.reword("Ava's turn")).toBe("轮到 Ava");
    expect(xiyou.reword("Waiting for Beau")).toBe("等 Beau 行动");
    expect(xiyou.reword("45s left")).toBe("还剩 45 秒");
    expect(xiyou.reword("Ava, choose starting tickets")).toBe("Ava，选开局的通关文牒");
    expect(xiyou.reword("Keep 2 tickets")).toBe("留 2 张通关文牒");
    expect(xiyou.reword("End turn — pass to Beau")).toBe("结束回合，交给 Beau");
  });

  it("says what just happened", () => {
    expect(xiyou.reword("Ava claimed 长安 → 五行山 for 4 points, paying 2 extra cards for the tunnel.")).toBe("Ava 占了 长安 → 五行山，得 4 分，过劫难多付了 2 张。");
    expect(xiyou.reword("Ava claimed 普陀山 → 五庄观 for 7 points.")).toBe("Ava 占了 普陀山 → 五庄观，得 7 分。");
    expect(xiyou.reword("Ava claimed 比丘国 → 无底洞 for 2 points, with no extra cost for the tunnel.")).toBe("Ava 占了 比丘国 → 无底洞，得 2 分，劫难没有加价。");
    expect(xiyou.reword("Beau could not cover the tunnel surcharge on 长安 → 地府 (1 extra card needed).")).toBe("Beau 付不出 长安 → 地府 的劫难加价（还差 1 张）。");
    expect(xiyou.reword("Beau built a station in 通天河.")).toBe("Beau 在 通天河 建了土地庙。");
    expect(xiyou.reword("Ava took crimson and locomotive from the market and drew 1 card from the deck.")).toBe("Ava 从明牌里拿了袈裟、七十二变，又从牌堆抽了 1 张。");
    expect(xiyou.reword("Ava drew 2 cards from the deck.")).toBe("Ava 从牌堆抽了 2 张。");
    expect(xiyou.reword("Beau triggered the final round.")).toBe("Beau 触发了最后一轮。");
  });

  it("says what a route costs and why it cannot be claimed", () => {
    expect(xiyou.reword("Costs 4 ivory cards, at least 1 locomotive among them.")).toBe("要 4 张人参果，其中至少 1 张七十二变。");
    expect(xiyou.reword("Costs 2 rose cards. Locomotives count as any color.")).toBe("要 2 张蟠桃。七十二变可以当任何牌。");
    expect(xiyou.reword("Costs 2 cards of any one color. Locomotives count as any color.")).toBe("要 2 张同一种牌，哪种都行。七十二变可以当任何牌。");
    expect(xiyou.reword("Not enough cards yet. You hold 1 rose and 0 locomotives.")).toBe("牌还不够。你有 1 张蟠桃和 0 张七十二变。");
    expect(xiyou.reword("Already claimed by Beau.")).toBe("已经被 Beau 占了。");
    expect(xiyou.reword("This route needs 6 trains and you have 4 left.")).toBe("这条线路要 6 脚力，你只剩 4。");
  });

  it("reads out the final count", () => {
    expect(xiyou.reword("Ava wins")).toBe("Ava 获胜");
    expect(xiyou.reword("Ava, Beau and Cy tie")).toBe("Ava、Beau 和 Cy 并列");
    expect(xiyou.reword("92 points, 7 ahead of Beau.")).toBe("92 分，领先 Beau 7 分。");
    expect(xiyou.reword("3 unused stations")).toBe("没用掉的土地庙 3 个");
    expect(xiyou.reword("3 trains = 4 points")).toBe("3 脚力 = 4 分");
  });

  it("leaves a sentence it does not know as it was", () => {
    expect(xiyou.reword("An entirely new sentence.")).toBe("An entirely new sentence.");
  });
});

describe("a table that is not in Chinese", () => {
  it("is untouched by any of this", () => {
    const usual = mapWords(undefined);
    expect(usual.reword("Draw tickets")).toBe("Draw tickets");
    expect(usual.reword("Ava's turn")).toBe("Ava's turn");
    expect(mapWords(undefined, { lang: "ja" }).reword("Menu")).toBe("Menu");
  });
});

describe("what a screen reader hears on a Chinese table", () => {
  it("is Chinese too", () => {
    for (const said of [
      "to",
      "any color",
      "open",
      "claimed by Ada",
      "Board map",
      "Board map. Arrow keys move between stations and routes; Enter opens one.",
      "Your hand: 4 cards",
      "Ada: 12 points",
      "长安 station",
      "长安 station, station built",
      "西游记 · 十万八千里 game table"
    ]) {
      expect(xiyou.reword(said).replace(/Ada/g, ""), said).not.toMatch(/[A-Za-z]{2}/);
    }
  });
});

describe("the replay on a Chinese table", () => {
  it("captions every kind of move in Chinese", () => {
    for (const caption of [
      "The board before the first move.",
      "阿达 claimed 长安 → 五行山 for 4.",
      "阿达 claimed 长安 → 五行山 for 4, paying 2 extra for the tunnel.",
      "阿达 claimed 长安 → 五行山, paying 1 extra for the tunnel.",
      "阿达 claimed 长安 → 五行山.",
      "阿达 built a station in 长安.",
      "阿达 took a face-up rose card.",
      "阿达 took a face-up locomotive.",
      "阿达 drew a card from the deck.",
      "阿达 kept 2 tickets to start.",
      "阿达 kept 1 ticket to start.",
      "阿达 drew tickets and kept 1.",
      "阿达 tried the tunnel 长安 → 五行山 and could not pay the extra cost.",
      "3 cards · 2 tickets"
    ]) {
      expect(xiyou.reword(caption), caption).not.toMatch(/[A-Za-z]{2}/);
    }
  });
});

describe("what the rules refuse", () => {
  // Messages only a broken build could produce. A player never reads them, so they stay in English.
  const internal = new Set([
    "Active player is missing from the game.",
    "Expected a train card.",
    "Expected pending initial tickets.",
    "Hudson Hustle supports 2-4 players.",
    "Initial ticket selection is already complete.",
    "Invalid market index.",
    "Market draw requires an index.",
    "There are no pending ticket choices.",
    "Unknown city.",
    "Unknown player."
  ]);

  it("is said in Chinese, unless it is a fault no player can cause", () => {
    const core = path.join(process.cwd(), "../../packages/game-core/src");
    const messages = new Set<string>();
    for (const file of ["game.ts", "projection.ts"]) {
      const text = readFileSync(path.join(core, file), "utf8");
      for (const match of text.matchAll(/invariant\([^;]*?"([^"]+)"\s*\)\s*;/gs)) messages.add(match[1]);
      for (const match of text.matchAll(/throw new Error\("([^"]+)"\)/g)) messages.add(match[1]);
    }
    expect(messages.size).toBeGreaterThan(20);
    const unsaid = [...messages].filter((message) => !internal.has(message) && plain.reword(message) === message);
    expect(unsaid).toEqual([]);
  });
});
