import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coachHints } from "../../shared/coachHints";
import { mapWords } from "./mapWords";
import type { TableMessage, TableMessageId, TableMessageParams } from "./tableMessages";

const xiyou = mapWords(
  { train: "脚力", locomotive: "七十二变", ticket: "通关文牒", station: "土地庙", cards: { crimson: "袈裟", rose: "蟠桃", ivory: "人参果" } },
  { lang: "zh-Hans", typeLabels: { tunnel: "劫难", ferry: "筋斗云" } }
);
const plain = mapWords(undefined, { lang: "zh" });
/** The English table: every sentence below is pinned in both languages. */
const usual = mapWords(undefined);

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
    expect(xiyou.say("claimWith", { card: "crimson" })).toBe("用袈裟占");
    expect(xiyou.say("buildWith", { card: "crimson" })).toBe("用袈裟建");
    expect(usual.say("claimWith", { card: "crimson" })).toBe("Claim Crimson");
    expect(usual.say("buildWith", { card: "locomotive" })).toBe("Build Wild");
    // The guide's own sentences: not buttons, and not to be half translated.
    for (const sentence of ["Claim routes for points right away.", "Claim one route.", "Build one station.", "Take one action"]) {
      expect(plain.reword(sentence)).toBe(sentence);
    }
  });

  it("says what a tunnel risks and why a station would be wasted", () => {
    expect(xiyou.say("tunnelRule", {})).toBe("占的时候翻三张牌。翻出的每一张和你付的同一种的牌，以及每一张七十二变，都要多付一张。");
    expect(usual.say("tunnelRule", {})).toBe("Three cards are turned over when you claim. Each one in your color, and each Wild card, costs one more card.");
    expect(xiyou.say("canCover", { count: 2 })).toBe("你还付得起 2 张加价。");
    expect(usual.say("canCover", { count: 2 })).toBe("You can cover 2 extra cards.");
    expect(xiyou.say("stationWouldNotHelp", { points: 4 })).toBe("还没有对手的线路通到这个站，现在在这里建土地庙帮不上你。它要用掉这一回合，还会少掉没建的土地庙值的 4 分。");
    expect(usual.say("stationWouldNotHelp", { points: 4 })).toBe(
      "No rival route reaches this city yet, so a station here would not help you now. It uses your turn and gives up the 4 points an unbuilt station scores."
    );
    expect(xiyou.reword("End turn")).toBe("结束回合");
  });

  it("plays out a tunnel in Chinese on a map with no lines of its own for it", () => {
    expect(plain.say("digs", { player: "Ava" })).toBe("Ava 过隧道");
    expect(usual.say("digs", { player: "Ava" })).toBe("Ava digs");
    const paying = (words: typeof plain) => ["tunnelPayingLead", "tunnelPayingName", "tunnelPayingRest"].map((id) => words.say(id as "tunnelPayingRest", { card: "amber" })).join("|");
    expect(paying(plain)).toBe("||用琥珀付。翻出琥珀或百搭，每张多付一张。");
    expect(paying(usual)).toBe("Paying in|Amber|. Each Amber or Wild card adds one.");
    expect(plain.reword("Clear. No extra cost.")).toBe("通过，没有加价。");
    expect(plain.say("tunnelPaid", { count: 2 })).toBe("多付了 2 张，占下了。");
    expect(usual.say("tunnelPaid", { count: 2 })).toBe("2 extra cards, paid.");
    expect(plain.say("tunnelFailed", { count: 1 })).toBe("要多付 1 张，付不出。这次没占成。");
    expect(usual.say("tunnelFailed", { count: 1 })).toBe("1 extra card needed. The claim fails.");
  });

  it("says whose turn it is and how long is left", () => {
    expect(xiyou.say("turnOf", { player: "Ava" })).toBe("轮到 Ava");
    expect(usual.say("turnOf", { player: "Ava" })).toBe("Ava's turn");
    expect(xiyou.say("waitingFor", { player: "Beau" })).toBe("等 Beau 行动");
    expect(usual.say("waitingFor", { player: "Beau" })).toBe("Waiting for Beau");
    expect(xiyou.say("secondsLeftShort", { seconds: 45 })).toBe("还剩 45 秒");
    expect(usual.say("secondsLeftShort", { seconds: 45 })).toBe("45s left");
    expect(xiyou.say("timerLimit", { seconds: 60 })).toBe("每回合 60 秒");
    expect(usual.say("timerLimit", { seconds: 60 })).toBe("Timer 60s");
    expect(xiyou.say("secondsLeft", { seconds: 10 })).toBe("还剩 10 秒。");
    expect(usual.say("secondsLeft", { seconds: 10 })).toBe("10 seconds left.");
    expect(xiyou.say("chooseStartingTicketsFor", { player: "Ava" })).toBe("Ava，选开局的通关文牒");
    expect(usual.say("chooseStartingTicketsFor", { player: "Ava" })).toBe("Ava, choose starting tickets");
    expect(xiyou.say("keepNewTicketsFor", { player: "Ava" })).toBe("Ava，留下新抽的通关文牒");
    expect(usual.say("keepNewTicketsFor", { player: "Ava" })).toBe("Ava, keep new tickets");
    expect(xiyou.say("keepTickets", { count: 2 })).toBe("留 2 张通关文牒");
    expect(usual.say("keepTickets", { count: 2 })).toBe("Keep 2 tickets");
    expect(usual.say("keepTickets", { count: 1 })).toBe("Keep 1 ticket");
    expect(xiyou.say("endTurnPassTo", { player: "Beau" })).toBe("结束回合，交给 Beau");
    expect(usual.say("endTurnPassTo", { player: "Beau" })).toBe("End turn — pass to Beau");
    expect(plain.say("takeOver", { player: "Beau" })).toBe("Beau，请接手。");
    expect(usual.say("takeOver", { player: "Beau" })).toBe("Beau, take over.");
    expect(usual.say("takeOverLabel", { player: "Beau" })).toBe("Beau, take over");
    expect(plain.say("botPlayed", { player: "红孩儿" })).toBe("红孩儿（机器人）走完了。");
    expect(usual.say("botPlayed", { player: "Bot 1" })).toBe("Bot 1 (bot) played.");
    expect(plain.say("isPlaying", { player: "Beau" })).toBe("Beau 正在行动，棋盘会跟着更新。");
    expect(usual.say("isPlaying", { player: "Beau" })).toBe("Beau is playing. The board updates as they move.");
  });

  it("says what just happened", () => {
    const route = "长安 → 五行山";
    expect(xiyou.say("claimedFor", { player: "Ava", route, points: 4, tunnelExtra: 2 })).toBe("Ava 占了 长安 → 五行山，得 4 分，过劫难多付了 2 张。");
    expect(usual.say("claimedFor", { player: "Ava", route, points: 4, tunnelExtra: 2 })).toBe("Ava claimed 长安 → 五行山 for 4 points, paying 2 extra cards for the tunnel.");
    expect(xiyou.say("claimedFor", { player: "Ava", route: "普陀山 → 五庄观", points: 7 })).toBe("Ava 占了 普陀山 → 五庄观，得 7 分。");
    expect(usual.say("claimedFor", { player: "Ava", route: "普陀山 → 五庄观", points: 1 })).toBe("Ava claimed 普陀山 → 五庄观 for 1 point.");
    expect(xiyou.say("claimedFor", { player: "Ava", route: "比丘国 → 无底洞", points: 2, tunnelExtra: 0 })).toBe("Ava 占了 比丘国 → 无底洞，得 2 分，劫难没有加价。");
    expect(usual.say("claimedFor", { player: "Ava", route: "比丘国 → 无底洞", points: 2, tunnelExtra: 0 })).toBe("Ava claimed 比丘国 → 无底洞 for 2 points, with no extra cost for the tunnel.");
    expect(xiyou.say("tunnelSurchargeOn", { player: "Beau", route: "长安 → 地府", needed: 1 })).toBe("Beau 付不出 长安 → 地府 的劫难加价（还差 1 张）。");
    expect(usual.say("tunnelSurchargeOn", { player: "Beau", route: "长安 → 地府", needed: 1 })).toBe("Beau could not cover the tunnel surcharge on 长安 → 地府 (1 extra card needed).");
    expect(usual.say("tunnelSurchargeOn", { player: "Beau", route: "长安 → 地府" })).toBe("Beau could not cover the tunnel surcharge on 长安 → 地府.");
    expect(xiyou.say("builtStation", { player: "Beau", city: "通天河" })).toBe("Beau 在 通天河 建了土地庙。");
    expect(usual.say("builtStation", { player: "Beau", city: "通天河" })).toBe("Beau built a station in 通天河.");
    expect(xiyou.say("drewCards", { player: "Ava", faceUp: ["crimson", "locomotive"], fromDeck: 1 })).toBe("Ava 从明牌里拿了袈裟、七十二变，又从牌堆抽了 1 张。");
    expect(usual.say("drewCards", { player: "Ava", faceUp: ["crimson", "locomotive"], fromDeck: 1 })).toBe("Ava took crimson and wild card from the market and drew 1 card from the deck.");
    expect(xiyou.say("drewCards", { player: "Ava", faceUp: [], fromDeck: 2 })).toBe("Ava 从牌堆抽了 2 张。");
    expect(usual.say("drewCards", { player: "Ava", faceUp: [], fromDeck: 2 })).toBe("Ava drew 2 cards from the deck.");
    expect(xiyou.say("triggeredFinalRound", { player: "Beau" })).toBe("Beau 触发了最后一轮。");
    expect(usual.say("triggeredFinalRound", { player: "Beau" })).toBe("Beau triggered the final round.");
    expect(plain.say("newGameOn", { map: "西游记" })).toBe("新的一局开始了，地图是西游记。");
    expect(usual.say("newGameOn", { map: "New York Harbor" })).toBe("New game on New York Harbor.");
  });

  it("says what a route costs and why it cannot be claimed", () => {
    expect(xiyou.say("routeCost", { length: 4, color: "ivory", locomotives: 1 })).toBe("要 4 张人参果，其中至少 1 张七十二变。");
    expect(usual.say("routeCost", { length: 4, color: "ivory", locomotives: 1 })).toBe("Costs 4 ivory cards, at least 1 wild card among them.");
    expect(xiyou.say("routeCost", { length: 2, color: "rose", locomotives: 0 })).toBe("要 2 张蟠桃。七十二变可以当任何牌。");
    expect(usual.say("routeCost", { length: 2, color: "rose", locomotives: 0 })).toBe("Costs 2 rose cards. Wild cards count as any color.");
    expect(xiyou.say("routeCost", { length: 2, color: "gray", locomotives: 0 })).toBe("要 2 张同一种牌，哪种都行。七十二变可以当任何牌。");
    expect(usual.say("routeCost", { length: 1, color: "gray", locomotives: 0 })).toBe("Costs 1 card of any one color. Wild cards count as any color.");
    expect(xiyou.say("notEnoughOfColor", { count: 1, color: "rose", locomotives: 0 })).toBe("牌还不够。你有 1 张蟠桃和 0 张七十二变。");
    expect(usual.say("notEnoughOfColor", { count: 1, color: "rose", locomotives: 0 })).toBe("Not enough cards yet. You hold 1 rose and 0 wild cards.");
    expect(plain.say("notEnoughBestSet", { count: 3, color: "amber", locomotives: 1 })).toBe("牌还不够。你最多的一组是 3 张琥珀，加 1 张百搭牌。");
    expect(usual.say("notEnoughBestSet", { count: 3, color: "amber", locomotives: 1 })).toBe("Not enough cards yet. Your best set is 3 amber plus 1 wild card.");
    expect(plain.say("notEnoughOnlyLocomotives", { locomotives: 2 })).toBe("牌还不够。你有 2 张百搭牌，没有别的牌。");
    expect(usual.say("notEnoughOnlyLocomotives", { locomotives: 2 })).toBe("Not enough cards yet. You hold 2 wild cards and no colored cards.");
    expect(xiyou.say("alreadyClaimedBy", { player: "Beau" })).toBe("已经被 Beau 占了。");
    expect(usual.say("alreadyClaimedBy", { player: "Beau" })).toBe("Already claimed by Beau.");
    expect(plain.say("parallelClosed", { seats: 2, player: "Beau" })).toBe("2 人局里这条并行线路不开放，因为 Beau 占了另一条。");
    expect(usual.say("parallelClosed", { seats: 2, player: "Beau" })).toBe("This parallel route is closed in a 2-player game because Beau claimed its twin.");
    expect(xiyou.say("needsTrains", { needed: 6, left: 4 })).toBe("这条线路要 6 脚力，你只剩 4。");
    expect(usual.say("needsTrains", { needed: 6, left: 4 })).toBe("This route needs 6 trains and you have 4 left.");
  });

  it("reads out the final count", () => {
    expect(xiyou.say("wins", { player: "Ava" })).toBe("Ava 获胜");
    expect(usual.say("wins", { player: "Ava" })).toBe("Ava wins");
    expect(xiyou.say("tie", { players: ["Ava", "Beau", "Cy"] })).toBe("Ava、Beau 和 Cy 并列");
    expect(usual.say("tie", { players: ["Ava", "Beau", "Cy"] })).toBe("Ava, Beau and Cy tie");
    expect(xiyou.say("finalMargin", { points: 92, gap: 7, runnerUp: "Beau" })).toBe("92 分，领先 Beau 7 分。");
    expect(usual.say("finalMargin", { points: 92, gap: 7, runnerUp: "Beau" })).toBe("92 points, 7 ahead of Beau.");
    expect(xiyou.say("finalPoints", { points: 40 })).toBe("40 分。");
    expect(usual.say("finalPoints", { points: 40 })).toBe("40 points.");
    expect(xiyou.say("unusedStations", { count: 3 })).toBe("没用掉的土地庙 3 个");
    expect(usual.say("unusedStations", { count: 3 })).toBe("3 unused stations");
    expect(usual.say("unusedStations", { count: 1 })).toBe("1 unused station");
    expect(xiyou.say("routePointsRow", { trains: 3, points: 4 })).toBe("3 脚力 = 4 分");
    expect(usual.say("routePointsRow", { trains: 3, points: 4 })).toBe("3 trains = 4 points");
    expect(usual.say("routePointsRow", { trains: 1, points: 1 })).toBe("1 train = 1 point");
    expect(plain.say("nthPlace", { rank: 5 })).toBe("第 5");
    expect(usual.say("nthPlace", { rank: 5 })).toBe("5th");
  });

  it("says the tickets and the trays", () => {
    expect(plain.say("keepAtLeast", { count: 2 })).toBe("至少留 2 张。留下却没连通的车票要扣它的分。");
    expect(usual.say("keepAtLeast", { count: 2 })).toBe("Keep at least 2. A ticket you keep and do not connect costs its points.");
    expect(plain.say("yourTickets", { connected: 1, total: 3 })).toBe("你的车票：3 张里连通了 1 张");
    expect(usual.say("yourTickets", { connected: 1, total: 3 })).toBe("Your tickets: 1 of 3 connected");
    expect(plain.say("ticketOnMap", { from: "长安", to: "灵山", points: 12, connected: false })).toBe("长安 到 灵山，12 分，尚未连通。在地图上显示。");
    expect(usual.say("ticketOnMap", { from: "Hoboken", to: "Chelsea", points: 12, connected: true })).toBe("Hoboken to Chelsea, 12 points, connected. Show on the map.");
    expect(usual.say("ticketOnMap", { from: "Hoboken", to: "Chelsea", points: 12, connected: false })).toBe("Hoboken to Chelsea, 12 points, not connected yet. Show on the map.");
    expect(plain.say("ticketChoice", { from: "长安", to: "灵山", points: 12, keeping: true })).toBe("长安 到 灵山，12 分。留下。");
    expect(usual.say("ticketChoice", { from: "Hoboken", to: "Chelsea", points: 12, keeping: false })).toBe("Hoboken to Chelsea, 12 points. Returning.");
    expect(plain.say("drawFromDeck", { left: 40 })).toBe("从牌堆抽，还剩 40 张");
    expect(usual.say("drawFromDeck", { left: 40 })).toBe("Draw from deck, 40 left");
    expect(xiyou.say("takeCard", { card: "crimson" })).toBe("拿袈裟");
    expect(usual.say("takeCard", { card: "locomotive" })).toBe("Take Wild");
    expect(plain.say("routeWorth", { points: 7 })).toBe("7 分");
    expect(usual.say("routeWorth", { points: 1 })).toBe("1 point");
    expect(usual.say("routeWorth", { points: 7 })).toBe("7 points");
    expect(plain.say("score", { points: 12 })).toBe("12 分");
    expect(usual.say("score", { points: 12 })).toBe("12 points");
    expect(plain.say("mapFacts", { stops: 30, routes: 70, minutes: 45 })).toBe("30 座城 · 70 条线路 · 约 45 分钟");
    expect(usual.say("mapFacts", { stops: 30, routes: 70, minutes: 45 })).toBe("30 stops · 70 routes · about 45 min");
    expect(plain.say("notConnected", { names: ["Ava", "Beau"] })).toBe("现在不在线：Ava, Beau");
    expect(usual.say("notConnected", { names: ["Ava", "Beau"] })).toBe("Not connected right now: Ava, Beau");
  });

  it("leaves a sentence it does not know as it was", () => {
    expect(xiyou.reword("An entirely new sentence.")).toBe("An entirely new sentence.");
    // A sentence with a name in it is no longer taken apart: only a whole sentence the table knows is said in Chinese.
    expect(xiyou.reword("Ava's turn")).toBe("Ava's turn");
  });
});

describe("a table that is not in Chinese", () => {
  it("is untouched by any of this", () => {
    expect(usual.reword("Draw tickets")).toBe("Draw tickets");
    expect(usual.reword("Ava's turn")).toBe("Ava's turn");
    expect(mapWords(undefined, { lang: "ja" }).reword("Menu")).toBe("Menu");
    expect(mapWords(undefined, { lang: "ja" }).say("turnOf", { player: "Ava" })).toBe("Ava's turn");
  });
});

describe("what a screen reader hears on a Chinese table", () => {
  it("is Chinese too", () => {
    for (const said of [
      xiyou.reword("to"),
      xiyou.reword("any color"),
      xiyou.reword("open"),
      xiyou.say("claimedBy", { player: "Ada" }),
      xiyou.reword("Board map"),
      xiyou.reword("Board map. Arrow keys move between stations and routes; Enter opens one."),
      xiyou.say("yourHand", { count: 4 }),
      xiyou.say("wouldBeSpent", { count: 2 }),
      xiyou.say("playerScore", { player: "Ada", points: 12 }),
      xiyou.say("cityOnBoard", { city: "长安", built: false }),
      xiyou.say("cityOnBoard", { city: "长安", built: true }),
      xiyou.say("gameTable", { map: "西游记 · 十万八千里" })
    ]) {
      expect(said.replace(/Ada/g, ""), said).not.toMatch(/[A-Za-z]{2}/);
    }
    expect(xiyou.say("cityOnBoard", { city: "长安", built: true })).toBe("长安，已建土地庙");
    expect(xiyou.say("cityOnBoard", { city: "长安", built: false })).toBe("长安，一座城");
    expect(xiyou.say("claimedBy", { player: "Ada" })).toBe("已被 Ada 占下");
    expect(xiyou.say("playerScore", { player: "Ada", points: 12 })).toBe("Ada：12 分");
    expect(xiyou.say("gameTable", { map: "西游记" })).toBe("西游记 的牌桌");
  });

  it("is what it was in English", () => {
    expect(usual.say("claimedBy", { player: "Ada" })).toBe("claimed by Ada");
    expect(usual.say("yourHand", { count: 4 })).toBe("Your hand: 4 cards");
    expect(usual.say("wouldBeSpent", { count: 2 })).toBe(", 2 would be spent");
    expect(usual.say("playerScore", { player: "Ada", points: 12 })).toBe("Ada: 12 points");
    expect(usual.say("cityOnBoard", { city: "Hoboken", built: false })).toBe("Hoboken station");
    expect(usual.say("cityOnBoard", { city: "Hoboken", built: true })).toBe("Hoboken station, station built");
    expect(usual.say("gameTable", { map: "New York Harbor" })).toBe("New York Harbor game table");
  });
});

describe("the replay's captions", () => {
  const route = "长安 → 五行山";
  it("are said in Chinese for every kind of move", () => {
    expect(xiyou.reword("The board before the first move.")).toBe("第一步之前的地图。");
    expect(xiyou.say("replayClaimed", { player: "阿达", route, points: 4, extra: 0 })).toBe("阿达 占了 长安 → 五行山，得 4 分。");
    expect(xiyou.say("replayClaimed", { player: "阿达", route, points: 4, extra: 2 })).toBe("阿达 占了 长安 → 五行山，得 4 分，过劫难多付了 2 张。");
    expect(xiyou.say("replayClaimed", { player: "阿达", route, points: 0, extra: 1 })).toBe("阿达 占了 长安 → 五行山，过劫难多付了 1 张。");
    expect(xiyou.say("replayClaimed", { player: "阿达", route, points: 0, extra: 0 })).toBe("阿达 占了 长安 → 五行山。");
    expect(xiyou.say("claimed", { player: "阿达", route })).toBe("阿达 占了 长安 → 五行山。");
    expect(xiyou.say("builtStation", { player: "阿达", city: "长安" })).toBe("阿达 在 长安 建了土地庙。");
    expect(xiyou.say("replayTookFaceUp", { player: "阿达", card: "rose" })).toBe("阿达 拿了一张明牌：蟠桃。");
    expect(xiyou.say("replayTookFaceUp", { player: "阿达", card: "locomotive" })).toBe("阿达 拿了一张明牌：七十二变。");
    expect(xiyou.say("replayDrewFromDeck", { player: "阿达" })).toBe("阿达 从牌堆抽了一张。");
    expect(xiyou.say("keptToStart", { player: "阿达", count: 2 })).toBe("阿达 开局留了 2 张通关文牒。");
    expect(xiyou.say("drewTicketsKept", { player: "阿达", count: 1 })).toBe("阿达 抽了通关文牒，留下 1 张。");
    expect(xiyou.say("triedTunnel", { player: "阿达", route })).toBe("阿达 想过劫难 长安 → 五行山，但付不出加价。");
    expect(xiyou.say("replayTally", { cards: 3, tickets: 2 })).toBe("3 张牌 · 2 张通关文牒");
    expect(xiyou.say("finishedDrawing", { player: "阿达" })).toBe("阿达 抽完牌了。");
    expect(xiyou.say("keptNewTickets", { player: "阿达", count: 2 })).toBe("阿达 留下了 2 张新通关文牒。");
    expect(xiyou.say("tunnelSurchargeUnpaid", { player: "阿达" })).toBe("阿达 付不出劫难的加价。");
  });

  it("are what they were in English", () => {
    expect(usual.say("replayClaimed", { player: "Ada", route, points: 4, extra: 0 })).toBe("Ada claimed 长安 → 五行山 for 4.");
    expect(usual.say("replayClaimed", { player: "Ada", route, points: 4, extra: 2 })).toBe("Ada claimed 长安 → 五行山 for 4, paying 2 extra for the tunnel.");
    expect(usual.say("replayClaimed", { player: "Ada", route, points: 0, extra: 1 })).toBe("Ada claimed 长安 → 五行山, paying 1 extra for the tunnel.");
    expect(usual.say("replayClaimed", { player: "Ada", route, points: 0, extra: 0 })).toBe("Ada claimed 长安 → 五行山.");
    expect(usual.say("claimed", { player: "Ada", route })).toBe("Ada claimed 长安 → 五行山.");
    expect(usual.say("replayTookFaceUp", { player: "Ada", card: "rose" })).toBe("Ada took a face-up rose card.");
    expect(usual.say("replayTookFaceUp", { player: "Ada", card: "locomotive" })).toBe("Ada took a face-up wild card.");
    expect(usual.say("replayDrewFromDeck", { player: "Ada" })).toBe("Ada drew a card from the deck.");
    expect(usual.say("keptToStart", { player: "Ada", count: 2 })).toBe("Ada kept 2 tickets to start.");
    expect(usual.say("keptToStart", { player: "Ada", count: 1 })).toBe("Ada kept 1 ticket to start.");
    expect(usual.say("drewTicketsKept", { player: "Ada", count: 1 })).toBe("Ada drew tickets and kept 1.");
    expect(usual.say("triedTunnel", { player: "Ada", route })).toBe("Ada tried the tunnel 长安 → 五行山 and could not pay the extra cost.");
    expect(usual.say("replayTally", { cards: 3, tickets: 2 })).toBe("3 cards · 2 tickets");
    expect(usual.say("finishedDrawing", { player: "Ada" })).toBe("Ada finished drawing cards.");
    expect(usual.say("keptNewTickets", { player: "Ada", count: 2 })).toBe("Ada kept 2 new tickets.");
    expect(usual.say("tunnelSurchargeUnpaid", { player: "Ada" })).toBe("Ada could not cover the tunnel surcharge.");
  });
});

describe("a name with punctuation in it", () => {
  // Every sentence, with names no pattern could have taken apart. The record is typed by the table's
  // own ids, so a new sentence does not compile until it has a line here.
  const name = "Ann and Bo → Co., Ltd.";
  const samples: { [Id in TableMessageId]: TableMessageParams[Id] } = {
    mapFacts: { stops: 30, routes: 70, minutes: 45 },
    notConnected: { names: [name, name] },
    newGameOn: { map: name },
    turnOf: { player: name },
    waitingFor: { player: name },
    secondsLeftShort: { seconds: 9 },
    timerLimit: { seconds: 60 },
    secondsLeft: { seconds: 10 },
    score: { points: 3 },
    playerScore: { player: name, points: 3 },
    gameTable: { map: name },
    cityOnBoard: { city: name, built: true },
    claimedBy: { player: name },
    yourHand: { count: 4 },
    wouldBeSpent: { count: 2 },
    chooseStartingTicketsFor: { player: name },
    keepNewTicketsFor: { player: name },
    keepAtLeast: { count: 2 },
    keepTickets: { count: 2 },
    yourTickets: { connected: 1, total: 3 },
    ticketOnMap: { from: name, to: name, points: 8, connected: true },
    ticketChoice: { from: name, to: name, points: 8, keeping: true },
    drawFromDeck: { left: 40 },
    takeCard: { card: "amber" },
    routeWorth: { points: 4 },
    claimWith: { card: "amber" },
    buildWith: { card: "amber" },
    routeCost: { length: 3, color: "amber", locomotives: 1 },
    alreadyClaimedBy: { player: name },
    parallelClosed: { seats: 2, player: name },
    needsTrains: { needed: 6, left: 4 },
    notEnoughBestSet: { count: 2, color: "amber", locomotives: 1 },
    notEnoughOnlyLocomotives: { locomotives: 1 },
    notEnoughOfColor: { count: 2, color: "amber", locomotives: 1 },
    stationWouldNotHelp: { points: 4 },
    tunnelRule: {},
    canCover: { count: 2 },
    digs: { player: name },
    tunnelPayingLead: {},
    tunnelPayingName: { card: "amber" },
    tunnelPayingRest: { card: "amber" },
    tunnelPaid: { count: 2 },
    tunnelFailed: { count: 2 },
    isPlaying: { player: name },
    endTurnPassTo: { player: name },
    takeOver: { player: name },
    takeOverLabel: { player: name },
    botPlayed: { player: name },
    finishedDrawing: { player: name },
    keptNewTickets: { player: name, count: 2 },
    tunnelSurchargeUnpaid: { player: name },
    claimed: { player: name, route: name },
    claimedFor: { player: name, route: name, points: 4, tunnelExtra: 1 },
    tunnelSurchargeOn: { player: name, route: name, needed: 1 },
    builtStation: { player: name, city: name },
    triggeredFinalRound: { player: name },
    drewCards: { player: name, faceUp: ["amber"], fromDeck: 1 },
    replayTally: { cards: 3, tickets: 2 },
    replayClaimed: { player: name, route: name, points: 4, extra: 1 },
    replayTookFaceUp: { player: name, card: "amber" },
    replayDrewFromDeck: { player: name },
    keptToStart: { player: name, count: 2 },
    drewTicketsKept: { player: name, count: 2 },
    triedTunnel: { player: name, route: name },
    wins: { player: name },
    tie: { players: [name, name, name] },
    finalPoints: { points: 40 },
    finalMargin: { points: 40, gap: 3, runnerUp: name },
    nthPlace: { rank: 5 },
    unusedStations: { count: 2 },
    routePointsRow: { trains: 3, points: 4 }
  };

  /** How many times the name was handed to a sentence. */
  const namesIn = (params: object): number => Object.values(params).flat().filter((value) => value === name).length;

  it("comes through every sentence whole, in both languages", () => {
    const ids = Object.keys(samples) as TableMessageId[];
    expect(ids.some((id) => namesIn(samples[id]) > 0)).toBe(true);
    for (const id of ids) {
      for (const words of [usual, plain, xiyou]) {
        const said = words.show({ id, params: samples[id] } as TableMessage);
        expect(said.split(name).length - 1, `${id}: ${said}`).toBe(namesIn(samples[id]));
      }
    }
  });

  it("is said in Chinese around it", () => {
    for (const id of Object.keys(samples) as TableMessageId[]) {
      const said = xiyou.show({ id, params: samples[id] } as TableMessage);
      expect(said.split(name).join(""), `${id}: ${said}`).not.toMatch(/[A-Za-z]{2}/);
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
