import type { BotDifficulty } from "./bot-policy.js";
import type { EndgameBreakdown, GameAction, GameEvent, GamePhase, GameState, PlayerColor, RouteClaim, StationPlacement, TicketDef, TrainCard, TurnState, GameMove } from "./types.js";

export type ControllerType = "human" | "bot" | "agent" | "human+agent";
export type RoomStatus = "lobby" | "active" | "finished";
export type ReconnectState = "fresh" | "attempting-reconnect" | "reconnected" | "reconnect-failed" | "manual-rejoin";

export interface RoomSeatSummary {
  seatId: string;
  playerId: string | null;
  playerName: string | null;
  controllerType: ControllerType;
  ready: boolean;
  connected: boolean;
  isHost: boolean;
}

export interface RoomSummary {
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
  activeSeatId: string | null;
  seats: RoomSeatSummary[];
}

export interface PublicPlayerState {
  id: string;
  name: string;
  color: PlayerColor;
  score: number;
  trainsLeft: number;
  stationsLeft: number;
  handCount: number;
  ticketCount: number;
  pendingTicketCount: number;
  endgame?: EndgameBreakdown;
}

export interface PublicGameState {
  version: GameState["version"];
  mapId: string;
  players: PublicPlayerState[];
  activePlayerIndex: number;
  phase: GamePhase;
  routeClaims: RouteClaim[];
  stations: StationPlacement[];
  market: TrainCard[];
  discardCount: number;
  trainDeckCount: number;
  regularTicketsCount: number;
  longTicketsCount: number;
  discardedTicketsCount: number;
  turn: TurnState;
  finalRoundRemaining: number | null;
  finalRoundTriggeredBy: string | null;
  log: string[];
  logSequence: number;
  events: GameEvent[];
  moves?: GameMove[];
}

export interface SeatPrivateState {
  seatId: string;
  playerId: string | null;
  hand: TrainCard[];
  tickets: TicketDef[];
  pendingTickets: TicketDef[];
}

export interface RoomSnapshot {
  room: RoomSummary;
  game: PublicGameState | null;
  privateState: SeatPrivateState | null;
}

export interface CreateRoomRequest {
  hostName: string;
  playerCount: 2 | 3 | 4;
  configId: string;
  turnTimeLimitSeconds: number;
  botSeatIds?: string[];
  /** How well the room's bots play. Defaults to "standard". */
  botDifficulty?: BotDifficulty;
}

export interface CreateRoomResponse {
  roomCode: string;
  seatId: string;
  playerSecret: string;
  snapshot: RoomSnapshot;
}

export interface JoinRoomRequest {
  playerName: string;
  preferredSeatId?: string;
}

export interface JoinRoomResponse {
  roomCode: string;
  seatId: string;
  playerSecret: string;
  snapshot: RoomSnapshot;
}

export interface RejoinRoomRequest {
  seatId: string;
  playerSecret: string;
}

export interface RejoinRoomResponse {
  roomCode: string;
  seatId: string;
  playerSecret: string;
  snapshot: RoomSnapshot;
}

export interface StartRoomRequest {
  playerSecret: string;
}

export interface StartRoomResponse {
  snapshot: RoomSnapshot;
}

export interface RestartRoomRequest {
  playerSecret: string;
  /** Deal the next game on this released map instead of the room's current one. */
  configId?: string;
}

export interface RestartRoomResponse {
  snapshot: RoomSnapshot;
}

export interface RoomSubscribePayload {
  roomCode: string;
  seatId: string;
  playerSecret: string;
}

/**
 * Events after `room:subscribe` act for the seat that connection claimed, so they carry no
 * credentials. The optional fields are what older clients still send; the server ignores them.
 */
interface SeatEventPayload {
  roomCode?: string;
  seatId?: string;
  playerSecret?: string;
}

export interface ReadyPayload extends SeatEventPayload {
  ready: boolean;
}

export interface GameActionPayload extends SeatEventPayload {
  action: GameAction;
}

export interface ChatMessage {
  id: string;
  seatId: string;
  playerName: string;
  message: string;
  createdAt: string;
}

export interface ChatMessagePayload extends SeatEventPayload {
  message: string;
}

export interface TimerUpdate {
  activeSeatId: string | null;
  deadlineAt: number | null;
  secondsRemaining: number | null;
}

export interface ClientToServerEvents {
  "room:subscribe": (payload: RoomSubscribePayload) => void;
  "player:ready": (payload: ReadyPayload) => void;
  "game:action": (payload: GameActionPayload) => void;
  "chat:message": (payload: ChatMessagePayload) => void;
}

/**
 * The version of the conversation between a room's server and its clients. Raise it when a change
 * means a page loaded before the change can no longer play correctly; the server says its number to
 * every connection, and an older page asks its player to reload instead of misbehaving.
 */
export const PROTOCOL_VERSION = 1;

export interface ServerToClientEvents {
  /** Sent once, as soon as a connection opens. */
  "server:hello": (payload: { protocol: number }) => void;
  "room:update": (room: RoomSummary) => void;
  "game:update:public": (game: PublicGameState) => void;
  "game:update:private": (state: SeatPrivateState | null) => void;
  /** `code` is set when the refusal has a name a client can act on, e.g. `room_not_found` or `seat_removed`. */
  "game:error": (payload: { message: string; code?: string }) => void;
  "game:timer": (payload: TimerUpdate) => void;
  "game:reconnected": (snapshot: RoomSnapshot) => void;
  /** A finished room has dealt its next game, perhaps on another map: this seat's whole snapshot at once. */
  "game:started": (snapshot: RoomSnapshot) => void;
  "chat:update": (messages: ChatMessage[]) => void;
}
