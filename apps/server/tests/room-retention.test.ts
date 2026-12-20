import { describe, expect, it } from "vitest";
import { hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { MemoryRoomRepository } from "../src/persistence/memory-room-repository";
import { RoomService } from "../src/room-service";
import type { RoomStatus } from "@hudson-hustle/game-core";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const kept = { finishedMs: 30 * DAY, unfinishedMs: DAY };

/** A stored room in `status`, last changed `ageMs` ago, that no service has open. */
async function storedRoom(repository: MemoryRoomRepository, status: RoomStatus, ageMs: number): Promise<string> {
  const creator = new RoomService(repository, hudsonHustleReleasedConfigs);
  const { roomCode } = await creator.createRoom({
    hostName: "Avery",
    playerCount: 2,
    turnTimeLimitSeconds: 0,
    configId: hudsonHustleReleasedConfigs[0].configId
  });
  creator.dispose();
  const record = (await repository.getRoom(roomCode))!;
  await repository.saveRoom({ ...record, status, updatedAt: new Date(Date.now() - ageMs).toISOString() });
  return roomCode;
}

describe("how long a room is kept", () => {
  it("deletes a lobby or an unfinished game after a day, and a finished game only after a month", async () => {
    const repository = new MemoryRoomRepository();
    const staleLobby = await storedRoom(repository, "lobby", 2 * DAY);
    const staleGame = await storedRoom(repository, "active", 2 * DAY);
    const freshGame = await storedRoom(repository, "active", 23 * HOUR);
    const lastWeeksResult = await storedRoom(repository, "finished", 7 * DAY);
    const oldResult = await storedRoom(repository, "finished", 31 * DAY);

    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    expect(await service.deleteAbandonedRooms(kept)).toBe(3);

    expect(await repository.getRoom(staleLobby)).toBeNull();
    expect(await repository.getRoom(staleGame)).toBeNull();
    expect(await repository.getRoom(oldResult)).toBeNull();
    expect(await repository.getRoom(freshGame)).not.toBeNull();
    expect(await repository.getRoom(lastWeeksResult)).not.toBeNull();
  });

  it("leaves a room the server has open, however long ago it last changed", async () => {
    const repository = new MemoryRoomRepository();
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const { roomCode } = await service.createRoom({
      hostName: "Avery",
      playerCount: 2,
      turnTimeLimitSeconds: 0,
      configId: hudsonHustleReleasedConfigs[0].configId
    });
    // Someone left the lobby's tab open for two days: storage says stale, the server still holds the room.
    const record = (await repository.getRoom(roomCode))!;
    await repository.saveRoom({ ...record, updatedAt: new Date(Date.now() - 2 * DAY).toISOString() });

    expect(await service.deleteAbandonedRooms(kept)).toBe(0);
    expect(await repository.getRoom(roomCode)).not.toBeNull();
    service.dispose();
  });
});
