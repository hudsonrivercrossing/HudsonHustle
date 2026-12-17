import { reduceGame, startGame } from "../src/game";
import { chooseBotActionForActivePlayer, toPrivateState, toPublicGameState } from "../src/projection";
import { getCurrentPlayer } from "../src/game";
import { chooseExpertAction, expertTuning, type BotTier } from "../src/bot-policy";
import type { GameAction, GameState, MapConfig, RouteDef, TicketDef, TrainCard } from "../src/types";
import { hudsonHustleMap } from "../../game-data/src";

// Helpers the bot tests share: whole games, hand-built scenarios and the cards and tickets they hold.

/** Expert without look-ahead: the same choices up to the search, fast enough to play many whole games. */
export const quickExpertTuning = { ...expertTuning, searchWorlds: 0 };

/**
 * The active player's bot action. Whole-game tests play expert without look-ahead, which would
 * take minutes a game; the look-ahead has its own tests in bot-expert.test.ts.
 */
export function botAction(state: GameState, config: MapConfig, difficulty: BotTier): GameAction {
  if (difficulty !== "expert") {
    return chooseBotActionForActivePlayer(state, config, difficulty);
  }
  const player = getCurrentPlayer(state);
  const privateState = toPrivateState(state, player.id, `seat-${state.activePlayerIndex + 1}`)!;
  return chooseExpertAction({ config, game: toPublicGameState(state), privateState, difficulty }, quickExpertTuning)!;
}

/** One bot action for the active player, with the hand-off that ends a turn. */
export function step(state: GameState, config: MapConfig, difficulty: BotTier): { state: GameState; action: GameAction } {
  const action = botAction(state, config, difficulty);
  let next = reduceGame(state, action, config);
  if (next.turn.stage === "awaitingHandoff") {
    next = reduceGame(next, { type: "advance_turn" }, config);
  }
  return { state: next, action };
}

/** Plays a whole game. `reduceGame` throws on an illegal action, so finishing means every action was legal. */
export function playToEnd(config: MapConfig, tiers: BotTier[], seed: number, onStep?: (before: GameState, action: GameAction) => void): GameState {
  let state = startGame(config, { playerNames: tiers.map((tier, index) => `${tier} ${index + 1}`), seed });
  const tierOf = (playerId: string) => tiers[Number(playerId.split("-")[1]) - 1]!;
  for (let actions = 0; state.phase !== "gameOver"; actions += 1) {
    if (actions > 4000) {
      throw new Error("The game did not end.");
    }
    const next = step(state, config, tierOf(state.players[state.activePlayerIndex].id));
    onStep?.(state, next.action);
    state = next.state;
  }
  return state;
}

/** A game in the main phase where player 1 holds exactly `tickets` and `hand`. Two players unless told otherwise. */
export function scenario(tickets: TicketDef[], hand: TrainCard[], playerCount = 2): GameState {
  let state = startGame(hudsonHustleMap, { playerNames: ["A", "B", "C", "D"].slice(0, playerCount), seed: 7 });
  while (state.phase === "initialTickets") {
    const player = state.players[state.activePlayerIndex];
    state = reduceGame(
      state,
      { type: "select_initial_tickets", keptTicketIds: player.pendingTickets.slice(0, 2).map((ticket) => ticket.id) },
      hudsonHustleMap
    );
  }
  state.players[0].tickets = tickets;
  state.players[0].hand = hand;
  return state;
}

export function claimFor(state: GameState, playerIndex: number, route: RouteDef): void {
  state.routeClaims.push({ routeId: route.id, playerId: state.players[playerIndex].id, colorUsed: "ivory", cardsSpent: [], tunnelExtraCost: 0 });
}

export function cards(color: TrainCard["color"], count: number): TrainCard[] {
  return Array.from({ length: count }, (_, index) => ({ id: `test-${color}-${index}`, color }));
}

export function ticket(from: string, to: string, points: number): TicketDef {
  return { id: `test-${from}-${to}`, from, to, points, bucket: "regular" };
}

/**
 * `wanted` is the only sensible way to join its two cities, so a ticket between them asks for exactly
 * that route; `other` is a route of another color that the same cards could never pay for.
 */
export function wantedAndOtherRoute(config: MapConfig): { wanted: RouteDef; other: RouteDef } {
  const plain = (route: RouteDef) => route.type === "normal" && route.color !== "gray" && !route.locomotiveCost && !route.twinGroup;
  const wanted = config.routes.find((route) => plain(route) && route.length === 3)!;
  const other = config.routes.find(
    (route) => plain(route) && route.color !== wanted.color && route.length <= 2 && ![route.from, route.to].some((city) => city === wanted.from || city === wanted.to)
  )!;
  return { wanted, other };
}

export function finalScoring(state: GameState): GameState {
  return reduceGame({ ...state, finalRoundRemaining: 0, turn: { ...state.turn, stage: "awaitingHandoff" } }, { type: "advance_turn" }, hudsonHustleMap);
}
