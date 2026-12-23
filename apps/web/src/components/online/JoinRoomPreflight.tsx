import type { JSX } from "react";
import { useLanguage } from "../../app/language";
import { useNames } from "../../app/namesInLanguage";
import type { RoomSummary } from "@hudson-hustle/game-core";
import { MapThumbnail, SetupSummaryRow, SetupTicketSlip } from "../setup";
import type { SetupFlowStep } from "./multiplayerSetup.types";

interface JoinRoomPreflightProps {
  step: SetupFlowStep;
  joinRoomCode: string;
  roomPreview: RoomSummary | null;
  openSeatCount: number;
  preferredSeatId: string | undefined;
}

export function JoinRoomPreflight({
  step,
  joinRoomCode,
  roomPreview,
  openSeatCount,
  preferredSeatId
}: JoinRoomPreflightProps): JSX.Element {
  const names = useNames();
  const previewConfig = roomPreview
    ? { configId: roomPreview.configId, mapName: names.mapName(roomPreview.configId, roomPreview.mapName), version: roomPreview.configVersion }
    : null;

  const { t, say } = useLanguage();
  return (
    <div className="setup-preflight-card">
      <span className="setup-preflight-card__eyebrow">{t(roomPreview ? "Room details" : "Room code")}</span>
      {previewConfig ? (
        <MapThumbnail configId={previewConfig.configId} mapName={previewConfig.mapName} version={previewConfig.version} />
      ) : (
        <SetupTicketSlip ariaLabel="No room preview yet" label="Room" value={joinRoomCode || "------"} />
      )}
      {step > 0 || roomPreview ? (
        <div className="setup-summary-stack">
          <SetupSummaryRow label="Room" value={joinRoomCode || "------"} />
          {roomPreview ? <SetupSummaryRow label="Status" value={say("openSeats", { count: openSeatCount })} /> : null}
          {step >= 2 ? <SetupSummaryRow label="Seat" value={preferredSeatId ? say("seat", { number: preferredSeatId.replace("seat-", "") }) : "Pick one"} /> : null}
        </div>
      ) : null}
    </div>
  );
}
