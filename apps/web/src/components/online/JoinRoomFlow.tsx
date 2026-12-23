import { useLanguage } from "../../app/language";
import { useNames } from "../../app/namesInLanguage";
import { useEffect, useRef } from "react";
import type { JSX } from "react";
import type { RoomSummary } from "@hudson-hustle/game-core";
import { FormField } from "../ui/primitives/FormField";
import { Button } from "../ui/primitives/Button";
import { MapThumbnail, SetupActions, SetupStepPanel, TokenButton } from "../setup";
import type { SetupFlowStep } from "./multiplayerSetup.types";

const ROOM_CODE_LENGTH = 6;

interface OpenSeat {
  seatId: string;
  playerName: string | null;
}

interface JoinRoomFlowProps {
  step: SetupFlowStep;
  roomPreview: RoomSummary | null;
  openSeats: OpenSeat[];
  joinRoomCode: string;
  joinPlayerName: string;
  preferredSeatId: string | undefined;
  onChangeStep: (step: SetupFlowStep) => void;
  onChangeJoinRoomCode: (v: string) => void;
  onChangeJoinPlayerName: (v: string) => void;
  onChangePreferredSeatId: (v: string | undefined) => void;
  onPreviewRoom: (code: string) => void;
  onJoinRoom: (form: { roomCode: string; playerName: string; preferredSeatId?: string }) => void;
  /** The request in flight, if any; its button shows it and cannot be pressed twice. */
  pending?: "preview" | "join" | null;
  /** Why the code was refused, said under the field it belongs to. */
  codeError?: string | null;
}

export function JoinRoomFlow({
  step,
  roomPreview,
  openSeats,
  joinRoomCode,
  joinPlayerName,
  preferredSeatId,
  onChangeStep,
  onChangeJoinRoomCode,
  onChangeJoinPlayerName,
  onChangePreferredSeatId,
  onPreviewRoom,
  onJoinRoom,
  pending = null,
  codeError = null
}: JoinRoomFlowProps): JSX.Element {
  const codeComplete = joinRoomCode.length >= ROOM_CODE_LENGTH;
  const { t, say } = useLanguage();
  const names = useNames();

  // Each step replaces the last one on screen. Focus goes with it, to the step's first control,
  // instead of falling back to the top of the page.
  const rootRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // On a touch screen, focusing a text field opens the keyboard over the step that has just appeared.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    rootRef.current?.querySelector<HTMLElement>(touch ? ".token-button, button:not([disabled])" : "input, .token-button, button:not([disabled])")?.focus();
  }, [step]);

  return (
    <div className="setup-flow-grid setup-flow-grid--join" data-testid="join-room-panel" ref={rootRef}>
      {step === 0 ? (
        <SetupStepPanel eyebrow="Now" title="Room code" meta="Check the table before choosing a seat">
          <form
            className="setup-field-grid setup-field-grid--launch"
            onSubmit={(event) => {
              event.preventDefault();
              if (codeComplete) {
                onPreviewRoom(joinRoomCode);
              }
            }}
          >
            <FormField label="Room code" helper={`${ROOM_CODE_LENGTH}-character code`} error={codeError ? <span id="room-code-error" role="alert">{t(codeError)}</span> : undefined}>
              <input
                value={joinRoomCode}
                aria-invalid={codeError ? true : undefined}
                aria-describedby={codeError ? "room-code-error" : undefined}
                onChange={(e) => onChangeJoinRoomCode(e.target.value)}
                maxLength={ROOM_CODE_LENGTH}
                placeholder="------"
                autoCapitalize="characters"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="go"
              />
            </FormField>
            <Button type="submit" className="join-preview-button" disabled={!codeComplete} loading={pending === "preview"}>
              Preview
            </Button>
          </form>
          {roomPreview ? (
            <div className="room-preview room-preview--ticket">
              <MapThumbnail configId={roomPreview.configId} mapName={names.mapName(roomPreview.configId, roomPreview.mapName)} version={roomPreview.configVersion} />
              <p className="muted-copy">
                {roomPreview.turnTimeLimitSeconds === 0 ? t("Untimed") : say("seconds", { seconds: roomPreview.turnTimeLimitSeconds })} · {say("openSeats", { count: openSeats.length })}
              </p>
            </div>
          ) : null}
        </SetupStepPanel>
      ) : null}

      {step === 1 ? (
        <SetupStepPanel
          eyebrow="Now"
          title="Seat"
          meta={roomPreview ? say("openSeats", { count: openSeats.length }) : "Preview a room to reveal seats."}
          actions={
            <SetupActions>
              <Button onClick={() => onChangeStep(0)}>Back</Button>
              <Button
                variant="primary"
                disabled={!roomPreview || !preferredSeatId || !openSeats.some((s) => s.seatId === preferredSeatId)}
                onClick={() => onChangeStep(2)}
              >
                Take a seat
              </Button>
            </SetupActions>
          }
        >
          {roomPreview ? (
            <div className="seat-choice-row">
              {openSeats.map((seat) => (
                <TokenButton
                  key={seat.seatId}
                  label={say("seat", { number: seat.seatId.replace("seat-", "") })}
                  tone="open"
                  selected={preferredSeatId === seat.seatId}
                  onClick={() => onChangePreferredSeatId(seat.seatId)}
                />
              ))}
            </div>
          ) : null}
          {roomPreview && openSeats.length === 0 ? (
            <p className="muted-copy room-preview__empty">{t("No open human seats left in this room.")}</p>
          ) : null}
        </SetupStepPanel>
      ) : null}

      {step === 2 ? (
        <form
          className="setup-form"
          onSubmit={(event) => {
            event.preventDefault();
            onJoinRoom({ roomCode: joinRoomCode, playerName: joinPlayerName.trim() || "Player", preferredSeatId });
          }}
        >
        <SetupStepPanel
          eyebrow="Now"
          title="Join the room"
          meta="Type a name and join"
          actions={
            <SetupActions>
              <Button onClick={() => onChangeStep(1)}>Back</Button>
              <Button type="submit" variant="primary" loading={pending === "join"}>
                Join room
              </Button>
            </SetupActions>
          }
        >
          <FormField label="Your name">
            <input value={joinPlayerName} maxLength={24} autoComplete="nickname" enterKeyHint="go" onChange={(e) => onChangeJoinPlayerName(e.target.value)} />
          </FormField>
        </SetupStepPanel>
        </form>
      ) : null}
    </div>
  );
}
