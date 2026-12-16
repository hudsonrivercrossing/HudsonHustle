import { describe, expect, it } from "vitest";
import { getCurrentPlayer } from "@hudson-hustle/game-core";
import { hudsonHustleCurrentConfigId } from "@hudson-hustle/game-data";
import { answerBotTurnRequest, playBotTurnsInBackground, type BotTurnWorker } from "./botTurns";
import { actInSession, isBotTurn, playBotTurns, startSession, type LocalSession } from "./localSession";

function tableWithBot(botDifficulty: LocalSession["botDifficulty"] = "expert"): LocalSession {
  const session = startSession({
    playerNames: ["Ada", "Bot 1"],
    botSeatIds: ["seat-2"],
    botDifficulty,
    configId: hudsonHustleCurrentConfigId,
    turnTimeLimitSeconds: 0
  });
  const keep = getCurrentPlayer(session.game).pendingTickets.slice(0, 2).map((ticket) => ticket.id);
  return actInSession(session, { type: "select_initial_tickets", keptTicketIds: keep });
}

/** A stand-in for the browser's worker: it answers each message on a later tick, as a real one would. */
function fakeWorker(): BotTurnWorker & { posted: number } {
  const worker = {
    posted: 0,
    onmessage: null as BotTurnWorker["onmessage"],
    postMessage(message: Parameters<BotTurnWorker["postMessage"]>[0]) {
      worker.posted += 1;
      setTimeout(() => worker.onmessage?.({ data: answerBotTurnRequest(message) }), 0);
    }
  };
  return worker;
}

describe("bot turns played off the page", () => {
  it("come back exactly as the same turns played on the page", async () => {
    const session = tableWithBot();
    expect(isBotTurn(session)).toBe(true);
    const worker = fakeWorker();
    const background = await playBotTurnsInBackground(session, () => worker);
    expect(worker.posted).toBe(1);
    expect(background).toEqual(playBotTurns(session));
  });

  it("are played on the page, with no worker, for bots that answer at once", async () => {
    const session = tableWithBot("hard");
    const worker = fakeWorker();
    expect(await playBotTurnsInBackground(session, () => worker)).toEqual(playBotTurns(session));
    expect(worker.posted).toBe(0);
  });

  it("fall back to the page when the worker fails, and never wait on that worker again", async () => {
    const session = tableWithBot();
    const failing: BotTurnWorker & { posted: number } = {
      posted: 0,
      onmessage: null,
      onerror: null,
      postMessage() {
        failing.posted += 1;
        setTimeout(() => failing.onerror?.(new Event("error")), 0);
      }
    };
    expect(await playBotTurnsInBackground(session, () => failing)).toEqual(playBotTurns(session));
    expect(await playBotTurnsInBackground(session, () => failing)).toEqual(playBotTurns(session));
    expect(failing.posted).toBe(1);
  });

  it("are played on the page where the browser has no workers", async () => {
    const session = tableWithBot();
    expect(await playBotTurnsInBackground(session, () => null)).toEqual(playBotTurns(session));
  });

  it("report a bot that cannot move as a failure", async () => {
    const session = tableWithBot();
    const broken = { ...session, game: { ...session.game, players: [] } };
    await expect(playBotTurnsInBackground(broken, () => fakeWorker())).rejects.toThrow();
  });
});
