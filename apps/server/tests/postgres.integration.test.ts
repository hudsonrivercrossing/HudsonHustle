import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { PostgresRoomRepository } from "../src/persistence/postgres-room-repository";
import { RoomService } from "../src/room-service";

// Runs only when pointed at a disposable database, e.g.
//   HH_TEST_DATABASE_URL=postgres://hh@127.0.0.1:54329 pnpm --filter @hudson-hustle/server test
// The URL is a server; the tests drop and recreate the databases hh_fresh, hh_legacy and hh_ancient on it.
// Never point this at a server you care about.
const serverUrl = process.env.HH_TEST_DATABASE_URL;
const CONFIG_ID = "v0.5-river-crossings";
const repositories: PostgresRoomRepository[] = [];

function repositoryFor(database: string): PostgresRoomRepository {
  const repository = new PostgresRoomRepository(`${serverUrl}/${database}`);
  repositories.push(repository);
  return repository;
}

async function playedRoom(service: RoomService) {
  const created = await service.createRoom({ hostName: "Ava", playerCount: 2, configId: CONFIG_ID, turnTimeLimitSeconds: 0 });
  const joined = await service.joinRoom(created.roomCode, { playerName: "Beau" });
  const host = { seatId: created.seatId, playerSecret: created.playerSecret };
  const guest = { seatId: joined.seatId, playerSecret: joined.playerSecret };
  await service.setReady(created.roomCode, host, true);
  await service.setReady(created.roomCode, guest, true);
  await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
  for (const auth of [host, guest]) {
    const snapshot = await service.getSnapshot(created.roomCode, auth);
    await service.applyAction(created.roomCode, auth, {
      action: { type: "select_initial_tickets", keptTicketIds: snapshot.privateState!.pendingTickets.slice(0, 2).map((ticket) => ticket.id) }
    });
  }
  return { roomCode: created.roomCode, host, guest };
}

/** The tables as the server's old startup code made them, before migrations existed. */
const LEGACY_TABLES = `
  CREATE TABLE rooms (room_code text PRIMARY KEY, status text NOT NULL, host_seat_id text NOT NULL, player_count integer NOT NULL,
    config_id text NOT NULL, config_version text NOT NULL, config_summary text NOT NULL, map_name text NOT NULL,
    turn_time_limit_seconds integer NOT NULL, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL, deadline_at timestamptz);
  CREATE TABLE room_seats (room_code text NOT NULL, seat_id text NOT NULL, player_id text, player_name text, player_secret text,
    controller_type text NOT NULL, controller_state jsonb NOT NULL, ready boolean NOT NULL, connected boolean NOT NULL,
    joined_at timestamptz NOT NULL, updated_at timestamptz NOT NULL, PRIMARY KEY (room_code, seat_id));
  CREATE TABLE game_snapshots (room_code text PRIMARY KEY, snapshot_version integer NOT NULL, snapshot jsonb NOT NULL, updated_at timestamptz NOT NULL);
  CREATE TABLE game_events (id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY, room_code text NOT NULL, sequence integer NOT NULL,
    event_type text NOT NULL, payload jsonb NOT NULL, created_at timestamptz NOT NULL);
`;

/** An early database: no deadline, no controller state, secrets stored as issued, and one room in it. */
const ANCIENT_TABLES = `
  CREATE TABLE rooms (room_code text PRIMARY KEY, status text NOT NULL, host_seat_id text NOT NULL, player_count integer NOT NULL,
    config_id text NOT NULL, config_version text NOT NULL, config_summary text NOT NULL, map_name text NOT NULL,
    turn_time_limit_seconds integer NOT NULL, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL);
  CREATE TABLE room_seats (room_code text NOT NULL, seat_id text NOT NULL, player_id text, player_name text, player_secret text NOT NULL,
    controller_type text NOT NULL, ready boolean NOT NULL, connected boolean NOT NULL,
    joined_at timestamptz NOT NULL, updated_at timestamptz NOT NULL, PRIMARY KEY (room_code, seat_id));
  INSERT INTO rooms VALUES ('LEGACY', 'lobby', 'seat-1', 2, '${CONFIG_ID}', 'v0.5', 'An early room', 'Hudson Hustle', 0, now(), now());
  INSERT INTO room_seats VALUES ('LEGACY', 'seat-1', NULL, 'Ava', 'plain-old-secret', 'human', false, false, now(), now());
`;

describe.skipIf(!serverUrl)("PostgresRoomRepository against a real database", () => {
  beforeAll(async () => {
    const admin = postgres(`${serverUrl}/postgres`, { max: 1, onnotice: () => undefined });
    for (const database of ["hh_fresh", "hh_legacy", "hh_ancient"]) {
      await admin.unsafe(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
      await admin.unsafe(`CREATE DATABASE ${database}`);
    }
    await admin.end();
    for (const [database, ddl] of [["hh_legacy", LEGACY_TABLES], ["hh_ancient", ANCIENT_TABLES]] as const) {
      const sql = postgres(`${serverUrl}/${database}`, { max: 1, onnotice: () => undefined });
      await sql.unsafe(ddl);
      await sql.end();
    }
  });

  afterAll(async () => {
    await Promise.all(repositories.map((repository) => repository.close()));
  });

  it("creates the schema on an empty database and is safe to start twice", async () => {
    const first = repositoryFor("hh_fresh");
    expect(await first.getRoom("NOSUCH")).toBeNull();
    const second = repositoryFor("hh_fresh");
    expect(await second.getRoom("NOSUCH")).toBeNull();
  });

  it("adopts a database whose tables the old startup code created", async () => {
    expect(await repositoryFor("hh_legacy").getRoom("NOSUCH")).toBeNull();
  });

  it("upgrades an early database and keeps its rooms, including a secret stored as issued", async () => {
    const repository = repositoryFor("hh_ancient");
    const record = await repository.getRoom("LEGACY");
    expect(record?.seats[0]).toMatchObject({ playerName: "Ava", controllerState: { ownership: "client" } });

    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const oldCredentials = { seatId: "seat-1", playerSecret: "plain-old-secret" };
    await service.setReady("LEGACY", oldCredentials, true);
    const after = await repository.getRoom("LEGACY");
    expect(after?.seats[0].playerSecret).toMatch(/^sha256:/);
    await expect(service.getSnapshot("LEGACY", oldCredentials)).resolves.toBeTruthy();
  });

  it("plays a game, survives a server restart, and lets a player rejoin", async () => {
    const repository = repositoryFor("hh_fresh");
    const { roomCode, host, guest } = await playedRoom(new RoomService(repository, hudsonHustleReleasedConfigs));

    const firstServer = new RoomService(repository, hudsonHustleReleasedConfigs);
    await firstServer.applyAction(roomCode, host, { action: { type: "draw_card", source: "deck" } });
    await firstServer.applyAction(roomCode, host, { action: { type: "draw_card", source: "deck" } });

    const restarted = new RoomService(repositoryFor("hh_fresh"), hudsonHustleReleasedConfigs);
    const rejoined = await restarted.rejoinRoom(roomCode, guest);
    expect(rejoined.snapshot.room.status).toBe("active");
    expect(rejoined.snapshot.game?.players[rejoined.snapshot.game.activePlayerIndex].id).toBe("player-2");
    expect(rejoined.snapshot.privateState?.hand).toHaveLength(4);
    expect((await restarted.getSnapshot(roomCode, host)).privateState?.hand).toHaveLength(6);

    restarted.dispose();
    firstServer.dispose();
  });

  it("leaves a room exactly as it was when a save fails part-way", async () => {
    const repository = repositoryFor("hh_fresh");
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const { roomCode } = await playedRoom(service);
    const before = (await repository.getRoom(roomCode))!;

    // Two seats with the same id: the seats are deleted, then the second insert breaks the primary key.
    const broken = structuredClone(before);
    broken.status = "finished";
    broken.seats = [broken.seats[0], { ...broken.seats[1], seatId: broken.seats[0].seatId }];
    await expect(repository.saveRoom(broken)).rejects.toThrow();

    const after = (await repository.getRoom(roomCode))!;
    expect(after.status).toBe(before.status);
    expect(after.seats.map((seat) => seat.seatId)).toEqual(before.seats.map((seat) => seat.seatId));
    service.dispose();
  });

  it("handles a burst of requests for one room without losing or duplicating writes", async () => {
    const repository = repositoryFor("hh_fresh");
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const { roomCode, host, guest } = await playedRoom(service);

    const draw = () => service.applyAction(roomCode, host, { action: { type: "draw_card", source: "deck" } });
    const results = await Promise.allSettled([draw(), draw(), draw(), service.connectSeat(roomCode, guest), service.getSnapshot(roomCode)]);
    expect(results.map((result) => result.status)).toEqual(["fulfilled", "fulfilled", "rejected", "fulfilled", "fulfilled"]);

    const stored = (await repository.getRoom(roomCode))!;
    expect(stored.seats).toHaveLength(2);
    // Two draws were accepted and one refused: the stored game is two versions on, with both cards in hand.
    expect(stored.game?.players[0].hand).toHaveLength(6);
    service.dispose();
  });

  it("deletes rooms nobody has changed for a long time, with their seats and games, and keeps the rest", async () => {
    const repository = repositoryFor("hh_fresh");
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const old = await playedRoom(service);
    const recent = await playedRoom(service);
    const stale = (await repository.getRoom(old.roomCode))!;
    await repository.saveRoom({ ...stale, updatedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString() });

    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    expect(await repository.deleteRoomsUnchangedSince({ finishedBefore: monthAgo, unfinishedBefore: monthAgo })).toBe(1);
    expect(await repository.getRoom(old.roomCode)).toBeNull();
    expect((await repository.getRoom(recent.roomCode))?.game).toBeTruthy();

    const sql = postgres(`${serverUrl}/hh_fresh`, { max: 1 });
    const [orphans] = await sql`SELECT (SELECT count(*) FROM room_seats WHERE room_code = ${old.roomCode}) + (SELECT count(*) FROM game_snapshots WHERE room_code = ${old.roomCode}) AS left_behind`;
    expect(Number(orphans.left_behind)).toBe(0);
    await sql.end();
    service.dispose();
  });
});
