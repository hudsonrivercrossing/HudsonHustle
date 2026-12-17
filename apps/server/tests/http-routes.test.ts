import { afterEach, describe, expect, it } from "vitest";
import { createServerApp } from "../src/app";
import { describeDatabase, readServerEnv } from "../src/env";

const NEW_ROOM = { hostName: "Ava", playerCount: 2, configId: "v0.5-river-crossings", turnTimeLimitSeconds: 0 };

describe("where rooms are kept", () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it("is decided by DATABASE_URL alone, never by the PG variables a shell may carry", () => {
    Object.assign(process.env, { DATABASE_URL: "", PGHOST: "db.example.test", PGPORT: "5432", PGUSER: "someone", PGPASSWORD: "secret", PGDATABASE: "another_project" });
    expect(readServerEnv().databaseUrl).toBeNull();
    process.env.DATABASE_URL = "postgres://hh:pw@127.0.0.1:5432/hudson";
    expect(readServerEnv().databaseUrl).toBe("postgres://hh:pw@127.0.0.1:5432/hudson");
  });

  it("thinks for expert bots on two threads unless BOT_THREADS says otherwise", () => {
    delete process.env.BOT_THREADS;
    expect(readServerEnv().botThreads).toBe(2);
    process.env.BOT_THREADS = "4";
    expect(readServerEnv().botThreads).toBe(4);
    process.env.BOT_THREADS = "none";
    expect(readServerEnv().botThreads).toBe(2);
  });

  it("is named in the boot log without the password", () => {
    expect(describeDatabase("postgres://hh:topsecret@db.internal:5432/hudson")).toBe("db.internal:5432/hudson");
    expect(describeDatabase("not a url")).not.toContain("not a url");
  });

  it("is reported by the health check", async () => {
    const { app, close } = await createServerApp();
    try {
      expect((await app.inject({ url: "/health" })).json()).toMatchObject({ ok: true, persistence: "memory" });
    } finally {
      await close();
    }
  });
});

describe("room routes", () => {
  it("answer a missing body as a bad request, not a server fault", async () => {
    const { app, close } = await createServerApp();
    try {
      const { roomCode } = (await app.inject({ method: "POST", url: "/rooms", payload: NEW_ROOM })).json();
      for (const path of ["start", "restart", "leave", "rejoin", "snapshot", "join"]) {
        const response = await app.inject({ method: "POST", url: `/rooms/${roomCode}/${path}` });
        expect([path, response.statusCode]).toEqual([path, 400]);
      }
      expect((await app.inject({ method: "POST", url: `/rooms/${roomCode}/seats/seat-2/remove` })).statusCode).toBe(403);
    } finally {
      await close();
    }
  });

  it("do not take the stored hash of a secret as the secret", async () => {
    const { app, close, roomService } = await createServerApp();
    try {
      const created = (await app.inject({ method: "POST", url: "/rooms", payload: NEW_ROOM })).json();
      const session = await roomService.openSeatSession(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret });
      const response = await app.inject({
        method: "POST",
        url: `/rooms/${created.roomCode}/snapshot`,
        payload: { seatId: created.seatId, secretHash: session.secretHash }
      });
      expect(response.statusCode).toBe(400);
      const leave = await app.inject({
        method: "POST",
        url: `/rooms/${created.roomCode}/leave`,
        payload: { seatId: created.seatId, secretHash: session.secretHash, playerSecret: "" }
      });
      expect(leave.statusCode).toBe(400);
    } finally {
      await close();
    }
  });

  it("stop answering an address that keeps guessing room codes", async () => {
    const { app, close } = await createServerApp();
    try {
      const statuses = new Map<number, number>();
      for (let attempt = 0; attempt < 320; attempt += 1) {
        const status = (await app.inject({ url: `/rooms/GUESS${"ABCDEFGH"[attempt % 8]}` })).statusCode;
        statuses.set(status, (statuses.get(status) ?? 0) + 1);
      }
      expect(statuses.get(404)).toBe(300);
      expect(statuses.get(429)).toBe(20);
    } finally {
      await close();
    }
  });
});
