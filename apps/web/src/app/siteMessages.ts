/**
 * Every sentence of the interface outside the table that has a name or a number in it: the gateway,
 * setup, rooms and the lobby. Each is written once per language, as a function of what goes into
 * it, and is asked for by its id; nothing is ever read back out of a finished sentence. A language is
 * one table with every key of `SiteMessageParams`: the compiler refuses one that lacks a sentence.
 *
 * Sentences with nothing to fill in are written where they are used and looked up whole (siteChinese.ts).
 */

type Difficulty = "easy" | "standard" | "hard" | "expert";

/** What goes into each sentence. A name is passed as the reader is shown it elsewhere. */
export interface SiteMessageParams {
  // The table being set
  seatsHumanBotMap: { humans: number; bots: number; map: string };
  seatsBotOpenMap: { bots: number; open: number; map: string };
  humans: { count: number };
  bots: { count: number };
  openSeats: { count: number };
  readySeats: { count: number };
  occupiedAndReady: { occupied: number; ready: number; seats: number };
  playerCount: { count: number };
  // A map's size
  mapSize: { stations: number; routes: number; minutes: number };
  mapChoice: { map: string; stops: number; minutes: number; goodFirst: boolean };
  stopsAndMinutes: { stops: number; minutes: number };
  aboutMinutes: { minutes: number };
  // The clock
  seconds: { seconds: number };
  secondsLess: { seconds: number };
  secondsMore: { seconds: number };
  secondsATurn: { seconds: number };
  // Rooms, seats and players
  room: { code: string };
  seat: { number: number | string };
  seatPlayedBy: { number: number };
  player: { number: number };
  playerNameField: { number: number };
  difficultyBot: { difficulty: Difficulty };
  namedDifficultyBot: { name: string; difficulty: Difficulty };
  // The lobby and the invitation
  waitingForMorePlayers: { count: number };
  waitingForReady: { names: string[] };
  invitedYou: { host: string };
  /** `host` is null when the room does not say who hosts it. */
  gameStartedAsk: { host: string | null };
  tableFullAsk: { host: string | null };
}

export type SiteMessageId = keyof SiteMessageParams;

export type SiteMessages = { [Id in SiteMessageId]: (params: SiteMessageParams[Id]) => string };

/** `say` as the interface is handed it: a sentence by its id, in the chosen language. */
export type SiteSay = <Id extends SiteMessageId>(id: Id, params: SiteMessageParams[Id]) => string;

const difficultyEnglish: Record<Difficulty, string> = { easy: "Easy", standard: "Standard", hard: "Hard", expert: "Expert" };
const difficultyChinese: Record<Difficulty, string> = { easy: "简单", standard: "标准", hard: "困难", expert: "专家" };

export const english: SiteMessages = {
  seatsHumanBotMap: ({ humans, bots, map }) => `${humans} human · ${bots} bot · ${map}`,
  seatsBotOpenMap: ({ bots, open, map }) => `${bots} bot · ${open} human open · ${map}`,
  humans: ({ count }) => `${count} human`,
  bots: ({ count }) => `${count} bot`,
  openSeats: ({ count }) => `${count} open`,
  readySeats: ({ count }) => `${count} ready`,
  occupiedAndReady: ({ occupied, ready, seats }) => `${occupied}/${seats} occupied · ${ready}/${seats} ready`,
  playerCount: ({ count }) => `${count} players`,
  mapSize: ({ stations, routes, minutes }) => `${stations} stations · ${routes} routes · about ${minutes} min`,
  mapChoice: ({ map, stops, minutes, goodFirst }) => `${map} · ${stops} stops · about ${minutes} min${goodFirst ? " · good first map" : ""}`,
  stopsAndMinutes: ({ stops, minutes }) => `${stops} stops · about ${minutes} min`,
  aboutMinutes: ({ minutes }) => `about ${minutes} min`,
  seconds: ({ seconds }) => `${seconds}s`,
  secondsLess: ({ seconds }) => `${seconds} seconds less`,
  secondsMore: ({ seconds }) => `${seconds} seconds more`,
  secondsATurn: ({ seconds }) => `${seconds}s a turn`,
  room: ({ code }) => `Room ${code}`,
  seat: ({ number }) => `Seat ${number}`,
  seatPlayedBy: ({ number }) => `Seat ${number} is played by`,
  player: ({ number }) => `Player ${number}`,
  playerNameField: ({ number }) => `Player ${number} name`,
  difficultyBot: ({ difficulty }) => `${difficultyEnglish[difficulty]} bot`,
  namedDifficultyBot: ({ name, difficulty }) => `${name} · ${difficultyEnglish[difficulty]} bot`,
  waitingForMorePlayers: ({ count }) => `Waiting for ${count} more players.`,
  waitingForReady: ({ names }) => `Waiting for ${names.join(" and ")}.`,
  invitedYou: ({ host }) => `${host} invited you to play`,
  gameStartedAsk: ({ host }) => `This game has already started. Ask ${host ?? "the host"} for a link to the next one.`,
  tableFullAsk: ({ host }) => `Every seat at this table is taken. Ask ${host ?? "the host"} to open one.`
};

export const chinese: SiteMessages = {
  seatsHumanBotMap: ({ humans, bots, map }) => `${humans} 位真人 · ${bots} 个机器人 · ${map}`,
  seatsBotOpenMap: ({ bots, open, map }) => `${bots} 个机器人 · ${open} 个空位 · ${map}`,
  humans: ({ count }) => `${count} 位真人`,
  bots: ({ count }) => `${count} 个机器人`,
  openSeats: ({ count }) => `${count} 个空位`,
  readySeats: ({ count }) => `${count} 人已准备`,
  occupiedAndReady: ({ occupied, ready, seats }) => `已入座 ${occupied}/${seats} · 已准备 ${ready}/${seats}`,
  playerCount: ({ count }) => `${count} 人`,
  mapSize: ({ stations, routes, minutes }) => `${stations} 座城 · ${routes} 条线路 · 约 ${minutes} 分钟`,
  mapChoice: ({ map, stops, minutes, goodFirst }) => `${map} · ${stops} 座城 · 约 ${minutes} 分钟${goodFirst ? " · 适合第一局" : ""}`,
  stopsAndMinutes: ({ stops, minutes }) => `${stops} 座城 · 约 ${minutes} 分钟`,
  aboutMinutes: ({ minutes }) => `约 ${minutes} 分钟`,
  seconds: ({ seconds }) => `${seconds} 秒`,
  secondsLess: ({ seconds }) => `减 ${seconds} 秒`,
  secondsMore: ({ seconds }) => `加 ${seconds} 秒`,
  secondsATurn: ({ seconds }) => `每回合 ${seconds} 秒`,
  room: ({ code }) => `房间 ${code}`,
  seat: ({ number }) => `${number} 号座`,
  seatPlayedBy: ({ number }) => `${number} 号座由谁来坐`,
  player: ({ number }) => `玩家 ${number}`,
  playerNameField: ({ number }) => `玩家 ${number} 的名字`,
  difficultyBot: ({ difficulty }) => `${difficultyChinese[difficulty]}机器人`,
  namedDifficultyBot: ({ name, difficulty }) => `${name} · ${difficultyChinese[difficulty]}机器人`,
  waitingForMorePlayers: ({ count }) => `还差 ${count} 位玩家。`,
  waitingForReady: ({ names }) => `等 ${names.join("、")} 准备。`,
  invitedYou: ({ host }) => `${host} 邀请你来玩`,
  gameStartedAsk: ({ host }) => `这一局已经开始了。请${host === null ? "房主" : ` ${host} `}发下一局的链接给你。`,
  tableFullAsk: ({ host }) => `这一桌坐满了。请${host === null ? "房主" : ` ${host} `}空出一个座位。`
};

/** One table for each language the interface can be read in. A new language is one more table here. */
export const siteMessages = { en: english, zh: chinese } satisfies Record<string, SiteMessages>;
