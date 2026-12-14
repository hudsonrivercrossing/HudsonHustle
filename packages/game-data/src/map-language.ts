import type { MapConfig, NameLanguage } from "@hudson-hustle/game-core";
import { hudsonHustleConfigRegistry } from "./config-registry.js";

/** Whether a map was drawn in the reader's language, so its own names are already the right ones. */
export function mapSpeaks(lang: string | undefined, language: NameLanguage): boolean {
  return (lang ?? "en").toLowerCase().startsWith(language);
}

const inLanguage = new WeakMap<MapConfig, Partial<Record<NameLanguage, MapConfig>>>();

/**
 * The map with its names in the reader's language: each station that has a name in that language
 * shows it, and every other keeps the map's own. Only names change, never where a station is or what
 * it connects, so the copy plays exactly as the original does. Stories, quotes and place records
 * are retold in that language too, where the map has them. `lang` stays the language the map was
 * drawn in, which is what decides whose words the table uses for its pieces. A map with nothing to
 * translate is returned as it is; the same map and language always give the same object.
 */
export function mapInLanguage(config: MapConfig, language: NameLanguage): MapConfig {
  const mapName = config.nameTranslations?.[language];
  const named = Boolean(mapName) || config.cities.some((city) => city.translations?.[language]);
  const storied =
    config.cities.some((city) => city.storyTranslations?.[language]) ||
    config.routes.some((route) => route.storyTranslations?.[language]) ||
    config.tickets.some((ticket) => ticket.storyTranslations?.[language]);
  if (!named && !storied) {
    return config;
  }
  const known = inLanguage.get(config) ?? {};
  inLanguage.set(config, known);
  known[language] ??= {
    ...config,
    name: mapName ?? config.name,
    ...(named ? { namesTranslated: true } : {}),
    cities: config.cities.map((city) => {
      const translation = city.translations?.[language];
      const told = city.storyTranslations?.[language];
      if (!translation && !told) {
        return city;
      }
      const { name, label, labelSub, ...placement } = translation ?? { name: city.name, label: city.label };
      return { ...city, ...placement, name, label: label ?? name, ...(labelSub ? { labelSub } : {}), ...told };
    }),
    // Routes and tickets keep everything a rule reads; only their story and quote are retold.
    routes: storied ? config.routes.map((route) => (route.storyTranslations?.[language] ? { ...route, ...route.storyTranslations[language] } : route)) : config.routes,
    tickets: storied ? config.tickets.map((ticket) => (ticket.storyTranslations?.[language] ? { ...ticket, ...ticket.storyTranslations[language] } : ticket)) : config.tickets
  };
  return known[language];
}

/** A map's name for a reader of `language`; `fallback` (the name a server sent, say) where it has none. */
export function mapNameIn(configId: string, language: NameLanguage, fallback?: string): string {
  const bundle = hudsonHustleConfigRegistry[configId];
  return bundle?.names?.map?.[language] ?? fallback ?? bundle?.map.name ?? configId;
}
