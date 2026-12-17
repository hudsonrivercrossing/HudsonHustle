// What a worker needs to play bot turns: the rules and nothing else, so its download stays small.
import { getCurrentPlayer, runBotTurns, type BotTier, type GameState, type MapConfig } from "@hudson-hustle/game-core";

/** Everything the bots need to play their turns, and nothing that cannot be sent to a worker. */
export interface BotTurnInput {
  game: GameState;
  config: MapConfig;
  botPlayerIds: string[];
  difficulty: BotTier;
}

export interface BotTurnRequest extends BotTurnInput {
  id: number;
}

export type BotTurnAnswer = { id: number; game: GameState } | { id: number; error: string };

/**
 * Plays the turn of the bot that is to move, and stops when the turn passes on. The next bot is asked
 * separately, so the table shows each bot's move before the next one starts to think.
 */
export function runBotTurnInput(input: BotTurnInput): GameState {
  const mover = getCurrentPlayer(input.game).id;
  const isMover = (playerId: string) => playerId === mover && input.botPlayerIds.includes(playerId);
  return runBotTurns(input.game, input.config, isMover, undefined, () => input.difficulty).state;
}

/** What the worker does with one request. */
export function answerBotTurnRequest(request: BotTurnRequest): BotTurnAnswer {
  try {
    return { id: request.id, game: runBotTurnInput(request) };
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) };
  }
}
