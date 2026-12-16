// The "expert" bot. It plays the hard bot's steps by its own numbers, and adds what the hard bot
// never looks at: its rivals. From what they have built and drawn in the open it works out which
// routes they need, claims its own contested routes before they are gone, and takes a rival's
// last link when that costs the rival far more than it costs the bot.
import type { GameAction, MapConfig, RouteDef, TrainCardFace } from "./types.js";
import { canTakeMarketCard, longestTrail, scoreTickets, TUNNEL_REVEAL_COUNT } from "./rules.js";
import { canDrawCard, drawBlindOrLastResort, type BotDecisionContext, type BotTier } from "./bot-shared.js";
import {
  chooseAnyClaim,
  chooseClosingAction,
  choosePaymentColor,
  choosePlannedStep,
  chooseSpareClaim,
  chooseStationColor,
  chooseTicketDraw,
  chooseTickets,
  hardTuning,
  planTickets,
  readBoard,
  reserveCards,
  scoreMarket,
  wouldEndOwnGame,
  type Board,
  type HardTuning,
  type Plan
} from "./bot-hard.js";
import { readRivals, ticketDetour, unseenCards, type RivalRead } from "./bot-opponents.js";
import { chooseBySearch, ticketKeepOptions, type SearchReport } from "./bot-search.js";
import { chooseBotActionForActivePlayer, playAction, toPrivateState, toPublicGameState } from "./projection.js";
import { getCurrentPlayer } from "./game.js";
import { routePoints } from "./rules.js";
import type { GameState } from "./types.js";

export interface ExpertTuning extends HardTuning {
  /** Points added to a planned claim per unit of (rival demand × extra trains my detour would cost). 0 turns contention off. */
  contentionWeight: number;
  /** A block is taken when Σ over rivals of demand × their detour cost (trains) reaches this. 0 turns blocking off. */
  blockMinGain: number;
  /** Longest route worth spending trains on only to block. */
  blockMaxLength: number;
  /** Points assumed for each ticket a rival holds when judging who leads. */
  rivalTicketValue: number;
  /** A lead in points at or above which the bot hurries the end. */
  leadToRush: number;
  /** Points per train added to a spare claim's value while hurrying. 0 turns hurrying off. */
  rushLengthBonus: number;
  /** A deficit at or above which the bot keeps drawing tickets even with a rival near the end. Infinity turns this off. */
  trailToStall: number;
  /** How close two face-up cards' worth to the bot must be for a rival's need to break the tie. 0 turns this off. */
  denyMargin: number;
  /** Rival demand at or above which a face-up card that rival needs is taken instead of a blind draw. Above 1 turns this off. */
  denyBlindDemand: number;
  /** 1: a tunnel's spare cards follow the colours still unseen. 0: the hard bot's one spare card. */
  tunnelCushionByUnseen: number;
  /** Most hidden worlds each candidate move is played out in. 0 turns look-ahead off. */
  searchWorlds: number;
  /** Fewest worlds, whatever the budget. */
  searchMinWorlds: number;
  /** Simulated actions one decision may spend: the bot's thinking time, counted rather than timed. */
  searchStepBudget: number;
  /** Most claims besides the planned move that look-ahead weighs on one turn. */
  searchClaims: number;
  /** A play-out stops after this many actions and is scored as it stands. */
  searchPlayoutActions: number;
  /** 1: new tickets are a candidate on every turn. 0: only when the heuristic picks them. */
  searchTicketDraws: number;
  /** 1: look-ahead also chooses which tickets to keep. 0: the heuristic does. */
  searchTicketChoice: number;
  /** Standard errors by which another move must beat the heuristic's, world by world, to replace it. */
  searchConfidence: number;
  /** 1: play-outs use the expert's own moves (without look-ahead) for every seat. 0: the hard bot's. */
  searchPlayoutExpert: number;
  /**
   * 1: at a table of three or more, the bot presses whoever is clearly ahead: blocks and contests
   * against the leader count for more, those against everyone else for less, and it does not hurry
   * the end while someone else leads. Every bot decides this alone, from public play.
   */
  leaderPressure: number;
  /** How far ahead, in estimated points, the leader must be of the next player to be pressed. */
  leaderMargin: number;
  /** What a block or contest against the leader counts for, against 1 without pressure. */
  threatWeightLeader: number;
  /** What a block or contest against anyone else counts for while a leader is pressed. */
  threatWeightOthers: number;
}

export const expertTuning: ExpertTuning = {
  ...hardTuning,
  // From self-play against hard (scripts/sim/tune-expert.mjs, seeds 1–200, two rounds); held up on
  // the acceptance seeds at 55.3% against hard (docs/playtests/expert-phase1.md).
  borrowCost: 10,
  rivalNearEnd: 3,
  ticketDrawMinTrains: 15,
  contentionWeight: 1,
  blockMinGain: 11,
  blockMaxLength: 3,
  rivalTicketValue: 4,
  leadToRush: 15,
  // Tempo and card denial measured no better than off over 1000 seeds a map
  // (docs/playtests/expert-phase1.md), so both start off.
  rushLengthBonus: 0,
  trailToStall: Number.POSITIVE_INFINITY,
  denyMargin: 0,
  denyBlindDemand: 2,
  tunnelCushionByUnseen: 0,
  // Look-ahead: about 0.5 s a move on average (docs/playtests/expert-phase1.md).
  searchWorlds: 48,
  searchMinWorlds: 6,
  searchStepBudget: 6000,
  searchClaims: 5,
  searchPlayoutActions: 400,
  searchTicketDraws: 0,
  searchTicketChoice: 0,
  searchConfidence: 2,
  searchPlayoutExpert: 1,
  // Off: measured no gain over 300 games a map, and pressing early weakened the bots
  // (docs/playtests/expert-phase1.md). The code stays so it can be tried with look-ahead.
  leaderPressure: 0,
  leaderMargin: 15,
  threatWeightLeader: 2,
  threatWeightOthers: 0.25
};

/** A detour longer than this many trains counts as this many: past it the ticket is lost either way. */
const DETOUR_CAP = 10;

export function chooseExpertAction(context: BotDecisionContext, tuning: ExpertTuning = expertTuning, report?: SearchReport): GameAction | null {
  const heuristic = chooseHeuristicAction(context, tuning);
  if (!heuristic || tuning.searchWorlds <= 0 || !context.privateState.playerId) {
    return heuristic;
  }
  const { game } = context;
  const choosingTickets = game.phase === "initialTickets" || game.phase === "ticketChoice";
  const deciding = (choosingTickets && tuning.searchTicketChoice > 0) || (game.phase === "main" && game.turn.stage === "idle");
  if (!deciding) {
    return heuristic;
  }
  const candidates = searchCandidates(context, tuning, heuristic);
  if (candidates.length <= 1) {
    return heuristic;
  }
  const rivals = readRivals(context);
  const { config } = context;
  return chooseBySearch(
    context,
    rivals,
    candidates,
    {
      minWorlds: Math.min(tuning.searchMinWorlds, tuning.searchWorlds),
      maxWorlds: tuning.searchWorlds,
      // The budget is set for two seats. Each simulated step reads every rival, so at more seats a
      // step costs more, about in proportion to the seats: 4 seats get half the steps.
      stepBudget: (tuning.searchStepBudget * 2) / context.game.players.length,
      playoutTier: tuning.searchPlayoutExpert > 0 ? "expert" : "hard",
      maxPlayoutActions: tuning.searchPlayoutActions,
      confidence: tuning.searchConfidence
    },
    (state, playerId, action) => playAction(state, playerId, action, config),
    (state, tier) => playAction(state, getCurrentPlayer(state).id, playoutAction(state, config, tier, tuning), config),
    (state) => projectedScores(state, config),
    report
  );
}

/**
 * A move in a played-out game. Expert there plays as tuned but without look-ahead of its own:
 * look-ahead inside look-ahead would multiply the work at every level and never finish in time.
 */
function playoutAction(state: GameState, config: MapConfig, tier: BotTier, tuning: ExpertTuning): GameAction {
  if (tier !== "expert") {
    return chooseBotActionForActivePlayer(state, config, tier);
  }
  const privateState = toPrivateState(state, getCurrentPlayer(state).id, `seat-${state.activePlayerIndex + 1}`)!;
  const context = { config, game: toPublicGameState(state), privateState, difficulty: tier };
  return chooseExpertAction(context, { ...tuning, searchWorlds: 0 }) ?? chooseBotActionForActivePlayer(state, config, "standard");
}

/** Final scores at game over; before it, each score with that seat's tickets as they stand. */
function projectedScores(state: GameState, config: BotDecisionContext["config"]): number[] {
  if (state.phase === "gameOver") {
    return state.players.map((player) => player.score);
  }
  return state.players.map((player) => player.score + scoreTickets(config, state.routeClaims, state.stations, player.id, player.tickets).total);
}

/** The moves look-ahead weighs: the heuristic's own, the best claims, new tickets, a draw and a planned station. */
function searchCandidates(context: BotDecisionContext, tuning: ExpertTuning, heuristic: GameAction): GameAction[] {
  const { game, privateState } = context;
  const seen = new Set<string>();
  const out: GameAction[] = [];
  const add = (action: GameAction | null) => {
    const key = action ? JSON.stringify(action) : "";
    if (action && !seen.has(key)) {
      seen.add(key);
      out.push(action);
    }
  };
  add(heuristic);
  if (game.phase === "initialTickets") {
    ticketKeepOptions(privateState.pendingTickets, 2).forEach((keptTicketIds) => add({ type: "select_initial_tickets", keptTicketIds }));
    return out;
  }
  if (game.phase === "ticketChoice") {
    ticketKeepOptions(privateState.pendingTickets, 1).forEach((keptTicketIds) => add({ type: "keep_drawn_tickets", keptTicketIds }));
    return out;
  }
  const board = readBoard(context, tuning);
  if (!board) {
    return out;
  }
  const plan = planTickets(board, privateState.tickets, board.me.trainsLeft - 1);
  const planned = new Set(plan.claims.map((route) => route.id));
  board.openRoutes
    .map((route) => ({ route, color: choosePaymentColor(board, route, plan.claims, route.length) }))
    .filter((option) => option.color !== null)
    .sort(
      (left, right) =>
        Number(planned.has(right.route.id)) - Number(planned.has(left.route.id)) ||
        routePoints(right.route.length) - routePoints(left.route.length) ||
        left.route.id.localeCompare(right.route.id)
    )
    .slice(0, tuning.searchClaims)
    .forEach((option) => add({ type: "claim_route", routeId: option.route.id, color: option.color! }));
  // New tickets are weighed only when the heuristic asks for them: a one-move look-ahead, whose
  // play-outs assume a careful future self, otherwise keeps asking for more than it can build.
  if (tuning.searchTicketDraws > 0 && game.regularTicketsCount > 0) {
    add({ type: "draw_tickets" });
  }
  if (canDrawCard(game)) {
    add(chooseExpertDraw(board, plan, readRivals(context), tuning));
    if (game.trainDeckCount + game.discardCount > 0) {
      add({ type: "draw_card", source: "deck" });
    }
  }
  const station = plan.stations[0];
  const stationColor = station ? chooseStationColor(board) : null;
  if (station && stationColor) {
    add({ type: "build_station", cityId: station.cityId, color: stationColor });
  }
  return out;
}

/** The expert's move without look-ahead: the hard bot's steps, read through its rivals. */
function chooseHeuristicAction(context: BotDecisionContext, tuning: ExpertTuning): GameAction | null {
  const read = readBoard(context, tuning);
  if (!read) {
    return null;
  }
  const seen = context.game.phase === "main" ? readRivals(context) : [];
  const board: Board = tuning.tunnelCushionByUnseen > 0 ? { ...read, cardsWanted: tunnelCushion(unseenCards(context, seen)) } : read;
  const { game, privateState } = context;
  const pressed = pressedLeader(board, seen, tuning);
  const rivals = pressed ? weighThreats(seen, pressed, tuning) : seen;

  if (game.phase === "initialTickets") {
    return { type: "select_initial_tickets", keptTicketIds: chooseTickets(board, 2) };
  }
  if (game.phase === "ticketChoice") {
    return { type: "keep_drawn_tickets", keptTicketIds: chooseTickets(board, 1) };
  }
  if (game.phase !== "main") {
    return null;
  }

  const plan = planTickets(board, privateState.tickets, board.me.trainsLeft - 1);
  if (game.turn.stage === "idle") {
    const standing = lead(board, rivals, tuning);
    const rushing = tuning.rushLengthBonus > 0 && standing >= tuning.leadToRush;
    const stalling = standing <= -tuning.trailToStall;
    const pace: Board = rushing ? { ...board, spareBonus: (route) => tuning.rushLengthBonus * route.length } : board;
    const action =
      (board.closing ? chooseClosingAction(board) : null) ??
      choosePlannedStep(board, contestedFirst(board, plan, rivals, tuning)) ??
      chooseBlock(board, plan, rivals, tuning) ??
      (rushing ? null : chooseTicketDraw(stalling ? { ...board, rivalNearEnd: false } : board, plan)) ??
      dontHurryTheLeader(board, pressed, chooseSpareClaim(pace, plan));
    if (action) {
      return action;
    }
    if (!canDrawCard(game)) {
      const claim = chooseAnyClaim(board);
      if (claim) {
        return claim;
      }
    }
  }
  return chooseExpertDraw(board, plan, rivals, tuning);
}

/**
 * Cards a claim should have in hand: a tunnel keeps back as many extra cards as the colours still
 * unseen make likely to turn up, where the hard bot always keeps one.
 */
function tunnelCushion(unseen: Map<TrainCardFace, number>): (board: Board, route: RouteDef) => number {
  const total = [...unseen.values()].reduce((sum, count) => sum + count, 0);
  return (board, route) => {
    const deckCanReveal = board.context.game.trainDeckCount + board.context.game.discardCount > 0;
    const cautious = route.type === "tunnel" && deckCanReveal && !board.closing && !board.rivalNearEnd;
    if (!cautious) {
      return route.length;
    }
    if (route.color === "gray" || total === 0) {
      return route.length + 1;
    }
    const matching = (unseen.get(route.color) ?? 0) + (unseen.get("locomotive") ?? 0);
    return route.length + Math.round((TUNNEL_REVEAL_COUNT * matching) / total);
  };
}

/** How much the rivals still need cards of `color`: demand on their routes of that colour times the cards they lack. */
export function rivalNeedForColor(config: MapConfig, rivals: RivalRead[], color: TrainCardFace): number {
  const routeById = new Map(config.routes.map((route) => [route.id, route]));
  let need = 0;
  for (const rival of rivals) {
    for (const [routeId, demand] of rival.routeDemand) {
      const route = routeById.get(routeId);
      if (route && demand > 0 && route.color === color) {
        need = Math.max(need, demand * Math.max(0, route.length - (rival.knownCards.get(color) ?? 0)));
      }
    }
  }
  return need;
}

/** The strongest demand any rival has on a route of `color` it does not yet hold the cards for. */
function rivalWant(config: MapConfig, rivals: RivalRead[], color: TrainCardFace): number {
  const routeById = new Map(config.routes.map((route) => [route.id, route]));
  let want = 0;
  for (const rival of rivals) {
    for (const [routeId, demand] of rival.routeDemand) {
      const route = routeById.get(routeId);
      if (route && route.color === color && (rival.knownCards.get(color) ?? 0) < route.length) {
        want = Math.max(want, demand);
      }
    }
  }
  return want;
}

/**
 * The hard bot's draw, except that between face-up cards worth about the same it takes the one
 * a rival is waiting for, and it takes a card a rival badly wants rather than draw blind.
 */
function chooseExpertDraw(board: Board, plan: Plan, rivals: RivalRead[], tuning: ExpertTuning): GameAction {
  const { config, game } = board.context;
  const wanted = scoreMarket(board, plan);
  if (wanted[0]) {
    let pick = wanted[0];
    if (tuning.denyMargin > 0) {
      const close = wanted.filter((candidate) => candidate.score >= pick.score - tuning.denyMargin);
      const need = (candidate: { marketIndex: number }) => rivalNeedForColor(config, rivals, game.market[candidate.marketIndex]!.color);
      pick = close.reduce((best, candidate) => (need(candidate) > need(best) ? candidate : best), pick);
    }
    return { type: "draw_card", source: "market", marketIndex: pick.marketIndex };
  }
  if (tuning.denyBlindDemand <= 1) {
    const denial = game.market
      .map((card, marketIndex) => ({ card, marketIndex, want: card.color === "locomotive" ? 0 : rivalWant(config, rivals, card.color) }))
      .filter((candidate) => candidate.want >= tuning.denyBlindDemand && canTakeMarketCard(game.turn, candidate.card))
      .sort((left, right) => right.want - left.want || left.marketIndex - right.marketIndex)[0];
    if (denial) {
      return { type: "draw_card", source: "market", marketIndex: denial.marketIndex };
    }
  }
  return drawBlindOrLastResort(board.context);
}

/**
 * How far ahead the bot is: its score with its tickets as they stand (unfinished ones count
 * against it), less the best rival's score with a guess for the tickets that rival holds.
 */
function lead(board: Board, rivals: RivalRead[], tuning: ExpertTuning): number {
  const { config, game, privateState } = board.context;
  const mine = board.me.score + scoreTickets(config, game.routeClaims, game.stations, board.me.id, privateState.tickets).total;
  const best = Math.max(
    ...rivals.map((rival) => {
      const player = game.players.find((candidate) => candidate.id === rival.playerId)!;
      return player.score + player.ticketCount * tuning.rivalTicketValue;
    })
  );
  return mine - best;
}

/**
 * The rival to press, or null: one clearly ahead of every other player, the bot included, at a
 * table of three or more. A player's standing is their score, the tickets they look to be building
 * and the longest-route bonus if they hold the longest path.
 */
function pressedLeader(board: Board, rivals: RivalRead[], tuning: ExpertTuning): string | null {
  const { config, game, privateState } = board.context;
  if (tuning.leaderPressure <= 0 || game.players.length < 3 || rivals.length === 0) {
    return null;
  }
  const routeById = new Map(config.routes.map((route) => [route.id, route]));
  const longest = new Map(
    game.players.map((player) => [
      player.id,
      longestTrail(game.routeClaims.filter((claim) => claim.playerId === player.id).map((claim) => routeById.get(claim.routeId)!).filter(Boolean))
    ])
  );
  const top = Math.max(...longest.values());
  const longestBonus = (playerId: string) => (top > 0 && longest.get(playerId) === top ? config.settings.longestRouteBonus : 0);
  const standing = new Map<string, number>();
  standing.set(board.me.id, board.me.score + scoreTickets(config, game.routeClaims, game.stations, board.me.id, privateState.tickets).total + longestBonus(board.me.id));
  for (const rival of rivals) {
    const player = game.players.find((candidate) => candidate.id === rival.playerId)!;
    // The tickets it looks to be building, best guesses first, as many as it holds.
    const tickets = rival.likelyTickets.slice(0, player.ticketCount).reduce((total, entry) => total + entry.weight * entry.ticket.points, 0);
    standing.set(rival.playerId, player.score + tickets + longestBonus(rival.playerId));
  }
  const ranked = [...standing.entries()].sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));
  const [leader, next] = ranked;
  if (!leader || !next || leader[0] === board.me.id || leader[1] - next[1] < tuning.leaderMargin) {
    return null;
  }
  return leader[0];
}

/** Each rival's wants scaled by how much of a threat it is: the pressed leader's count for more. */
function weighThreats(rivals: RivalRead[], leaderId: string, tuning: ExpertTuning): RivalRead[] {
  return rivals.map((rival) => {
    const weight = rival.playerId === leaderId ? tuning.threatWeightLeader : tuning.threatWeightOthers;
    return { ...rival, routeDemand: new Map([...rival.routeDemand].map(([routeId, demand]) => [routeId, demand * weight])) };
  });
}

/** While another player leads, a claim that would start the final round only helps them finish. */
function dontHurryTheLeader(board: Board, leaderId: string | null, action: GameAction | null): GameAction | null {
  if (!leaderId || board.closing || action?.type !== "claim_route") {
    return action;
  }
  const route = board.context.config.routes.find((candidate) => candidate.id === action.routeId)!;
  return wouldEndOwnGame(board, route) ? null : action;
}

function maxDemand(rivals: RivalRead[], routeId: string): number {
  return Math.max(0, ...rivals.map((rival) => rival.routeDemand.get(routeId) ?? 0));
}

/**
 * The plan's claims, re-ordered so a route a rival is closing in on comes before one nobody else
 * wants. With no rival demand the order is the hard bot's.
 */
function contestedFirst(board: Board, plan: Plan, rivals: RivalRead[], tuning: ExpertTuning): Plan {
  if (tuning.contentionWeight <= 0) {
    return plan;
  }
  const { privateState } = board.context;
  const score = new Map<string, number>();
  for (const route of plan.claims) {
    const demand = maxDemand(rivals, route.id);
    const bonus = demand > 0 ? tuning.contentionWeight * demand * ticketDetour(board.context, board.me.id, privateState.tickets, route.id, DETOUR_CAP) : 0;
    score.set(route.id, (plan.claimWeight.get(route.id) ?? 0) + bonus);
  }
  // Array sort is stable, so equal scores keep the hard bot's order.
  const claims = [...plan.claims].sort((left, right) => score.get(right.id)! - score.get(left.id)!);
  return { ...plan, claims };
}

/** A route outside the plan taken only because losing it costs the rivals more than it costs the bot. */
function chooseBlock(board: Board, plan: Plan, rivals: RivalRead[], tuning: ExpertTuning): GameAction | null {
  if (tuning.blockMinGain <= 0) {
    return null;
  }
  const planned = new Set(plan.claims.map((route) => route.id));
  const { spare } = reserveCards(board, plan.claims);
  const spareBoard: Board = { ...board, counts: spare };
  let best: { action: GameAction; gain: number } | null = null;
  for (const route of board.openRoutes) {
    if (
      planned.has(route.id) ||
      route.length > tuning.blockMaxLength ||
      board.me.trainsLeft - route.length < plan.trains + 1 ||
      wouldEndOwnGame(board, route) ||
      maxDemand(rivals, route.id) === 0
    ) {
      continue;
    }
    const color = choosePaymentColor(spareBoard, route, [], route.length);
    if (!color) {
      continue;
    }
    const gain = rivals.reduce((total, rival) => {
      const demand = rival.routeDemand.get(route.id) ?? 0;
      if (demand === 0) {
        return total;
      }
      const tickets = rival.likelyTickets.map((entry) => entry.ticket);
      return total + demand * ticketDetour(board.context, rival.playerId, tickets, route.id, DETOUR_CAP);
    }, 0);
    if (gain >= tuning.blockMinGain && (!best || gain > best.gain)) {
      best = { action: { type: "claim_route", routeId: route.id, color }, gain };
    }
  }
  return best?.action ?? null;
}
