// A worker thread that chooses bot moves, so a bot that thinks for a second never holds up the
// server's other rooms. See bot-thinker.ts.
import { parentPort } from "node:worker_threads";
import { chooseBotAction, type BotDecisionContext } from "@hudson-hustle/game-core";

parentPort?.on("message", ({ id, context }: { id: number; context: BotDecisionContext }) => {
  try {
    parentPort!.postMessage({ id, action: chooseBotAction(context) });
  } catch (error) {
    parentPort!.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
});
