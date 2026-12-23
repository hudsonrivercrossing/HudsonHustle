import type { JSX } from "react";
import { DepartureBoardTile } from "../setup";

interface OnlineGatewayProps {
  onStartGame: () => void;
  onJoinRoom: () => void;
}

export function OnlineGateway({ onStartGame, onJoinRoom }: OnlineGatewayProps): JSX.Element {
  return (
    <div className="setup-entry-grid setup-entry-grid--artifacts" data-testid="online-mode-gateway">
      <DepartureBoardTile
        onClick={onStartGame}
        testId="online-start-game"
        ariaLabel="Start an online room"
        kicker="I am hosting"
        code="START_"
        copy="Seat the table, pick the map, then send the invite link."
        status="Room details"
      />
      <DepartureBoardTile
        onClick={onJoinRoom}
        testId="online-join-room"
        ariaLabel="Join an online room"
        kicker="I have a room code"
        code="JOIN__"
        copy="See who is there, then pick a seat."
        status="Room code"
      />
    </div>
  );
}
