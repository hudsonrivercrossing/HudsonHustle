// Bot moves chosen off the event loop. A bot that looks ahead thinks for up to a few seconds; on a
// worker thread that time is its room's alone.
import { Worker } from "node:worker_threads";
import type { BotDecisionContext, GameAction } from "@hudson-hustle/game-core";

export interface BotThinker {
  choose(context: BotDecisionContext): Promise<GameAction>;
}

type Answer = { id: number; action: GameAction } | { id: number; error: string };

interface Waiting {
  resolve: (action: GameAction) => void;
  reject: (error: Error) => void;
}

/** One worker thread, started on first use and started again if it ever dies. */
export class ThreadBotThinker implements BotThinker {
  private worker: Worker | null = null;
  private readonly waiting = new Map<number, Waiting>();
  private nextId = 1;

  choose(context: BotDecisionContext): Promise<GameAction> {
    const worker = this.start();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.waiting.set(id, { resolve, reject });
      worker.postMessage({ id, context });
    });
  }

  close(): void {
    void this.worker?.terminate();
    this.worker = null;
  }

  private start(): Worker {
    if (this.worker) {
      return this.worker;
    }
    // In development the server runs from TypeScript through tsx, and the thread must too.
    const fromSource = import.meta.url.endsWith(".ts");
    const worker = new Worker(new URL(fromSource ? "./bot-thread.ts" : "./bot-thread.js", import.meta.url), {
      execArgv: fromSource ? ["--import", "tsx"] : []
    });
    // A thread waiting for work must not keep the process alive.
    worker.unref();
    worker.on("message", (answer: Answer) => {
      const entry = this.waiting.get(answer.id);
      this.waiting.delete(answer.id);
      if ("error" in answer) {
        entry?.reject(new Error(answer.error));
      } else {
        entry?.resolve(answer.action);
      }
    });
    const fail = (error: Error) => {
      this.waiting.forEach((entry) => entry.reject(error));
      this.waiting.clear();
      this.worker = null;
    };
    worker.on("error", fail);
    worker.on("exit", (code) => {
      if (this.worker === worker) fail(new Error(`The bot thread stopped (exit ${code}).`));
    });
    this.worker = worker;
    return worker;
  }
}
