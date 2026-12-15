import { getCityName, type GameEvent, type MapConfig } from "@hudson-hustle/game-core";
import { tableMessage, type GameplayNotification, type TableMessage } from "../../ui/game";

export interface NotificationContext {
  players: Array<{ id: string; name: string }>;
  config: MapConfig;
}

/** Cards one player has drawn so far this turn, held back so the turn reads as one notification. */
export interface PendingDraws {
  playerId: string;
  /** Faces taken from the open market, which everyone saw. */
  faceUp: string[];
  /** How many came from the deck; their faces are the drawer's secret. */
  fromDeck: number;
}

export type NotificationMessage = Pick<GameplayNotification, "message" | "tone">;

/** Both ends of a route as the board writes them, or its id when the map does not have it. */
function routeName(config: MapConfig, routeId: string): string {
  const route = config.routes.find((candidate) => candidate.id === routeId);
  return route ? `${getCityName(config, route.from)} → ${getCityName(config, route.to)}` : routeId;
}

/**
 * What a finished turn did, for the player who is about to pass it on and for the next one at the
 * same screen. Said from the move the rules recorded, with the names the reader is shown. Null for
 * an event that does not end a turn.
 */
export function turnSummaryMessage(move: GameEvent, context: NotificationContext): TableMessage | null {
  if (move.type === "game_over") {
    return null;
  }
  const player = context.players.find((candidate) => candidate.id === move.playerId)?.name ?? "A player";
  switch (move.type) {
    case "card_drawn":
      return tableMessage("finishedDrawing", { player });
    case "route_claimed":
      return tableMessage("claimed", { player, route: routeName(context.config, move.routeId) });
    case "tunnel_failed":
      return tableMessage("tunnelSurchargeUnpaid", { player });
    case "station_built":
      return tableMessage("builtStation", { player, city: getCityName(context.config, move.cityId) });
    case "tickets_kept":
      return tableMessage("keptNewTickets", { player, count: move.count });
    default:
      return null;
  }
}

/**
 * Turns game events into the notifications players see.
 * Pure: pass in the draws held from earlier calls and keep the ones it returns.
 */
export function notificationsFromEvents(
  events: GameEvent[],
  context: NotificationContext,
  pendingDraws: PendingDraws | null
): { messages: NotificationMessage[]; pendingDraws: PendingDraws | null } {
  const messages: NotificationMessage[] = [];
  let pending = pendingDraws;
  const nameOf = (playerId: string) => context.players.find((player) => player.id === playerId)?.name ?? "A player";

  function flushDraws() {
    if (pending && pending.faceUp.length + pending.fromDeck > 0) {
      messages.push({ message: tableMessage("drewCards", { player: nameOf(pending.playerId), faceUp: pending.faceUp, fromDeck: pending.fromDeck }), tone: "neutral" });
    }
    pending = null;
  }

  for (const event of events) {
    switch (event.type) {
      case "card_drawn":
        if (pending && pending.playerId !== event.playerId) {
          flushDraws();
        }
        pending = {
          playerId: event.playerId,
          faceUp: event.source === "market" ? [...(pending?.faceUp ?? []), event.color] : pending?.faceUp ?? [],
          fromDeck: (pending?.fromDeck ?? 0) + (event.source === "deck" ? 1 : 0)
        };
        break;
      case "route_claimed":
        flushDraws();
        messages.push({
          // What the tunnel added is the tail of the sentence; an ordinary route has none.
          message: tableMessage("claimedFor", { player: nameOf(event.playerId), route: routeName(context.config, event.routeId), points: event.points, tunnelExtra: event.tunnel?.extraCost }),
          tone: "neutral"
        });
        break;
      case "tunnel_failed":
        flushDraws();
        messages.push({
          message: tableMessage("tunnelSurchargeOn", { player: nameOf(event.playerId), route: routeName(context.config, event.routeId), needed: event.tunnel?.extraCost }),
          // The reveal itself says so over the table; this is the line that stays behind in the bar.
          tone: "neutral"
        });
        break;
      case "station_built":
        flushDraws();
        messages.push({ message: tableMessage("builtStation", { player: nameOf(event.playerId), city: getCityName(context.config, event.cityId) }), tone: "neutral" });
        break;
      case "final_round_triggered":
        flushDraws();
        messages.push({ message: tableMessage("triggeredFinalRound", { player: nameOf(event.playerId) }), tone: "warning" });
        break;
      case "game_over":
        flushDraws();
        messages.push({ message: "Final scores are in.", tone: "success" });
        break;
      case "turn_started":
        flushDraws();
        break;
      case "tickets_kept":
      case "tickets_drawn":
        break;
    }
  }

  return { messages, pendingDraws: pending };
}
