import type { CityNameTranslation, MapConfig, MapVocabulary, NameLanguage, PlaceQuote, PlaceRecordRow, StoryTranslation } from "@hudson-hustle/game-core";
import type { BoardPoint } from "./cartography.js";

export interface BoardBackdropArea {
  id: string;
  points: BoardPoint[];
  opacity?: number;
}

export interface BoardBackdropLine {
  id: string;
  points: BoardPoint[];
}

export interface BoardBackdropLabel {
  id: string;
  text: string;
  point: BoardPoint;
  vertical?: boolean;
}

export interface BoardBackdropLandmarkBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface BoardBackdropLandmarkBase {
  id: string;
  kind:
    | "harbor-island"
    | "park"
    | "terminal"
    | "waterfront"
    | "civic"
    | "theme-marker";
  label?: string;
  opacity?: number;
  priority?: "low" | "medium";
}

export type BoardBackdropLandmark =
  | (BoardBackdropLandmarkBase & {
      point: BoardPoint;
      bounds?: never;
    })
  | (BoardBackdropLandmarkBase & {
      point?: never;
      bounds: BoardBackdropLandmarkBounds;
    });

export interface BoardBackdropThemeLine {
  id: string;
  kind: "ferry" | "historic-border" | "shore-memory" | "theme-trace";
  points: BoardPoint[];
  opacity?: number;
  priority?: "low" | "medium";
}

export interface BoardBackdropGenerationMetadata {
  recipeId: string;
  generatorVersion: string;
  acceptedAt: string;
  notes?: string[];
}

export interface BoardBackdropImage {
  href: string;
  opacity?: number;
  preserveAspectRatio?: "none" | "xMidYMid meet" | "xMidYMid slice";
}

export interface BoardBackdrop {
  image?: BoardBackdropImage;
  landAreas: BoardBackdropArea[];
  waterAreas: BoardBackdropArea[];
  shorelines: BoardBackdropLine[];
  regionLabels: BoardBackdropLabel[];
  landmarks?: BoardBackdropLandmark[];
  themeLines?: BoardBackdropThemeLine[];
  generatedBy?: BoardBackdropGenerationMetadata;
}

export interface StationAuthorityRef {
  source:
    | "mta-subway-complexes"
    | "mta-lirr-gtfs"
    | "panynj-path-official"
    | "nj-transit-official"
    | "nj-transit-hblr-map"
    | "station-proxy";
  reference: string;
  sourceUrl?: string;
  notes?: string;
}

export interface CurrentConfigPointer {
  schemaVersion: number;
  gameId: string;
  activeConfigId: string;
  activeConfigPath: string;
  mode: "draft" | "release";
}

export interface SnapshotMeta {
  schemaVersion: number;
  id: string;
  gameId: string;
  version: string;
  status: "draft" | "playtest" | "released" | "deprecated" | "archived";
  basedOn: string | null;
  createdAt: string;
  updatedAt: string;
  sourceSync?: {
    method: string;
    sourceModule: string;
    sourceBuildPath?: string;
    sourceExport: string;
    syncedAt: string;
  };
  summary: string;
  designGoals: string[];
  changeSummary: string[];
  playtestFocus: string[];
  releaseNotes?: string[];
}

export interface SnapshotMapStation {
  id: string;
  name: string;
  label?: string;
  /** A second, smaller line under the label on the board: the same name in another script. */
  labelSub?: string;
  record?: PlaceRecordRow[];
  active: boolean;
  tier: "anchor" | "first-ring" | "other";
  lat: number;
  lon: number;
  boardX: number;
  boardY: number;
  labelPreset?: string;
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: "start" | "middle" | "end";
  authorityRef?: StationAuthorityRef | null;
  notes?: string[];
  /** Shown to the player beside the station, route or ticket. `notes` are for whoever edits the map. */
  story?: string;
  /** A line from the map's source text, shown to the whole table when the station is built on or the route claimed. */
  quote?: PlaceQuote;
}

export interface SnapshotMapRoute {
  id: string;
  from: string;
  to: string;
  length: number;
  color: MapConfig["routes"][number]["color"];
  type: MapConfig["routes"][number]["type"];
  locomotiveCost?: number;
  twinGroup?: string;
  waypoints?: Array<{ x: number; y: number }>;
  notes?: string[];
  /** Shown to the player beside the station, route or ticket. `notes` are for whoever edits the map. */
  story?: string;
  /** A line from the map's source text, shown to the whole table when the station is built on or the route claimed. */
  quote?: PlaceQuote;
}

export interface SnapshotMap {
  schemaVersion: number;
  mapId: string;
  name: string;
  board: {
    width: number;
    height: number;
    padX: number;
    padY: number;
  };
  typeLabelOverrides?: Record<string, string>;
  vocabulary?: MapVocabulary;
  /** The language the map's names are written in, as a BCP 47 tag. */
  lang?: string;
  stations: SnapshotMapStation[];
  routes: SnapshotMapRoute[];
}

export interface SnapshotTicket {
  id: string;
  from: string;
  to: string;
  points: number;
  notes?: string[];
  /** Shown to the player beside the station, route or ticket. `notes` are for whoever edits the map. */
  story?: string;
  /** Whose ticket this is in the map's story: printed on the ticket. */
  person?: string;
}

export interface SnapshotTickets {
  schemaVersion: number;
  ticketSetId: string;
  long: SnapshotTicket[];
  regular: SnapshotTicket[];
}

export interface SnapshotRules {
  schemaVersion: number;
  rulesetId: string;
  trainsPerPlayer: number;
  stationsPerPlayer: number;
  stationValue: number;
  longestRouteBonus: number;
  routeScoreTable: Record<string, number>;
  notes?: string[];
}

export interface SnapshotVisuals {
  schemaVersion: number;
  visualSetId: string;
  boardStyle: string;
  theme: string;
  backdropMode: "full" | "muted" | "minimal" | "none";
  boardLabelMode: "full-region-labels" | "station-only" | "minimal-region-labels";
  backdrop: BoardBackdrop;
  palettes: {
    cards: Record<string, string>;
    players: Record<string, string>;
  };
  notes?: string[];
}

/**
 * names.json: the names of a map in the languages it was not drawn in. It is a file of its own so that
 * the scripts that write map.json never touch it. A station or a language left out keeps the map's own name.
 */
export interface SnapshotNames {
  schemaVersion: number;
  /** The map's own name in each other language. */
  map?: Partial<Record<NameLanguage, string>>;
  /** By station id, then by language. */
  stations: Record<string, Partial<Record<NameLanguage, CityNameTranslation>>>;
}

/**
 * stories.json: a map's stories, quotes and place records in the languages it was not written in.
 * Like names.json it is a file of its own, so the scripts that write map.json never touch it. An
 * item or a language left out keeps the map's own text.
 */
export interface SnapshotStories {
  schemaVersion: number;
  /** By station id, then by language. */
  stations?: Record<string, Partial<Record<NameLanguage, StoryTranslation>>>;
  /** By route id, then by language. */
  routes?: Record<string, Partial<Record<NameLanguage, StoryTranslation>>>;
  /** By ticket id, then by language. */
  tickets?: Record<string, Partial<Record<NameLanguage, StoryTranslation>>>;
}

export interface RegisteredConfigBundle {
  configId: string;
  configPath: string;
  mode: "draft" | "release";
  meta: SnapshotMeta;
  map: SnapshotMap;
  tickets: SnapshotTickets;
  rules: SnapshotRules;
  visuals: SnapshotVisuals;
  names?: SnapshotNames;
  stories?: SnapshotStories;
}
