# Expert Bot, Phase 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fourth bot tier, `expert`, built on the hard bot. It reads its rivals, contests and blocks routes, controls the game's tempo, tracks and denies cards, and is tuned by self-play. It ships to players only once it wins ≥ 65% against hard.

**Architecture:** `bot-hard.ts` becomes a parameterised core: one `Board` carries a tuning object, and its steps are exported. This changes nothing in how hard plays, and a fingerprint test proves it. `bot-opponents.ts` builds a public-information read of each rival. `bot-expert.ts` combines the hard core, the rival read and its own tuning. Until the gate passes, `expert` is a hidden tier: the simulator and tests can call it, the picker, the server and the saved setups cannot.

**Tech Stack:** TypeScript, vitest, Node ESM scripts (`scripts/sim/`), pnpm workspaces.

**Spec:** `docs/superpowers/specs/2026-12-14-expert-bot-design.md`

## Global Constraints

- Expert sees only `PublicGameState` plus its own `SeatPrivateState`. It never reads another seat's hand, tickets or the deck order.
- Deterministic: the same state and seat always give the same action. No `Math.random`, no clock.
- Every rule comes from `rules.ts`. Nothing in the bot re-implements one.
- easy, standard and hard play exactly as before (Task 2's fingerprint test).
- Each expert move costs the same order of time as hard's: mean ≤ 5 ms, measured by the simulator.
- Win share: a tie counts as half a win, over all games played.
- Tuning seeds come from 1–5000. Acceptance seeds start at 10001, 1000 games per map.
- Gate: 2-player expert vs hard averages ≥ 65% across released maps, with no map under 55%, no game stuck and no crash. 3- and 4-player results are recorded, not gated.
- Items 1–3 (inference, contention, blocking) are measured together. Items 4 (tempo) and 6 (card tracking and denial) each stay only if, on acceptance seeds, they add ≥ 1.5 points to the average and lose no map more than 3 points.
- Not shipping below the gate: `botDifficulties` does not gain `"expert"` before Task 8's gate passes. If the gate is missed, stop after Task 8 and report to the user with the numbers.

## Review Focus

1. **A rival with no claims yet, or `moves` absent (an old save):** the rival read must return empty demand without throwing, and expert must play like hard. This is tested in Task 3.
2. **A route whose twin the rule closes at 2–3 players:** contention and blocking must use `isRouteOpen`, never their own twin logic. Otherwise expert "blocks" a route that has an open twin. This is tested in Task 4.
3. **The final round (`finalRoundRemaining !== null`):** the closing action still wins over blocking and tempo, so expert never spends its last turn on a block. This is tested in Task 4.
4. **A hand-count estimate going negative or above `handCount`:** this happens after a station is built (the cards spent are not public) or after a reshuffle. The read must clamp each estimate to `0..handCount`. This is tested in Task 3.
5. **Expert in a 4-seat game, one expert against three others:** rival reads are per rival, and blocking weighs each rival separately. This is tested in Task 6's 4-player legality run.

---

### Task 1: Simulator measures what the gate needs

**Files:**
- Modify: `packages/game-core/src/bot-shared.ts`, `packages/game-core/src/bot-policy.ts`, `packages/game-core/src/projection.ts`
- Modify: `scripts/sim/balance-sim.mjs`
- Test: `packages/game-core/tests/bot-difficulty.test.ts`

**Interfaces:**
- Produces, in `bot-shared.ts`:
  - `export const botTiers = [...botDifficulties, "expert"] as const;`
  - `export type BotTier = (typeof botTiers)[number];`
  - `BotDecisionContext.difficulty?: BotTier`
- Produces: `chooseBotActionForActivePlayer(game, config, difficulty: BotTier = "standard")` and `runBotTurns(..., difficultyOf: (playerId) => BotTier)`.
- Until Task 4 exists, `chooseBotAction` sends `"expert"` to the hard path, as a stub.
- Produces, in the simulator:
  - a `--seed-start N` flag (default 1);
  - a duel column "Win share (ties ½, all games)";
  - a duel column "ms per action, mean / max" per tier;
  - `--duel` accepts any name in `botTiers`.

- [ ] **Step 1:** Add the test `it("keeps expert out of the player-facing list but lets the simulator seat it")`. It asserts:
  - `botDifficulties` equals `["easy", "standard", "hard"]`;
  - `botTiers` includes `"expert"`;
  - `playToEnd(hudsonHustleMap, ["expert", "hard"], 1).phase === "gameOver"`.

  Widen the `playToEnd` and `step` parameter types in the test file to `BotTier`.
- [ ] **Step 2:** Run `pnpm --filter @hudson-hustle/game-core test -- bot-difficulty`. Expected: FAIL, because `botTiers` is not exported.
- [ ] **Step 3:** Add `botTiers` and `BotTier`, widen the three signatures above, and route `"expert"` to `chooseHardAction` in `chooseBotAction`. Re-export `botTiers` and `BotTier` from `bot-policy.ts`.
- [ ] **Step 4:** Run the same test. Expected: PASS.
- [ ] **Step 5:** In `balance-sim.mjs`:
  - add `--seed-start`, so seeds run `seedStart .. seedStart + seeds - 1`;
  - validate `--duel` against `botTiers`;
  - in `duel()`, time each `chooseBotActionForActivePlayer` call per tier with `performance.now()`. Do this by replacing `runBotTurns` in `playGame` with a loop of `chooseBotActionForActivePlayer` plus `playAction`;
  - add a `winShare` per tier: 1 for an outright win, 1/k for a k-way tie at the top, 0 otherwise, divided by games finished.
- [ ] **Step 6:** Run `pnpm sim -- --duel hard,standard --seeds 50 --config berlin`. Expected:
  - the table has the two new columns;
  - hard's win share is between 0.5 and 0.8;
  - the mean ms per action is under 5 for both tiers.
- [ ] **Step 7:** Run `pnpm typecheck && pnpm test`. Expected: PASS.
- [ ] **Step 8:** Commit: `feat(sim): expert as a hidden tier, win share counting ties as half, seed ranges and per-move timing`.

### Task 2: Hard bot as a parameterised core, proven unchanged

**Files:**
- Create: `packages/game-core/tests/bot-test-helpers.ts`. Move `step`, `playToEnd`, `scenario`, `claimFor`, `cards`, `ticket` and `wantedAndOtherRoute` here from `bot-difficulty.test.ts`, and import them back.
- Create: `packages/game-core/tests/bot-hard-fingerprint.test.ts`
- Modify: `packages/game-core/src/bot-hard.ts`

**Interfaces:**
- Produces, from `bot-hard.ts`:
  - `export interface HardTuning`. Same keys as today's `tuning` const: `borrowCost`, `openingTrainBudget`, `ticketTrainPrice`, `rivalNearEnd`, `ticketDrawMinTrains`, `ticketDrawMaxHeld`, `spareClaimMinLength`, `longestPathTrainValue`, `longestPathReach`.
  - `export const hardTuning: HardTuning`, with today's values.
  - `export interface Board`. Today's fields, plus `tuning: HardTuning`.
  - `export interface Plan`. Today's fields, plus `claimWeight: Map<string, number>`: the sum of the ticket points behind each planned claim, which `planTickets` already computes as `plannedClaims[].weight`.
  - `export function readBoard(context: BotDecisionContext, tuning?: HardTuning): Board | null`
  - These are exported unchanged except that they read `board.tuning`: `planTickets`, `chooseTickets`, `reserveCards`, `choosePaymentColor`, `cardsWanted`, `spareValue`, `choosePlannedStep`, `chooseTicketDraw`, `chooseSpareClaim`, `chooseAnyClaim`, `chooseClosingAction`, `chooseDraw`, `chooseStationColor`.
  - `chooseHardAction(context)` keeps its signature.

- [ ] **Step 1: Record the fingerprint on unmodified code.** Write `bot-hard-fingerprint.test.ts`:
  - play `["hard", "standard"]` on seeds 1–10, and `["hard", "standard", "hard", "standard"]` on seeds 1–5, on `hudsonHustleMap` and on Berlin;
  - collect every action as `JSON.stringify(action)`;
  - hash with 32-bit FNV-1a into one hex string per map;
  - assert it equals constants in the file.

  Run the test once with placeholder constants, paste the printed values in, and run again. Expected: PASS on the unmodified `bot-hard.ts`.
- [ ] **Step 2:** Commit the helpers and the fingerprint test alone: `test: fingerprint the hard bot's play so a refactor can prove it changed nothing`.
- [ ] **Step 3:** Refactor `bot-hard.ts` to the interfaces above. Replace the module `tuning` const with `board.tuning`, and add `claimWeight` to `Plan`.
- [ ] **Step 4:** Run `pnpm --filter @hudson-hustle/game-core test`. Expected: PASS, with the fingerprint unchanged.
- [ ] **Step 5:** Commit: `refactor(bots): the hard bot reads its tuning from the board and exports its steps`.

### Task 3: Reading rivals from public information

**Files:**
- Create: `packages/game-core/src/bot-opponents.ts`
- Modify: `packages/game-core/src/rules.ts`. Add `trainDeckCounts`, and have `game.ts`'s `buildTrainDeck` build from it.
- Test: `packages/game-core/tests/bot-opponents.test.ts`

**Interfaces:**
- Produces, in `rules.ts`: `export function trainDeckCounts(): Map<TrainCardFace, number>`. That is 12 of each of the colours, plus 14 locomotives, which is what `buildTrainDeck` uses today.
- Produces, in `bot-opponents.ts`:
  ```ts
  export interface RivalRead {
    playerId: string;
    /** For each open route, how likely this rival still wants it, 0..1. */
    routeDemand: Map<string, number>;
    /** Tickets this rival plausibly holds, most likely first, weights 0..1. */
    likelyTickets: Array<{ ticket: TicketDef; weight: number }>;
    /** Lower bound on each face in the rival's hand: market draws minus cards spent, clamped to 0..handCount. */
    knownCards: Map<TrainCardFace, number>;
  }
  export function readRivals(context: BotDecisionContext): RivalRead[];
  /** Cards neither in my hand, the market nor any rival's known cards: what the deck and discard can still give. */
  export function unseenCards(context: BotDecisionContext, rivals: RivalRead[]): Map<TrainCardFace, number>;
  ```
- How a ticket gets its likelihood, for each rival and each candidate ticket. The candidates are `config.tickets` minus my held and pending tickets.
  - `base` is the shortest path cost over all routes, by length.
  - `withNet` is the same, but counting the rival's own routes as 0 and treating other seats' routes as impassable.
  - The weight is `clamp((base - withNet) / base, 0, 1)`. It is zero when the rival owns no route touching the path.
  - Keep the top `2 × ticketCount` candidates.
  - `routeDemand[r]` is `min(1, Σ weight)` over the kept tickets whose `withNet` path uses open route `r`.
- How `knownCards` is built:
  - walk `game.moves ?? []` in order;
  - `card_drawn` from the market adds that face;
  - `route_claimed` subtracts the `cardsSpent` of the matching `routeClaims` entry;
  - clamp every face to `0..handCount`.

- [ ] **Step 1:** Write the tests:
  - `it("reads no demand from a rival with no routes")`: all values are 0, and an empty `moves` does not throw.
  - `it("thinks a rival whose routes run toward a city wants the open route that finishes the way there")`: use `claimFor` to give the rival two routes along a path. The next open route on that path has demand > 0.5, and a route on the far side of the map has demand < 0.1.
  - `it("counts face-up cards a rival took and forgets them once spent")`
  - `it("never estimates more cards than a rival holds, nor fewer than none")`: this covers a station built after market draws.
  - `it("leaves out of the unseen pile the cards it can see")`: the total of `unseenCards` equals 110 minus my hand, minus the market, minus the sum of the rivals' `knownCards`.
- [ ] **Step 2:** Run `pnpm --filter @hudson-hustle/game-core test -- bot-opponents`. Expected: FAIL, because the module is missing.
- [ ] **Step 3:** Implement `trainDeckCounts`, then `readRivals` and `unseenCards`. Use `findShortestPath` from `bot-shared.ts` with a custom `routeCost`.
- [ ] **Step 4:** Run the tests, then the fingerprint test. Expected: PASS, and the fingerprint is unchanged.
- [ ] **Step 5:** Commit: `feat(bots): read each rival's likely tickets, wanted routes and known cards from public play`.

### Task 4: Expert items 1–3, contesting and blocking routes

**Files:**
- Create: `packages/game-core/src/bot-expert.ts`
- Modify: `packages/game-core/src/bot-policy.ts`. Send `"expert"` to `chooseExpertAction`, falling back to standard when it returns null.
- Modify: `scripts/sim/balance-sim.mjs`. Add `--expert-tuning <path.json>`: expert seats call `chooseExpertAction(context, { ...expertTuning, ...json })` through `toPublicGameState` and `toPrivateState`. Tasks 5–7 use it to switch items off.
- Test: `packages/game-core/tests/bot-expert.test.ts`

**Interfaces:**
- Consumes: Task 2's exports, and Task 3's `readRivals` and `unseenCards`.
- Produces:
  ```ts
  export interface ExpertTuning extends HardTuning {
    /** Points added to a planned claim per unit of (rival demand × extra trains my detour would cost). 0 turns contention off. */
    contentionWeight: number;
    /** A block is taken when Σ over rivals of demand × their detour cost (trains) reaches this. 0 turns blocking off. */
    blockMinGain: number;
    /** Longest route worth spending trains on only to block. */
    blockMaxLength: number;
    /** Tempo (Task 5) and card (Task 6) keys are added by those tasks. */
  }
  export const expertTuning: ExpertTuning; // starts as { ...hardTuning, contentionWeight: 1, blockMinGain: 6, blockMaxLength: 3 }
  export function chooseExpertAction(context: BotDecisionContext, tuning?: ExpertTuning): GameAction | null;
  ```
- Turn order on an idle turn:
  1. `chooseClosingAction`
  2. the planned step, with claims re-ordered by contention
  3. `chooseBlock`
  4. `chooseTicketDraw`
  5. `chooseSpareClaim`
  6. `chooseDraw`

  The other phases (ticket choice) use `chooseTickets`.
- Contention: `score(route) = plan.claimWeight[route] + contentionWeight × maxRivalDemand(route) × detour(route)`.
  - `detour` is the extra cost of my cheapest path for the same tickets with the route removed, counted in train-lengths and capped at 10.
  - The route is no longer open after removal, so its twin is judged by `isRouteOpen`.
- Blocking candidates are open routes that:
  - are not in the plan;
  - have length ≤ `blockMaxLength`;
  - are payable from the `spare` cards of `reserveCards(board, plan.claims)`;
  - leave `trainsLeft - length ≥ plan.trains + 1`;
  - and whose own removal makes some rival's best ticket path dearer.

  Take the candidate with the highest gain when the gain is ≥ `blockMinGain`.

- [ ] **Step 1:** Write the tests. Build the states with the helpers from Task 2.
  - `it("claims the planned route a rival is closing in on before its other planned routes")`: two planned routes, one of which sits on a rival's obvious path. Hard picks the other one. Expert picks the contested one.
  - `it("blocks the last open link a rival's network is heading for")`
  - `it("does not block a route whose twin stays open")`: a twin route at a player count where both twins are open. The result is no block.
  - `it("spends its last turn scoring, not blocking")`: `finalRoundRemaining = 1`, and both a block and a ticket-completing claim are available. Expert takes the claim.
  - `it("plays like hard when its rivals have shown nothing")`: on a fresh game after the initial tickets, expert's first main-phase action equals hard's.
  - `it("decides the same way every time, and only from what its seat can see")`: copy the existing test's approach for `"expert"`.
- [ ] **Step 2:** Run `pnpm --filter @hudson-hustle/game-core test -- bot-expert`. Expected: FAIL.
- [ ] **Step 3:** Implement `bot-expert.ts` to the interfaces, and wire it in `chooseBotAction`.
- [ ] **Step 4:** Run the expert tests, then the full game-core suite. Expected: PASS, and the fingerprint is unchanged.
- [ ] **Step 5: Measure the bundle.** Run `pnpm sim -- --duel expert,hard --seeds 1000 --seed-start 10001` in the background, since it takes about 40 minutes. Record the per-map win share and the ms per action in `docs/playtests/expert-phase1.md`, under "Items 1–3".
- [ ] **Step 6:** Commit: `feat(bots): expert contests the routes its rivals need and blocks their last links`.

### Task 5: Expert item 4, tempo

**Files:** Modify `packages/game-core/src/bot-expert.ts`. Test in `packages/game-core/tests/bot-expert.test.ts`.

**Interfaces:**
- Adds these tuning keys to `ExpertTuning`:
  - `rivalTicketValue`: points assumed per held rival ticket. Starts at 4.
  - `leadToRush`: a lead in points at or above which expert hurries the end. Starts at 15.
  - `rushLengthBonus`: points per train added to a spare claim's value while rushing. Starts at 1. 0 turns rushing off.
  - `trailToStall`: a deficit at or above which expert keeps drawing tickets even when a rival is near the end. Starts at 20. `Infinity` turns this off.
- Produces `function lead(board: Board, rivals: RivalRead[], tuning: ExpertTuning): number`:
  - it is `me.score + scoreTickets(own tickets).total`, minus the max over rivals of `rival.score + rival.ticketCount × rivalTicketValue`;
  - `scoreTickets` counts unfinished tickets as negative, which is intended.
- Rushing: no ticket draws, and spare claims are ranked by `spareValue + rushLengthBonus × length`. Stalling lifts `chooseTicketDraw`'s `rivalNearEnd` check.

- [ ] **Step 1:** Write the tests:
  - `it("stops drawing tickets and builds long when far ahead")`
  - `it("keeps drawing tickets when far behind even with a rival near the end")`
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the game-core suite. Expected: PASS.
- [ ] **Step 5: Keep-or-drop.**
  - Run the acceptance duel with tempo on, and again with `rushLengthBonus: 0, trailToStall: Infinity`. Pass the off values with the simulator's `--expert-tuning <file.json>` override from Task 4.
  - Keep the item if the average rises ≥ 1.5 points and no map falls > 3 points. Otherwise set the two keys to their off values.
  - Record the result in `expert-phase1.md` either way.
- [ ] **Step 6:** Commit: `feat(bots): expert hurries the end when ahead and keeps scoring when behind` (or `…tempo measured and left off`).

### Task 6: Expert item 6, card tracking and denial

**Files:** Modify `packages/game-core/src/bot-expert.ts`. Test in `packages/game-core/tests/bot-expert.test.ts`.

**Interfaces:**
- Adds these tuning keys:
  - `denyMargin`: how close two market cards' value to me must be before rival need breaks the tie. Starts at 1. 0 turns this off.
  - `denyBlindDemand`: rival demand at or above which a face-up card that rival needs is taken instead of a blind draw. Starts at 0.8. Above 1 turns this off.
- Tunnel cushion: `cardsWanted` is overridden for expert, so a tunnel's extra cards equal `round(3 × (unseen[color] + unseen.locomotive) / Σ unseen)`, instead of hard's fixed +1.
- Produces `function rivalNeedForColor(rivals: RivalRead[], color: TrainCardFace): number`. It is the max over rivals and over their demanded routes of the colour `color` of demand × max(0, route.length − knownCards[color]).

- [ ] **Step 1:** Write the tests:
  - `it("takes the face-up card a rival needs when two cards are worth the same to it")`
  - `it("keeps one more card back for a tunnel when its colour has mostly been seen")`
  - `it("stays legal over whole games at four seats")`: run `playToEnd` for `["expert", "hard", "hard", "hard"]` on seeds 1–5 on both test maps.
- [ ] **Step 2:** Run them. Expected: FAIL, apart from the legality test.
- [ ] **Step 3:** Implement. Expert's `chooseDraw` wraps hard's market scoring and applies the tie-break and the blind-draw override.
- [ ] **Step 4:** Run the game-core suite. Expected: PASS.
- [ ] **Step 5: Keep-or-drop,** as in Task 5. The off values are `denyMargin: 0, denyBlindDemand: 2`, and the tunnel cushion goes back to hard's.
- [ ] **Step 6:** Commit: `feat(bots): expert counts cards and takes the ones its rivals are waiting for`.

### Task 7: Self-play tuning, which covers item 5 (bolder tickets)

**Files:**
- Create: `scripts/sim/tune-expert.mjs`
- Modify: `packages/game-core/src/bot-expert.ts`. Only the `expertTuning` values change.

**Interfaces:**
- `node scripts/sim/tune-expert.mjs --maps all --games 120 --rounds 3 --out <file.json>` does the following:
  - for each numeric key of `expertTuning`, tries ×0.5, ×0.75, ×1.25 and ×1.5 of the current value, rounding integer keys, and moving one key at a time (coordinate descent);
  - the objective is the mean win share against hard, from `games` 2-player games per map, plus `games/2` 4-player games (expert, hard, hard, hard) weighted 0.5;
  - every evaluation uses seeds 1–5000 only, the same seeds for every candidate;
  - a change is kept only if it improves the objective by > 0.01;
  - after each round it prints the current best tuning as JSON and writes it to `--out`.
- The ticket keys of `HardTuning` (`openingTrainBudget`, `ticketTrainPrice`, `ticketDrawMinTrains`, `ticketDrawMaxHeld`) are in the search. That is item 5.

- [ ] **Step 1:** Write the script. It plays games the way the simulator's `--expert-tuning` path does.
- [ ] **Step 2:** Run a smoke test: `node scripts/sim/tune-expert.mjs --maps berlin --games 10 --rounds 1 --out /tmp/t.json`. Expected: it prints a JSON tuning and exits 0.
- [ ] **Step 3:** Run the full search in the background; it takes hours. Copy the resulting values into `expertTuning`.
- [ ] **Step 4:** Run the game-core suite. Expected: PASS. If a scenario test breaks because a threshold moved, fix the scenario's numbers, not the tuning.
- [ ] **Step 5:** Commit: `tune(bots): expert's tuning from self-play against hard`, with the objective before and after in the message body.

### Task 8: Acceptance run and the gate

**Files:** Modify `docs/playtests/expert-phase1.md`. Test in `packages/game-core/tests/bot-expert.test.ts`.

- [ ] **Step 1:** Add `it("wins more games than the hard bot")`. Copy the "hard vs standard" tally test for expert against hard, on 30 seeds on both test maps, and assert `strongWins > weakWins`.
- [ ] **Step 2:** Run these commands, in the background:
  - `pnpm sim -- --duel expert,hard --seeds 1000 --seed-start 10001`
  - `pnpm sim -- --duel expert,hard,hard --seeds 300 --seed-start 10001`
  - `pnpm sim -- --duel expert,hard,hard,hard --seeds 300 --seed-start 10001`
- [ ] **Step 3:** Write the results into `expert-phase1.md`:
  - a per-map table of win share, mean score, ticket completion and ms per action (mean and max);
  - the 3- and 4-player tables;
  - each item's keep-or-drop result;
  - a single line saying whether the gate passed.
- [ ] **Step 4:** Commit: `docs: expert phase 1 acceptance results`.
- [ ] **Step 5: Gate.** If the average win share is ≥ 0.65, every map is ≥ 0.55, and nothing is stuck or crashed, go to Task 9. Otherwise stop here and report the table to the user. Do not ship.

### Task 9 (only after the gate passes): Offer expert to players

**Files:**
- Modify: `packages/game-core/src/bot-shared.ts`. `botDifficulties` becomes `["easy", "standard", "hard", "expert"]`, and `botTiers` becomes an alias of it.
- Modify: `apps/web/src/components/setup/BotDifficultyField.tsx`. Add the label `"Expert"` and the description `"Reads your routes, takes the ones you need, and plays to win."`.
- Modify: `apps/web/src/app/siteChinese.ts`. Add `Expert` → `专家`, and the description → `会读你的路线，抢你要的线，一心求胜。`.
- Modify: `packages/game-data/src/bot-names.ts`. Add an `expert` rung for every name set: three names each, a figure above the hard rung in that map's world. Add the translations of each new name in `botNameTranslations`.
- Run: `scripts/config/ui-font-subset.mjs`, if the font test reports missing glyphs.
- Test: `packages/game-core/tests/bot-difficulty.test.ts`, `packages/game-data/tests/bot-names.test.ts`, `apps/web/src/app/siteChinese.test.ts`, and the server's `room-service.test.ts`.

- [ ] **Step 1:** Update the "offers easy, standard and hard" test to expect four tiers, and add a server test that a room can seat an expert bot. Run them. Expected: FAIL.
- [ ] **Step 2:** Make the changes listed above.
- [ ] **Step 3:** Run `pnpm typecheck && pnpm lint && pnpm test && pnpm css:debt`. Expected: PASS.
- [ ] **Step 4:** Walk the golden path in the dev server: set up a local game with an expert bot, keep tickets, draw, claim a route and end the turn, at desktop and phone width. The bot's turn must not visibly freeze the page.
- [ ] **Step 5:** Run `pnpm --filter @hudson-hustle/web test:e2e`. Expected: PASS.
- [ ] **Step 6:** Commit: `feat: expert bots can be seated at the table`.
