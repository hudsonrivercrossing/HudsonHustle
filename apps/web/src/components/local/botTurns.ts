// Bot turns played on a worker, so a bot that thinks for a second never freezes the page.
import { botThinksAhead, type GameState } from "@hudson-hustle/game-core";
import { botTurnInput, finishBotTurns, playBotTurns, type LocalSession } from "./localSession";
import type { BotTurnAnswer, BotTurnRequest } from "./botTurnRunner";

export { answerBotTurnRequest } from "./botTurnRunner";

/** The part of a browser worker this file uses, so a test can stand in for one. */
export interface BotTurnWorker {
  postMessage(message: BotTurnRequest): void;
  onmessage: ((event: { data: BotTurnAnswer }) => void) | null;
  onerror?: ((event: unknown) => void) | null;
}

interface Waiting {
  resolve: (game: GameState) => void;
  reject: (error: Error) => void;
}

const waitingByWorker = new WeakMap<BotTurnWorker, Map<number, Waiting>>();
/** Workers that failed. Nothing is sent to one again: it would never answer. */
const stoppedWorkers = new WeakSet<BotTurnWorker>();
let nextRequestId = 1;

function waitingFor(worker: BotTurnWorker): Map<number, Waiting> {
  let waiting = waitingByWorker.get(worker);
  if (!waiting) {
    const created = new Map<number, Waiting>();
    waiting = created;
    waitingByWorker.set(worker, created);
    worker.onmessage = ({ data }) => {
      const entry = created.get(data.id);
      created.delete(data.id);
      if ("error" in data) {
        entry?.reject(new Error(data.error));
      } else {
        entry?.resolve(data.game);
      }
    };
    worker.onerror = () => {
      stoppedWorkers.add(worker);
      created.forEach((entry) => entry.reject(new Error("The bot worker stopped.")));
      created.clear();
    };
  }
  return waiting;
}

let sharedWorker: BotTurnWorker | null | undefined;

/** The page's one bot worker, started on first use; null where the browser has none. */
function browserWorker(): BotTurnWorker | null {
  if (sharedWorker === undefined) {
    try {
      sharedWorker =
        typeof Worker === "undefined" ? null : (new Worker(new URL("./botTurnWorker.ts", import.meta.url), { type: "module" }) as unknown as BotTurnWorker);
    } catch {
      sharedWorker = null;
    }
  }
  return sharedWorker;
}

function playHere(session: LocalSession): Promise<LocalSession> {
  try {
    return Promise.resolve(playBotTurns(session));
  } catch (error) {
    return Promise.reject(error);
  }
}

/**
 * Plays the turn of the bot that is to move and resolves with the session that follows; the page asks again for the next bot. Bots that think
 * ahead play on a worker; the others answer at once and play here. Without a working worker,
 * every bot plays here.
 */
export function playBotTurnsInBackground(session: LocalSession, startWorker: () => BotTurnWorker | null = browserWorker): Promise<LocalSession> {
  if (!botThinksAhead(session.botDifficulty)) {
    return playHere(session);
  }
  const worker = startWorker();
  if (!worker || stoppedWorkers.has(worker)) {
    return playHere(session);
  }
  const id = nextRequestId++;
  return new Promise<GameState>((resolve, reject) => {
    waitingFor(worker).set(id, { resolve, reject });
    worker.postMessage({ id, ...botTurnInput(session) });
  }).then(
    (game) => finishBotTurns(session, game),
    (error: unknown) => (stoppedWorkers.has(worker) ? playHere(session) : Promise.reject(error))
  );
}
