import type { RoomDeletionCutoffs, RoomRepository, StoredRoomRecord } from "./types.js";

export class MemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, StoredRoomRecord>();

  async saveRoom(record: StoredRoomRecord): Promise<void> {
    this.rooms.set(record.roomCode, structuredClone(record));
  }

  async getRoom(roomCode: string): Promise<StoredRoomRecord | null> {
    const room = this.rooms.get(roomCode);
    return room ? structuredClone(room) : null;
  }

  async deleteRoomsUnchangedSince(cutoffs: RoomDeletionCutoffs): Promise<number> {
    const keep = new Set(cutoffs.keep ?? []);
    let deleted = 0;
    for (const [roomCode, room] of this.rooms) {
      const cutoff = room.status === "finished" ? cutoffs.finishedBefore : cutoffs.unfinishedBefore;
      if (!keep.has(roomCode) && room.updatedAt < cutoff) {
        this.rooms.delete(roomCode);
        deleted += 1;
      }
    }
    return deleted;
  }
}
