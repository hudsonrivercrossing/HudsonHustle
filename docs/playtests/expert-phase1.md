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

(Task 7: see below.)

## Acceptance

(Task 8: see below.)
