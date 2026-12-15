import { useEffect, useRef, useState } from "react";
import { getCityName, type GameEvent, type GameState, type MapConfig } from "@hudson-hustle/game-core";
import type { ClaimQuoteView } from "../../ui/game";

/**
 * The line to show for the newest claim among these events: a route claimed or a station built whose
 * route or station carries a quote. Null when none does, which is every map that has no quotes.
 */
export function claimQuoteFromEvents(
  events: GameEvent[],
  config: MapConfig,
  players: Array<{ id: string; name: string; color: string }>
): Omit<ClaimQuoteView, "color"> & { seatColor: string } | null {
  for (const event of [...events].reverse()) {
    if (event.type !== "route_claimed" && event.type !== "station_built") continue;
    const route = event.type === "route_claimed" ? config.routes.find((candidate) => candidate.id === event.routeId) : undefined;
    const city = event.type === "station_built" ? config.cities.find((candidate) => candidate.id === event.cityId) : undefined;
    const quote = route?.quote ?? city?.quote;
    if (!quote) continue;
    const player = players.find((candidate) => candidate.id === event.playerId);
    return {
      key: String(event.seq),
      playerName: player?.name ?? "A player",
      seatColor: player?.color ?? "",
      place: route ? `${getCityName(config, route.from)} → ${getCityName(config, route.to)}` : (city?.name ?? ""),
      quote
    };
  }
  return null;
}

/**
 * The quote for the claim that has just happened, until it is dismissed. Claims already in the log
 * when the screen appears are not replayed.
 */
export function useClaimQuote(game: GameState, config: MapConfig, palette: Record<string, string>): { view: ClaimQuoteView | null; dismiss: () => void } {
  const [view, setView] = useState<ClaimQuoteView | null>(null);
  const lastSeq = useRef<number | null>(null);
  const latestSeq = game.events.at(-1)?.seq ?? 0;

  useEffect(() => {
    const seenUpTo = lastSeq.current;
    lastSeq.current = latestSeq;
    if (seenUpTo === null) {
      return;
    }
    const found = claimQuoteFromEvents(
      game.events.filter((event) => event.seq > seenUpTo),
      config,
      game.players
    );
    if (found) {
      const { seatColor, ...rest } = found;
      setView({ ...rest, color: palette[seatColor] ?? seatColor });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [latestSeq]);

  return { view, dismiss: () => setView(null) };
}
