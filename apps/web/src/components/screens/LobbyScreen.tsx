import { useLanguage } from "../../app/language";
import type { SiteSay } from "../../app/siteMessages";
import { useNames } from "../../app/namesInLanguage";
import { useState } from "react";
import type { JSX } from "react";
import type { RoomSummary, RoomSeatSummary, TimerUpdate } from "@hudson-hustle/game-core";
import { hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { GuidebookScreen } from "./lazyScreens";
import {
  estimatedMinutes,
  MapThumbnail,
  SetupActions,
  SetupBackButton,
  SetupShell,
  SetupStepPanel,
  SetupSummaryRow
} from "../setup";
import { Badge } from "../ui/primitives/Badge";
import { Button } from "../ui/primitives/Button";
import { InviteLinkButton } from "../online/InviteLinkButton";
import { ModalShell } from "../ui/primitives/ModalShell";
import { SectionHeader } from "../ui/primitives/SectionHeader";
import { StateSurface } from "../ui/primitives/StateSurface";
import { shuffleAvatars } from "../ui/game";

interface LobbyScreenProps {
  room: RoomSummary;
  localSeatId: string;
  onReadyChange: (ready: boolean) => void;
  onStart: () => void;
  onLeaveRoom: () => void;
  /** The host frees a guest's seat, so someone who never readies cannot hold the table. */
  onRemoveSeat?: (seatId: string) => void;
  timer: TimerUpdate | null;
  realtimeReady: boolean;
  realtimeMessage: string | null;
  /** The start request is on its way. */
  isStarting?: boolean;
  /** Why the last thing the player tried here did not work. */
  error?: string | null;
}

type SeatStatus = { label: string; tone: "neutral" | "info" | "danger" | "success" | "warning" };

function getSeatStatus(seat: RoomSeatSummary): SeatStatus {
  if (!seat.playerName) return { label: "Open", tone: "neutral" };
  if (seat.controllerType === "bot") return { label: "Bot", tone: "info" };
  if (!seat.connected) return { label: "Offline", tone: "danger" };
  return seat.ready ? { label: "Ready", tone: "success" } : { label: "Waiting", tone: "warning" };
}

function describeSeat(seat: RoomSeatSummary, isSelf: boolean): string {
  if (seat.playerName === null) return "Waiting for a player";
  if (seat.controllerType === "bot") return "Plays automatically";
  const role = seat.isHost ? "Host" : "Player";
  return isSelf ? `${role} · you` : role;
}

/** One sentence on what the lobby is waiting for, and one on what to do about it. */
function describeLobby(room: RoomSummary, localSeat: RoomSeatSummary | undefined, canStart: boolean, shownName: (name: string) => string, say: SiteSay): { headline: string; copy: string } {
  if (canStart) {
    return { headline: "Everyone is ready.", copy: "Start the game when you like." };
  }
  const openSeats = room.seats.filter((seat) => seat.playerName === null).length;
  if (openSeats > 0) {
    return {
      headline: openSeats === 1 ? "Waiting for one more player." : say("waitingForMorePlayers", { count: openSeats }),
      copy: "Send the invite link. Anyone who opens it can take an open seat."
    };
  }
  if (localSeat && !localSeat.ready) {
    return { headline: "Mark yourself ready.", copy: "The game can start once every seat is ready." };
  }
  const waitingOn = room.seats.filter((seat) => !seat.ready && seat.playerName).map((seat) => shownName(seat.playerName as string));
  if (waitingOn.length > 0) {
    return { headline: say("waitingForReady", { names: waitingOn }), copy: "The game can start once every seat is ready." };
  }
  return { headline: "Waiting for the host to start.", copy: "Every seat is ready." };
}

export function LobbyScreen({
  room,
  localSeatId,
  onReadyChange,
  onStart,
  onLeaveRoom,
  onRemoveSeat,
  timer,
  realtimeReady,
  realtimeMessage,
  isStarting = false,
  error = null
}: LobbyScreenProps): JSX.Element {
  const setupHeroImageUrl = "/setup/landing-bg.webp";
  const { t, say } = useLanguage();
  const names = useNames();
  const mapName = names.mapName(room.configId, room.mapName);
  // Waiting for the table to fill is the one quiet minute a new player has to read the rules.
  const [guideOpen, setGuideOpen] = useState(false);
  // Leaving gives up the seat and freeing one sends a guest away, so each is asked once more before it happens.
  const [confirming, setConfirming] = useState<{ kind: "leave" } | { kind: "remove"; seatId: string; name: string } | null>(null);
  const mapSummary = hudsonHustleReleasedConfigs.find((config) => config.configId === room.configId);
  const localSeat = room.seats.find((seat) => seat.seatId === localSeatId);
  const seatAvatars = shuffleAvatars(room.roomCode, room.seats.length);
  const canStart = realtimeReady && localSeat?.isHost && room.seats.every((seat) => seat.playerName) && room.seats.every((seat) => seat.ready);
  const occupiedCount = room.seats.filter((seat) => seat.playerName).length;
  const readyCount = room.seats.filter((seat) => seat.ready).length;
  const lobbyTone = realtimeMessage || error ? "danger" : canStart ? "active" : "waiting";
  const { headline: lobbyHeadline, copy: lobbyCopy } = realtimeMessage
    ? { headline: "Connection lost.", copy: realtimeMessage }
    : error
      ? { headline: "That did not work.", copy: error }
      : describeLobby(room, localSeat, Boolean(canStart), names.player, say);
  const leaving = confirming?.kind === "leave";
  const lobbyPreflight = (
    <div className="setup-preflight-card">
      <span className="setup-preflight-card__eyebrow">{t("Room details")}</span>
      <MapThumbnail configId={room.configId} mapName={mapName} version={room.configVersion} />
      <div className="setup-summary-stack">
        <SetupSummaryRow label="Room" value={room.roomCode} />
        <SetupSummaryRow
          label="Map"
          value={mapName}
          detail={mapSummary ? say("stopsAndMinutes", { stops: mapSummary.cityCount, minutes: estimatedMinutes(mapSummary.routeCount) }) : undefined}
        />
        <SetupSummaryRow label="Seats" value={`${occupiedCount}/${room.playerCount}`} detail={say("readySeats", { count: readyCount })} />
        <SetupSummaryRow label="Timer" value={room.turnTimeLimitSeconds === 0 ? "Untimed" : say("seconds", { seconds: room.turnTimeLimitSeconds })} />
      </div>
    </div>
  );

  if (guideOpen) {
    return <GuidebookScreen onBack={() => setGuideOpen(false)} />;
  }

  return (
    <SetupShell
      eyebrow="Room lobby"
      title="Waiting for players"
      lead="Seats and who is ready show here until the host starts the game."
      backgroundImageUrl={setupHeroImageUrl}
      backAction={<SetupBackButton onClick={() => setConfirming({ kind: "leave" })}>Leave room</SetupBackButton>}
      preflight={lobbyPreflight}
      className="setup-board-shell--lobby"
    >
      <div className="setup-counter__status">
        <StateSurface
          tone={lobbyTone}
          eyebrow={say("room", { code: room.roomCode })}
          headline={lobbyHeadline}
          copy={lobbyCopy}
          testId="lobby-status-banner"
        />
        {/* The banner says what the lobby is waiting for; the buttons that answer it sit right under it,
            where a phone shows them without scrolling past the seats. */}
        <div className="lobby-actions">
          <Button variant={localSeat?.ready ? "secondary" : "primary"} disabled={!realtimeReady} onClick={() => onReadyChange(!localSeat?.ready)}>
            {localSeat?.ready ? "Mark not ready" : "Mark ready"}
          </Button>
          {localSeat?.isHost ? (
            <Button variant={localSeat.ready ? "primary" : "secondary"} disabled={!canStart} loading={isStarting} onClick={onStart}>
              Start game
            </Button>
          ) : null}
        </div>
      </div>

      <SetupStepPanel
        eyebrow="Table"
        title="Seats"
        meta={say("occupiedAndReady", { occupied: occupiedCount, ready: readyCount, seats: room.playerCount })}
        className="lobby-seat-panel"
        actions={
          <SetupActions>
            <Button onClick={() => setGuideOpen(true)}>How to play</Button>
            <InviteLinkButton roomCode={room.roomCode} />
          </SetupActions>
        }
      >
        <div className="seat-stack">
          {room.seats.map((seat, index) => {
            const isSelf = seat.seatId === localSeatId;
            const status = getSeatStatus(seat);
            const isEmpty = seat.playerName === null;
            const avatarName = seatAvatars[index];
            return (
              <article
                key={seat.seatId}
                className={`seat-row ${isSelf ? "seat-row--self" : ""} ${isEmpty ? "seat-row--open" : ""}`}
                data-testid={`seat-row-${seat.seatId}`}
                data-host={seat.isHost}
                data-connection={isEmpty ? "open" : seat.controllerType === "bot" ? "server" : seat.connected ? "connected" : "offline"}
              >
                <img
                  className={`seat-avatar ${isEmpty ? "seat-avatar--empty" : ""}`}
                  src={`/avatars/avatar-${avatarName}.svg`}
                  alt=""
                />
                <div className="row-object__main">
                  <strong className="row-object__title">
                    {seat.playerName ? names.player(seat.playerName) : t("Open seat")}
                  </strong>
                  <p className="row-object__meta">
                    {t(describeSeat(seat, isSelf))}
                  </p>
                </div>
                <div className="row-object__stats seat-status-stack">
                  <Badge tone={status.tone} className="seat-ready">{status.label}</Badge>
                  {onRemoveSeat && localSeat?.isHost && !isSelf && !isEmpty && seat.controllerType !== "bot" ? (
                    <Button
                      variant="ghost"
                      className="seat-row__remove"
                      aria-label={`${t("Remove")} ${names.player(seat.playerName as string)}`}
                      onClick={() => setConfirming({ kind: "remove", seatId: seat.seatId, name: names.player(seat.playerName as string) })}
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
        {timer?.deadlineAt ? <p className="muted-copy">{t("The timer starts when the next turn begins.")}</p> : null}
      </SetupStepPanel>
      {confirming ? (
        <ModalShell width="md" align="center" aria-label={t(leaving ? "Leave this room?" : "Free this seat?")} onDismiss={() => setConfirming(null)}>
          <SectionHeader
            eyebrow={say("room", { code: room.roomCode })}
            title={confirming.kind === "leave" ? t("Leave this room?") : `${t("Free this seat?")} ${confirming.name}`}
            variant="ceremony"
          />
          <p>{t(leaving ? "Your seat opens for someone else. You can come back with the invite link while a seat is free." : "They can come back with the invite link while a seat is free.")}</p>
          <div className="setup-actions">
            <Button data-autofocus onClick={() => setConfirming(null)}>
              Stay
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const asked = confirming;
                setConfirming(null);
                if (asked.kind === "leave") onLeaveRoom();
                else onRemoveSeat?.(asked.seatId);
              }}
            >
              {confirming.kind === "leave" ? "Leave room" : "Remove"}
            </Button>
          </div>
        </ModalShell>
      ) : null}
    </SetupShell>
  );
}
