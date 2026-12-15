// The "expert" bot. It plays the hard bot's steps by its own numbers, and adds what the hard bot
// never looks at: its rivals. From what they have built and drawn in the open it works out which
// routes they need, claims its own contested routes before they are gone, and takes a rival's
// last link when that costs the rival far more than it costs the bot.
import type { GameAction } from "./types.js";
import { scoreTickets } from "./rules.js";
import { canDrawCard, type BotDecisionContext } from "./bot-shared.js";
import {
  chooseAnyClaim,
  chooseClosingAction,
  chooseDraw,
  choosePaymentColor,
  choosePlannedStep,
  chooseSpareClaim,
  chooseTicketDraw,
  chooseTickets,
  hardTuning,
  planTickets,
  readBoard,
  reserveCards,
  wouldEndOwnGame,
  type Board,
  type HardTuning,
  type Plan
} from "./bot-hard.js";
import { readRivals, ticketDetour, type RivalRead } from "./bot-opponents.js";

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
}

export const expertTuning: ExpertTuning = {
  ...hardTuning,
  contentionWeight: 1,
  blockMinGain: 6,
  blockMaxLength: 3,
  rivalTicketValue: 4,
  leadToRush: 15,
  rushLengthBonus: 1,
  trailToStall: 20
};

/** A detour longer than this many trains counts as this many: past it the ticket is lost either way. */
const DETOUR_CAP = 10;

export function chooseExpertAction(context: BotDecisionContext, tuning: ExpertTuning = expertTuning): GameAction | null {
  const board = readBoard(context, tuning);
  if (!board) {
    return null;
  }
  const { game, privateState } = context;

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
    const rivals = readRivals(context);
    const standing = lead(board, rivals, tuning);
    const rushing = tuning.rushLengthBonus > 0 && standing >= tuning.leadToRush;
    const stalling = standing <= -tuning.trailToStall;
    const pace: Board = rushing ? { ...board, spareBonus: (route) => tuning.rushLengthBonus * route.length } : board;
    const action =
      (board.closing ? chooseClosingAction(board) : null) ??
      choosePlannedStep(board, contestedFirst(board, plan, rivals, tuning)) ??
      chooseBlock(board, plan, rivals, tuning) ??
      (rushing ? null : chooseTicketDraw(stalling ? { ...board, rivalNearEnd: false } : board, plan)) ??
      chooseSpareClaim(pace, plan);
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
  return chooseDraw(board, plan);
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
