import { useEffect, useMemo, useRef, useState } from "react";
import type { JSX } from "react";
import { fromPlayerView, type RoomSnapshot } from "@hudson-hustle/game-core";
import { getHudsonHustleVisualsByConfigId } from "@hudson-hustle/game-data";
import { useNames, useTableInLanguage } from "../../app/namesInLanguage";
import { ChatPanel, tableMessage, type GameplayNotification } from "../ui/game";
import { ChangeMapDialog } from "../online";
import type { OnlineRoom } from "../online/useOnlineRoom";
import { GameplayScreen } from "./gameplay/GameplayScreen";
import { useGameNotifications } from "./gameplay/useGameNotifications";

const TIMER_WARNING_SECONDS = 10;

interface OnlineGameScreenProps {
  room: OnlineRoom;
  snapshot: RoomSnapshot & { game: NonNullable<RoomSnapshot["game"]> };
  playerId: string;
  /** One-off messages raised by the room connection (refused moves, restarts). */
  notices: GameplayNotification[];
  onLeave: () => void;
}

/** An online seat: shows this player's view of the room's game and sends their moves to the server. */
export function OnlineGameScreen({ room, snapshot, playerId, notices, onLeave }: OnlineGameScreenProps): JSX.Element {
  const { configId, roomCode, turnTimeLimitSeconds } = snapshot.room;
  const visuals = useMemo(() => getHudsonHustleVisualsByConfigId(configId), [configId]);
  const seatGame = useMemo(() => fromPlayerView(snapshot.game, snapshot.privateState), [snapshot.game, snapshot.privateState]);
  // Station and bot names are shown in the chosen language; the room keeps the map's own.
  const names = useNames();
  const { config, game } = useTableInLanguage(configId, seatGame);
  const { notifications, notify } = useGameNotifications(game, config);

  const { timer } = room;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!timer?.deadlineAt) {
      return;
    }
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timer?.deadlineAt]);

  const secondsRemaining = timer?.deadlineAt ? Math.max(0, Math.ceil((timer.deadlineAt - now) / 1000)) : timer?.secondsRemaining ?? null;

  // Warn once per deadline when the viewer's own clock is nearly out.
  const warnedDeadlineRef = useRef<number | null>(null);
  const ownTimer = timer?.activeSeatId === room.credentials?.seatId;
  useEffect(() => {
    const deadline = timer?.deadlineAt ?? null;
    if (!ownTimer || deadline === null || secondsRemaining === null || secondsRemaining > TIMER_WARNING_SECONDS) {
      return;
    }
    if (warnedDeadlineRef.current !== deadline) {
      warnedDeadlineRef.current = deadline;
      notify(tableMessage("secondsLeft", { seconds: TIMER_WARNING_SECONDS }), "warning");
    }
  }, [notify, ownTimer, secondsRemaining, timer?.deadlineAt]);

  // Between games the host may move the room to another map; the dialog closes when the new game arrives.
  const [choosingMap, setChoosingMap] = useState(false);
  useEffect(() => setChoosingMap(false), [room.gameNumber]);
  const isHost = snapshot.room.hostSeatId === room.credentials?.seatId;
  const offlineNames = snapshot.room.seats.filter((seat) => !seat.connected && seat.playerName).map((seat) => names.player(seat.playerName as string));

  const activePlayer = snapshot.game.players[snapshot.game.activePlayerIndex];
  // A dropped connection is said out loud and moves are held back, instead of being sent into nothing.
  const offline = room.realtimeStatus !== "subscribed";
  const canAct = !offline && activePlayer?.id === playerId;
  const activePlayerName = activePlayer ? names.player(activePlayer.name) : "the next player";

  return (
    <GameplayScreen
      key={room.gameNumber}
      config={config}
      visuals={visuals}
      game={game}
      viewerPlayerId={playerId}
      canAct={canAct}
      avatarSeed={roomCode}
      turnLabel={activePlayer?.id === playerId ? "Your turn" : tableMessage("waitingFor", { player: activePlayerName })}
      timerLabel={secondsRemaining !== null ? tableMessage("secondsLeftShort", { seconds: secondsRemaining }) : turnTimeLimitSeconds > 0 ? tableMessage("timerLimit", { seconds: turnTimeLimitSeconds }) : null}
      sidePanel={<ChatPanel messages={room.chatMessages} ownSeatId={room.credentials?.seatId ?? null} onSendMessage={room.sendChatMessage} canSend={!offline} />}
      notifications={[...notifications, ...notices]}
      // Said only once the link has failed; the handshake on entry is not a lost connection.
      connectionNotice={room.realtimeStatus === "failed" ? "Connection lost. Reconnecting…" : null}
      onAction={room.sendGameAction}
      copy={{
        initialTicketsTitle: "Choose starting tickets",
        drawnTicketsTitle: "Keep new tickets",
        leaveLabel: "Leave room",
        leaveBody: "You will return to setup and clear this room from the current browser."
      }}
      onPlayAgain={isHost ? () => void room.restartRoom() : undefined}
      onChangeMap={isHost && room.releasedConfigs.length > 1 ? () => setChoosingMap(true) : undefined}
      onLeave={onLeave}
    >
      {choosingMap && snapshot.game.phase === "gameOver" ? (
        <ChangeMapDialog
          maps={names.maps(room.releasedConfigs)}
          currentConfigId={configId}
          offlineNames={offlineNames}
          starting={offline || room.pendingRequest === "restart"}
          onStart={(nextConfigId) => void room.restartRoom(nextConfigId)}
          onCancel={() => setChoosingMap(false)}
        />
      ) : null}
    </GameplayScreen>
  );
}
