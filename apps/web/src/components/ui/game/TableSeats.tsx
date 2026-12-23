import type { JSX } from "react";
import { useMapWords } from "./mapWords";
export interface TableSeat {
  id: string;
  name: string;
  color: string;
  trainsLeft: number;
  stationsLeft: number;
  ticketCount: number;
  score: number;
  avatarName?: string | null;
}

interface TableSeatsProps {
  seats: TableSeat[];
  activePlayerId: string | null;
  viewerPlayerId: string;
  playerPalette: Record<string, string>;
  /** Turns left for each player once the final round has begun; null before that. */
  finalRound?: boolean;
}

/** Everyone at the table: who they are on the map, what they have left, and their score. */
export function TableSeats({ seats, activePlayerId, viewerPlayerId, playerPalette, finalRound = false }: TableSeatsProps): JSX.Element {
  const words = useMapWords();
  return (
    <ul className="table-seats" aria-label={words.reword("Players")}>
      {seats.map((seat) => {
        const active = seat.id === activePlayerId;
        const counts = `${seat.trainsLeft} ${words.train(2)} · ${seat.stationsLeft} ${words.station(seat.stationsLeft)} · ${seat.ticketCount} ${words.ticket(seat.ticketCount)}`;
        return (
          <li
            key={seat.id}
            className={["table-seat", active ? "table-seat--active" : ""].filter(Boolean).join(" ")}
            style={{ ["--seat-color" as string]: playerPalette[seat.color] }}
            aria-current={active ? "true" : undefined}
          >
            <span className="table-seat__token">
              {seat.avatarName ? <img src={`/avatars/avatar-${seat.avatarName}.svg`} alt="" /> : null}
            </span>
            <span className="table-seat__who">
              <strong className="table-seat__name" title={seat.name}>
                {seat.name}
                {seat.id === viewerPlayerId ? <span className="table-seat__you">{words.reword(" (you)")}</span> : null}
              </strong>
              <span className="table-seat__counts" title={counts}>
                {counts}
              </span>
            </span>
            <span className="table-seat__score" aria-label={words.say("score", { points: seat.score })}>
              {seat.score}
            </span>
          </li>
        );
      })}
      {finalRound ? <li className="table-seats__final">{words.reword("Final round")}</li> : null}
    </ul>
  );
}
