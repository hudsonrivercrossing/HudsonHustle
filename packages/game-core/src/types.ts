import type { RngSeed } from "./random.js";

export const trainCardColors = [
  "crimson",
  "amber",
  "emerald",
  "cobalt",
  "violet",
  "obsidian",
  "ivory",
  "rose"
] as const;

export type TrainCardColor = (typeof trainCardColors)[number];
export type TrainCardFace = TrainCardColor | "locomotive";
export type RouteColor = TrainCardColor | "gray";
export type RouteType = "normal" | "tunnel" | "ferry";
export type TicketBucket = "regular" | "long";
export type GamePhase = "initialTickets" | "main" | "ticketChoice" | "gameOver";
export type TurnStage = "idle" | "drawing" | "awaitingHandoff";
export type PlayerColor = "harbor-blue" | "signal-red" | "path-green" | "ferry-gold";

/** A line quoted from the text a map is drawn from. */
export interface PlaceQuote {
  text: string;
  /** Who says it, when it is someone's words. */
  speaker?: string;
  /** What it is written on or part of, when it is an inscription or a verse. */
  where?: string;
  /** Where in the text it is from, such as a chapter. */
  source?: string;
}

/**
 * The background text of a station, a route or a ticket in another language than the map was drawn
 * in. A part left out keeps the map's own. It changes no rule.
 */
export interface StoryTranslation {
  story?: string;
  /** Whose ticket it is, as this language writes the name. */
  person?: string;
  quote?: PlaceQuote;
  record?: PlaceRecordRow[];
}

/** A station's name in another language than the map was drawn in, and where that name sits when it needs other room. */
export interface CityNameTranslation {
  name: string;
  /** A shorter form for the board, when the name is too long to print there. */
  label?: string;
  /** The smaller line under the name; the map's own is kept when this is not given. */
  labelSub?: string;
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: "start" | "middle" | "end";
}

/** The languages a name can be given in besides the map's own. */
export type NameLanguage = "en" | "zh";

export interface CityDef {
  id: string;
  name: string;
  label?: string;
  /** A second, smaller line under the name on the board: the same name in another script. */
  labelSub?: string;
  /** The name for a reader of another language. The map's own name is shown where there is none. */
  translations?: Partial<Record<NameLanguage, CityNameTranslation>>;
  lat?: number;
  lon?: number;
  x: number;
  y: number;
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: "start" | "middle" | "end";
  /** A line of background for the player: history or the map's story. It changes no rule. */
  story?: string;
  /** A line from the map's source text, shown to the whole table when this is claimed. It changes no rule. */
  quote?: PlaceQuote;
  /** The fuller record on the place, a row to a question: what it was called, where it is now. It changes no rule. */
  record?: PlaceRecordRow[];
  /** The story, quote and record for a reader of another language. */
  storyTranslations?: Partial<Record<NameLanguage, StoryTranslation>>;
}

export interface PlaceRecordRow {
  label: string;
  text: string;
}

export interface RouteDef {
  id: string;
  from: string;
  to: string;
  length: number;
  color: RouteColor;
  type: RouteType;
  locomotiveCost?: number;
  twinGroup?: string;
  offset?: number;
  waypoints?: Array<{ x: number; y: number }>;
  /** A line of background for the player: history or the map's story. It changes no rule. */
  story?: string;
  /** A line from the map's source text, shown to the whole table when this is claimed. It changes no rule. */
  quote?: PlaceQuote;
  /** The story and quote for a reader of another language. */
  storyTranslations?: Partial<Record<NameLanguage, StoryTranslation>>;
}

export interface TicketDef {
  id: string;
  from: string;
  to: string;
  points: number;
  bucket: TicketBucket;
  /** A line of background for the player: history or the map's story. It changes no rule. */
  story?: string;
  /** The story for a reader of another language. */
  storyTranslations?: Partial<Record<NameLanguage, StoryTranslation>>;
  /** Whose ticket this is in the map's story, as the map writes the name: printed on the ticket. It changes no rule. */
  person?: string;
}

/** A map's own names for the pieces. Each is used for one and for many; any left out keeps its usual name. */
export interface MapVocabulary {
  /** The piece set down on a claimed route. */
  train?: string;
  /** The wild card. */
  locomotive?: string;
  ticket?: string;
  /** The piece a player builds in a city. */
  station?: string;
  /** What each card colour stands for. */
  cards?: Partial<Record<TrainCardColor, string>>;
  /** What the fuller record on a place is called, on the control that opens it. */
  placeRecord?: string;
  /** What is said while a tunnel claim turns its cards over. */
  tunnelMoment?: TunnelMomentPhrases;
}

/**
 * The lines of the tunnel moment in a map's own words. In any of them `{player}` is whoever is claiming,
 * `{card}` the card the claim is paid in, `{wild}` the wild card and `{count}` the number of extra cards.
 */
export interface TunnelMomentPhrases {
  /** The headline: who is trying the route. */
  title: string;
  /** What is being paid, and which cards will add to it. */
  paying: string;
  /** Under a turned-over card that adds nothing. */
  spare: string;
  /** The claim went through at no extra cost. */
  clear: string;
  /** Extra cards were owed and paid. */
  paid: string;
  /** Extra cards were owed and could not be paid. */
  failed: string;
  /** There was nothing left in the deck to turn over. */
  noCards: string;
}

export interface MapConfig {
  id: string;
  name: string;
  cities: CityDef[];
  routes: RouteDef[];
  tickets: TicketDef[];
  settings: {
    trainsPerPlayer: number;
    stationsPerPlayer: number;
    longestRouteBonus: number;
    stationValue: number;
  };
  typeLabelOverrides?: Record<string, string>;
  /** What this map calls the pieces, where it does not call them trains and tickets. It changes no rule. */
  vocabulary?: MapVocabulary;
  /** The language the map's names are written in (a BCP 47 tag such as "ja"), so they are set in the right type. */
  lang?: string;
  /** The map's name for a reader of another language. */
  nameTranslations?: Partial<Record<NameLanguage, string>>;
  /** Set on a copy of the map whose names have been put in the reader's language, so the board does not set them in the map's own face. */
  namesTranslated?: boolean;
}

export interface TrainCard {
  id: string;
  color: TrainCardFace;
}

export interface RouteClaim {
  routeId: string;
  playerId: string;
  colorUsed: TrainCardColor;
  cardsSpent: TrainCardFace[];
  tunnelExtraCost: number;
}

export interface StationPlacement {
  cityId: string;
  playerId: string;
}

export interface EndgameBreakdown {
  ticketDelta: number;
  completedTicketIds: string[];
  failedTicketIds: string[];
  stationBonus: number;
  longestRouteLength: number;
  longestRouteBonus: number;
}

export interface TicketProgress {
  ticket: TicketDef;
  completed: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  color: PlayerColor;
  hand: TrainCard[];
  tickets: TicketDef[];
  pendingTickets: TicketDef[];
  score: number;
  trainsLeft: number;
  stationsLeft: number;
  endgame?: EndgameBreakdown;
}

export interface TurnState {
  stage: TurnStage;
  drawsTaken: number;
  tookFaceUpLocomotive: boolean;
  summary: string | null;
  latestTunnelReveal: TrainCardFace[];
}

export interface GameState {
  version: 1;
  mapId: string;
  players: PlayerState[];
  activePlayerIndex: number;
  phase: GamePhase;
  routeClaims: RouteClaim[];
  stations: StationPlacement[];
  trainDeck: TrainCard[];
  discardPile: TrainCard[];
  market: TrainCard[];
  regularTickets: TicketDef[];
  longTickets: TicketDef[];
  discardedTickets: TicketDef[];
  turn: TurnState;
  /** Games saved before the state grew carry one number here; the shuffle reads either. */
  rngState: RngSeed;
  finalRoundRemaining: number | null;
  finalRoundTriggeredBy: string | null;
  log: string[];
  /** Count of every entry ever appended to `log`, which itself keeps only the most recent ones. */
  logSequence: number;
  /** The most recent things that happened, oldest first. */
  events: GameEvent[];
  /**
   * Every change to the board, in order, for the whole game. Unlike `events` this is never
   * trimmed: it is what a replay steps through, and a full game has at most a few dozen entries.
   */
  moves?: GameMove[];
}

/**
 * The whole game as a list of public moves, never trimmed, so a finished game can be replayed.
 * It holds only what every player saw: a card taken from the deck is recorded without its colour.
 */
export type GameMove = Extract<
  GameEventBody,
  { type: "route_claimed" | "station_built" | "tickets_kept" | "card_drawn" | "tunnel_failed" }
>;

/** What a tunnel attempt turned over. The cards are face up on the table, so everyone may see them. */
export interface TunnelReveal {
  cards: TrainCardFace[];
  extraCost: number;
  /** The colour the claim was paid in: the one that, with locomotives, adds to the cost. Absent on events recorded before it was kept. */
  color?: TrainCardColor;
}

type GameEventBody =
  | { type: "tickets_kept"; playerId: string; count: number; initial: boolean }
  | { type: "tickets_drawn"; playerId: string; count: number }
  // A face-up card is public knowledge; a card from the deck is known only to the player who drew it.
  | { type: "card_drawn"; playerId: string; source: "market"; color: TrainCardFace }
  | { type: "card_drawn"; playerId: string; source: "deck" }
  // `tunnel` is present when the route was a tunnel: the cards turned over and the extra cost they added.
  | { type: "route_claimed"; playerId: string; routeId: string; points: number; tunnel?: TunnelReveal }
  | { type: "tunnel_failed"; playerId: string; routeId: string; tunnel?: TunnelReveal }
  | { type: "station_built"; playerId: string; cityId: string }
  | { type: "turn_started"; playerId: string }
  | { type: "final_round_triggered"; playerId: string }
  | { type: "game_over" };

/** `seq` counts every event of the game from 1 and never repeats, so a reader can ask for "everything after seq N". */
export type GameEvent = GameEventBody & { seq: number };
export type GameEventInput = GameEventBody;

export interface GameSetup {
  playerNames: string[];
  /**
   * Where the shuffle starts. Required: whoever hosts the table supplies it from a real source of
   * randomness, because a seed anyone can guess (the clock) gives away every hand at the table.
   */
  seed: RngSeed;
}

export type GameAction =
  | { type: "select_initial_tickets"; keptTicketIds: string[] }
  | { type: "draw_card"; source: "deck" | "market"; marketIndex?: number }
  | { type: "claim_route"; routeId: string; color: TrainCardColor }
  | { type: "draw_tickets" }
  | { type: "keep_drawn_tickets"; keptTicketIds: string[] }
  | { type: "build_station"; cityId: string; color: TrainCardColor }
  | { type: "advance_turn" };
