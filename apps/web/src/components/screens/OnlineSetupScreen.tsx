import { useLanguage } from "../../app/language";
import { savedRoomCode, type PendingRequest } from "../online/useOnlineRoom";
import { storageGet, storageSet } from "../shared/safeStorage";
import { Button } from "../ui/primitives/Button";
import { useEffect, useMemo, useRef, useState } from "react";
import type { JSX } from "react";
import { hudsonHustleCurrentConfigId, type HudsonHustleReleasedConfigSummary } from "@hudson-hustle/game-data";
import type { BotDifficulty, ReconnectState, RoomSummary } from "@hudson-hustle/game-core";
import { useNames } from "../../app/namesInLanguage";
import { StateSurface } from "../ui/primitives/StateSurface";
import {
  ModeSwitch,
  SetupBackButton,
  SetupShell
} from "../setup";
import {
  CreateRoomFlow,
  CreateRoomPreflight,
  InviteLanding,
  JoinRoomFlow,
  JoinRoomPreflight,
  OnlineGateway,
  type CreateRoomForm,
  type OnlineSetupStage,
  type SetupFlowStep
} from "../online";

interface OnlineSetupScreenProps {
  releasedConfigs: HudsonHustleReleasedConfigSummary[];
  reconnectState: ReconnectState;
  roomPreview: RoomSummary | null;
  error: string | null;
  isCreatingRoom?: boolean;
  pendingRequest?: PendingRequest | null;
  /** Room code from a shared link; opens the join flow with it filled in. */
  initialJoinRoomCode?: string;
  onOpenLocal?: () => void;
  onBack?: () => void;
  onClearRoomPreview?: () => void;
  onPreviewRoom: (roomCode: string) => void;
  onCreateRoom: (form: CreateRoomForm) => void;
  onJoinRoom: (form: { roomCode: string; playerName: string; preferredSeatId?: string }) => void;
}

const PLAYER_NAME_KEY = "hudson-hustle-player-name";

export function OnlineSetupScreen({
  releasedConfigs: knownConfigs,
  reconnectState,
  roomPreview,
  error,
  isCreatingRoom = false,
  pendingRequest = null,
  initialJoinRoomCode,
  onBack,
  onClearRoomPreview,
  onPreviewRoom,
  onCreateRoom,
  onJoinRoom
}: OnlineSetupScreenProps): JSX.Element {
  const setupHeroImageUrl = "/setup/landing-bg.webp";
  // Map names are shown in the chosen language.
  const names = useNames();
  const { t } = useLanguage();
  const releasedConfigs = useMemo(() => names.maps(knownConfigs), [knownConfigs, names]);
  // A new room starts on the game's current map, as a local game does. The list is in name order, so
  // its last entry is whichever map sorts last, not the newest; it is only the fallback.
  const latestConfigId =
    releasedConfigs.find((config) => config.configId === hudsonHustleCurrentConfigId)?.configId ??
    releasedConfigs.at(-1)?.configId ??
    hudsonHustleCurrentConfigId;

  // Create form state
  // The name last played under on this device, so a returning player does not type it again.
  const [hostName, setHostName] = useState(() => storageGet(PLAYER_NAME_KEY) ?? "");
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(2);
  const [configId, setConfigId] = useState(latestConfigId);
  const [turnTimeLimitSeconds, setTurnTimeLimitSeconds] = useState(0);
  const [botSeatIds, setBotSeatIds] = useState<string[]>([]);
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>("standard");

  // Join form state
  const [joinRoomCode, setJoinRoomCode] = useState(initialJoinRoomCode ?? "");
  const [joinPlayerName, setJoinPlayerName] = useState(() => storageGet(PLAYER_NAME_KEY) ?? "");
  const [preferredSeatId, setPreferredSeatId] = useState<string | undefined>(undefined);

  const rememberName = (name: string) => storageSet(PLAYER_NAME_KEY, name);
  const joinAs = (form: { roomCode: string; playerName: string; preferredSeatId?: string }) => {
    rememberName(form.playerName);
    onJoinRoom(form);
  };

  // Navigation state
  const [stage, setStage] = useState<OnlineSetupStage>(() =>
    initialJoinRoomCode || reconnectState === "attempting-reconnect" || reconnectState === "reconnect-failed" ? "join" : "gateway"
  );
  const [joinStep, setJoinStep] = useState<SetupFlowStep>(0);
  // Someone who arrives by an invite link is shown the invitation, not the form for typing a code.
  const [invited, setInvited] = useState(Boolean(initialJoinRoomCode));
  // A reconnect that failed never asked about the invitation, so there is nothing to show for it but the reason.
  const showInvitation = invited && stage === "join" && Boolean(initialJoinRoomCode) && reconnectState !== "attempting-reconnect" && reconnectState !== "reconnect-failed";
  useEffect(() => {
    if (initialJoinRoomCode && reconnectState !== "attempting-reconnect") {
      onPreviewRoom(initialJoinRoomCode);
    }
    // Asked once, when the link is opened.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, []);
  // Until the server has answered there is nothing to say about the room, good or bad.
  const [inviteAnswered, setInviteAnswered] = useState(false);
  const wasPreviewing = useRef(false);
  useEffect(() => {
    if (pendingRequest === "preview") {
      wasPreviewing.current = true;
    } else if (wasPreviewing.current) {
      setInviteAnswered(true);
    }
  }, [pendingRequest]);

  const openSeats = useMemo(
    () => roomPreview?.seats.filter((seat) => seat.playerName === null) ?? [],
    [roomPreview]
  );
  const setupSeatIds = useMemo(
    () => Array.from({ length: playerCount }, (_, i) => `seat-${i + 1}`),
    [playerCount]
  );
  const plannedBotCount = botSeatIds.filter((id) => id !== "seat-1" && setupSeatIds.includes(id)).length;
  const plannedHumanOpenSeats = Math.max(0, playerCount - 1 - plannedBotCount);
  const selectedConfig = releasedConfigs.find((c) => c.configId === configId);

  useEffect(() => {
    if (reconnectState === "attempting-reconnect") { setStage("join"); setJoinStep(2); return; }
    if (reconnectState === "reconnect-failed") { setStage("join"); setJoinStep(0); }
  }, [reconnectState]);

  useEffect(() => {
    if (stage === "join" && roomPreview && joinStep === 0) setJoinStep(1);
  }, [joinStep, roomPreview, stage]);

  useEffect(() => {
    if (!preferredSeatId) return;
    if (!roomPreview || !openSeats.some((s) => s.seatId === preferredSeatId)) setPreferredSeatId(undefined);
  }, [openSeats, preferredSeatId, roomPreview]);

  function returnToGateway() {
    setInvited(false);
    setStage("gateway");
    setJoinStep(0);
    setPreferredSeatId(undefined);
    onClearRoomPreview?.();
  }

  function chooseStage(nextStage: OnlineSetupStage) {
    setInvited(false);
    if (nextStage === "create") { onClearRoomPreview?.(); setStage("create"); return; }
    if (nextStage === "join") { setStage("join"); setJoinStep(roomPreview ? 1 : 0); }
  }

  function handleChangeJoinRoomCode(code: string) {
    setJoinRoomCode(code.toUpperCase());
    setPreferredSeatId(undefined);
    onClearRoomPreview?.();
  }

  // A refused room code is said under the code field itself, not in a banner above the form.
  const codeError = error && stage === "join" && joinStep === 0 && !showInvitation && reconnectState !== "reconnect-failed" ? error : null;
  const showBanner =
    (Boolean(error) && !codeError) || (stage === "join" && (reconnectState === "attempting-reconnect" || reconnectState === "reconnect-failed"));
  const bannerTone = error || reconnectState === "reconnect-failed" ? "danger" : reconnectState === "attempting-reconnect" ? "waiting" : "neutral";
  const bannerEyebrow = error || reconnectState === "reconnect-failed" ? "Problem" : reconnectState === "attempting-reconnect" ? "Rejoining" : "Online play";
  const bannerHeadline =
    error ? "That did not work." :
    reconnectState === "reconnect-failed" ? "Could not get back into your room." :
    reconnectState === "attempting-reconnect" ? "Taking you back to your room…" : "Create a room or join a table.";
  const bannerCopy =
    error ? error :
    reconnectState === "reconnect-failed" ? "The room may have ended. Enter its code to try again, or start a new one." :
    reconnectState === "attempting-reconnect" ? "This browser was seated at a table. Checking that it is still there." : "Host a table or join one by room code.";

  const title = showInvitation ? "You have a seat" : stage === "gateway" ? "Online" : stage === "create" ? "Host a room" : "Join room";
  const subtitle =
    showInvitation ? "A friend is holding a place for you at their table." :
    stage === "gateway" ? "Open a room, or join one with its code." :
    stage === "create" ? "Seat the table, pick the map, and send the invite link." :
    "Enter the code, pick a seat, and join before the game starts.";

  return (
    <SetupShell
      eyebrow={showInvitation ? "Hudson Hustle" : "Rooms"}
      title={title}
      lead={subtitle}
      backgroundImageUrl={setupHeroImageUrl}
      modeSwitch={
        stage === "gateway" || showInvitation ? null : (
          <ModeSwitch
            value={stage}
            options={[
              { value: "create", label: "Host a room" },
              { value: "join", label: "Join room" }
            ]}
            onChange={chooseStage}
          />
        )
      }
      backAction={
        stage === "gateway"
          ? onBack ? <SetupBackButton onClick={onBack}>Back</SetupBackButton> : null
          : <SetupBackButton onClick={returnToGateway}>Back</SetupBackButton>
      }
      preflight={
        stage === "create" ? (
          <CreateRoomPreflight
            hostName={hostName}
            playerCount={playerCount}
            plannedBotCount={plannedBotCount}
            turnTimeLimitSeconds={turnTimeLimitSeconds}
            selectedConfig={selectedConfig}
            configId={configId}
          />
        ) : stage === "join" && !showInvitation ? (
          <JoinRoomPreflight
            step={joinStep}
            joinRoomCode={joinRoomCode}
            roomPreview={roomPreview}
            openSeatCount={openSeats.length}
            preferredSeatId={preferredSeatId}
          />
        ) : undefined
      }
    >
      {showBanner ? (
        <div className="setup-counter__status">
          <StateSurface
            tone={bannerTone}
            eyebrow={bannerEyebrow}
            headline={bannerHeadline}
            copy={bannerCopy}
            // Offered only while the seat is still saved: then loading the page again tries it again.
            // When the room itself is gone there is nothing to retry.
            action={reconnectState === "reconnect-failed" && savedRoomCode() !== null ? <Button onClick={() => window.location.reload()}>Try again</Button> : undefined}
          />
        </div>
      ) : null}

      {stage === "gateway" ? (
        <OnlineGateway
          onStartGame={() => chooseStage("create")}
          onJoinRoom={() => chooseStage("join")}
        />
      ) : null}

      {stage === "create" ? (
        <CreateRoomFlow
          releasedConfigs={releasedConfigs}
          isCreatingRoom={isCreatingRoom}
          hostName={hostName}
          playerCount={playerCount}
          configId={configId}
          turnTimeLimitSeconds={turnTimeLimitSeconds}
          botSeatIds={botSeatIds}
          botDifficulty={botDifficulty}
          onChangeBotDifficulty={setBotDifficulty}
          setupSeatIds={setupSeatIds}
          plannedBotCount={plannedBotCount}
          plannedHumanOpenSeats={plannedHumanOpenSeats}
          selectedConfig={selectedConfig}
          onChangeHostName={setHostName}
          onChangePlayerCount={setPlayerCount}
          onChangeConfigId={setConfigId}
          onChangeTurnTimeLimit={setTurnTimeLimitSeconds}
          onToggleBotSeat={(seatId) =>
            setBotSeatIds((curr) => curr.includes(seatId) ? curr.filter((id) => id !== seatId) : [...curr, seatId])
          }
          onCreateRoom={(form) => {
            rememberName(form.hostName);
            onCreateRoom(form);
          }}
        />
      ) : null}

      {showInvitation && initialJoinRoomCode ? (
        <InviteLanding
          roomCode={initialJoinRoomCode}
          room={roomPreview}
          looking={!inviteAnswered}
          releasedConfigs={releasedConfigs}
          playerName={joinPlayerName}
          onChangePlayerName={setJoinPlayerName}
          onJoin={(seatId) => joinAs({ roomCode: initialJoinRoomCode, playerName: joinPlayerName.trim() || t("Player"), preferredSeatId: seatId })}
          joining={pendingRequest === "join"}
          onUseAnotherCode={() => setInvited(false)}
        />
      ) : null}

      {stage === "join" && !showInvitation && reconnectState !== "attempting-reconnect" ? (
        <JoinRoomFlow
          step={joinStep}
          roomPreview={roomPreview}
          openSeats={openSeats}
          joinRoomCode={joinRoomCode}
          joinPlayerName={joinPlayerName}
          preferredSeatId={preferredSeatId}
          onChangeStep={setJoinStep}
          onChangeJoinRoomCode={handleChangeJoinRoomCode}
          onChangeJoinPlayerName={setJoinPlayerName}
          onChangePreferredSeatId={setPreferredSeatId}
          onPreviewRoom={onPreviewRoom}
          onJoinRoom={joinAs}
          pending={pendingRequest === "preview" || pendingRequest === "join" ? pendingRequest : null}
          codeError={codeError}
        />
      ) : null}
    </SetupShell>
  );
}
