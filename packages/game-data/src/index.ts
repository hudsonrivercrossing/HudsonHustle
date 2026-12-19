import type { MapConfig } from "@hudson-hustle/game-core";
import { projectGeoDiagramCities } from "./cartography.js";
import type { GeoDiagramCitySeed } from "./cartography.js";
import { activeHudsonHustleConfig, hudsonHustleConfigRegistry, hudsonHustleCurrentPointer } from "./config-registry.js";
import type { BoardBackdrop, StationAuthorityRef } from "./config-types.js";
import { findSnapshotProblems } from "./map-validation.js";

export interface HudsonHustleReleasedConfigSummary {
  configId: string;
  version: string;
  summary: string;
  mapName: string;
  cityCount: number;
  routeCount: number;
}

function buildHudsonHustleMap(bundle: typeof activeHudsonHustleConfig): MapConfig {
  const problems = findSnapshotProblems(bundle.map, bundle.tickets, bundle.rules, bundle.names, bundle.stories);
  if (problems.length > 0) {
    throw new Error(`Map config "${bundle.configId}" cannot be used:\n- ${problems.join("\n- ")}`);
  }

  const activeStations = bundle.map.stations.filter((station) => station.active);
  const boardFrame = {
    width: bundle.map.board.width,
    height: bundle.map.board.height,
    padX: bundle.map.board.padX,
    padY: bundle.map.board.padY
  } as const;
  const geoCities: GeoDiagramCitySeed[] = activeStations.map((station) => ({
    id: station.id,
    name: station.name,
    label: station.label,
    ...(station.labelSub ? { labelSub: station.labelSub } : {}),
    lat: station.lat,
    lon: station.lon,
    boardX: station.boardX,
    boardY: station.boardY,
    labelDx: station.labelDx,
    labelDy: station.labelDy,
    labelAnchor: station.labelAnchor,
    ...(station.story ? { story: station.story } : {}),
    ...(station.quote ? { quote: station.quote } : {}),
    ...(station.record ? { record: station.record } : {})
  }));
  const stationNames = bundle.names?.stations ?? {};
  const stories = bundle.stories ?? { schemaVersion: 1 };
  const cities = projectGeoDiagramCities(geoCities, boardFrame).cities.map((city) => ({
    ...city,
    ...(stationNames[city.id] ? { translations: stationNames[city.id] } : {}),
    ...(stories.stations?.[city.id] ? { storyTranslations: stories.stations[city.id] } : {})
  }));

  return {
    id: bundle.map.mapId,
    name: bundle.map.name,
    ...(bundle.map.typeLabelOverrides ? { typeLabelOverrides: bundle.map.typeLabelOverrides } : {}),
    ...(bundle.map.vocabulary ? { vocabulary: bundle.map.vocabulary } : {}),
    ...(bundle.map.lang ? { lang: bundle.map.lang } : {}),
    ...(bundle.names?.map ? { nameTranslations: bundle.names.map } : {}),
    settings: {
      trainsPerPlayer: bundle.rules.trainsPerPlayer,
      stationsPerPlayer: bundle.rules.stationsPerPlayer,
      longestRouteBonus: bundle.rules.longestRouteBonus,
      stationValue: bundle.rules.stationValue
    },
    cities,
    routes: bundle.map.routes.map((route) => ({
      id: route.id,
      from: route.from,
      to: route.to,
      length: route.length,
      color: route.color,
      type: route.type,
      ...(route.locomotiveCost !== undefined ? { locomotiveCost: route.locomotiveCost } : {}),
      ...(route.twinGroup ? { twinGroup: route.twinGroup } : {}),
      ...(route.waypoints ? { waypoints: route.waypoints } : {}),
      ...(route.story ? { story: route.story } : {}),
      ...(route.quote ? { quote: route.quote } : {}),
      ...(stories.routes?.[route.id] ? { storyTranslations: stories.routes[route.id] } : {})
    })),
    tickets: [
      ...bundle.tickets.long.map((ticket) => ({
        id: ticket.id,
        from: ticket.from,
        to: ticket.to,
        points: ticket.points,
        bucket: "long" as const,
        ...(ticket.story ? { story: ticket.story } : {}),
        ...(ticket.person ? { person: ticket.person } : {}),
        ...(stories.tickets?.[ticket.id] ? { storyTranslations: stories.tickets[ticket.id] } : {})
      })),
      ...bundle.tickets.regular.map((ticket) => ({
        id: ticket.id,
        from: ticket.from,
        to: ticket.to,
        points: ticket.points,
        bucket: "regular" as const,
        ...(ticket.story ? { story: ticket.story } : {}),
        ...(ticket.person ? { person: ticket.person } : {}),
        ...(stories.tickets?.[ticket.id] ? { storyTranslations: stories.tickets[ticket.id] } : {})
      }))
    ]
  };
}

export function getHudsonHustleRegisteredConfig(configId: string) {
  return hudsonHustleConfigRegistry[configId];
}

export function getHudsonHustleReleasedConfigBundle(configId: string) {
  const bundle = hudsonHustleConfigRegistry[configId];
  if (!bundle || bundle.mode !== "release") {
    return null;
  }
  return bundle;
}

export const hudsonHustleReleasedConfigs: HudsonHustleReleasedConfigSummary[] = Object.values(hudsonHustleConfigRegistry)
  .filter((bundle) => bundle.mode === "release" && bundle.meta.status !== "archived")
  .map((bundle) => ({
    configId: bundle.configId,
    version: bundle.meta.version,
    summary: bundle.meta.summary,
    mapName: bundle.map.name,
    cityCount: bundle.map.stations.filter((s) => s.active).length,
    routeCount: bundle.map.routes.length
  }));

const builtMaps = new Map<string, MapConfig>();

/** The playable map for a config. Built and checked once; later calls return the same object, so do not change it. */
export function getHudsonHustleMapByConfigId(configId: string): MapConfig {
  const built = builtMaps.get(configId);
  if (built) {
    return built;
  }
  const bundle = getHudsonHustleRegisteredConfig(configId);
  if (!bundle) {
    throw new Error(`Unknown Hudson Hustle config: ${configId}`);
  }
  const map = buildHudsonHustleMap(bundle);
  builtMaps.set(configId, map);
  return map;
}

export function getHudsonHustleVisualsByConfigId(configId: string) {
  const bundle = getHudsonHustleRegisteredConfig(configId);
  if (!bundle) {
    throw new Error(`Unknown Hudson Hustle config: ${configId}`);
  }
  return bundle.visuals;
}

const activeStations = activeHudsonHustleConfig.map.stations.filter((station) => station.active);

export const hudsonHustleCurrentConfigId = hudsonHustleCurrentPointer.activeConfigId;

export const hudsonHustleBoardFrame = {
  width: activeHudsonHustleConfig.map.board.width,
  height: activeHudsonHustleConfig.map.board.height,
  padX: activeHudsonHustleConfig.map.board.padX,
  padY: activeHudsonHustleConfig.map.board.padY
} as const;

export const hudsonHustleAnchorWaveCityIds = activeStations
  .filter((station) => station.tier === "anchor")
  .map((station) => station.id);

export const hudsonHustleFirstRingCityIds = activeStations
  .filter((station) => station.tier === "first-ring")
  .map((station) => station.id);

export const hudsonHustleStationReferences: Record<string, StationAuthorityRef> = Object.fromEntries(
  activeStations.map((station) => [
    station.id,
    station.authorityRef ?? {
      source: "station-proxy",
      reference: station.name
    }
  ])
);

export const hudsonHustleGeoCities: GeoDiagramCitySeed[] = activeStations.map((station) => ({
  id: station.id,
  name: station.name,
  label: station.label,
  lat: station.lat,
  lon: station.lon,
  boardX: station.boardX,
  boardY: station.boardY,
  labelDx: station.labelDx,
  labelDy: station.labelDy,
  labelAnchor: station.labelAnchor
}));

export const hudsonHustleBackdrop: BoardBackdrop = activeHudsonHustleConfig.visuals.backdrop;

export const hudsonHustleMap: MapConfig = getHudsonHustleMapByConfigId(activeHudsonHustleConfig.configId);

export const cardColorPalette: Record<string, string> = activeHudsonHustleConfig.visuals.palettes.cards;

export const playerColorPalette: Record<string, string> = activeHudsonHustleConfig.visuals.palettes.players;

export { botName, botNameConfigIds, botNameIn, botNameTranslations } from "./bot-names.js";
export { mapInLanguage, mapNameIn, mapSpeaks } from "./map-language.js";
export { projectGeoDiagramCities } from "./cartography.js";
export { buildBasemapProtectedZones } from "./basemap-protection.js";
export { findSnapshotProblems, MAP_LANGUAGES } from "./map-validation.js";
export { LABEL_SUB_LINE_HEIGHT, labelAnchorPoint, labelBox, labelTextWidth, pathLength, pathNormal, pointAlong, routePath, routeSpaces } from "./board-geometry.js";
export type { BoardBox, BoardPoint2, RouteSpace } from "./board-geometry.js";
export { activeHudsonHustleConfig, hudsonHustleConfigRegistry, hudsonHustleCurrentPointer } from "./config-registry.js";
export type {
  BasemapBoardFrame,
  BasemapBounds,
  BasemapProtectedZone,
  BasemapProtectedZones
} from "./basemap-protection.js";
export type {
  BoardBackdrop,
  BoardBackdropArea,
  BoardBackdropGenerationMetadata,
  BoardBackdropImage,
  BoardBackdropLabel,
  BoardBackdropLandmark,
  BoardBackdropLine,
  BoardBackdropThemeLine,
  CurrentConfigPointer,
  RegisteredConfigBundle,
  SnapshotMap,
  SnapshotMapRoute,
  SnapshotMapStation,
  SnapshotMeta,
  SnapshotNames,
  SnapshotRules,
  SnapshotTicket,
  SnapshotTickets,
  SnapshotVisuals,
  StationAuthorityRef
} from "./config-types.js";
export type { BoardPoint, GeoDiagramCitySeed, GeoPoint, GeoProjectionBounds, GeoProjectionOptions, GeoProjectionResult } from "./cartography.js";
