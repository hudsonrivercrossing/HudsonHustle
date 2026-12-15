import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { PROTOCOL_VERSION } from "@hudson-hustle/game-core";
import type {
  ChatMessage,
  ClientToServerEvents,
  CreateRoomRequest,
  CreateRoomResponse,
  GameAction,
  JoinRoomRequest,
  JoinRoomResponse,
  ReconnectState,
  RejoinRoomRequest,
  RejoinRoomResponse,
  RestartRoomRequest,
  RestartRoomResponse,
  RoomSnapshot,
  ServerToClientEvents,
  StartRoomRequest,
  TimerUpdate
} from "@hudson-hustle/game-core";
import { hudsonHustleReleasedConfigs, mapNameIn, type HudsonHustleReleasedConfigSummary } from "@hudson-hustle/game-data";
import { readLanguage } from "../../app/language";
import { tableMessage, type TableLine } from "../ui/game";
import { storageGet, storageRemove, storageSet } from "../shared/safeStorage";
import { encodeReconnectToken, onlineSessionKey as sessionKey, readReconnectCredentials, type ReconnectCredentials } from "../../reconnect-token";

// The local address is for development only; a deployed build is refused without the real one (vite.config.ts).
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8787";
const wsUrl = import.meta.env.VITE_WS_URL ?? apiBaseUrl;
const HANDSHAKE_TIMEOUT_MS = 8000;

/** Refusals that mean this browser's seat is gone for good, and what to tell the player. */
const SEAT_LOST_MESSAGES: Record<string, string> = {
  room_not_found: "That room is no longer open. Start a new one.",
  invalid_credentials: "Your seat in that room is no longer yours. Join again with the invite link.",
  seat_removed: "The host freed your seat. You can join again with the invite link.",
  room_outdated: "That game was saved on an older version of its map and cannot continue. Start a new room."
};

/** The room this browser holds a seat in, if any. */
export function savedRoomCode(): string | null {
  return readSession()?.roomCode ?? null;
}

export type RealtimeStatus = "idle" | "connecting" | "subscribed" | "failed";

class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** The server's name for the refusal, when it has one. */
    public readonly code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function readSession(): ReconnectCredentials | null {
  const raw = storageGet(sessionKey);
  const credentials = readReconnectCredentials(raw);
  if (!raw || !credentials || raw.trim().startsWith("hh1.")) {
    return credentials;
  }

  storageSet(sessionKey, encodeReconnectToken(credentials));
  return credentials;
}

function saveSession(credentials: ReconnectCredentials | null): void {
  if (!credentials) {
    storageRemove(sessionKey);
    return;
  }
  storageSet(sessionKey, encodeReconnectToken(credentials));
}

const UNREACHABLE_MESSAGE = "Can't reach the game server. Check your connection and try again.";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string; code?: string } | null;
    // An answer with no message of its own (a proxy's 502 during a deploy) is the server being away, not a refusal.
    throw new ApiError(payload?.message ?? UNREACHABLE_MESSAGE, response.status, payload?.code);
  }

  return (await response.json()) as T;
}


function errorMessage(caught: unknown, fallback: string): string {
  // fetch reports a dropped connection as a TypeError whose text ("Failed to fetch") means nothing to a player.
  if (caught instanceof TypeError) {
    return UNREACHABLE_MESSAGE;
  }
  if (caught instanceof ApiError && caught.code === "room_not_found") {
    return "No room has that code. Check it and try again.";
  }
  return caught instanceof Error ? caught.message : fallback;
}

/** A request the player started and is waiting on; a second press is ignored until it settles. */
export type PendingRequest = "preview" | "join" | "start" | "restart" | "remove";

interface UseOnlineRoomOptions {
  /** Try to rejoin the room saved in this browser when the app opens. */
  reconnectOnMount: boolean;
  /** Called with messages the player should see even if no error surface is on screen. */
  onNotice?: (message: TableLine, tone: "warning" | "success") => void;
}

/** One browser's seat in an online room: the saved session, the HTTP calls and the live socket. */
export function useOnlineRoom({ reconnectOnMount, onNotice }: UseOnlineRoomOptions) {
  const [releasedConfigs, setReleasedConfigs] = useState<HudsonHustleReleasedConfigSummary[]>(hudsonHustleReleasedConfigs);
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [credentials, setCredentials] = useState<ReconnectCredentials | null>(null);
  const [roomPreview, setRoomPreview] = useState<RoomSnapshot["room"] | null>(null);
  const [reconnectState, setReconnectState] = useState<ReconnectState>(() =>
    reconnectOnMount && readSession() ? "attempting-reconnect" : "fresh"
  );
  const [error, setError] = useState<string | null>(null);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<PendingRequest | null>(null);
  const pendingRequestRef = useRef<PendingRequest | null>(null);
  const [timer, setTimer] = useState<TimerUpdate | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>("idle");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [gameNumber, setGameNumber] = useState(0);
  const [seatsLost, setSeatsLost] = useState(0);
  const [pageOutdated, setPageOutdated] = useState(false);
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
  const awaitingSocketHandshakeRef = useRef(false);
  /** True while `error` is about the connection itself, so it can be withdrawn when the connection is back. */
  const connectionErrorRef = useRef(false);
  const showConnectionError = useCallback((message: string) => {
    connectionErrorRef.current = true;
    setError(message);
  }, []);
  const connectionIsBack = useCallback(() => {
    if (connectionErrorRef.current) {
      connectionErrorRef.current = false;
      setError(null);
    }
  }, []);
  const onNoticeRef = useRef(onNotice);
  onNoticeRef.current = onNotice;
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  /**
   * Takes a whole snapshot from the server. When it holds a game other than the one on screen (the
   * room dealt again, perhaps on another map) the table is told to start over, once, however many
   * times the same new game is delivered: by the host's own request, by the room's announcement, or
   * by reconnecting after missing both.
   */
  const adoptSnapshot = useCallback((next: RoomSnapshot) => {
    const previous = snapshotRef.current;
    const mapChanged = Boolean(previous?.game && next.game && previous.room.configId !== next.room.configId);
    const dealtAgain = previous?.game?.phase === "gameOver" && next.game !== null && next.game.phase !== "gameOver";
    snapshotRef.current = next;
    setSnapshot(next);
    if (mapChanged || dealtAgain) {
      setGameNumber((current) => current + 1);
      onNoticeRef.current?.(mapChanged ? tableMessage("newGameOn", { map: mapNameIn(next.room.configId, readLanguage(), next.room.mapName) }) : "New game started with the same room settings.", "success");
    }
  }, []);

  const clearSession = useCallback(() => {
    saveSession(null);
    setCredentials(null);
    setSnapshot(null);
    setRoomPreview(null);
    setTimer(null);
    setChatMessages([]);
    setError(null);
    setReconnectState("fresh");
  }, []);

  useEffect(() => {
    void requestJson<HudsonHustleReleasedConfigSummary[]>("/released-configs")
      .then(setReleasedConfigs)
      .catch(() => {
        setReleasedConfigs(hudsonHustleReleasedConfigs);
      });
  }, []);

  useEffect(() => {
    const saved = reconnectOnMount ? readSession() : null;
    if (!saved) {
      return;
    }
    awaitingSocketHandshakeRef.current = true;
    void requestJson<RejoinRoomResponse>(`/rooms/${saved.roomCode}/rejoin`, {
      method: "POST",
      body: JSON.stringify({
        seatId: saved.seatId,
        playerSecret: saved.playerSecret
      } satisfies RejoinRoomRequest)
    })
      .then((response) => {
        const nextCredentials = {
          roomCode: response.roomCode,
          seatId: response.seatId,
          playerSecret: response.playerSecret
        };
        // Keep the same object when nothing changed, so the live socket is not torn down and reopened.
        setCredentials((current) =>
          current?.roomCode === nextCredentials.roomCode &&
          current.seatId === nextCredentials.seatId &&
          current.playerSecret === nextCredentials.playerSecret
            ? current
            : nextCredentials
        );
        saveSession(nextCredentials);
        setSnapshot(response.snapshot);
      })
      .catch((caught) => {
        const seatLost = caught instanceof ApiError && (caught.status === 403 || caught.status === 404 || caught.status === 410);
        if (seatLost) {
          saveSession(null);
          // The room is gone: leave its address, so the page does not sit waiting for a table that will not come.
          setSeatsLost((count) => count + 1);
        }
        awaitingSocketHandshakeRef.current = false;
        setReconnectState("reconnect-failed");
        setError(seatLost ? (SEAT_LOST_MESSAGES[(caught as ApiError).code ?? ""] ?? SEAT_LOST_MESSAGES.room_not_found) : errorMessage(caught, "Reconnect failed."));
      });
    // Runs once: the saved session is only consulted when the app opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, []);

  useEffect(() => {
    if (!credentials) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setRealtimeStatus("idle");
      return;
    }

    setRealtimeStatus("connecting");
    // The socket library is fetched when a room is entered, not with the first page: a player at a
    // local table never needs it.
    let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
    let left = false;
    let handshakeResolved = false;
    const handshakeTimeout = window.setTimeout(() => {
      if (handshakeResolved) {
        return;
      }
      awaitingSocketHandshakeRef.current = false;
      setRealtimeStatus("failed");
      // The socket is left alone: it keeps retrying, and a slow server start still gets through.
      showConnectionError("The room is taking a while to answer. Still trying to connect.");
      setReconnectState("reconnect-failed");
    }, HANDSHAKE_TIMEOUT_MS);

    const resolveHandshake = () => {
      handshakeResolved = true;
      window.clearTimeout(handshakeTimeout);
    };

    void import("socket.io-client").then(({ io }) => {
      if (left) {
        return;
      }
      const opened: Socket<ServerToClientEvents, ClientToServerEvents> = io(wsUrl);
      socket = opened;
      socketRef.current = opened;
      // A server newer than this page speaks a protocol the page does not know: ask for a reload.
      opened.on("server:hello", (hello) => setPageOutdated(hello.protocol > PROTOCOL_VERSION));

      opened.on("connect", () => {
        opened.emit("room:subscribe", credentials);
      });

      opened.on("room:update", (room) => {
        resolveHandshake();
        connectionIsBack();
        setRealtimeStatus("subscribed");
        setSnapshot((current) => (current ? { ...current, room } : { room, game: null, privateState: null }));
      });

      opened.on("game:update:public", (game) => {
        setSnapshot((current) => (current ? { ...current, game } : current));
      });

      opened.on("game:update:private", (privateState) => {
        setSnapshot((current) => (current ? { ...current, privateState } : current));
      });

      opened.on("game:reconnected", (nextSnapshot) => {
        resolveHandshake();
        awaitingSocketHandshakeRef.current = false;
        connectionIsBack();
        setRealtimeStatus("subscribed");
        adoptSnapshot(nextSnapshot);
        setReconnectState("reconnected");
      });

      opened.on("game:started", adoptSnapshot);

      opened.on("game:timer", setTimer);
      opened.on("chat:update", setChatMessages);

      opened.on("game:error", (payload) => {
        resolveHandshake();
        const seatLost = payload.code ? SEAT_LOST_MESSAGES[payload.code] : undefined;
        if (seatLost) {
          // The room is gone, or the seat is. Waiting to reconnect would never end, so leave the table and say why.
          awaitingSocketHandshakeRef.current = false;
          clearSession();
          setError(seatLost);
          setSeatsLost((count) => count + 1);
          return;
        }
        connectionErrorRef.current = false;
        // A refused move ("It is not your turn.") says nothing about the connection.
        // Only an error while the room link is still being confirmed means the link failed.
        if (awaitingSocketHandshakeRef.current) {
          awaitingSocketHandshakeRef.current = false;
          setRealtimeStatus("failed");
          setReconnectState("reconnect-failed");
        }
        setError(payload.message);
        onNoticeRef.current?.(payload.message, "warning");
      });

      opened.on("connect_error", (connectError) => {
        resolveHandshake();
        awaitingSocketHandshakeRef.current = false;
        setRealtimeStatus("failed");
        showConnectionError(UNREACHABLE_MESSAGE);
        setReconnectState("reconnect-failed");
      });

      opened.on("disconnect", (reason) => {
        resolveHandshake();
        awaitingSocketHandshakeRef.current = false;
        if (reason === "io client disconnect") {
          return;
        }
        setRealtimeStatus("failed");
        // The server must confirm the seat again once the link is back.
        awaitingSocketHandshakeRef.current = true;
        showConnectionError("Connection lost. Trying to reconnect.");
        setReconnectState("reconnect-failed");
        // After a drop the socket reconnects by itself, except when the server closed it.
        if (reason === "io server disconnect") {
          opened.connect();
        }
      });

    });

    return () => {
      left = true;
      resolveHandshake();
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [adoptSnapshot, clearSession, connectionIsBack, credentials, showConnectionError]);

  function enterRoom(response: CreateRoomResponse | JoinRoomResponse) {
    const nextCredentials = {
      roomCode: response.roomCode,
      seatId: response.seatId,
      playerSecret: response.playerSecret
    };
    awaitingSocketHandshakeRef.current = true;
    setCredentials(nextCredentials);
    saveSession(nextCredentials);
    setSnapshot(response.snapshot);
    setError(null);
  }

  async function createRoom(form: CreateRoomRequest) {
    setIsCreatingRoom(true);
    setError(null);
    try {
      enterRoom(await requestJson<CreateRoomResponse>("/rooms", { method: "POST", body: JSON.stringify(form) }));
    } catch (caught) {
      setError(errorMessage(caught, "Could not create the room."));
    } finally {
      setIsCreatingRoom(false);
    }
  }

  /** Runs one player-started request at a time; a repeat press while it is in flight does nothing. */
  async function whilePending(kind: PendingRequest, run: () => Promise<void>) {
    if (pendingRequestRef.current) {
      return;
    }
    pendingRequestRef.current = kind;
    setPendingRequest(kind);
    try {
      await run();
    } finally {
      pendingRequestRef.current = null;
      setPendingRequest(null);
    }
  }

  const previewRoom = (roomCode: string) => whilePending("preview", () => fetchRoomPreview(roomCode));
  const joinRoom = (form: JoinRoomRequest & { roomCode: string }) => whilePending("join", () => postJoinRoom(form));
  const startRoom = () => whilePending("start", postStartRoom);
  /** Deals the room's next game: on the same map, or on `configId` when the host chose another. */
  const restartRoom = (configId?: string) => whilePending("restart", () => postRestartRoom(configId));

  async function fetchRoomPreview(roomCode: string) {
    try {
      const room = await requestJson<RoomSnapshot>(`/rooms/${roomCode}`);
      setRoomPreview(room.room);
      setError(null);
    } catch (caught) {
      setRoomPreview(null);
      setError(errorMessage(caught, "Could not preview that room."));
    }
  }

  async function postJoinRoom(form: JoinRoomRequest & { roomCode: string }) {
    try {
      enterRoom(
        await requestJson<JoinRoomResponse>(`/rooms/${form.roomCode}/join`, {
          method: "POST",
          body: JSON.stringify({
            playerName: form.playerName,
            preferredSeatId: form.preferredSeatId
          } satisfies JoinRoomRequest)
        })
      );
    } catch (caught) {
      setError(errorMessage(caught, "Could not join that room."));
    }
  }

  async function postStartRoom() {
    if (!credentials || !snapshot) {
      return;
    }
    try {
      const response = await requestJson<{ snapshot: RoomSnapshot }>(`/rooms/${snapshot.room.roomCode}/start`, {
        method: "POST",
        body: JSON.stringify({ playerSecret: credentials.playerSecret } satisfies StartRoomRequest)
      });
      setSnapshot(response.snapshot);
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught, "Could not start the room."));
    }
  }

  async function postRestartRoom(configId?: string) {
    if (!credentials || !snapshot) {
      return;
    }
    try {
      const response = await requestJson<RestartRoomResponse>(`/rooms/${snapshot.room.roomCode}/restart`, {
        method: "POST",
        body: JSON.stringify({ playerSecret: credentials.playerSecret, configId } satisfies RestartRoomRequest)
      });
      adoptSnapshot(response.snapshot);
      setError(null);
      // A server from before maps could be changed deals the old map again and says nothing.
      if (configId && response.snapshot.room.configId !== configId) {
        onNoticeRef.current?.("The server could not change the map, so this game is on the same one.", "warning");
      }
    } catch (caught) {
      const message = errorMessage(caught, "Could not restart the room.");
      setError(message);
      onNoticeRef.current?.(message, "warning");
    }
  }

  /** The host frees a guest's seat in the lobby. A second press while the first is on its way does nothing. */
  const removeSeat = (seatId: string) => whilePending("remove", () => postRemoveSeat(seatId));

  async function postRemoveSeat(seatId: string) {
    if (!credentials || !snapshot) {
      return;
    }
    try {
      const next = await requestJson<RoomSnapshot>(`/rooms/${snapshot.room.roomCode}/seats/${seatId}/remove`, {
        method: "POST",
        body: JSON.stringify({ playerSecret: credentials.playerSecret })
      });
      setSnapshot(next);
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught, "Could not free that seat."));
    }
  }

  function sendReady(ready: boolean) {
    if (credentials) {
      socketRef.current?.emit("player:ready", { ready });
    }
  }

  function sendGameAction(action: GameAction) {
    if (credentials) {
      setError(null);
      socketRef.current?.emit("game:action", { action });
    }
  }

  function sendChatMessage(message: string) {
    if (credentials) {
      socketRef.current?.emit("chat:message", { message });
    }
  }

  /** Gives up the seat while still in the lobby; mid-game the seat stays reserved and only this browser forgets it. */
  async function leaveRoom() {
    awaitingSocketHandshakeRef.current = false;
    if (snapshot?.room.status === "lobby" && credentials) {
      try {
        await requestJson<{ ok: true }>(`/rooms/${credentials.roomCode}/leave`, {
          method: "POST",
          body: JSON.stringify({ seatId: credentials.seatId, playerSecret: credentials.playerSecret })
        });
      } catch (caught) {
        const roomAlreadyGone = caught instanceof ApiError && (caught.status === 403 || caught.status === 404);
        if (!roomAlreadyGone) {
          setError(errorMessage(caught, "Could not leave the room."));
          return false;
        }
      }
    }
    clearSession();
    return true;
  }

  return {
    releasedConfigs,
    snapshot,
    credentials,
    roomPreview,
    reconnectState,
    error,
    isCreatingRoom,
    pendingRequest,
    timer,
    realtimeStatus,
    chatMessages,
    /** Changes whenever the room starts a fresh game, so per-game UI state can reset. */
    gameNumber,
    /** Goes up each time the server says this browser's seat is gone; `error` then says why. */
    seatsLost,
    /** The server was updated after this page was loaded and the page can no longer play on it. */
    pageOutdated,
    clearError: () => setError(null),
    clearRoomPreview: () => {
      setRoomPreview(null);
      setError(null);
    },
    createRoom,
    previewRoom,
    joinRoom,
    startRoom,
    restartRoom,
    removeSeat,
    sendReady,
    sendGameAction,
    sendChatMessage,
    leaveRoom
  };
}

export type OnlineRoom = ReturnType<typeof useOnlineRoom>;
