export interface ServerEnv {
  port: number;
  corsOrigin: string;
  databaseUrl: string | null;
  /** Rooms one address may create per minute. Raised for the end-to-end suite, which creates many from one machine. */
  roomCreateLimitPerMinute: number;
  /** Requests one address may make about rooms per minute. A table of four uses a few dozen; the end-to-end suite uses far more. */
  roomRequestLimitPerMinute: number;
  /** Threads expert bots think on in online rooms. Each holds its own copy of the rules in memory. */
  botThreads: number;
}

function positiveInt(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

export function readServerEnv(): ServerEnv {
  return {
    port: Number(process.env.PORT ?? 8787),
    corsOrigin:
      process.env.CORS_ORIGIN ??
      "http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175,http://127.0.0.1:4173,http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:4173",
    // Only `DATABASE_URL`. The loose `PG*` variables are deliberately not read: a developer's shell often
    // exports them for another project, and this server migrates whatever database it is pointed at.
    databaseUrl: process.env.DATABASE_URL?.trim() || null,
    roomCreateLimitPerMinute: positiveInt(process.env.ROOM_CREATE_LIMIT_PER_MINUTE, 10),
    roomRequestLimitPerMinute: positiveInt(process.env.ROOM_REQUEST_LIMIT_PER_MINUTE, 300),
    botThreads: positiveInt(process.env.BOT_THREADS, 2)
  };
}

/** Where rooms will be kept, without the password: for the boot log. */
export function describeDatabase(databaseUrl: string): string {
  try {
    const url = new URL(databaseUrl);
    return `${url.hostname}${url.port ? `:${url.port}` : ""}${url.pathname}`;
  } catch {
    return "a database whose address could not be read";
  }
}
