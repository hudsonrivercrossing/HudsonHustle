import { TUNNEL_REVEAL_COUNT, canPay, closingTwinClaim, drawsRemaining, type GameState, type MapConfig, type RouteDef, type TrainCard, type TrainCardColor } from "@hudson-hustle/game-core";
import { tableMessage, type TableLine, type TableMessage } from "../../ui/game";

/** Whether the viewer may take a card from the market or deck right now. */
export function canDrawCards(game: GameState, canAct: boolean): boolean {
  return canAct && drawsRemaining(game) > 0;
}

/** Why the selected route offers no claim buttons, in the order a player would want to hear it. */
export function getRouteUnavailableReason({
  game,
  config,
  routeId,
  canAct
}: {
  game: GameState;
  config: MapConfig;
  routeId: string;
  canAct: boolean;
}): TableLine | null {
  const route = config.routes.find((candidate) => candidate.id === routeId);
  if (!route) {
    return null;
  }
  const nameOf = (playerId: string) => game.players.find((player) => player.id === playerId)?.name ?? "another player";

  const claim = game.routeClaims.find((entry) => entry.routeId === route.id);
  if (claim) {
    return tableMessage("alreadyClaimedBy", { player: nameOf(claim.playerId) });
  }

  const twinClaim = closingTwinClaim(route, game.routeClaims, game.players.length, config);
  if (twinClaim) {
    return tableMessage("parallelClosed", { seats: game.players.length, player: nameOf(twinClaim.playerId) });
  }

  if (game.phase === "gameOver") {
    return "The game is over.";
  }
  if (!canAct) {
    return "Wait for your turn to claim a route.";
  }
  if (game.phase !== "main") {
    return "Choose your tickets before claiming a route.";
  }
  if (game.turn.stage !== "idle") {
    return "Finish drawing before claiming a route.";
  }
  const viewer = game.players[game.activePlayerIndex];
  if (viewer.trainsLeft < route.length) {
    return tableMessage("needsTrains", { needed: route.length, left: viewer.trainsLeft });
  }
  return notEnoughCards(viewer.hand, route);
}

/** The price of a route in cards, in the words a player would use. What a tunnel may add is said beside it, by describeTunnelRisk. */
export function describeRouteCost(route: RouteDef): TableMessage {
  return tableMessage("routeCost", { length: route.length, color: route.color, locomotives: route.locomotiveCost ?? 0 });
}

/**
 * How many cards beyond the route's price the hand could still pay, in the best of the colours it
 * can claim with. Zero means any surcharge at all makes the claim fail.
 */
export function tunnelSpareCards(hand: ReadonlyArray<TrainCard>, route: RouteDef, colors: ReadonlyArray<TrainCardColor>): number {
  let best = 0;
  for (const color of colors) {
    let spare = 0;
    // The most a tunnel can add to its price is one for each card turned over.
    while (spare < TUNNEL_REVEAL_COUNT && canPay(hand, color, route.length + spare + 1, route.locomotiveCost ?? 0)) {
      spare += 1;
    }
    best = Math.max(best, spare);
  }
  return best;
}

/**
 * What claiming a tunnel risks, said before the player commits: how the surcharge is drawn, what a
 * failed claim costs, and how much room this hand has. Empty for any other route. `colors` are the
 * colours the player can claim with now; with none there is no claim to warn about, only the rule.
 */
export function describeTunnelRisk(route: RouteDef, hand: ReadonlyArray<TrainCard>, colors: ReadonlyArray<TrainCardColor>): TableLine[] {
  if (route.type !== "tunnel") {
    return [];
  }
  const lines: TableLine[] = [
    tableMessage("tunnelRule", {}),
    "If you cannot pay the extra, the claim fails and your turn is spent. You keep your cards."
  ];
  if (colors.length > 0) {
    const spare = tunnelSpareCards(hand, route, colors);
    lines.push(
      spare === 0
        ? "You have no spare cards: any extra cost fails this claim."
        : spare >= TUNNEL_REVEAL_COUNT
          ? "You can cover the most it can cost."
          : tableMessage("canCover", { count: spare })
    );
  }
  return lines;
}

/** The cards are short: what the hand holds toward this route. */
function notEnoughCards(hand: TrainCard[], route: RouteDef): TableMessage {
  const locomotives = hand.filter((card) => card.color === "locomotive").length;
  if (route.color === "gray") {
    const counts = new Map<string, number>();
    for (const card of hand) {
      if (card.color !== "locomotive") {
        counts.set(card.color, (counts.get(card.color) ?? 0) + 1);
      }
    }
    const best = [...counts.entries()].sort((left, right) => right[1] - left[1])[0];
    return best ? tableMessage("notEnoughBestSet", { count: best[1], color: best[0], locomotives }) : tableMessage("notEnoughOnlyLocomotives", { locomotives });
  }
  const matching = hand.filter((card) => card.color === route.color).length;
  return tableMessage("notEnoughOfColor", { count: matching, color: route.color, locomotives });
}
