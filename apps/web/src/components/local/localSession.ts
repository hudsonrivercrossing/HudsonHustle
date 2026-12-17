import {
  timeoutAction,
  gameFitsMap,
  getCurrentPlayer,
  reduceGame,
  restoreGameState,
  startGame,
  type BotDifficulty,
  type GameAction,
  type GameEvent,
  type GameState
} from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { storageGet, storageRemove, storageSet } from "../shared/safeStorage";
import { botPlayerIdsFromSavedGame, botPlayerIdsFromSeatIds, configIdForSavedMap, LOCAL_SAVE_KEY, type LocalStartSetup, type VisibilityMode } from "./localGame.utils";
import { readLocalSaveMeta, saveLocalSaveMeta } from "./localSetupStorage";
import { runBotTurnInput, type BotTurnInput } from "./botTurnRunner";

/**
 * One pass-and-play game and everything that goes with it: which map, which seats are bots, the turn
 * timer, and whether the screen is showing a hand or waiting for the next player to take the laptop.
 * Every change returns a new session; nothing here touches React.
 */
export interface LocalSession {
  game: GameState;
  configId: string;
  botPlayerIds: string[];
  botDifficulty: BotDifficulty;
  turnTimeLimitSeconds: number;
  /** "handoff" covers private cards until the next player says they are ready. */
  visibility: VisibilityMode;
  /** What the last player did, shown to the next one at the handover. */
  previousTurn: PreviousTurn | null;
}

/**
 * The turn before this one, kept as what happened and not as a sentence: the screen says it in the
 * reader's language. A person's turn is the move that ended it; a bot's is only that it played.
 */
export type PreviousTurn = { kind: "move"; move: GameEvent } | { kind: "botPlayed"; playerId: string };

/**
 * The move that ended the turn now waiting to be passed on, or null when no turn is. The rules
 * record every move as an event, and the one that ends a turn is the last the active player made.
 */
export function turnEndingMove(game: GameState): GameEvent | null {
  if (game.turn.stage !== "awaitingHandoff") {
    return null;
  }
  const playerId = getCurrentPlayer(game).id;
  for (let index = game.events.length - 1; index >= 0; index -= 1) {
    const event = game.events[index];
    if (event.type === "turn_started") {
      return null;
    }
    if (event.type === "card_drawn" || event.type === "route_claimed" || event.type === "tunnel_failed" || event.type === "station_built" || event.type === "tickets_kept") {
      return event.playerId === playerId ? event : null;
    }
  }
  return null;
}

function mapFor(session: Pick<LocalSession, "configId">) {
  return getHudsonHustleMapByConfigId(session.configId);
}

/** The one person at a table where every other seat is a bot, or null when two or more people share the screen. */
export function soloPlayerId(session: Pick<LocalSession, "game" | "botPlayerIds">): string | null {
  const people = session.game.players.filter((player) => !session.botPlayerIds.includes(player.id));
  return people.length === 1 ? people[0].id : null;
}

/**
 * A screen showing a finished game hides nothing, and neither does a table with one person at it:
 * there is nobody to hide the hand from. Otherwise a change of player needs a handover.
 */
function visibilityAfter(session: Pick<LocalSession, "game" | "botPlayerIds">, game: GameState): VisibilityMode {
  return game.phase === "gameOver" || soloPlayerId(session) !== null ? "visible" : "handoff";
}

export function isBotTurn(session: LocalSession): boolean {
  return session.game.phase !== "gameOver" && session.botPlayerIds.includes(getCurrentPlayer(session.game).id);
}

/** A seed from the browser's own randomness, so a shuffle cannot be guessed from the time a game began. */
function freshShuffleSeed(): number[] {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)));
}

export function startSession(setup: LocalStartSetup): LocalSession {
  return {
    game: startGame(getHudsonHustleMapByConfigId(setup.configId), { playerNames: setup.playerNames, seed: freshShuffleSeed() }),
    configId: setup.configId,
    botPlayerIds: botPlayerIdsFromSeatIds(setup.botSeatIds),
    botDifficulty: setup.botDifficulty,
    turnTimeLimitSeconds: setup.turnTimeLimitSeconds,
    visibility: "visible",
    previousTurn: null
  };
}

/** A new game for the same table: same players, bots, map and timer. */
export function rematchSession(session: LocalSession): LocalSession {
  return {
    ...session,
    game: startGame(mapFor(session), { playerNames: session.game.players.map((player) => player.name), seed: freshShuffleSeed() }),
    visibility: "visible",
    previousTurn: null
  };
}

/** Applies a player's action. Throws, as the rules do, when the action is not allowed. */
export function actInSession(session: LocalSession, action: GameAction): LocalSession {
  const game = reduceGame(session.game, action, mapFor(session));
  if (game.phase === "gameOver") {
    return { ...session, game, visibility: "visible" };
  }
  // Choosing starting tickets passes straight to the next player, whose tickets are now on screen.
  // After any other action the same player stays in front of the screen and ends the turn themselves.
  if (action.type === "select_initial_tickets") {
    return { ...session, game, visibility: visibilityAfter(session, game), previousTurn: null };
  }
  return { ...session, game };
}

/** Ends the finished turn and covers private cards for the handover. */
export function passLaptop(session: LocalSession): LocalSession {
  const game = reduceGame(session.game, { type: "advance_turn" }, mapFor(session));
  const move = turnEndingMove(session.game);
  return { ...session, game, visibility: visibilityAfter(session, game), previousTurn: move ? { kind: "move", move } : null };
}

/**
 * The clock ran out on a person's turn. It is played the way an absent player's is online: the
 * fewest, cheapest tickets are kept or cards are drawn blind, and the turn passes on.
 */
export function timeOutTurn(session: LocalSession): LocalSession {
  let next = session;
  const playerId = getCurrentPlayer(session.game).id;
  for (let step = 0; step < 4; step += 1) {
    const stillTheirs = next.game.phase !== "gameOver" && getCurrentPlayer(next.game).id === playerId;
    const action = stillTheirs ? timeoutAction(next.game) : null;
    if (!action) {
      return next;
    }
    next = action.type === "advance_turn" ? passLaptop(next) : actInSession(next, action);
  }
  return next;
}

export function botTurnInput(session: LocalSession): BotTurnInput {
  return { game: session.game, config: mapFor(session), botPlayerIds: session.botPlayerIds, difficulty: session.botDifficulty };
}

/** The session once the bots have played their way to `game`. */
export function finishBotTurns(session: LocalSession, game: GameState): LocalSession {
  return { ...session, game, visibility: visibilityAfter(session, game), previousTurn: { kind: "botPlayed", playerId: getCurrentPlayer(session.game).id } };
}

/** Plays the turn of the bot that is to move, here and now. */
export function playBotTurns(session: LocalSession): LocalSession {
  return finishBotTurns(session, runBotTurnInput(botTurnInput(session)));
}

export function showHand(session: LocalSession): LocalSession {
  return { ...session, visibility: "visible" };
}

// ---------------------------------------------------------------------------------------------
// Saving. The game and its settings are two records for historical reasons; they are always
// written and cleared together here, so they cannot drift apart.

export function saveSession(session: LocalSession): void {
  storageSet(LOCAL_SAVE_KEY, JSON.stringify(session.game));
  saveLocalSaveMeta({
    configId: session.configId,
    botPlayerIds: session.botPlayerIds,
    botDifficulty: session.botDifficulty,
    turnTimeLimitSeconds: session.turnTimeLimitSeconds
  });
}

export function clearSavedSession(): void {
  storageRemove(LOCAL_SAVE_KEY);
  saveLocalSaveMeta(null);
}

/**
 * The saved game, ready to continue, or null. A save this build cannot continue (another save
 * version, a broken record, a map it no longer has) is thrown away so it cannot fail again.
 */
export function readSavedSession(): LocalSession | null {
  const raw = storageGet(LOCAL_SAVE_KEY);
  if (!raw) {
    return null;
  }
  const session = sessionFromStored(raw);
  if (!session) {
    clearSavedSession();
  }
  return session;
}

function sessionFromStored(raw: string): LocalSession | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const game = restoreGameState(parsed);
  if (!game) {
    return null;
  }
  // Saves made before the settings record existed fall back to guessing from the map and the names.
  const meta = readLocalSaveMeta();
  const configId = meta?.configId ?? configIdForSavedMap(game.mapId);
  if (!mapExists(configId) || !gameFitsMap(game, getHudsonHustleMapByConfigId(configId))) {
    return null;
  }
  const botPlayerIds = meta?.botPlayerIds ?? botPlayerIdsFromSavedGame(game);
  return {
    game,
    configId,
    botPlayerIds,
    botDifficulty: meta?.botDifficulty ?? "standard",
    turnTimeLimitSeconds: meta?.turnTimeLimitSeconds ?? 0,
    // Whoever reopens the laptop may not be the player whose hand was last on screen.
    visibility: visibilityAfter({ game, botPlayerIds }, game),
    previousTurn: null
  };
}

function mapExists(configId: string): boolean {
  try {
    getHudsonHustleMapByConfigId(configId);
    return true;
  } catch {
    return false;
  }
}
