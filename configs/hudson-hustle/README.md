# Hudson Hustle Config Snapshots

This directory holds the maps. A snapshot is one folder with everything a map needs: stations, routes, tickets, rules and looks.

## What Is Here
- `releases/` holds one folder per map. Every release is compiled into the web app and the server, archived ones included, because a saved game or room names its map by id.
- `drafts/` holds working copies. `drafts/current-working` is an old copy of the `v0.3` map (same `map.json`, `tickets.json` and `rules.json`) and is not used by the app.
- `current.json` points at the default map: the one a new game starts on until the player picks another. It points at `releases/v0.5-river-crossings`, and a layout test fails if it points anywhere else.
- `basemap-recipes/` holds the inputs for `pnpm config:basemap-candidate`, used for the New York and Berlin basemaps.

## Releases
A map appears in the map picker when its `meta.json` says `"status": "released"`.

| Folder | Map | Status |
|---|---|---|
| `v0.5-river-crossings` | New York Harbor | released, the default |
| `berlin` | Berlin 1961 | released |
| `henan` | Henan · The Central Plains | released |
| `china` | China · Rivers and Mountains | released |
| `japan` | Japan 1988 | released |
| `xiyou` | Journey to the West | released |
| `sanguo` | Romance of the Three Kingdoms | released |
| `western-regions` | The Western Regions · 732 | released |
| `eurasia-ring` | The Silk Road · Land and Sea | released |
| `eighty-days` | Eighty Days · 1872 | released |
| `v0.4-flushing-newark-airport` | New York, the `v0.4` station set | archived |
| `v0.3-atlantic-hoboken` | New York, 13 stations | archived |

An archived map is hidden from the picker but still loads by id.

## Snapshot Files
- `meta.json`: id, version, status, summary, design goals
- `map.json`: board size, stations, routes, and `lang` if the map is not drawn in English
- `tickets.json`: long and regular tickets
- `rules.json`: trains and stations per player, bonuses, and the route score table (it must match `ROUTE_POINTS` in `packages/game-core/src/rules.ts`)
- `visuals.json`: theme, backdrop mode, label mode, palettes, and the basemap image
- `notes.md`: why the map is the way it is
- `names.json` (optional to load, required by the tests for a released map): the map's name and every station's name in the language the map was not drawn in
- `stories.json` (optional): stories, quotes and records in the second language

## Two Ways A Map Was Made
The New York and Berlin maps were edited as JSON in a draft and frozen with `pnpm config:release <draft-id> <release-id> <version>`. That flow still works for a map kept as JSON.

The seven newer maps did not go through a draft. Each has a source script, `scripts/config/<id>-map-source.mjs`, that holds the stations, routes and tickets as tables and writes `map.json` and `tickets.json` straight into `releases/<id>/`. To change one of these maps, edit its source script and run it again. Do not edit its `map.json` or `tickets.json` by hand; the next run overwrites them.

## Adding A Map
What a person adding a tenth map must do. Copy the most recent map of the same kind as you go.

1. Write `scripts/config/<id>-map-source.mjs` with the stations, routes and tickets, pointed at `releases/<id>/`. Run it with `node scripts/config/<id>-map-source.mjs`. It writes `map.json` and `tickets.json`.
2. Write `meta.json` (with `"status": "released"` when it is ready to be picked), `rules.json`, `visuals.json` and `notes.md` in `releases/<id>/` by hand.
3. Draw the basemap. Write `scripts/config/<id>-basemap.mjs`; it writes a `.webp` into `apps/web/public/basemaps/`, and `visuals.json` names that file. The existing basemap scripts need `pnpm --filter @hudson-hustle/game-data build` first, the Chromium that Playwright installs, and `cwebp`.
4. If the map is drawn in Chinese or Japanese, cut its font with a `scripts/config/<id>-font-subset.mjs` (needs `pyftsubset` and the full font files). It writes two `.woff2` files into `apps/web/public/fonts/`. Add their `@font-face` rules to `apps/web/src/styles/fonts.css` and a section to `apps/web/public/fonts/README.md`. Run it again whenever a station or basemap name adds a character.
5. Write `names.json` with the map's name and every station's name in the other language. Write `stories.json` if the map has stories, quotes or records.
6. Run `pnpm config:registry`. It rewrites `packages/game-data/src/generated-config-registry.ts`, which is how the app and the server learn the map exists. Do not edit that file by hand.
7. Give the map its picture in the map picker: `mapThumbnails` and the list by config id in `apps/web/src/components/setup/SetupPrimitives.tsx`.
8. Optional: give its bots their own names in `packages/game-data/src/bot-names.ts`. Without a set the default names are used.
9. Run `pnpm typecheck` and `pnpm test`.
10. Run `pnpm sim -- --config <id>` and read the report it writes to `docs/playtests/sim/<id>.md`. Then play the map in the dev server in both languages, at desktop and phone width.

### What Fails Loudly
- A map with a data error does not load: `findSnapshotProblems` in `packages/game-data/src/map-validation.ts` is run when a map is built, and on every registered snapshot in `packages/game-data/tests/map-layout.test.ts`. It catches a route to a station that does not exist, a station no route reaches, parallel routes without a shared `twinGroup`, a score table that differs from the rules, a `lang` the app has no font and words for, and a name or story for something the map does not have.
- The same test file runs on every released map: one connected network, every station name on the board, names clear of routes, no routes crossing away from a station, and every space long enough for a train car.
- It runs the name checks again in English and in Chinese. A released map with a station that has no name in the other language fails, and so does a story, quote or record left untranslated.
- `packages/game-data/tests/bot-names.test.ts` fails if a bot name set is given for a config id that does not exist, or a name is reused or too long.
- `apps/web/src/components/setup/MapThumbnail.test.tsx` fails for a released map with no picture in the picker.

### What Fails Quietly
- Forgetting `pnpm config:registry`: the map simply is not there.
- A character missing from the font subset: it is drawn in the system font.
- No simulator report: nothing checks that one was made.

## Commands
- `pnpm config:registry` rewrites the generated registry from the folders here
- `pnpm config:switch --list` lists the config ids and marks the default
- `pnpm config:switch <config-id>` moves `current.json` (the New York layout tests expect it to stay on `v0.5-river-crossings`)
- `pnpm config:preview <config-id>` prints one snapshot's summary
- `pnpm config:release <draft-id> <release-id> <version>` copies a draft into a new release folder and marks it released
- `pnpm config:basemap-candidate` builds backdrop geometry from a recipe in `basemap-recipes/`

## Rules
- Do not edit `generated-config-registry.ts` by hand.
- A released map that people have played keeps its id. Saved games and rooms name it.
- This directory is a human-reviewable record of the game's maps. Do not treat it as a code cache.
