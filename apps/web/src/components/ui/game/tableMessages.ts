/**
 * Every sentence of the table that has a name, a number, a card or a place in it. Each is written
 * once per language, as a function of what goes into it, and is asked for by its id: nothing is
 * ever read back out of a finished sentence. A language is one table with every key of
 * `TableMessageParams`; the compiler refuses a table that lacks one or reads a blank that is not there.
 *
 * Sentences with nothing to fill in are not here: they are written where they are used and looked up
 * whole (see tableChinese.ts).
 */

/** What goes into each sentence. A name is passed as the reader is shown it elsewhere. */
export interface TableMessageParams {
  // Another map for the room's next game
  mapFacts: { stops: number; routes: number; minutes: number };
  notConnected: { names: string[] };
  newGameOn: { map: string };
  // Whose turn, and the clock
  turnOf: { player: string };
  waitingFor: { player: string };
  secondsLeftShort: { seconds: number };
  timerLimit: { seconds: number };
  secondsLeft: { seconds: number };
  // Seats and the board, as a screen reader is told them
  score: { points: number };
  playerScore: { player: string; points: number };
  gameTable: { map: string };
  cityOnBoard: { city: string; built: boolean };
  claimedBy: { player: string };
  yourHand: { count: number };
  wouldBeSpent: { count: number };
  // Tickets
  chooseStartingTicketsFor: { player: string };
  keepNewTicketsFor: { player: string };
  keepAtLeast: { count: number };
  keepTickets: { count: number };
  yourTickets: { connected: number; total: number };
  ticketOnMap: { from: string; to: string; points: number; connected: boolean };
  ticketChoice: { from: string; to: string; points: number; keeping: boolean };
  // Drawing
  drawFromDeck: { left: number };
  takeCard: { card: string };
  // Claiming and building
  routeWorth: { points: number };
  claimWith: { card: string };
  buildWith: { card: string };
  routeCost: { length: number; color: string; locomotives: number };
  alreadyClaimedBy: { player: string };
  parallelClosed: { seats: number; player: string };
  needsTrains: { needed: number; left: number };
  notEnoughBestSet: { count: number; color: string; locomotives: number };
  notEnoughOnlyLocomotives: { locomotives: number };
  notEnoughOfColor: { count: number; color: string; locomotives: number };
  stationWouldNotHelp: { points: number };
  // A tunnel, before and while its cards turn over
  tunnelRule: Record<string, never>;
  canCover: { count: number };
  digs: { player: string };
  /** The paying line is drawn in three pieces, so the colour's swatch can sit where the language puts the colour. */
  tunnelPayingLead: Record<string, never>;
  tunnelPayingName: { card: string };
  tunnelPayingRest: { card: string };
  tunnelPaid: { count: number };
  tunnelFailed: { count: number };
  // The turn panel and the handoff
  isPlaying: { player: string };
  endTurnPassTo: { player: string };
  takeOver: { player: string };
  takeOverLabel: { player: string };
  botPlayed: { player: string };
  finishedDrawing: { player: string };
  keptNewTickets: { player: string; count: number };
  tunnelSurchargeUnpaid: { player: string };
  claimed: { player: string; route: string };
  // What just happened, in the bar. `route` is both ends as the board writes them: "A → B".
  claimedFor: { player: string; route: string; points: number; tunnelExtra?: number };
  tunnelSurchargeOn: { player: string; route: string; needed?: number };
  builtStation: { player: string; city: string };
  triggeredFinalRound: { player: string };
  drewCards: { player: string; faceUp: string[]; fromDeck: number };
  // The replay's captions
  replayTally: { cards: number; tickets: number };
  replayClaimed: { player: string; route: string; points: number; extra: number };
  replayTookFaceUp: { player: string; card: string };
  replayDrewFromDeck: { player: string };
  keptToStart: { player: string; count: number };
  drewTicketsKept: { player: string; count: number };
  triedTunnel: { player: string; route: string };
  // The final count
  wins: { player: string };
  tie: { players: string[] };
  finalPoints: { points: number };
  finalMargin: { points: number; gap: number; runnerUp: string };
  nthPlace: { rank: number };
  unusedStations: { count: number };
  routePointsRow: { trains: number; points: number };
}

export type TableMessageId = keyof TableMessageParams;

/** A sentence on its way to the place that shows it: which one, and what goes into it. */
export type TableMessage = { [Id in TableMessageId]: { id: Id; params: TableMessageParams[Id] } }[TableMessageId];

/** Something the table shows: a sentence from here, or one that arrives whole and is looked up as it is. */
export type TableLine = string | TableMessage;

export function tableMessage<Id extends TableMessageId>(id: Id, params: TableMessageParams[Id]): TableMessage {
  return { id, params } as TableMessage;
}

/** What one map calls its pieces and cards, in the language of the table. */
export interface TableVocabulary {
  /** The noun for that many, without the number. */
  train(count: number): string;
  ticket(count: number): string;
  /** The piece a player builds, not a city. */
  station(count: number): string;
  /** The wild card inside a sentence, and at the head of one. */
  locomotive(count: number): string;
  locomotiveAtStart(count: number): string;
  tunnel: string;
  /** A card inside a sentence: "crimson", "wild card". */
  card(face: string): string;
  /** A card on a button: "Crimson", "Wild". */
  cardName(face: string): string;
  /** The wild card as its own face names it. */
  wildFace: string;
}

export type TableMessages = { [Id in TableMessageId]: (params: TableMessageParams[Id], words: TableVocabulary) => string };

const s = (count: number): string => (count === 1 ? "" : "s");

export const english: TableMessages = {
  mapFacts: ({ stops, routes, minutes }) => `${stops} stops · ${routes} routes · about ${minutes} min`,
  notConnected: ({ names }) => `Not connected right now: ${names.join(", ")}`,
  newGameOn: ({ map }) => `New game on ${map}.`,
  turnOf: ({ player }) => `${player}'s turn`,
  waitingFor: ({ player }) => `Waiting for ${player}`,
  secondsLeftShort: ({ seconds }) => `${seconds}s left`,
  timerLimit: ({ seconds }) => `Timer ${seconds}s`,
  secondsLeft: ({ seconds }) => `${seconds} seconds left.`,
  score: ({ points }) => `${points} points`,
  playerScore: ({ player, points }) => `${player}: ${points} points`,
  gameTable: ({ map }) => `${map} game table`,
  cityOnBoard: ({ city, built }, w) => `${city} ${w.station(1)}${built ? `, ${w.station(1)} built` : ""}`,
  claimedBy: ({ player }) => `claimed by ${player}`,
  yourHand: ({ count }) => `Your hand: ${count} cards`,
  wouldBeSpent: ({ count }) => `, ${count} would be spent`,
  chooseStartingTicketsFor: ({ player }, w) => `${player}, choose starting ${w.ticket(2)}`,
  keepNewTicketsFor: ({ player }, w) => `${player}, keep new ${w.ticket(2)}`,
  keepAtLeast: ({ count }, w) => `Keep at least ${count}. A ${w.ticket(1)} you keep and do not connect costs its points.`,
  keepTickets: ({ count }, w) => `Keep ${count} ${w.ticket(count)}`,
  yourTickets: ({ connected, total }, w) => `Your ${w.ticket(2)}: ${connected} of ${total} connected`,
  ticketOnMap: ({ from, to, points, connected }) => `${from} to ${to}, ${points} points, ${connected ? "connected" : "not connected yet"}. Show on the map.`,
  ticketChoice: ({ from, to, points, keeping }) => `${from} to ${to}, ${points} points. ${keeping ? "Keeping" : "Returning"}.`,
  drawFromDeck: ({ left }) => `Draw from deck, ${left} left`,
  takeCard: ({ card }, w) => `Take ${w.cardName(card)}`,
  routeWorth: ({ points }) => `${points} point${s(points)}`,
  claimWith: ({ card }, w) => `Claim ${w.cardName(card)}`,
  buildWith: ({ card }, w) => `Build ${w.cardName(card)}`,
  routeCost: ({ length, color, locomotives }, w) => {
    const cards = color === "gray" ? `${length} card${s(length)} of any one color` : `${length} ${w.card(color)} card${s(length)}`;
    // What a tunnel may add is said beside it, by tunnelRule and its companions.
    return locomotives > 0
      ? `Costs ${cards}, at least ${locomotives} ${w.locomotive(locomotives)} among them.`
      : `Costs ${cards}. ${w.locomotiveAtStart(2)} count as any color.`;
  },
  alreadyClaimedBy: ({ player }) => `Already claimed by ${player}.`,
  parallelClosed: ({ seats, player }) => `This parallel route is closed in a ${seats}-player game because ${player} claimed its twin.`,
  needsTrains: ({ needed, left }, w) => `This route needs ${needed} ${w.train(2)} and you have ${left} left.`,
  notEnoughBestSet: ({ count, color, locomotives }, w) => `Not enough cards yet. Your best set is ${count} ${w.card(color)} plus ${locomotives} ${w.locomotive(locomotives)}.`,
  notEnoughOnlyLocomotives: ({ locomotives }, w) => `Not enough cards yet. You hold ${locomotives} ${w.locomotive(locomotives)} and no colored cards.`,
  notEnoughOfColor: ({ count, color, locomotives }, w) => `Not enough cards yet. You hold ${count} ${w.card(color)} and ${locomotives} ${w.locomotive(locomotives)}.`,
  stationWouldNotHelp: ({ points }, w) =>
    `No rival route reaches this city yet, so a ${w.station(1)} here would not help you now. It uses your turn and gives up the ${points} points an unbuilt ${w.station(1)} scores.`,
  tunnelRule: (_, w) => `Three cards are turned over when you claim. Each one in your color, and each ${w.wildFace} card, costs one more card.`,
  canCover: ({ count }) => `You can cover ${count} extra card${s(count)}.`,
  digs: ({ player }) => `${player} digs`,
  tunnelPayingLead: () => "Paying in",
  tunnelPayingName: ({ card }, w) => w.cardName(card),
  tunnelPayingRest: ({ card }, w) => `. Each ${w.cardName(card)} or ${w.wildFace} card adds one.`,
  tunnelPaid: ({ count }) => `${count} extra card${s(count)}, paid.`,
  tunnelFailed: ({ count }) => `${count} extra card${s(count)} needed. The claim fails.`,
  isPlaying: ({ player }) => `${player} is playing. The board updates as they move.`,
  endTurnPassTo: ({ player }) => `End turn — pass to ${player}`,
  takeOver: ({ player }) => `${player}, take over.`,
  takeOverLabel: ({ player }) => `${player}, take over`,
  botPlayed: ({ player }) => `${player} (bot) played.`,
  finishedDrawing: ({ player }) => `${player} finished drawing cards.`,
  // The rules write this line the same way for one ticket as for several, and so does this.
  keptNewTickets: ({ player, count }, w) => `${player} kept ${count} new ${w.ticket(2)}.`,
  tunnelSurchargeUnpaid: ({ player }) => `${player} could not cover the tunnel surcharge.`,
  claimed: ({ player, route }) => `${player} claimed ${route}.`,
  claimedFor: ({ player, route, points, tunnelExtra }) =>
    `${player} claimed ${route} for ${points} point${s(points)}${
      tunnelExtra === undefined ? "" : tunnelExtra > 0 ? `, paying ${tunnelExtra} extra card${s(tunnelExtra)} for the tunnel` : ", with no extra cost for the tunnel"
    }.`,
  tunnelSurchargeOn: ({ player, route, needed }) =>
    `${player} could not cover the tunnel surcharge on ${route}${needed === undefined ? "" : ` (${needed} extra card${s(needed)} needed)`}.`,
  builtStation: ({ player, city }, w) => `${player} built a ${w.station(1)} in ${city}.`,
  triggeredFinalRound: ({ player }) => `${player} triggered the final round.`,
  drewCards: ({ player, faceUp, fromDeck }, w) => {
    const parts: string[] = [];
    if (faceUp.length > 0) {
      parts.push(`took ${faceUp.map((face) => w.card(face)).join(" and ")} from the market`);
    }
    if (fromDeck > 0) {
      parts.push(`drew ${fromDeck} card${s(fromDeck)} from the deck`);
    }
    return `${player} ${parts.join(" and ")}.`;
  },
  replayTally: ({ cards, tickets }, w) => `${cards} cards · ${tickets} ${w.ticket(2)}`,
  replayClaimed: ({ player, route, points, extra }) => {
    const surcharge = extra > 0 ? `, paying ${extra} extra for the tunnel` : "";
    return points > 0 ? `${player} claimed ${route} for ${points}${surcharge}.` : `${player} claimed ${route}${surcharge}.`;
  },
  replayTookFaceUp: ({ player, card }, w) => (card === "locomotive" ? `${player} took a face-up ${w.locomotive(1)}.` : `${player} took a face-up ${w.card(card)} card.`),
  replayDrewFromDeck: ({ player }) => `${player} drew a card from the deck.`,
  keptToStart: ({ player, count }, w) => `${player} kept ${count} ${w.ticket(count)} to start.`,
  drewTicketsKept: ({ player, count }, w) => `${player} drew ${w.ticket(2)} and kept ${count}.`,
  triedTunnel: ({ player, route }) => `${player} tried the tunnel ${route} and could not pay the extra cost.`,
  wins: ({ player }) => `${player} wins`,
  tie: ({ players }) => `${players.slice(0, -1).join(", ")} and ${players[players.length - 1]} tie`,
  finalPoints: ({ points }) => `${points} points.`,
  finalMargin: ({ points, gap, runnerUp }) => `${points} points, ${gap} ahead of ${runnerUp}.`,
  nthPlace: ({ rank }) => `${rank}th`,
  unusedStations: ({ count }, w) => `${count} unused ${w.station(count)}`,
  routePointsRow: ({ trains, points }, w) => `${trains} ${w.train(trains)} = ${points} point${s(points)}`
};

export const chinese: TableMessages = {
  mapFacts: ({ stops, routes, minutes }) => `${stops} 座城 · ${routes} 条线路 · 约 ${minutes} 分钟`,
  notConnected: ({ names }) => `现在不在线：${names.join(", ")}`,
  newGameOn: ({ map }) => `新的一局开始了，地图是${map}。`,
  turnOf: ({ player }) => `轮到 ${player}`,
  waitingFor: ({ player }) => `等 ${player} 行动`,
  secondsLeftShort: ({ seconds }) => `还剩 ${seconds} 秒`,
  timerLimit: ({ seconds }) => `每回合 ${seconds} 秒`,
  secondsLeft: ({ seconds }) => `还剩 ${seconds} 秒。`,
  score: ({ points }) => `${points} 分`,
  playerScore: ({ player, points }) => `${player}：${points} 分`,
  gameTable: ({ map }) => `${map} 的牌桌`,
  cityOnBoard: ({ city, built }, w) => (built ? `${city}，已建${w.station(1)}` : `${city}，一座城`),
  claimedBy: ({ player }) => `已被 ${player} 占下`,
  yourHand: ({ count }) => `你的手牌：${count} 张`,
  wouldBeSpent: ({ count }) => `，其中 ${count} 张会被用掉`,
  chooseStartingTicketsFor: ({ player }, w) => `${player}，选开局的${w.ticket(2)}`,
  keepNewTicketsFor: ({ player }, w) => `${player}，留下新抽的${w.ticket(2)}`,
  keepAtLeast: ({ count }, w) => `至少留 ${count} 张。留下却没连通的${w.ticket(1)}要扣它的分。`,
  keepTickets: ({ count }, w) => `留 ${count} 张${w.ticket(count)}`,
  yourTickets: ({ connected, total }, w) => `你的${w.ticket(2)}：${total} 张里连通了 ${connected} 张`,
  ticketOnMap: ({ from, to, points, connected }) => `${from} 到 ${to}，${points} 分，${connected ? "已连通" : "尚未连通"}。在地图上显示。`,
  ticketChoice: ({ from, to, points, keeping }) => `${from} 到 ${to}，${points} 分。${keeping ? "留下" : "还回"}。`,
  drawFromDeck: ({ left }) => `从牌堆抽，还剩 ${left} 张`,
  takeCard: ({ card }, w) => `拿${w.cardName(card)}`,
  routeWorth: ({ points }) => `${points} 分`,
  claimWith: ({ card }, w) => `用${w.cardName(card)}占`,
  buildWith: ({ card }, w) => `用${w.cardName(card)}建`,
  routeCost: ({ length, color, locomotives }, w) =>
    `要 ${length} 张${color === "gray" ? "同一种牌，哪种都行" : w.card(color)}${
      locomotives > 0 ? `，其中至少 ${locomotives} 张${w.locomotive(locomotives)}。` : `。${w.locomotiveAtStart(2)}可以当任何牌。`
    }`,
  alreadyClaimedBy: ({ player }) => `已经被 ${player} 占了。`,
  parallelClosed: ({ seats, player }) => `${seats} 人局里这条并行线路不开放，因为 ${player} 占了另一条。`,
  needsTrains: ({ needed, left }, w) => `这条线路要 ${needed} ${w.train(2)}，你只剩 ${left}。`,
  notEnoughBestSet: ({ count, color, locomotives }, w) => `牌还不够。你最多的一组是 ${count} 张${w.card(color)}，加 ${locomotives} 张${w.locomotive(locomotives)}。`,
  notEnoughOnlyLocomotives: ({ locomotives }, w) => `牌还不够。你有 ${locomotives} 张${w.locomotive(locomotives)}，没有别的牌。`,
  notEnoughOfColor: ({ count, color, locomotives }, w) => `牌还不够。你有 ${count} 张${w.card(color)}和 ${locomotives} 张${w.locomotive(locomotives)}。`,
  stationWouldNotHelp: ({ points }, w) =>
    `还没有对手的线路通到这个站，现在在这里建${w.station(1)}帮不上你。它要用掉这一回合，还会少掉没建的${w.station(1)}值的 ${points} 分。`,
  tunnelRule: (_, w) => `占的时候翻三张牌。翻出的每一张和你付的同一种的牌，以及每一张${w.wildFace}，都要多付一张。`,
  canCover: ({ count }) => `你还付得起 ${count} 张加价。`,
  digs: ({ player }, w) => `${player} 过${w.tunnel}`,
  // Chinese says the colour inside the sentence, so nothing stands before the swatch or beside it.
  tunnelPayingLead: () => "",
  tunnelPayingName: () => "",
  tunnelPayingRest: ({ card }, w) => `用${w.cardName(card)}付。翻出${w.cardName(card)}或${w.wildFace}，每张多付一张。`,
  tunnelPaid: ({ count }) => `多付了 ${count} 张，占下了。`,
  tunnelFailed: ({ count }) => `要多付 ${count} 张，付不出。这次没占成。`,
  isPlaying: ({ player }) => `${player} 正在行动，棋盘会跟着更新。`,
  endTurnPassTo: ({ player }) => `结束回合，交给 ${player}`,
  takeOver: ({ player }) => `${player}，请接手。`,
  takeOverLabel: ({ player }) => `${player}，请接手。`,
  botPlayed: ({ player }) => `${player}（机器人）走完了。`,
  finishedDrawing: ({ player }) => `${player} 抽完牌了。`,
  keptNewTickets: ({ player, count }, w) => `${player} 留下了 ${count} 张新${w.ticket(2)}。`,
  tunnelSurchargeUnpaid: ({ player }, w) => `${player} 付不出${w.tunnel}的加价。`,
  claimed: ({ player, route }) => `${player} 占了 ${route}。`,
  claimedFor: ({ player, route, points, tunnelExtra }, w) =>
    `${player} 占了 ${route}，得 ${points} 分${tunnelExtra === undefined ? "" : tunnelExtra > 0 ? `，过${w.tunnel}多付了 ${tunnelExtra} 张` : `，${w.tunnel}没有加价`}。`,
  tunnelSurchargeOn: ({ player, route, needed }, w) => `${player} 付不出 ${route} 的${w.tunnel}加价${needed === undefined ? "" : `（还差 ${needed} 张）`}。`,
  builtStation: ({ player, city }, w) => `${player} 在 ${city} 建了${w.station(1)}。`,
  triggeredFinalRound: ({ player }) => `${player} 触发了最后一轮。`,
  drewCards: ({ player, faceUp, fromDeck }, w) =>
    faceUp.length > 0
      ? `${player} 从明牌里拿了${faceUp.map((face) => w.card(face)).join("、")}${fromDeck > 0 ? `，又从牌堆抽了 ${fromDeck} 张` : ""}。`
      : `${player} 从牌堆抽了 ${fromDeck} 张。`,
  replayTally: ({ cards, tickets }, w) => `${cards} 张牌 · ${tickets} 张${w.ticket(2)}`,
  replayClaimed: ({ player, route, points, extra }, w) => {
    const surcharge = extra > 0 ? `，过${w.tunnel}多付了 ${extra} 张` : "";
    return points > 0 ? `${player} 占了 ${route}，得 ${points} 分${surcharge}。` : `${player} 占了 ${route}${surcharge}。`;
  },
  replayTookFaceUp: ({ player, card }, w) => `${player} 拿了一张明牌：${w.card(card)}。`,
  replayDrewFromDeck: ({ player }) => `${player} 从牌堆抽了一张。`,
  keptToStart: ({ player, count }, w) => `${player} 开局留了 ${count} 张${w.ticket(count)}。`,
  drewTicketsKept: ({ player, count }, w) => `${player} 抽了${w.ticket(2)}，留下 ${count} 张。`,
  triedTunnel: ({ player, route }, w) => `${player} 想过${w.tunnel} ${route}，但付不出加价。`,
  wins: ({ player }) => `${player} 获胜`,
  tie: ({ players }) => `${players.slice(0, -1).join("、")} 和 ${players[players.length - 1]} 并列`,
  finalPoints: ({ points }) => `${points} 分。`,
  finalMargin: ({ points, gap, runnerUp }) => `${points} 分，领先 ${runnerUp} ${gap} 分。`,
  nthPlace: ({ rank }) => `第 ${rank}`,
  unusedStations: ({ count }, w) => `没用掉的${w.station(count)} ${count} 个`,
  routePointsRow: ({ trains, points }, w) => `${trains} ${w.train(trains)} = ${points} 分`
};

/** The languages the table can be read in. A new one is one more table here. */
export const tableMessages = { en: english, zh: chinese } satisfies Record<string, TableMessages>;
export type TableLanguage = keyof typeof tableMessages;
