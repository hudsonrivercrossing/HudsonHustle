import { describe, expect, it } from "vitest";
import { hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { MemoryRoomRepository } from "../src/persistence/memory-room-repository";
import type { StoredRoomRecord } from "../src/persistence/types";
import { RoomService } from "../src/room-service";
import type { TurnClock } from "../src/turn-clock";

const CONFIG_ID = "v0.5-river-crossings";

/** A clock the test moves by hand. */
class HandClock implements TurnClock {
  time = 1_000_000;
  private timers = new Map<string, { deadlineAt: number; onExpire: () => void }>();

  now(): number {
    return this.time;
  }

  arm(roomCode: string, deadlineAt: number, onExpire: () => void): void {
    this.timers.set(roomCode, { deadlineAt, onExpire });
  }

  cancel(roomCode: string): void {
    this.timers.delete(roomCode);
  }

  get pending(): number {
    return this.timers.size;
  }

  /** Moves time on and fires whatever came due, then lets the room's queue drain. */
  async advance(ms: number): Promise<void> {
    this.time += ms;
    for (const [roomCode, timer] of [...this.timers]) {
      if (timer.deadlineAt <= this.time) {
        this.timers.delete(roomCode);
        timer.onExpire();
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

async function table(turnTimeLimitSeconds: number, repository = new MemoryRoomRepository()) {
  const clock = new HandClock();
  const service = new RoomService(repository, hudsonHustleReleasedConfigs, undefined, undefined, undefined, clock);
  const created = await service.createRoom({ hostName: "Ava", playerCount: 2, configId: CONFIG_ID, turnTimeLimitSeconds });
  const joined = await service.joinRoom(created.roomCode, { playerName: "Beau" });
  const host = { seatId: created.seatId, playerSecret: created.playerSecret };
  const guest = { seatId: joined.seatId, playerSecret: joined.playerSecret };
  return { service, clock, repository, roomCode: created.roomCode, host, guest };
}

async function start(t: Awaited<ReturnType<typeof table>>) {
  await t.service.connectSeat(t.roomCode, t.host);
  await t.service.connectSeat(t.roomCode, t.guest);
  await t.service.setReady(t.roomCode, t.host, true);
  await t.service.setReady(t.roomCode, t.guest, true);
  await t.service.startRoom(t.roomCode, { playerSecret: t.host.playerSecret });
}

async function keepTwo(t: Awaited<ReturnType<typeof table>>, auth: { seatId: string; playerSecret: string }) {
  const snapshot = await t.service.getSnapshot(t.roomCode, auth);
  const keptTicketIds = snapshot.privateState!.pendingTickets.slice(0, 2).map((ticket) => ticket.id);
  await t.service.applyAction(t.roomCode, auth, { action: { type: "select_initial_tickets", keptTicketIds } } as never);
}

describe("a player who is not there", () => {
  it("in a timed room, has the fewest opening tickets kept for them when the time is up", async () => {
    const t = await table(30);
    await start(t);
    await keepTwo(t, t.host);

    await t.clock.advance(29_000);
    expect((await t.service.getSnapshot(t.roomCode)).game?.phase).toBe("initialTickets");

    await t.clock.advance(2_000);
    const after = await t.service.getSnapshot(t.roomCode, t.guest);
    expect(after.game?.phase).toBe("main");
    expect(after.privateState?.tickets).toHaveLength(2);
    t.service.dispose();
  });

  it("in a timed room, keeps one ticket of a draw they never answered and passes the turn", async () => {
    const t = await table(30);
    await start(t);
    await keepTwo(t, t.host);
    await keepTwo(t, t.guest);
    await t.service.applyAction(t.roomCode, t.host, { action: { type: "draw_tickets" } } as never);

    await t.clock.advance(31_000);
    const after = await t.service.getSnapshot(t.roomCode, t.host);
    expect(after.game?.phase).toBe("main");
    expect(after.privateState?.tickets).toHaveLength(3);
    expect(after.room.activeSeatId).toBe(t.guest.seatId);
    t.service.dispose();
  });

  it("in an untimed room, is waited for only once they have left, and then played for", async () => {
    const t = await table(0);
    await start(t);
    await keepTwo(t, t.host);
    await keepTwo(t, t.guest);

    // Everyone is here: nothing is timing the host's turn.
    expect(t.clock.pending).toBe(0);
    await t.service.applyAction(t.roomCode, t.host, { action: { type: "draw_card", source: "deck" } } as never);
    await t.service.applyAction(t.roomCode, t.host, { action: { type: "draw_card", source: "deck" } } as never);
    expect((await t.service.getSnapshot(t.roomCode)).room.activeSeatId).toBe(t.guest.seatId);
    expect(t.clock.pending).toBe(0);

    await t.service.disconnectSeat(t.roomCode, t.guest.seatId);
    expect(t.clock.pending).toBe(1);
    await t.clock.advance(91_000);

    const after = await t.service.getSnapshot(t.roomCode, t.guest);
    expect(after.room.activeSeatId).toBe(t.host.seatId);
    expect(after.privateState?.hand).toHaveLength(6);
    expect(t.clock.pending).toBe(0);
    t.service.dispose();
  });

  it("stops being timed when they come back", async () => {
    const t = await table(0);
    await start(t);
    await keepTwo(t, t.host);
    await keepTwo(t, t.guest);
    await t.service.disconnectSeat(t.roomCode, t.host.seatId);
    expect(t.clock.pending).toBe(1);
    await t.service.connectSeat(t.roomCode, t.host);
    expect(t.clock.pending).toBe(0);
    t.service.dispose();
  });

  it("does not keep the host's chair after a game: whoever is still here can deal the next one", async () => {
    const t = await table(0);
    await start(t);
    const room = (t.service as unknown as { rooms: Map<string, { status: string; game: { phase: string } }> }).rooms.get(t.roomCode)!;
    room.status = "finished";
    room.game.phase = "gameOver";

    await t.service.disconnectSeat(t.roomCode, t.host.seatId);
    const summary = (await t.service.getSnapshot(t.roomCode)).room;
    expect(summary.hostSeatId).toBe(t.guest.seatId);
    expect(summary.seats.find((seat) => seat.isHost)?.seatId).toBe(t.guest.seatId);
    await expect(t.service.restartRoom(t.roomCode, { playerSecret: t.guest.playerSecret })).resolves.toBeTruthy();
    t.service.dispose();
  });
});

describe("the lobby", () => {
  it("makes the next guest the host when the host walked out of an empty lobby", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({ hostName: "Ava", playerCount: 2, configId: CONFIG_ID, turnTimeLimitSeconds: 0 });
    await service.leaveRoom(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret });

    const first = await service.joinRoom(created.roomCode, { playerName: "Beau" });
    const second = await service.joinRoom(created.roomCode, { playerName: "Cy" });
    expect(first.seatId).toBe("seat-1");
    expect(second.snapshot.room.seats.filter((seat) => seat.isHost).map((seat) => seat.seatId)).toEqual(["seat-1"]);

    await service.setReady(created.roomCode, { seatId: first.seatId, playerSecret: first.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: second.seatId, playerSecret: second.playerSecret }, true);
    await expect(service.startRoom(created.roomCode, { playerSecret: second.playerSecret })).rejects.toMatchObject({ statusCode: 403 });
    await expect(service.startRoom(created.roomCode, { playerSecret: first.playerSecret })).resolves.toBeTruthy();
  });

  it("lets the host, and only the host, free a guest's seat", async () => {
    const t = await table(0);
    await expect(t.service.removeSeat(t.roomCode, { playerSecret: t.guest.playerSecret, seatId: t.host.seatId })).rejects.toMatchObject({ statusCode: 403 });
    await expect(t.service.removeSeat(t.roomCode, { playerSecret: t.host.playerSecret, seatId: t.host.seatId })).rejects.toMatchObject({ statusCode: 400 });

    const after = await t.service.removeSeat(t.roomCode, { playerSecret: t.host.playerSecret, seatId: t.guest.seatId });
    expect(after.room.seats.find((seat) => seat.seatId === t.guest.seatId)?.playerName).toBeNull();
    await expect(t.service.getSnapshot(t.roomCode, t.guest)).rejects.toMatchObject({ statusCode: 403 });
    await expect(t.service.joinRoom(t.roomCode, { playerName: "Dee" })).resolves.toBeTruthy();
  });

  it("answers a request with no body as the client's mistake", async () => {
    const t = await table(0);
    await expect(t.service.startRoom(t.roomCode, undefined as never)).rejects.toMatchObject({ statusCode: 400 });
    await expect(t.service.restartRoom(t.roomCode, undefined as never)).rejects.toMatchObject({ statusCode: 400 });
  });

  it("does not open rooms on archived maps", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    await expect(
      service.createRoom({ hostName: "Ava", playerCount: 2, configId: "v0.3-atlantic-hoboken", turnTimeLimitSeconds: 0 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});

describe("room codes nobody issued", () => {
  it("are refused without a lookup and without being remembered", async () => {
    let lookups = 0;
    class CountingRepository extends MemoryRoomRepository {
      override async getRoom(roomCode: string): Promise<StoredRoomRecord | null> {
        lookups += 1;
        return super.getRoom(roomCode);
      }
    }
    const service = new RoomService(new CountingRepository(), hudsonHustleReleasedConfigs);
    for (const code of ["", "abc", "AAAAAAA", "IIIIII", "../etc", "AAAAA0"]) {
      await expect(service.getSnapshot(code)).rejects.toMatchObject({ statusCode: 404 });
    }
    expect(lookups).toBe(0);

    for (let index = 0; index < 50; index += 1) {
      await expect(service.getSnapshot(`ZZZZ${String.fromCharCode(65 + (index % 8))}${String.fromCharCode(65 + Math.floor(index / 8))}`)).rejects.toMatchObject({ statusCode: 404 });
    }
    const remembered = service as unknown as { lastUsedAt: Map<string, number>; queues: Map<string, unknown> };
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(remembered.lastUsedAt.size).toBe(0);
    expect(remembered.queues.size).toBe(0);
  });
});

describe("a save that fails", () => {
  it("is not left in memory as if it had happened", async () => {
    class FlakyRepository extends MemoryRoomRepository {
      failing = false;
      override async saveRoom(record: StoredRoomRecord): Promise<void> {
        if (this.failing) {
          throw new Error("connection reset");
        }
        await super.saveRoom(record);
      }
    }
    const repository = new FlakyRepository();
    const t = await table(0, repository);
    await start(t);
    await keepTwo(t, t.host);
    await keepTwo(t, t.guest);

    repository.failing = true;
    await expect(t.service.applyAction(t.roomCode, t.host, { action: { type: "draw_card", source: "deck" } } as never)).rejects.toThrow("connection reset");
    repository.failing = false;

    // The draw never reached storage, so it never happened: the host still has both draws to make.
    const after = await t.service.getSnapshot(t.roomCode, t.host);
    expect(after.privateState?.hand).toHaveLength(4);
    expect(after.game?.turn.drawsTaken).toBe(0);
    await expect(t.service.applyAction(t.roomCode, t.host, { action: { type: "draw_card", source: "deck" } } as never)).resolves.toBeTruthy();
    t.service.dispose();
  });
});

describe("the deal", () => {
  it("does not follow from when the game began", async () => {
    const hands = new Set<string>();
    for (let round = 0; round < 6; round += 1) {
      const t = await table(0);
      await start(t);
      const snapshot = await t.service.getSnapshot(t.roomCode, t.host);
      hands.add(JSON.stringify([snapshot.privateState?.hand.map((card) => card.color), snapshot.game?.market.map((card) => card.color)]));
      t.service.dispose();
    }
    expect(hands.size).toBeGreaterThan(1);
  });
});
