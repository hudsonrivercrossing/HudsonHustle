import { afterAll, describe, expect, it } from "vitest";
import { chooseBotAction, getCurrentPlayer, reduceGame, startGame, toPrivateState, toPublicGameState, type BotDecisionContext } from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { ThreadBotThinker } from "../src/bot-thinker.js";

const config = getHudsonHustleMapByConfigId("v0.5-river-crossings");
const thinker = new ThreadBotThinker();
afterAll(() => thinker.close());

function contextAfterOpening(seed: number): BotDecisionContext {
  let game = startGame(config, { playerNames: ["A", "B"], seed });
  while (game.phase === "initialTickets") {
    const player = getCurrentPlayer(game);
    game = reduceGame(game, { type: "select_initial_tickets", keptTicketIds: player.pendingTickets.slice(0, 2).map((ticket) => ticket.id) }, config);
  }
  const player = getCurrentPlayer(game);
  return { config, game: toPublicGameState(game), privateState: toPrivateState(game, player.id, "seat-1")!, difficulty: "hard" };
}

describe("a bot thinking on its own thread", () => {
  it("chooses the move it would choose in place", async () => {
    for (const seed of [1, 2, 3]) {
      const context = contextAfterOpening(seed);
      expect(await thinker.choose(context)).toEqual(chooseBotAction(context));
    }
  });

  it("answers several questions asked at once, each with its own move", async () => {
    const contexts = [4, 5, 6].map(contextAfterOpening);
    const answers = await Promise.all(contexts.map((context) => thinker.choose(context)));
    expect(answers).toEqual(contexts.map((context) => chooseBotAction(context)));
  });

  it("reports a question it cannot answer as a failure, and keeps answering after", async () => {
    const context = contextAfterOpening(7);
    await expect(thinker.choose({ ...context, game: { ...context.game, phase: "gameOver" } })).rejects.toThrow();
    expect(await thinker.choose(context)).toEqual(chooseBotAction(context));
  });

  it("thinks for several rooms at once, each on a thread of its own", async () => {
    const pool = new ThreadBotThinker({ threads: 2 });
    try {
      const contexts = [8, 9].map(contextAfterOpening);
      const answers = await Promise.all(contexts.map((context) => pool.choose(context)));
      expect(answers).toEqual(contexts.map((context) => chooseBotAction(context)));
      expect(pool.runningThreads).toBe(2);
    } finally {
      pool.close();
    }
  });

  it("thinks on at most two threads unless told otherwise, however many rooms ask at once", async () => {
    const pool = new ThreadBotThinker();
    try {
      const contexts = [11, 12, 13].map(contextAfterOpening);
      const answers = await Promise.all(contexts.map((context) => pool.choose(context)));
      expect(answers).toEqual(contexts.map((context) => chooseBotAction(context)));
      expect(pool.runningThreads).toBe(2);
    } finally {
      pool.close();
    }
  });

  it("closes a thread left idle, and starts a fresh one for the next question", async () => {
    const pool = new ThreadBotThinker({ threads: 1, idleMs: 50 });
    try {
      const context = contextAfterOpening(14);
      expect(await pool.choose(context)).toEqual(chooseBotAction(context));
      expect(pool.runningThreads).toBe(1);
      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(pool.runningThreads).toBe(0);
      expect(await pool.choose(context)).toEqual(chooseBotAction(context));
    } finally {
      pool.close();
    }
  });

  it("stops a thread that takes too long, and answers the next question on a fresh one", async () => {
    const impatient = new ThreadBotThinker({ threads: 1, timeoutMs: 1 });
    try {
      const context = contextAfterOpening(10);
      await expect(impatient.choose(context)).rejects.toThrow(/too long/);
      expect(impatient.runningThreads).toBe(0);
      impatient.timeoutMs = 60_000;
      expect(await impatient.choose(context)).toEqual(chooseBotAction(context));
    } finally {
      impatient.close();
    }
  });
});
