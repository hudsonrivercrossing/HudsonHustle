import type { GameState, RoomSeatSummary, RoomStatus, BotDifficulty } from "@hudson-hustle/game-core";

export type StoredSeatControllerState =
  | {
      ownership: "client";
      authStrategy: "player_secret";
    }
  | {
      ownership: "server";
      controllerKey: "internal:bot";
      /** Absent on seats saved before difficulty existed; those play as "standard". */
      difficulty?: BotDifficulty;
    };

export interface StoredSeatRecord extends RoomSeatSummary {
  playerSecret: string | null;
  controllerState: StoredSeatControllerState;
  joinedAt: string;
  updatedAt: string;
}

export interface StoredRoomRecord {
  roomCode: string;
  status: RoomStatus;
  hostSeatId: string;
  playerCount: number;
  configId: string;
  configVersion: string;
  configSummary: string;
  mapName: string;
  turnTimeLimitSeconds: number;
  createdAt: string;
  updatedAt: string;
  deadlineAt: string | null;
  snapshotVersion: number;
  game: GameState | null;
  seats: StoredSeatRecord[];
}

/** Which rooms are old enough to delete. A game that ended is kept longer than one nobody finished. */
export interface RoomDeletionCutoffs {
  /** Finished rooms last changed before this go. */
  finishedBefore: string;
  /** Lobbies and games still in play last changed before this go. */
  unfinishedBefore: string;
  /** Room codes to leave alone whatever their age: the rooms the server has open. */
  keep?: readonly string[];
}

export interface RoomRepository {
  saveRoom(record: StoredRoomRecord): Promise<void>;
  getRoom(roomCode: string): Promise<StoredRoomRecord | null>;
  /** Deletes every room last changed before the cutoff for its status, and returns how many went. */
  deleteRoomsUnchangedSince(cutoffs: RoomDeletionCutoffs): Promise<number>;
}
