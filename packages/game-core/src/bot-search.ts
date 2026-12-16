// Look-ahead for the expert bot. It deals out several hidden worlds that agree with everything its
// seat has seen (rivals' hands and tickets, the deck's order), plays each candidate move out to the
// end of the game in every world with a fast bot for all seats, and keeps the move whose final
// margin is best on average. The worlds are drawn from a seed taken from the position itself, so
// the same position always gives the same move, and nothing hidden is ever read.
import type { GameAction, GameState, PlayerState, TicketDef, TrainCard, TrainCardFace } from "./types.js";
import type { BotDecisionContext, BotTier } from "./bot-shared.js";
import type { RivalRead } from "./bot-opponents.js";
import { nextRandomInt, toRngState, type RngState } from "./random.js";
import { trainDeckCounts } from "./rules.js";
import { combinations } from "./bot-shared.js";

export interface SearchSettings {
  /** Fewest hidden worlds each candidate is played out in, whatever the budget. */
  minWorlds: number;
  /** Most hidden worlds each candidate is played out in. */
  maxWorlds: number;
  /**
   * Simulated actions one decision may spend, across every world and candidate. It stands in for
   * thinking time: counted, not timed, so the same position always gets the same amount of thought.
   * Worlds keep being dealt while the next one is expected to fit.
   */
  stepBudget: number;
  /** The bot that plays every seat during a play-out. */
  playoutTier: BotTier;
  /** A play-out stops after this many actions and is scored where it stands. */
  maxPlayoutActions: number;
  /**
   * How sure look-ahead must be before it overrules the first candidate (the heuristic's move):
   * another move must beat it, world by world, by this many standard errors.
   */
  confidence: number;
}

/** Plays one action for whoever is active; supplied by the caller so this file needs no reducer import cycle. */
export type PlayoutStep = (state: GameState, tier: BotTier) => GameState;
/** Final scoring of a state at game over, or a running estimate before it. */
export type Scorer = (state: GameState) => number[];

interface Rng {
  state: RngState;
}

function randomInt(rng: Rng, bound: number): number {
  const result = nextRandomInt(rng.state, bound);
  rng.state = result.nextState;
  return result.value;
}

function shuffle<T>(rng: Rng, items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = randomInt(rng, index + 1);
    [copy[index], copy[other]] = [copy[other]!, copy[index]!];
  }
  return copy;
}

/** A seed from everything the seat can see, so the same position always deals the same worlds. */
export function positionSeed(context: BotDecisionContext): number {
  const { game, privateState } = context;
  const text = [
    game.logSequence,
    game.activePlayerIndex,
    game.turn.stage,
    game.turn.drawsTaken,
    game.routeClaims.map((claim) => claim.routeId).join(","),
    game.market.map((card) => card.color).join(","),
    privateState.hand.map((card) => card.id).join(","),
    privateState.tickets.map((ticket) => ticket.id).join(","),
    privateState.pendingTickets.map((ticket) => ticket.id).join(",")
  ].join("|");
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/**
 * One full game state that agrees with the seat's view: rivals hold the cards they were seen to
 * take plus random unseen ones, and tickets drawn toward what their routes suggest.
 */
export function dealWorld(context: BotDecisionContext, rivals: RivalRead[], rng: Rng): GameState {
  const { config, game, privateState } = context;
  let cardId = 0;
  const card = (color: TrainCardFace): TrainCard => ({ id: `world-${cardId++}`, color });

  // The unseen pile: the whole deck less my hand, the market and what rivals were seen to hold.
  const pool: TrainCardFace[] = [];
  const unseen = trainDeckCounts();
  const remove = (face: TrainCardFace, count: number) => unseen.set(face, Math.max(0, (unseen.get(face) ?? 0) - count));
  privateState.hand.forEach((held) => remove(held.color, 1));
  game.market.forEach((shown) => remove(shown.color, 1));
  rivals.forEach((rival) => rival.knownCards.forEach((count, face) => remove(face, count)));
  unseen.forEach((count, face) => {
    for (let index = 0; index < count; index += 1) pool.push(face);
  });
  const shuffled = shuffle(rng, pool);

  const mine = new Set([...privateState.tickets, ...privateState.pendingTickets].map((ticket) => ticket.id));
  let ticketPool = config.tickets.filter((ticket) => !mine.has(ticket.id));

  const players: PlayerState[] = game.players.map((player) => {
    const base = { id: player.id, name: player.name, color: player.color, score: player.score, trainsLeft: player.trainsLeft, stationsLeft: player.stationsLeft };
    if (player.id === privateState.playerId) {
      return { ...base, hand: [...privateState.hand], tickets: [...privateState.tickets], pendingTickets: [...privateState.pendingTickets] };
    }
    const rival = rivals.find((entry) => entry.playerId === player.id);
    const hand: TrainCard[] = [];
    rival?.knownCards.forEach((count, face) => {
      for (let index = 0; index < count && hand.length < player.handCount; index += 1) hand.push(card(face));
    });
    while (hand.length < player.handCount && shuffled.length > 0) hand.push(card(shuffled.pop()!));

    // Tickets: likely ones weigh more, every other one keeps a small chance.
    const weight = new Map(rival?.likelyTickets.map((entry) => [entry.ticket.id, entry.weight]) ?? []);
    const tickets: TicketDef[] = [];
    for (let count = 0; count < player.ticketCount && ticketPool.length > 0; count += 1) {
      const weights = ticketPool.map((ticket) => 0.15 + (weight.get(ticket.id) ?? 0));
      const total = weights.reduce((sum, value) => sum + value, 0);
      let pick = (randomInt(rng, 1_000_000) / 1_000_000) * total;
      let index = 0;
      while (index < weights.length - 1 && pick >= weights[index]!) {
        pick -= weights[index]!;
        index += 1;
      }
      tickets.push(ticketPool[index]!);
      ticketPool = ticketPool.filter((_, position) => position !== index);
    }
    // At the opening every seat still chooses from the tickets it was dealt: one long, the rest regular.
    const pendingTickets: TicketDef[] = [];
    for (let count = 0; count < player.pendingTicketCount && ticketPool.length > 0; count += 1) {
      const wantLong = count === 0 && game.phase === "initialTickets";
      const from = ticketPool.filter((ticket) => ticket.bucket === (wantLong ? "long" : "regular"));
      const choices = from.length > 0 ? from : ticketPool;
      const pick = choices[randomInt(rng, choices.length)]!;
      pendingTickets.push(pick);
      ticketPool = ticketPool.filter((ticket) => ticket.id !== pick.id);
    }
    return { ...base, hand, tickets, pendingTickets };
  });

  const leftover = shuffle(rng, ticketPool);
  const regular = leftover.filter((ticket) => ticket.bucket === "regular").slice(0, game.regularTicketsCount);
  const long = leftover.filter((ticket) => ticket.bucket === "long").slice(0, game.longTicketsCount);
  const discardPile = shuffled.splice(0, Math.min(game.discardCount, shuffled.length)).map(card);
  const trainDeck = shuffled.map(card);

  return {
    version: 1,
    mapId: game.mapId,
    players,
    activePlayerIndex: game.activePlayerIndex,
    phase: game.phase,
    routeClaims: game.routeClaims.map((claim) => ({ ...claim, cardsSpent: [...claim.cardsSpent] })),
    stations: game.stations.map((station) => ({ ...station })),
    trainDeck,
    discardPile,
    market: game.market.map((shown) => ({ ...shown })),
    regularTickets: regular,
    longTickets: long,
    discardedTickets: [],
    turn: { ...game.turn, latestTunnelReveal: [...game.turn.latestTunnelReveal] },
    rngState: [randomInt(rng, 0x7fffffff), randomInt(rng, 0x7fffffff), randomInt(rng, 0x7fffffff), randomInt(rng, 0x7fffffff)],
    finalRoundRemaining: game.finalRoundRemaining,
    finalRoundTriggeredBy: game.finalRoundTriggeredBy,
    log: [],
    logSequence: game.logSequence,
    events: [],
    moves: []
  };
}

/**
 * The candidate whose play-outs end with the best average margin over the strongest rival.
 * Candidates that a world rejects as illegal score as badly as possible there.
 */
/** How much `candidate` beats `baseline` world by world, over the worlds both were played in. */
function pairedGain(candidate: number[], baseline: number[]): { mean: number; standardError: number } {
  const gains = candidate.map((margin, world) => margin - baseline[world]!);
  const mean = gains.reduce((sum, gain) => sum + gain, 0) / gains.length;
  const variance = gains.reduce((sum, gain) => sum + (gain - mean) ** 2, 0) / Math.max(1, gains.length - 1);
  return { mean, standardError: Math.sqrt(variance / gains.length) };
}

/** What one decision cost: worlds dealt and simulated actions spent. */
export interface SearchReport {
  worlds: number;
  steps: number;
}

/** A paired comparison needs a spread, and one world has none. */
const MIN_COMPARABLE_WORLDS = 2;

export function chooseBySearch(
  context: BotDecisionContext,
  rivals: RivalRead[],
  candidates: GameAction[],
  settings: SearchSettings,
  apply: (state: GameState, playerId: string, action: GameAction) => GameState,
  step: PlayoutStep,
  finalScores: Scorer,
  report?: SearchReport
): GameAction {
  if (candidates.length <= 1) {
    return candidates[0]!;
  }
  const me = context.privateState.playerId!;
  const myIndex = context.game.players.findIndex((player) => player.id === me);
  const rng: Rng = { state: toRngState(positionSeed(context)) };
  const margins: number[][] = candidates.map(() => []);
  // Candidates still being played out. The first (the heuristic's move) always is: every other is
  // judged against it, and one that is clearly worse after the minimum worlds is dropped, so the
  // budget goes to the moves that are still close.
  const active = candidates.map(() => true);
  let steps = 0;
  let lastWorldSteps = 0;
  let worlds = 0;
  while (worlds < settings.maxWorlds) {
    // Another world only while one more, at the cost of the last, still fits the budget. The
    // budget outranks the minimum, so a move keeps to its time at any table; a move cut short
    // before the minimum keeps the heuristic's choice (below).
    if (worlds >= Math.min(settings.minWorlds, MIN_COMPARABLE_WORLDS) && steps + lastWorldSteps > settings.stepBudget) {
      break;
    }
    if (worlds >= settings.minWorlds && active.every((isActive, index) => index === 0 || !isActive)) {
      break;
    }
    const world = dealWorld(context, rivals, rng);
    worlds += 1;
    const stepsBefore = steps;
    candidates.forEach((action, index) => {
      if (!active[index]) {
        return;
      }
      let state: GameState;
      steps += 1;
      try {
        state = apply(world, me, action);
      } catch {
        margins[index]!.push(-1000);
        return;
      }
      for (let count = 0; state.phase !== "gameOver" && count < settings.maxPlayoutActions; count += 1) {
        state = step(state, settings.playoutTier);
        steps += 1;
      }
      const scores = finalScores(state);
      const best = Math.max(...scores.filter((_, seat) => seat !== myIndex));
      margins[index]!.push(scores[myIndex]! - best);
    });
    lastWorldSteps = steps - stepsBefore;
    if (worlds >= settings.minWorlds) {
      for (let index = 1; index < candidates.length; index += 1) {
        const { mean, standardError } = pairedGain(margins[index]!, margins[0]!);
        if (active[index] && mean + settings.confidence * standardError < 0) {
          active[index] = false;
        }
      }
    }
  }
  if (report) {
    report.worlds = worlds;
    report.steps = steps;
  }

  // Fewer worlds than the minimum, because the budget ran out first, are too few to trust a gain:
  // with two or three the spread is a guess, and noise would overrule the heuristic.
  if (worlds < settings.minWorlds) {
    return candidates[0]!;
  }

  // Each candidate against the first, world by world: the same deal makes the comparison fair.
  let bestIndex = 0;
  let bestGain = 0;
  for (let index = 1; index < candidates.length; index += 1) {
    const { mean, standardError } = pairedGain(margins[index]!, margins[0]!);
    if (mean > settings.confidence * standardError && mean > bestGain) {
      bestIndex = index;
      bestGain = mean;
    }
  }
  return candidates[bestIndex]!;
}

/** Every way to keep `minimum` or more of `offered`, smallest sets first. */
export function ticketKeepOptions(offered: TicketDef[], minimum: number): string[][] {
  const options: string[][] = [];
  for (let size = Math.min(minimum, offered.length); size <= offered.length; size += 1) {
    for (const kept of combinations(offered, size)) {
      options.push(kept.map((ticket) => ticket.id).sort());
    }
  }
  return options;
}
