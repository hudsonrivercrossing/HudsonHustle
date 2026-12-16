// Bot moves chosen off the event loop. A bot that looks ahead thinks for up to a few seconds; on a
// worker thread that time is its room's alone.
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import type { BotDecisionContext, GameAction } from "@hudson-hustle/game-core";

export interface BotThinker {
  choose(context: BotDecisionContext): Promise<GameAction>;
}

type Answer = { id: number; action: GameAction } | { id: number; error: string };

interface Waiting {
  resolve: (action: GameAction) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

interface Thread {
  worker: Worker;
  waiting: Map<number, Waiting>;
}

export interface ThreadBotThinkerOptions {
  /** How many rooms can think at once. Defaults to the cores the machine has to spare, at least one. */
  threads?: number;
  /** A move that takes longer stops its thread, and the room plays the absent player's move instead. */
  timeoutMs?: number;
}

/**
 * A few worker threads, each started on first use and started again if it dies or is stopped. A
 * question goes to the thread with the fewest waiting, so one room thinking does not hold up another.
 */
export class ThreadBotThinker implements BotThinker {
  timeoutMs: number;
  private readonly slots: Array<Thread | null>;
  private nextId = 1;

  constructor(options: ThreadBotThinkerOptions = {}) {
    this.slots = Array.from({ length: Math.max(1, options.threads ?? availableParallelism() - 1) }, () => null);
    this.timeoutMs = options.timeoutMs ?? 10_000;
  }

  /** Threads started and not stopped, for tests. */
  get runningThreads(): number {
    return this.slots.filter(Boolean).length;
  }

  choose(context: BotDecisionContext): Promise<GameAction> {
    const thread = this.leastBusy();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.stop(thread, new Error(`The bot took too long to choose a move (over ${this.timeoutMs} ms).`)), this.timeoutMs);
      thread.waiting.set(id, { resolve, reject, timer });
      thread.worker.postMessage({ id, context });
    });
  }

  close(): void {
    this.slots.forEach((thread) => thread && this.stop(thread, new Error("The bot threads were closed.")));
  }

  private leastBusy(): Thread {
    let best = -1;
    for (let index = 0; index < this.slots.length; index += 1) {
      const slot = this.slots[index];
      if (!slot) {
        return this.start(index);
      }
      if (best < 0 || slot.waiting.size < this.slots[best]!.waiting.size) {
        best = index;
      }
    }
    return this.slots[best]!;
  }

  /** Ends a thread, failing whatever it was asked; its slot starts a fresh one on next use. */
  private stop(thread: Thread, error: Error): void {
    const index = this.slots.indexOf(thread);
    if (index >= 0) {
      this.slots[index] = null;
    }
    thread.waiting.forEach((entry) => {
      clearTimeout(entry.timer);
      entry.reject(error);
    });
    thread.waiting.clear();
    void thread.worker.terminate();
  }

  private start(index: number): Thread {
    // In development the server runs from TypeScript through tsx, and the thread must too.
    const fromSource = import.meta.url.endsWith(".ts");
    const worker = new Worker(new URL(fromSource ? "./bot-thread.ts" : "./bot-thread.js", import.meta.url), {
      execArgv: fromSource ? ["--import", "tsx"] : []
    });
    // A thread waiting for work must not keep the process alive.
    worker.unref();
    const thread: Thread = { worker, waiting: new Map() };
    worker.on("message", (answer: Answer) => {
      const entry = thread.waiting.get(answer.id);
      thread.waiting.delete(answer.id);
      if (!entry) {
        return;
      }
      clearTimeout(entry.timer);
      if ("error" in answer) {
        entry.reject(new Error(answer.error));
      } else {
        entry.resolve(answer.action);
      }
    });
    worker.on("error", (error) => this.stop(thread, error));
    worker.on("exit", (code) => {
      if (this.slots.includes(thread)) this.stop(thread, new Error(`The bot thread stopped (exit ${code}).`));
    });
    this.slots[index] = thread;
    return thread;
  }
}
