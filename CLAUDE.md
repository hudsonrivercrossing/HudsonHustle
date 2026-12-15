# HudsonHustle — Agent Instructions

## Stack at a glance

- **App:** `apps/web/` — React + Vite + TypeScript
- **Server:** `apps/server/` — Fastify + Socket.IO, Postgres through Drizzle (migrations in `apps/server/drizzle/`). It reads only `DATABASE_URL`; the loose `PG*` variables are ignored on purpose (`src/env.ts`), because the server migrates whatever database it is pointed at
- **Rules engine:** `packages/game-core/` — pure, deterministic, no UI imports. `src/rules.ts` holds each rule once (points, payment, open and twin routes, the tunnel surcharge, draws, the fewest tickets to keep, what starts the final round, final scoring, and `timeoutAction`, what an absent player does); the reducer, the bots, the table and the server all call it. A rule copied anywhere else is a bug waiting to happen. `startGame` needs a seed (`GameSetup.seed`): the server and the browser each take it from system randomness, never from the clock
- **Map data:** `packages/game-data/` and `configs/hudson-hustle/`. Maps are checked when loaded (`map-validation.ts`), and `board-geometry.ts` is the one place that says where a route runs, how long each space is and what box a station name takes. A map's `names.json` gives its station and map names in the language it was not drawn in; `mapInLanguage` puts them on the map for the reader, and the app shows that copy. Layout tests in `packages/game-data/tests/` run on every released map, once per language
- **Styles:** `apps/web/src/styles/` — plain CSS with custom properties, one file per component
- **Design tokens:** `apps/web/src/styles/theme.css` — the single source of truth
- **Language:** the interface is read in English or Chinese, chosen with the switch and kept in `apps/web/src/app/language.tsx`. Sentences are written once, in English, where they are used: `app/siteChinese.ts` holds the Chinese for everything outside the table, `components/ui/game/tableChinese.ts` for the table, and the rulebook's two texts live side by side in `components/screens/guidebook/guideContent.ts`. A new sentence needs its Chinese in the matching file; the tests beside those files list what is missing. A map's names in its other language live in `names.json` beside its `map.json`, and its stories, quotes and place records in `stories.json`; both are optional and fall back to the map's own

There is no Storybook and no separate design file. The running app is the reference: change the code, then look at it.

---

## CSS file map

`apps/web/src/styles.css` lists every stylesheet in cascade order. Keep that order: fonts, tokens, then base, layout, primitives, then features.

| Folder | What it styles | Component folder |
|---|---|---|
| `fonts.css` | The `@font-face` rules: Fraunces, IBM Plex Sans, the cut-down Chinese and Japanese faces each map uses for its names, and the Chinese interface's own cut of LXGW WenKai (headings in Medium, reading text in Regular; small labels stay in the system's sans; never a system Kai). Changing Chinese copy means cutting it again with `scripts/config/ui-font-subset.mjs`, or a test fails | — |
| `theme.css` | All tokens — colour, space, type, radius, motion, stacking | — |
| `base.css` | Element defaults and the reduced-motion rule | — |
| `layout/` | App shell and the table: `tabletop.css` places the board, rails and hand, and holds the phone arrangement | `components/screens/` |
| `primitives/` | Game-agnostic pieces: button, chip, panel, form-field, modal-shell, … | `components/ui/primitives/` |
| `game/` | Board and score track, transit cards, hand, supply, tickets, seats, turn and tunnel moments, game over, replay, … | `components/ui/game/` + `components/screens/gameplay/` + `components/screens/replay/` |
| `screens/` | Setup, lobby, guidebook, onboarding tips | `components/setup/` + `components/online/` + `components/screens/` + `components/shared/` |

A rule lives in the file of the component that is doing the styling. `.table-supply .system-button` belongs in `game/table-supply.css`, not in `primitives/button.css`. A new component gets a new file and a new `@import` line. Known debt: `primitives/` still holds rules that begin with a feature prefix such as `.app-shell--gameplay-hud` (most in `modal-shell.css` and `surface-card.css`). Do not add more; move one out when you touch it.

---

## Component folder map

| Folder | What lives here |
|---|---|
| `ui/primitives/` | Game-agnostic primitives: Button, Panel, Badge, FormField, ModalShell, SectionHeader, StateSurface, SurfaceCard, ChoiceChipButton, TimerPicker |
| `ui/game/` | Game-domain pieces: BoardMap (with the score track), TableSeats, TableTickets, TableSupply, TableHand, TrainCardFace, TurnAnnouncement, TunnelRevealMoment, TurnPanel, the route and station build panels, EndgameGrid… |
| `screens/` | Full screens — `screens/gameplay/` is shared by local and online play, `screens/replay/` is the move-by-move replay, `screens/guidebook/` holds the rulebook's text in both languages |
| `local/` | Pass-and-play: the local session (`localSession.ts`, `useLocalGame.ts`), the handoff dialog and storage helpers |
| `online/` | Online flows (create and join a room) and `useOnlineRoom` |
| `setup/` | Setup pieces shared by local and online setup |
| `shared/` | Cross-cutting: ErrorBoundary, CoachHint (tips shown at the moment they apply), LanguageSwitch, safeStorage |

**The one rule:** if a component takes props and renders with no external state, socket, or store — it lives in `ui/`. If it assembles a full screen, it lives in `screens/`. Otherwise pick the right feature folder.

Beside `components/` sits `apps/web/src/app/`: the routes (`routes.ts`), the language choice (`language.tsx`), the site's Chinese (`siteChinese.ts`) and `namesInLanguage.ts`, which puts station and bot names in the reader's language inside sentences the rules wrote.

`ui/primitives/`, `ui/game/`, `local/`, `online/` and `setup/` each have one `index.ts`; `shared/` and `screens/` (with its subfolders) have none and are imported by file. No folder's index re-exports from a sibling or parent folder.

---

## UI change workflow

### 1. Understand before touching code

- Check `theme.css` first — does a token already exist for what you need?
- Find the stylesheet that owns the component (see the map above).
- Game rules never go in React components; they belong in `packages/game-core`.

### 2. Token-first

| What you're changing | Token family |
|---|---|
| Colours, surfaces, shadows | `--color-*`, `--surface-*`, `--shadow-*` |
| Spacing, padding, gap | `--space-*` |
| Typography | `--type-*`, `--weight-*`, `--font-*`, `--ls-*` |
| Border radius | `--radius-*` |
| Motion | `--duration-*`, `--easing-*` |
| Stacking | `--z-*` |

### 3. Verify (all three)

1. **Checks** — `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm css:debt`
2. **Dev server** — `pnpm --filter @hudson-hustle/web dev`, golden path: setup → local game → keep tickets → draw → claim a route → end turn
3. **End to end** — `pnpm --filter @hudson-hustle/web test:e2e` when a flow, a label, or a test id changed

### 4. PR checklist

- [ ] `pnpm css:debt` does not report growth
- [ ] New logic has a unit test beside it
- [ ] Golden path walked in the dev server, at desktop and phone width
- [ ] Screenshot in the PR description for a visible change

---

## CSS authoring rules

- Colours are written in **OKLCH**. Hex, `rgb()` and `hsl()` are rejected by `pnpm css:debt`.
- A tint is `color-mix(in oklch, var(--x-solid) 12%, transparent)`, not a second token with the alpha baked in.
- `z-index` always uses a `--z-*` token. The scale is ordered in `theme.css`; add a named layer rather than a number.
- Spacing scale: `4 / 8 / 16 / 24 / 32px` → `--space-stack-xs/sm/md/lg/xl`.
- No new `!important`. `pnpm css:debt` counts 33: 4 in the reduced-motion rule in `base.css`, which stay, and 17 in `game/build-panel.css` and 12 in `primitives/surface-card.css`, which are debt to pay down. Do not add more — raise the question of why the cascade is being fought instead.
- One rule per selector per file. If a selector appears twice, merge the two. `pnpm css:debt` counts the repeats.
- `backdrop-filter: blur()` capped at 2 layers per viewport.
- No `border-left` stripes for hierarchy — use token-backed fills or perforation edges.
- `transition` names its properties; never `transition: all`.
- Motion animates `transform` and `opacity` only. Anything arriving on screen uses `--easing-enter`; hover and colour changes use `--easing-standard`. A hover lift sits inside `@media (hover: hover) and (pointer: fine)`.
- Decide by frequency: an action taken every turn gets at most ~250ms; a moment that happens a few times a game (a tunnel, the final count) may take longer and must be skippable.
- Every animation has a reduced-motion path. The global rule in `base.css` shortens durations; staged sequences also set `animation: none` so nothing waits on a delay.

`pnpm css:debt` counts literal values that should be tokens and fails when a count grows. When a count shrinks, lock it in with `pnpm css:debt --update`.

---

## Running the project

```bash
pnpm --filter @hudson-hustle/web dev      # web dev server
pnpm --filter @hudson-hustle/server dev   # API and sockets (in-memory unless DATABASE_URL is set)
pnpm typecheck                            # sources and tests, all packages
pnpm test                                 # unit tests, all packages
pnpm css:debt                             # token debt ratchet
pnpm lint                                 # hook rules and unawaited promises
pnpm test:e2e                             # Playwright; starts its own servers on 8791 and 4191
pnpm sim -- --duel hard,standard          # bot balance simulator
```

The server tests clear `DATABASE_URL` and `PG*` so they can never reach a real database. The Postgres integration tests run only when `HH_TEST_DATABASE_URL` names a disposable server; they drop and create their own databases on it, so never point it at one you care about.
