# Expert bot, phase 1: measurements

Spec: `docs/superpowers/specs/2026-12-14-expert-bot-design.md`. Plan: `docs/superpowers/plans/2026-12-14-expert-bot-phase-1.md`.

How to read this:
- Every run is 2-player expert vs hard, seats rotated.
- Each map plays 1000 games on acceptance seeds 10001–11000, which tuning never uses.
- Win share counts a tie as half a win.
- With 1000 games a map, one map's figure carries about ±3 points of noise. The average over nine maps carries about ±1.

## Items 1–3, 4 and 6, measured on their own (expert's win share vs hard, %)

| Map | All on | Tempo off | Cards off | All off |
|---|---|---|---|---|
| berlin | 50.0 | 48.2 | 53.3 | 51.9 |
| china | 48.5 | 50.1 | 48.9 | 49.1 |
| eighty-days | 51.2 | 49.2 | 53.0 | 53.1 |
| eurasia-ring | 51.3 | 51.1 | 52.3 | 51.7 |
| henan | 49.6 | 48.8 | 47.7 | 49.5 |
| japan | 51.5 | 50.7 | 50.7 | 49.5 |
| v0.5-river-crossings | 52.0 | 51.4 | 51.6 | 52.4 |
| western-regions | 48.9 | 49.0 | 48.5 | 47.9 |
| xiyou | 51.5 | 50.0 | 52.4 | 50.1 |
| **Average** | **50.5** | **49.8** | **50.9** | **50.6** |

What the runs show:
- **Items 1–3 (reading rivals, contesting routes, blocking).** With only these three on, the average was 50.1%, in an earlier run on the same seeds. That is no measurable gain over hard.
- **Item 4 (tempo).** All on (50.5) against tempo off (49.8) is +0.7. That misses the +1.5 needed to keep it, so it is **dropped**: switched off in `expertTuning`.
- **Item 6 (card tracking and denial).** All on (50.5) against cards off (50.9) is −0.4, so it is **dropped**: switched off in `expertTuning`.
- **The new behaviours do fire.** Over 120 games on three maps, expert chose differently from hard in 587 of 5,925 decisions (10%):
  - 415 took a different card;
  - 124 claimed a route (a block or a contested route) where hard would have drawn;
  - 30 claimed a different route.

  The behaviour changes; the results don't.
- **Hard's ticket settings are already near their optimum.** On 300 tuning seeds:
  - opening with a larger train budget and cheaper trains scored 43.4%;
  - opening more cautiously scored 43.9%;
  - drawing more tickets later scored 51.5%, which is within noise.

## Tuning

`scripts/sim/tune-expert.mjs`, seeds 1–200 a map, two rounds:
- the objective rose from 0.587 to 0.728;
- `borrowCost` went from 5 to 10, `rivalNearEnd` from 6 to 3, `ticketDrawMinTrains` from 8 to 15, and `blockMinGain` from 6 to 11.

On the acceptance seeds (1000 a map, 10001–11000), the tuned expert scored **55.3%** against hard, with nothing stuck or crashed:

| berlin | china | eighty-days | eurasia-ring | henan | japan | v0.5-river-crossings | western-regions | xiyou |
|---|---|---|---|---|---|---|---|---|
| 56.6 | 54.4 | 59.8 | 53.0 | 57.3 | 60.3 | 50.4 | 49.1 | 56.9 |

Two more rounds moved only `blockMinGain` (to 17, +1.6 on the objective, within noise). That change has not been applied yet.

## Phase 2: look-ahead (exploration)

How these runs were set up:
- 2-player expert vs hard, 100 games a map on seeds 20001–20100;
- the scratch runner was `chooseExpertAction` with tuning overrides;
- win share counts a tie as half.

Each map's figure carries about ±5 points of noise; the nine-map average about ±1.7.

- `s8`: Untuned expert + search (8 worlds, hard play-outs)
- `t0`: Tuned expert, no search
- `t8`: Tuned + search (8 worlds, hard play-outs)
- `px`: Tuned + search (8 worlds, expert play-outs)
- `pxc1`: Same, confidence bar 1

| Map | s8 | t0 | t8 | px | pxc1 |
|---|---|---|---|---|---|
| berlin | 56.0 | 56.0 | 57.5 | 59.0 | 56.0 |
| china | 55.5 | 57.0 | 64.0 | 66.0 | 42.0 |
| eighty-days | 57.0 | 63.0 | 55.5 | 66.0 | 48.0 |
| eurasia-ring | 49.0 | 52.5 | 47.5 | 56.5 | 44.0 |
| henan | 46.5 | 49.5 | 57.5 | 49.5 | 53.5 |
| japan | 48.5 | 59.0 | 54.5 | 64.0 | 43.0 |
| v0.5-river-crossings | 60.0 | 47.0 | 56.5 | 48.5 | 48.5 |
| western-regions | 54.0 | 50.0 | 56.0 | 50.5 | 45.0 |
| xiyou | 54.0 | 54.5 | 58.0 | 54.5 | 35.0 |
| **Average** | **53.4** | **54.3** | **56.3** | **57.2** | **46.1** |
| ms per decision, mean | 179 | 1 | 159 | 186 | 186 |

Findings so far:
- **Picking the best average margin made play much worse.** The first version won 0 of 4 games. Play-out noise swamps the few points that separate moves. Search now overrules the heuristic only on a paired gain of 2 standard errors, world by world. At 1 standard error it falls to 46%.
- **Engine speed.** Copying the state per action (it was `structuredClone`) and the path search's sort took most of the time; fixing both made decisions about 4× faster.
- **More worlds, much stronger.** Tuned + search with 24 worlds and expert play-outs, on the same seeds, scored an average of **64.1%** (8 worlds: 57.2%). Every map rose, and every map is at or above 59%:

  | berlin | china | eighty-days | eurasia-ring | henan | japan | v0.5-river-crossings | western-regions | xiyou |
  |---|---|---|---|---|---|---|---|---|
  | 59.5 | 68.0 | 75.0 | 59.5 | 63.0 | 67.0 | 59.0 | 61.5 | 64.5 |

  The laptop slept during this run, so its per-decision times were not usable. They were measured again separately.

- **Thinking within a budget.** Each decision now spends at most 6,000 simulated actions, with at least 6 and at most 48 worlds. Moves clearly worse than the heuristic's are dropped after the minimum worlds, so the budget goes to close calls.

  Timing, measured with three games running at once on this Mac:

  | Map | Mean per decision | Slowest |
  |---|---|---|
  | berlin | 0.37 s | 0.76 s |
  | japan | 0.74 s | 1.11 s |
  | china | 1.01 s | 1.66 s |

  Strength over 100 games a map on seeds 20001–20100 was **63.8%**, and no map was below 56%:

  | berlin | china | eighty-days | eurasia-ring | henan | japan | v0.5-river-crossings | western-regions | xiyou |
  |---|---|---|---|---|---|---|---|---|
  | 60.5 | 71.5 | 69.5 | 65.0 | 62.0 | 70.5 | 56.0 | 59.0 | 60.0 |

- **Where the bots think.** Locally the bots think on a Web Worker; on the server, a tier that looks ahead thinks on a worker thread. Neither the page nor another room waits for them.

## Pressing the leader (tables of three or more)

The table here is one hard bot, standing in for a person, against three experts. The experts run without look-ahead, so only the pressing differs. Each figure is 300 games a map on seeds 10001–10300, across all nine maps. Lower means the bots did better.

| "Clearly ahead" margin | leader weight ×2 | ×4 | ×8 |
|---|---|---|---|
| 5 | 21.2% | 21.8% | 21.4% |
| 10 | 19.4% | 19.4% | 19.7% |
| 15 (default) | 18.2% | 18.1% | 17.9% |
| pressing off | 18.0% | | |

At the default, pressing changed 100 of 8,911 expert decisions (1.1%). Most of those (64) were "take a route" turning into "draw a card", from the rule against starting the final round. Pressing earlier, with a lower margin, makes the bots weaker: a turn spent blocking costs the blocker more than it costs the leader. Pressing as built does not help the bots. On the user's decision it is switched off (`leaderPressure: 0`), and expert's description does not mention it.

## Acceptance

Expert with look-ahead (up to 48 worlds, at least 6, a budget of 6000 simulated actions a move,
expert playouts) against hard, two players, 300 games a map on seeds 10001–10300, which no tuning
or exploration run touched. Win share counts a tie as half. Times are per expert move, measured
with nine maps running at once on one Mac, so a player's machine running one game is faster.

| Map | Win share | Mean margin | Mean ms | Max ms |
|---|---|---|---|---|
| Berlin | 65.2 | 8.4 | 325 | 2358 |
| China | 66.0 | 10.8 | 583 | 3658 |
| Eighty Days | 60.2 | 7.6 | 351 | 2588 |
| Eurasia Ring | 60.7 | 6.8 | 658 | 3860 |
| Henan | 64.8 | 9.6 | 382 | 2434 |
| Japan | 69.2 | 10.2 | 494 | 2848 |
| River Crossings | 63.3 | 10.1 | 287 | 2252 |
| Western Regions | 60.5 | 4.5 | 594 | 3159 |
| Xiyou | 61.5 | 8.6 | 434 | 2449 |
| **All** | **63.5** | | **456** | **3860** |

The design's gate was 65% on average with no map under 55%. Every map clears 55%, the lowest is
60.2%, and the average is 63.5%. The owner judged 60% and up good enough to ship
("60% 以上都挺好的", 2026-12-15). The slowest moves under that load passed 3 s only on the two
largest maps; with three processes, China's slowest was 1.7 s.

## Tables of three and four

One expert against hard bots, its seat rotating, 60 games per map on seeds from 10001, with the
shipped build. A fair share is 33.3% at three seats and 25% at four.

| Map | 3 seats | 4 seats |
|---|---|---|
| Berlin | 48.3 | 37.5 |
| China | 38.3 | 28.3 |
| Eighty Days | 38.3 | 40.8 |
| Eurasia Ring | 36.7 | 25.8 |
| Henan | 39.2 | 42.5 |
| Japan | 57.5 | 36.7 |
| River Crossings | 53.3 | 19.2 |
| Western Regions | 51.7 | 37.5 |
| Xiyou | 40.8 | 44.2 |
| **All** | **44.9** | **34.7** |

Mean thinking time was 695 ms at three seats and 475 ms at four. The slowest moves (4.7 s and 3.2 s)
came with nine maps running at once; with the machine to itself, China's slowest was 1.6 s.

The first run at four seats found a fault. On Eurasia, with 150 games, expert with look-ahead won
20.3% and without it 29.7%. At four seats the step budget, halved for the extra players, could stop
the search after two or three worlds, and so few let noise overrule the heuristic. Now a search
stopped short of its minimum of worlds plays the heuristic's move. After the fix the same 150
Eurasia games give 31.7%. River Crossings' 19.2% at 60 games is noise: 150 games there gave 25.3%
with look-ahead and 23.7% without.
