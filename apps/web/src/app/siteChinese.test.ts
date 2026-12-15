import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { siteChinese } from "./siteChinese";
import { chinese, english } from "./siteMessages";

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
      "Join the table", "Enter a different code", "First time? Play a game now →", "Rulebook →", "Set the table", "Seats", "Board", "Pace",
      "Pass-and-play", "Local table", "Room lobby", "Waiting for players", "Rooms", "Online", "Join room", "You have a seat", "Human", "Bot", "Open", "Host",
      "Untimed", "Easy", "Standard", "Hard", "Waiting for one more player.", "Everyone is ready.", "Mark yourself ready."
    ];
    expect(labels.filter((label) => siteChinese(label) === null)).toEqual([]);
  });

  it("says sentences with a name or a number in them, from what goes into them", () => {
    expect(chinese.seatsHumanBotMap({ humans: 1, bots: 1, map: "New York Harbor" })).toBe("1 位真人 · 1 个机器人 · New York Harbor");
    expect(english.seatsHumanBotMap({ humans: 1, bots: 1, map: "New York Harbor" })).toBe("1 human · 1 bot · New York Harbor");
    expect(chinese.seatsBotOpenMap({ bots: 2, open: 1, map: "New York Harbor" })).toBe("2 个机器人 · 1 个空位 · New York Harbor");
    expect(english.seatsBotOpenMap({ bots: 2, open: 1, map: "New York Harbor" })).toBe("2 bot · 1 human open · New York Harbor");
    expect(chinese.mapChoice({ map: "New York Harbor", stops: 20, minutes: 39, goodFirst: true })).toBe("New York Harbor · 20 座城 · 约 39 分钟 · 适合第一局");
    expect(english.mapChoice({ map: "New York Harbor", stops: 20, minutes: 39, goodFirst: true })).toBe("New York Harbor · 20 stops · about 39 min · good first map");
    expect(english.mapChoice({ map: "New York Harbor", stops: 20, minutes: 39, goodFirst: false })).toBe("New York Harbor · 20 stops · about 39 min");
    expect(chinese.mapSize({ stations: 20, routes: 32, minutes: 39 })).toBe("20 座城 · 32 条线路 · 约 39 分钟");
    expect(english.mapSize({ stations: 20, routes: 32, minutes: 39 })).toBe("20 stations · 32 routes · about 39 min");
    expect(chinese.stopsAndMinutes({ stops: 20, minutes: 39 })).toBe("20 座城 · 约 39 分钟");
    expect(english.stopsAndMinutes({ stops: 20, minutes: 39 })).toBe("20 stops · about 39 min");
    expect(chinese.invitedYou({ host: "Dana" })).toBe("Dana 邀请你来玩");
    expect(english.invitedYou({ host: "Dana" })).toBe("Dana invited you to play");
    expect(chinese.waitingForReady({ names: ["Ada", "Ben"] })).toBe("等 Ada、Ben 准备。");
    expect(english.waitingForReady({ names: ["Ada", "Ben"] })).toBe("Waiting for Ada and Ben.");
    expect(chinese.waitingForMorePlayers({ count: 2 })).toBe("还差 2 位玩家。");
    expect(english.waitingForMorePlayers({ count: 2 })).toBe("Waiting for 2 more players.");
    expect(chinese.difficultyBot({ difficulty: "easy" })).toBe("简单机器人");
    expect(english.difficultyBot({ difficulty: "easy" })).toBe("Easy bot");
    expect(chinese.namedDifficultyBot({ name: "红孩儿", difficulty: "hard" })).toBe("红孩儿 · 困难机器人");
    expect(english.namedDifficultyBot({ name: "Rip Van Winkle", difficulty: "standard" })).toBe("Rip Van Winkle · Standard bot");
    expect(chinese.seat({ number: 2 })).toBe("2 号座");
    expect(english.seat({ number: "2" })).toBe("Seat 2");
    expect(chinese.seatPlayedBy({ number: 2 })).toBe("2 号座由谁来坐");
    expect(english.seatPlayedBy({ number: 2 })).toBe("Seat 2 is played by");
    expect(chinese.player({ number: 1 })).toBe("玩家 1");
    expect(english.player({ number: 1 })).toBe("Player 1");
    expect(chinese.playerNameField({ number: 1 })).toBe("玩家 1 的名字");
    expect(english.playerNameField({ number: 1 })).toBe("Player 1 name");
    expect(chinese.room({ code: "ABC123" })).toBe("房间 ABC123");
    expect(english.room({ code: "ABC123" })).toBe("Room ABC123");
    expect([chinese.humans({ count: 2 }), chinese.bots({ count: 1 }), chinese.openSeats({ count: 3 }), chinese.readySeats({ count: 2 }), chinese.playerCount({ count: 4 })]).toEqual(["2 位真人", "1 个机器人", "3 个空位", "2 人已准备", "4 人"]);
    expect([english.humans({ count: 2 }), english.bots({ count: 1 }), english.openSeats({ count: 3 }), english.readySeats({ count: 2 }), english.playerCount({ count: 4 })]).toEqual(["2 human", "1 bot", "3 open", "2 ready", "4 players"]);
    expect([chinese.seconds({ seconds: 45 }), chinese.secondsLess({ seconds: 15 }), chinese.secondsMore({ seconds: 15 }), chinese.secondsATurn({ seconds: 45 }), chinese.aboutMinutes({ minutes: 39 })]).toEqual(["45 秒", "减 15 秒", "加 15 秒", "每回合 45 秒", "约 39 分钟"]);
    expect([english.seconds({ seconds: 45 }), english.secondsLess({ seconds: 15 }), english.secondsMore({ seconds: 15 }), english.secondsATurn({ seconds: 45 }), english.aboutMinutes({ minutes: 39 })]).toEqual(["45s", "15 seconds less", "15 seconds more", "45s a turn", "about 39 min"]);
  });

  it("asks the host by name, or the host when the room names nobody", () => {
    expect(chinese.gameStartedAsk({ host: "Dana" })).toBe("这一局已经开始了。请 Dana 发下一局的链接给你。");
    expect(chinese.gameStartedAsk({ host: null })).toBe("这一局已经开始了。请房主发下一局的链接给你。");
    expect(english.gameStartedAsk({ host: "Dana" })).toBe("This game has already started. Ask Dana for a link to the next one.");
    expect(english.gameStartedAsk({ host: null })).toBe("This game has already started. Ask the host for a link to the next one.");
    expect(chinese.tableFullAsk({ host: "Dana" })).toBe("这一桌坐满了。请 Dana 空出一个座位。");
    expect(chinese.tableFullAsk({ host: null })).toBe("这一桌坐满了。请房主空出一个座位。");
    expect(english.tableFullAsk({ host: "Dana" })).toBe("Every seat at this table is taken. Ask Dana to open one.");
    expect(english.tableFullAsk({ host: null })).toBe("Every seat at this table is taken. Ask the host to open one.");
  });

  it("leaves a name alone, whatever is in it", () => {
    const name = "Ann and Bo → Co., Ltd.";
    for (const messages of [english, chinese]) {
      expect(messages.waitingForReady({ names: [name, name] }).split(name)).toHaveLength(3);
      for (const said of [
        messages.invitedYou({ host: name }),
        messages.gameStartedAsk({ host: name }),
        messages.tableFullAsk({ host: name }),
        messages.namedDifficultyBot({ name, difficulty: "easy" }),
        messages.seatsHumanBotMap({ humans: 1, bots: 1, map: name }),
        messages.seatsBotOpenMap({ bots: 1, open: 1, map: name }),
        messages.mapChoice({ map: name, stops: 20, minutes: 39, goodFirst: true }),
        messages.room({ code: name })
      ]) {
        expect(said.split(name), said).toHaveLength(2);
      }
    }
  });

  it("keeps starting a game apart from opening a room", () => {
    expect(siteChinese("Start game")).toBe("开始游戏");
    expect(siteChinese("Host a room")).toBe("开房间");
    expect(chinese.occupiedAndReady({ occupied: 1, ready: 0, seats: 2 })).toBe("已入座 1/2 · 已准备 0/2");
    expect(english.occupiedAndReady({ occupied: 1, ready: 0, seats: 2 })).toBe("1/2 occupied · 0/2 ready");
  });

  it("leaves a sentence it does not know for the caller to show in English", () => {
    expect(siteChinese("A sentence nobody has translated.")).toBeNull();
    // A sentence with a name in it is not taken apart: it is said from its id, or not at all.
    expect(siteChinese("Dana invited you to play")).toBeNull();
  });
});
