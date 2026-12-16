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
});
