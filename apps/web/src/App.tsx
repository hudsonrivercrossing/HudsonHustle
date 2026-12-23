import { useCallback, useEffect, useRef, useState } from "react";
import type { JSX } from "react";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { useLanguage } from "./app/language";
import { useRoute } from "./app/routes";
import { afterSeen, noticeLifetimeMs } from "./components/shared/noticeTimer";
import { useFocusRecovery } from "./components/shared/useFocusRecovery";
import { savedRoomCode, useOnlineRoom } from "./components/online/useOnlineRoom";
import { GuidebookScreen } from "./components/screens/lazyScreens";
import { LobbyScreen } from "./components/screens/LobbyScreen";
import { LocalPlayScreen } from "./components/screens/LocalPlayScreen";
import { OnlineGameScreen } from "./components/screens/OnlineGameScreen";
import { OnlineSetupScreen } from "./components/screens/OnlineSetupScreen";
import { SetupGateway } from "./components/screens/SetupGateway";
import { usualText, type GameplayNotification, type TableLine } from "./components/ui/game";
import { Button } from "./components/ui/primitives/Button";

const realtimeMessages = {
  // The first handshake takes a moment on every entry; the buttons wait for it, and nothing is said unless it fails.
  connecting: null,
  failed: "The live connection failed. You cannot see who is here, mark ready or start until it is back.",
  idle: null,
  subscribed: null
} as const;

/** Whether this build of the page has the map a room is played on. */
function knowsMap(configId: string): boolean {
  try {
    getHudsonHustleMapByConfigId(configId);
    return true;
  } catch {
    return false;
  }
}

/** Chooses the screen for the current address and room state. Screens own everything else. */
export default function App(): JSX.Element {
  const [route, navigate] = useRoute();
  const { t } = useLanguage();
  useFocusRecovery();
  const [notices, setNotices] = useState<GameplayNotification[]>([]);
  const noticeIdRef = useRef(0);
  // Set by the gateway's first-game button; the local screen starts a game instead of showing setup.
  const [quickStart, setQuickStart] = useState(false);

  const showNotice = useCallback((message: TableLine, tone: "warning" | "success") => {
    noticeIdRef.current += 1;
    const id = `notice-${noticeIdRef.current}`;
    setNotices((current) => [...current, { id, message, tone }]);
    afterSeen(noticeLifetimeMs(usualText(message)), () => setNotices((current) => current.filter((notice) => notice.id !== id)));
  }, []);

  // A saved seat is picked up again unless the address asks for something else: local play, the
  // rulebook, or an invitation to a different room, which must not lead back into the old one.
  const room = useOnlineRoom({
    reconnectOnMount: route.name !== "local" && route.name !== "guide" && !(route.name === "room" && savedRoomCode() !== route.roomCode),
    onNotice: showNotice
  });
  const { snapshot, credentials } = room;
  const roomCode = credentials?.roomCode ?? null;

  // Being seated in a room puts its code in the address, so the link can be shared. The browser's
  // Back button does not leave a room (Leave room does), so the address is put back if it moves.
  const addressIsRoom = route.name === "room" && route.roomCode === roomCode;
  useEffect(() => {
    if (roomCode && !addressIsRoom) {
      navigate({ name: "room", roomCode }, { replace: true });
    }
  }, [addressIsRoom, navigate, roomCode]);

  // A seat that is gone leaves its room's address too, so the reason is read on a page that is not an invitation.
  useEffect(() => {
    if (room.seatsLost > 0) {
      navigate({ name: "online" }, { replace: true });
    }
  }, [navigate, room.seatsLost]);

  // A reconnect attempt belongs to online setup, where its progress and any failure are shown.
  useEffect(() => {
    if (room.reconnectState === "attempting-reconnect" && route.name === "gateway") {
      navigate({ name: "online" }, { replace: true });
    }
    // Only a change in reconnect state should move the player; later visits to the gateway are their own choice.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [room.reconnectState]);

  async function leaveRoom() {
    if (await room.leaveRoom()) {
      navigate({ name: "gateway" });
    }
  }

  if (snapshot && credentials) {
    // The server, or the room's map, is newer than this page. Playing on would misbehave or crash; a reload brings the page up to date.
    if (room.pageOutdated || !knowsMap(snapshot.room.configId)) {
      return (
        <main className="crash-screen" role="alert">
          <h1 className="crash-screen__title">{t(room.pageOutdated ? "The game has been updated" : "This room is on a new map")}</h1>
          <p className="crash-screen__copy">{t("Reload the page to get it. Your seat is kept.")}</p>
          <div className="crash-screen__actions">
            <Button variant="primary" onClick={() => window.location.reload()}>Reload</Button>
          </div>
        </main>
      );
    }
    const playerId = snapshot.privateState?.playerId;
    if (snapshot.room.status === "lobby" || !snapshot.game || !playerId) {
      return (
        <LobbyScreen
          room={snapshot.room}
          localSeatId={credentials.seatId}
          onReadyChange={room.sendReady}
          onStart={() => void room.startRoom()}
          onLeaveRoom={() => void leaveRoom()}
          onRemoveSeat={(seatId) => void room.removeSeat(seatId)}
          timer={room.timer}
          isStarting={room.pendingRequest === "start"}
          error={room.error}
          realtimeReady={room.realtimeStatus === "subscribed"}
          realtimeMessage={realtimeMessages[room.realtimeStatus]}
        />
      );
    }
    return (
      <OnlineGameScreen
        room={room}
        snapshot={{ ...snapshot, game: snapshot.game }}
        playerId={playerId}
        notices={notices}
        onLeave={() => void leaveRoom()}
      />
    );
  }

  if (route.name === "guide") {
    return <GuidebookScreen onBack={() => navigate({ name: "gateway" })} />;
  }

  if (route.name === "local") {
    return <LocalPlayScreen quickStart={quickStart} onReturnToGateway={() => navigate({ name: "gateway" })} />;
  }

  if (route.name === "gateway") {
    return (
      <SetupGateway
        onQuickStart={() => {
          setQuickStart(true);
          navigate({ name: "local" });
        }}
        onChooseLocal={() => {
          setQuickStart(false);
          navigate({ name: "local" });
        }}
        onChooseOnline={() => {
          room.clearError();
          navigate({ name: "online" });
        }}
        onOpenGuide={() => navigate({ name: "guide" })}
      />
    );
  }

  return (
    <OnlineSetupScreen
      releasedConfigs={room.releasedConfigs}
      reconnectState={room.reconnectState}
      roomPreview={room.roomPreview}
      error={room.error}
      isCreatingRoom={room.isCreatingRoom}
      pendingRequest={room.pendingRequest}
      // A room this browser was just turned away from is not an invitation to look it up again.
      initialJoinRoomCode={route.name === "room" && room.seatsLost === 0 ? route.roomCode : undefined}
      onOpenLocal={() => {
        room.clearError();
        navigate({ name: "local" });
      }}
      onBack={() => {
        room.clearError();
        navigate({ name: "gateway" });
      }}
      onClearRoomPreview={room.clearRoomPreview}
      onPreviewRoom={(code) => void room.previewRoom(code)}
      onCreateRoom={(form) => void room.createRoom(form)}
      onJoinRoom={(form) => void room.joinRoom(form)}
    />
  );
}
