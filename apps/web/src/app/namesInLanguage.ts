import type { GameState, MapConfig } from "@hudson-hustle/game-core";
import { botNameIn, botNameTranslations, getHudsonHustleMapByConfigId, mapInLanguage, mapNameIn } from "@hudson-hustle/game-data";
import { useMemo } from "react";
import { useLanguage, type Language } from "./language";

/**
 * A sentence the rules wrote, with the names in it put in the reader's language. The rules write
 * "Ada claimed Hoboken → Chelsea." with the map's own names, because a game is the same game whoever
 * reads it; this swaps each station and bot name for the one the reader is shown everywhere else.
 * Longer names go first, so "Newark Penn" is not left half-swapped by a rule for "Newark".
 */
export function sentenceInLanguage(text: string, map: MapConfig, language: Language): string {
  const swaps: Array<[string, string]> = [];
  for (const city of map.cities) {
    const name = city.translations?.[language]?.name;
    if (name && name !== city.name) swaps.push([city.name, name]);
  }
  for (const [name, byLanguage] of Object.entries(botNameTranslations)) {
    const shown = byLanguage[language];
    if (shown && text.includes(name)) swaps.push([name, shown]);
  }
  if (swaps.length === 0) return text;
  swaps.sort((left, right) => right[0].length - left[0].length);
  // One pass over the sentence, so a name that has been put in is never swapped again.
  const pattern = new RegExp(swaps.map(([from]) => from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  const byName = new Map(swaps);
  return text.replace(pattern, (found) => byName.get(found) ?? found);
}

/**
 * A game as a reader of `language` is shown it: bots under their names in that language, and the
 * line that says what the last turn did with its names in that language too, and each ticket's story
 * in that language where the map has one. Nothing a rule reads
 * is changed. `map` is the map as it was drawn.
 */
export function gameInLanguage(game: GameState, map: MapConfig, language: Language): GameState {
  const summary = game.turn.summary ? sentenceInLanguage(game.turn.summary, map, language) : game.turn.summary;
  const renamed = game.players.some((player) => botNameIn(player.name, language) !== player.name);
  // A ticket in a hand carries the story it was dealt with; the reader is shown the one in their language.
  const stories = new Map<string, string>();
  for (const ticket of map.tickets) {
    const story = ticket.storyTranslations?.[language]?.story;
    if (story) stories.set(ticket.id, story);
  }
  if (!renamed && stories.size === 0 && summary === game.turn.summary) return game;
  const retold = <T extends { id: string; story?: string }>(tickets: T[]): T[] =>
    stories.size === 0 ? tickets : tickets.map((ticket) => (stories.has(ticket.id) ? { ...ticket, story: stories.get(ticket.id) } : ticket));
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
        : game.players,
    turn: { ...game.turn, summary }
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
      player: (name: string) => botNameIn(name, language),
      sentence: (text: string, map: MapConfig) => sentenceInLanguage(text, map, language)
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
