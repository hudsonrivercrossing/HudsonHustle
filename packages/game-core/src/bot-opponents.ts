// What a bot can work out about its rivals from what everyone at the table has seen: which
// tickets each one is probably building, which open routes it still wants, and which cards it
// must be holding. Nothing here reads a hidden hand, ticket or the deck order.
import type { MapConfig, RouteDef, TicketDef, TrainCardFace } from "./types.js";
import { isRouteOpen, trainDeckCounts } from "./rules.js";
import { countHand, getAvailableRoutes, type BotDecisionContext } from "./bot-shared.js";

export interface RivalRead {
  playerId: string;
  /** For each open route, how likely this rival still wants it, 0..1. */
  routeDemand: Map<string, number>;
  /** Tickets this rival plausibly holds, most likely first, weights 0..1. */
  likelyTickets: Array<{ ticket: TicketDef; weight: number }>;
  /** Lower bound on each face in the rival's hand: market draws minus cards spent, clamped to 0..handCount. */
  knownCards: Map<TrainCardFace, number>;
}

interface Distances {
  index: Map<string, number>;
  dist: Float64Array;
  /** The route taken first on the cheapest way from i to j, or null. */
  next: Array<RouteDef | null>;
  size: number;
}

/** Cheapest cost between every pair of cities over `routes`, with the first step of each way. */
function allPairs(config: MapConfig, routes: RouteDef[], cost: (route: RouteDef) => number): Distances {
  const size = config.cities.length;
  const index = new Map(config.cities.map((city, position) => [city.id, position]));
  const dist = new Float64Array(size * size).fill(Number.POSITIVE_INFINITY);
  const next: Array<RouteDef | null> = Array(size * size).fill(null);
  for (let city = 0; city < size; city += 1) {
    dist[city * size + city] = 0;
  }
  for (const route of routes) {
    const from = index.get(route.from);
    const to = index.get(route.to);
    if (from === undefined || to === undefined) {
      continue;
    }
    const price = cost(route);
    if (price < dist[from * size + to]!) {
      dist[from * size + to] = price;
      dist[to * size + from] = price;
      next[from * size + to] = route;
      next[to * size + from] = route;
    }
  }
  for (let via = 0; via < size; via += 1) {
    for (let from = 0; from < size; from += 1) {
      const toVia = dist[from * size + via]!;
      if (toVia === Number.POSITIVE_INFINITY) {
        continue;
      }
      for (let to = 0; to < size; to += 1) {
        const total = toVia + dist[via * size + to]!;
        if (total < dist[from * size + to]!) {
          dist[from * size + to] = total;
          next[from * size + to] = next[from * size + via]!;
        }
      }
    }
  }
  return { index, dist, next, size };
}

function distance(table: Distances, from: string, to: string): number {
  const fromIndex = table.index.get(from);
  const toIndex = table.index.get(to);
  return fromIndex === undefined || toIndex === undefined ? Number.POSITIVE_INFINITY : table.dist[fromIndex * table.size + toIndex]!;
}

function pathBetween(table: Distances, from: string, to: string): RouteDef[] {
  const path: RouteDef[] = [];
  let cursor = from;
  for (let steps = 0; cursor !== to && steps < table.size; steps += 1) {
    const route = table.next[table.index.get(cursor)! * table.size + table.index.get(to)!];
    if (!route) {
      return [];
    }
    path.push(route);
    cursor = route.from === cursor ? route.to : route.from;
  }
  return cursor === to ? path : [];
}

const plainDistances = new WeakMap<MapConfig, Distances>();

function plainTable(config: MapConfig): Distances {
  let table = plainDistances.get(config);
  if (!table) {
    table = allPairs(config, config.routes, (route) => route.length);
    plainDistances.set(config, table);
  }
  return table;
}

/**
 * One seat's cheapest ways around the board: its own routes cost nothing, open routes their
 * length, and every other route is out of reach. `taken` are routes treated as claimed by
 * someone else, with the twin rule applied, to ask what losing them would cost.
 */
function networkTable(context: BotDecisionContext, playerId: string, taken: string[] = []): Distances {
  const { config, game } = context;
  const claims = game.routeClaims.concat(taken.map((routeId) => ({ routeId, playerId: "", colorUsed: "crimson" as const, cardsSpent: [], tunnelExtraCost: 0 })));
  const ownIds = new Set(game.routeClaims.filter((claim) => claim.playerId === playerId).map((claim) => claim.routeId));
  const usable = config.routes.filter((route) => ownIds.has(route.id) || isRouteOpen(route, claims, game.players.length, config));
  return allPairs(config, usable, (route) => (ownIds.has(route.id) ? 0 : route.length));
}

/**
 * How many more trains `playerId` would need for the worst hit of `tickets` if `routeId` were
 * taken from it, capped at `cap` (also when a ticket could no longer be finished at all).
 */
export function ticketDetour(context: BotDecisionContext, playerId: string, tickets: TicketDef[], routeId: string, cap: number): number {
  const now = networkTable(context, playerId);
  const using = tickets.filter((ticket) => pathBetween(now, ticket.from, ticket.to).some((route) => route.id === routeId));
  if (using.length === 0) {
    return 0;
  }
  const without = networkTable(context, playerId, [routeId]);
  return Math.max(
    ...using.map((ticket) => Math.min(cap, distance(without, ticket.from, ticket.to) - distance(now, ticket.from, ticket.to)))
  );
}

export function readRivals(context: BotDecisionContext): RivalRead[] {
  const { config, game, privateState } = context;
  const plain = plainTable(config);
  const open = getAvailableRoutes(config, game);
  const mine = new Set([...privateState.tickets, ...privateState.pendingTickets].map((ticket) => ticket.id));
  const candidates = config.tickets.filter((ticket) => !mine.has(ticket.id));
  const moves = game.moves ?? [];

  return game.players
    .filter((player) => player.id !== privateState.playerId)
    .map((player) => {
      const table = networkTable(context, player.id);

      const likelyTickets = candidates
        .map((ticket) => {
          const base = distance(plain, ticket.from, ticket.to);
          const withNet = distance(table, ticket.from, ticket.to);
          const weight = base > 0 && Number.isFinite(base) && Number.isFinite(withNet) ? Math.min(1, Math.max(0, (base - withNet) / base)) : 0;
          return { ticket, weight };
        })
        .filter((entry) => entry.weight > 0)
        .sort((left, right) => right.weight - left.weight || left.ticket.id.localeCompare(right.ticket.id))
        .slice(0, Math.max(0, player.ticketCount * 2));

      const routeDemand = new Map(open.map((route) => [route.id, 0]));
      for (const { ticket, weight } of likelyTickets) {
        for (const route of pathBetween(table, ticket.from, ticket.to)) {
          if (routeDemand.has(route.id)) {
            routeDemand.set(route.id, Math.min(1, routeDemand.get(route.id)! + weight));
          }
        }
      }

      const knownCards = new Map<TrainCardFace, number>();
      const add = (face: TrainCardFace, amount: number) => knownCards.set(face, Math.max(0, (knownCards.get(face) ?? 0) + amount));
      for (const move of moves) {
        if (move.playerId !== player.id) {
          continue;
        }
        if (move.type === "card_drawn" && move.source === "market") {
          add(move.color, 1);
        } else if (move.type === "route_claimed") {
          const claim = game.routeClaims.find((entry) => entry.routeId === move.routeId && entry.playerId === player.id);
          claim?.cardsSpent.forEach((face) => add(face, -1));
        }
      }
      for (const [face, count] of knownCards) {
        knownCards.set(face, Math.min(count, player.handCount));
      }

      return { playerId: player.id, routeDemand, likelyTickets, knownCards };
    });
}

/** Cards neither in my hand, the market nor any rival's known cards: what the deck and discard can still give. */
export function unseenCards(context: BotDecisionContext, rivals: RivalRead[]): Map<TrainCardFace, number> {
  const unseen = trainDeckCounts();
  const remove = (face: TrainCardFace, amount: number) => unseen.set(face, Math.max(0, (unseen.get(face) ?? 0) - amount));
  for (const [face, count] of countHand(context.privateState.hand)) {
    remove(face, count);
  }
  for (const card of context.game.market) {
    remove(card.color, 1);
  }
  for (const rival of rivals) {
    for (const [face, count] of rival.knownCards) {
      remove(face, count);
    }
  }
  return unseen;
}
