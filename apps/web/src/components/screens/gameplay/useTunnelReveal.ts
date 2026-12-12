import { useState } from "react";
import { getCityName, type GameEvent, type GameState, type MapConfig } from "@hudson-hustle/game-core";
import type { TunnelRevealView } from "../../ui/game";

/** A tunnel claim whose reveal has not reached its verdict yet, so the table must not show its result. */
export interface HeldTunnelClaim {
  routeId: string;
  playerId: string;
  points: number;
}

/** Every tunnel attempt among `events`, oldest first, in the form the reveal draws. */
export function tunnelRevealsFromEvents(
  events: GameEvent[],
  players: Array<{ id: string; name: string }>,
  config: MapConfig
): TunnelRevealView[] {
  const reveals: TunnelRevealView[] = [];
  for (const event of events) {
    if ((event.type !== "route_claimed" && event.type !== "tunnel_failed") || !event.tunnel) {
      continue;
    }
    const route = config.routes.find((candidate) => candidate.id === event.routeId);
    reveals.push({
      key: String(event.seq),
      playerId: event.playerId,
      playerName: players.find((player) => player.id === event.playerId)?.name ?? "A player",
      routeId: event.routeId,
      routeLabel: route ? `${getCityName(config, route.from)} → ${getCityName(config, route.to)}` : "",
      cards: event.tunnel.cards,
      extraCost: event.tunnel.extraCost,
      paidColor: event.tunnel.color ?? null,
      claimed: event.type === "route_claimed",
      points: event.type === "route_claimed" ? event.points : 0
    });
  }
  return reveals;
}

/**
 * The tunnel attempts that have just happened, played one after another until each is dismissed.
 * Attempts already in the log when the screen appears are not replayed.
 */
export function useTunnelReveal(
  game: GameState,
  config: MapConfig
): {
  reveal: TunnelRevealView | null;
  /** Claims the table should still draw as open: their cards have not all turned over. */
  held: HeldTunnelClaim[];
  /** A reveal is on screen or waiting and its outcome is not out yet. */
  playing: boolean;
  settle: () => void;
  dismiss: () => void;
} {
  const [queue, setQueue] = useState<TunnelRevealView[]>([]);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  const [seenSeq, setSeenSeq] = useState<number | null>(null);
  const latestSeq = game.events.at(-1)?.seq ?? 0;

  // Queued while rendering, not in an effect: the table must never draw a frame that shows the
  // outcome of a tunnel whose cards have not turned over.
  if (seenSeq !== latestSeq) {
    if (seenSeq !== null) {
      const fresh = tunnelRevealsFromEvents(
        game.events.filter((event) => event.seq > seenSeq),
        game.players,
        config
      );
      if (fresh.length > 0) {
        setQueue((waiting) => [...waiting, ...fresh]);
      }
    }
    setSeenSeq(latestSeq);
  }

  const reveal = queue[0] ?? null;
  const unsettled = queue.filter((entry) => entry.key !== settledKey);

  return {
    reveal,
    held: unsettled.filter((entry) => entry.claimed).map((entry) => ({ routeId: entry.routeId, playerId: entry.playerId, points: entry.points })),
    playing: unsettled.length > 0,
    settle: () => setSettledKey(reveal?.key ?? null),
    dismiss: () => setQueue((waiting) => waiting.slice(1))
  };
}
