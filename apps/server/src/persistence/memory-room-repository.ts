import type { RoomRepository, StoredRoomRecord } from "./types.js";

export class MemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, StoredRoomRecord>();

  async saveRoom(record: StoredRoomRecord): Promise<void> {
    this.rooms.set(record.roomCode, structuredClone(record));
  }

  async getRoom(roomCode: string): Promise<StoredRoomRecord | null> {
    const room = this.rooms.get(roomCode);
    return room ? structuredClone(room) : null;
  }

  async deleteRoomsUnchangedSince(cutoffIso: string): Promise<number> {
    let deleted = 0;
    for (const [roomCode, room] of this.rooms) {
      if (room.updatedAt < cutoffIso) {
        this.rooms.delete(roomCode);
        deleted += 1;
      }
    }
    return deleted;
  }
}
