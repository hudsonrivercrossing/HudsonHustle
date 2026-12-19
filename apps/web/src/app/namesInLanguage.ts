import type { GameState, MapConfig } from "@hudson-hustle/game-core";
import { botNameIn, getHudsonHustleMapByConfigId, mapInLanguage, mapNameIn } from "@hudson-hustle/game-data";
import { useMemo } from "react";
import { useLanguage, type Language } from "./language";

/**
 * A game as a reader of `language` is shown it: bots under their names in that language, and each
 * ticket's story, and the name of whose ticket it is, in that language where the map has them. Nothing a rule reads is changed. `map` is
 * the map as it was drawn. The line the rules write about the last turn is left as they wrote it:
 * the table says what a turn did from the move itself, with these names.
 */
export function gameInLanguage(game: GameState, map: MapConfig, language: Language): GameState {
  const renamed = game.players.some((player) => botNameIn(player.name, language) !== player.name);
  // A ticket in a hand carries the story and the name it was dealt with; the reader is shown them in their language.
  const stories = new Map<string, { story?: string; person?: string }>();
  for (const ticket of map.tickets) {
    const told = ticket.storyTranslations?.[language];
    if (told?.story || told?.person) stories.set(ticket.id, { ...(told.story ? { story: told.story } : {}), ...(told.person ? { person: told.person } : {}) });
  }
  if (!renamed && stories.size === 0) return game;
  const retold = <T extends { id: string; story?: string; person?: string }>(tickets: T[]): T[] =>
    stories.size === 0 ? tickets : tickets.map((ticket) => (stories.has(ticket.id) ? { ...ticket, ...stories.get(ticket.id) } : ticket));
  return {
    ...game,
    players:
      renamed || stories.size > 0
        ? game.players.map((player) => ({
            ...player,
            name: botNameIn(player.name, language),
            tickets: retold(player.tickets),
            pendingTickets: retold(player.pendingTickets)
          }))
        : game.players
  };
}

/** The names of things in the chosen language: maps, bots, and a whole table. */
export function useNames() {
  const { language } = useLanguage();
  return useMemo(
    () => ({
      /** A map's name; `fallback` is the name the server sent, for a map this build does not know. */
      mapName: (configId: string, fallback?: string) => mapNameIn(configId, language, fallback),
      /** Map summaries with each name in the chosen language. */
      maps: <T extends { configId: string; mapName: string }>(configs: ReadonlyArray<T>): T[] =>
        configs.map((config) => ({ ...config, mapName: mapNameIn(config.configId, language, config.mapName) })),
      /** A player's name: a bot's in the chosen language, a person's as they typed it. */
      player: (name: string) => botNameIn(name, language)
    }),
    [language]
  );
}

/** The map of a config and a game on it, both with their names in the chosen language. */
export function useTableInLanguage<G extends GameState | null>(configId: string, game: G): { config: MapConfig; game: G } {
  const { language } = useLanguage();
  const map = useMemo(() => getHudsonHustleMapByConfigId(configId), [configId]);
  const config = useMemo(() => mapInLanguage(map, language), [language, map]);
  const shown = useMemo(() => (game ? (gameInLanguage(game, map, language) as G) : game), [game, language, map]);
  return { config, game: shown };
}
