# Balance simulation — Eighty Days · 1872 (eighty-days)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 29 stations, 42 routes, 55 tickets, 32 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 73.4 | 31.4 | 105 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 66.5 | 46.6 | 156 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 59.9 | 57.0 | 204 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 49% | 50% |  |  | 1% |
| 3 | 35% | 30% | 33% |  | 2% |
| 4 | 25% | 24% | 25% | 23% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| London – Paris | 2 | rose | normal | 2% | 3% | 59% |
| Suez – Aden | 3 | obsidian | ferry | 1% | 2% | 67% |
| Mauritius – Batavia | 6 | ivory | ferry | 12% | 20% | 40% |
| St. Louis – New York | 2 | violet | normal | 8% | 19% | 55% |
| Bombay – Allahabad | 3 | rose | tunnel | 12% | 26% | 49% |
| London – Gibraltar | 4 | amber | ferry | 19% | 32% | 53% |
| Salt Lake City – Omaha | 3 | crimson | tunnel | 18% | 36% | 63% |
| New York – Aspinwall | 5 | obsidian | ferry | 24% | 40% | 59% |
| San Francisco – Salt Lake City | 3 | obsidian | tunnel | 23% | 45% | 69% |
| Omaha – Chicago | 2 | amber | normal | 17% | 46% | 80% |
| Omaha – St. Louis | 2 | cobalt | normal | 24% | 46% | 80% |
| Chicago – New York | 2 | emerald | normal | 20% | 51% | 81% |
| St. Louis – New Orleans | 2 | ivory | normal | 28% | 49% | 77% |
| Paris – Brindisi | 3 | ivory | normal | 34% | 53% | 78% |
| Yokohama – Honolulu | 5 | violet | ferry | 41% | 60% | 71% |
| Yokohama – San Francisco | 6 | gray | ferry | 31% | 59% | 82% |
| San Francisco – Aspinwall | 6 | gray | ferry | 35% | 63% | 78% |
| Batavia – Hong Kong | 5 | emerald | ferry | 38% | 61% | 80% |
| London – Paris | 2 | cobalt | normal | 38% | 58% | 84% |
| Honolulu – San Francisco | 4 | ivory | ferry | 37% | 67% | 79% |
| Hong Kong – Shanghai | 2 | gray | tunnel | 37% | 63% | 84% |
| St. Helena – Cape Town | 3 | obsidian | ferry | 48% | 63% | 79% |
| Allahabad – Calcutta | 2 | emerald | normal | 35% | 67% | 88% |
| Paris – Marseille | 2 | gray | normal | 41% | 59% | 91% |
| Aden – Galle | 4 | cobalt | ferry | 43% | 67% | 84% |
| Marseille – Suez | 4 | violet | ferry | 43% | 65% | 87% |
| New Orleans – Aspinwall | 3 | rose | ferry | 45% | 67% | 93% |
| Shanghai – Yokohama | 2 | crimson | ferry | 41% | 77% | 90% |
| Singapore – Batavia | 2 | gray | ferry | 44% | 78% | 95% |
| Calcutta – Singapore | 4 | obsidian | ferry | 52% | 81% | 93% |
| Madras – Galle | 2 | gray | ferry | 59% | 84% | 96% |
| Hong Kong – Yokohama | 4 | cobalt | ferry | 65% | 86% | 95% |
| Brindisi – Suez | 3 | emerald | ferry | 70% | 83% | 94% |
| Suez – Aden | 3 | crimson | ferry | 69% | 82% | 98% |
| Singapore – Hong Kong | 4 | amber | ferry | 68% | 86% | 96% |
| Bombay – Madras | 2 | violet | normal | 67% | 87% | 98% |
| Gibraltar – St. Helena | 5 | gray | ferry | 75% | 89% | 96% |
| Cape Town – Mauritius | 3 | crimson | ferry | 76% | 89% | 96% |
| Aden – Bombay | 3 | amber | ferry | 82% | 92% | 99% |
| Mauritius – Galle | 3 | gray | ferry | 81% | 96% | 99% |
| Galle – Singapore | 3 | rose | ferry | 90% | 97% | 100% |
| Madras – Calcutta | 3 | gray | ferry | 89% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| Cape Town – Batavia | 9 | regular | 38% of 42 | 24% of 76 | 34% of 115 |
| Yokohama – Aspinwall | 12 | regular | 29% of 31 | 42% of 90 | 30% of 166 |
| London – Cape Town | 12 | regular | 46% of 41 | 40% of 78 | 37% of 145 |
| Singapore – Honolulu | 13 | regular | 46% of 79 | 45% of 102 | 35% of 139 |
| Honolulu – Aspinwall | 10 | regular | 44% of 55 | 49% of 79 | 38% of 120 |
| Calcutta – San Francisco | 18 | long | 47% of 47 | 46% of 78 | 41% of 101 |
| Yokohama – New York | 16 | long | 37% of 35 | 43% of 44 | 51% of 59 |
| Gibraltar – Mauritius | 11 | regular | 57% of 49 | 55% of 66 | 36% of 107 |
| Hong Kong – San Francisco | 10 | regular | 46% of 70 | 48% of 113 | 46% of 162 |
| San Francisco – New York | 10 | regular | 44% of 48 | 50% of 104 | 48% of 147 |
| Yokohama – Salt Lake City | 9 | regular | 66% of 38 | 45% of 78 | 47% of 126 |
| Bombay – Yokohama | 15 | long | 75% of 59 | 55% of 96 | 30% of 106 |
| Honolulu – Salt Lake City | 7 | regular | 65% of 23 | 47% of 53 | 51% of 67 |
| Cape Town – Yokohama | 17 | long | 67% of 49 | 49% of 70 | 47% of 103 |
| San Francisco – Omaha | 6 | regular | 59% of 22 | 43% of 46 | 58% of 66 |
| San Francisco – New Orleans | 9 | regular | 54% of 39 | 56% of 77 | 51% of 125 |
| London – Singapore | 18 | long | 74% of 46 | 46% of 63 | 49% of 82 |
| Hong Kong – Honolulu | 9 | regular | 56% of 50 | 64% of 88 | 47% of 121 |
| Galle – Shanghai | 9 | regular | 71% of 52 | 54% of 70 | 48% of 107 |
| Marseille – Bombay | 10 | regular | 76% of 46 | 63% of 80 | 47% of 148 |
| Batavia – Yokohama | 9 | regular | 61% of 62 | 61% of 109 | 52% of 154 |
| San Francisco – Chicago | 8 | regular | 69% of 16 | 61% of 59 | 55% of 85 |
| Shanghai – San Francisco | 8 | regular | 62% of 39 | 61% of 82 | 56% of 94 |
| Calcutta – Hong Kong | 8 | regular | 64% of 56 | 73% of 83 | 45% of 102 |
| London – Calcutta | 19 | long | 90% of 42 | 61% of 61 | 43% of 84 |
| St. Helena – Galle | 9 | regular | 68% of 38 | 66% of 59 | 51% of 75 |
| Mauritius – Bombay | 7 | regular | 67% of 39 | 61% of 66 | 59% of 75 |
| Brindisi – Bombay | 9 | regular | 76% of 46 | 69% of 74 | 52% of 130 |
| Mauritius – Singapore | 6 | regular | 93% of 27 | 54% of 57 | 57% of 81 |
| Suez – Hong Kong | 14 | long | 74% of 53 | 57% of 74 | 62% of 107 |
| Chicago – Aspinwall | 7 | regular | 57% of 37 | 63% of 83 | 65% of 110 |
| Batavia – Shanghai | 7 | regular | 63% of 35 | 67% of 51 | 61% of 75 |
| Madras – Hong Kong | 9 | regular | 82% of 60 | 61% of 84 | 57% of 102 |
| Shanghai – Honolulu | 7 | regular | 66% of 38 | 61% of 70 | 68% of 81 |
| Salt Lake City – New York | 7 | regular | 70% of 27 | 67% of 58 | 65% of 91 |
| Bombay – Singapore | 7 | regular | 76% of 59 | 77% of 90 | 55% of 115 |
| St. Louis – Aspinwall | 5 | regular | 76% of 29 | 67% of 63 | 65% of 104 |
| Aden – Calcutta | 8 | regular | 79% of 56 | 73% of 79 | 62% of 128 |
| Aden – Singapore | 7 | regular | 63% of 46 | 75% of 76 | 67% of 104 |
| Singapore – Yokohama | 8 | regular | 69% of 51 | 68% of 96 | 70% of 118 |
| Allahabad – Singapore | 6 | regular | 76% of 34 | 75% of 65 | 63% of 68 |
| Chicago – New Orleans | 6 | regular | 60% of 30 | 67% of 55 | 79% of 85 |
| Marseille – Aden | 7 | regular | 73% of 37 | 65% of 55 | 75% of 106 |
| Galle – Hong Kong | 7 | regular | 85% of 53 | 74% of 84 | 65% of 112 |
| Salt Lake City – St. Louis | 5 | regular | 76% of 25 | 67% of 45 | 78% of 65 |
| London – Suez | 8 | regular | 75% of 40 | 80% of 81 | 71% of 150 |
| Cape Town – Galle | 6 | regular | 84% of 38 | 70% of 57 | 77% of 77 |
| Calcutta – Batavia | 6 | regular | 76% of 29 | 81% of 70 | 73% of 77 |
| Brindisi – Aden | 6 | regular | 74% of 38 | 73% of 63 | 81% of 96 |
| Suez – Bombay | 6 | regular | 92% of 36 | 74% of 50 | 74% of 94 |
| Allahabad – Madras | 5 | regular | 85% of 26 | 76% of 50 | 79% of 62 |
| Omaha – New Orleans | 4 | regular | 71% of 31 | 77% of 47 | 83% of 90 |
| Paris – Suez | 6 | regular | 81% of 48 | 83% of 80 | 79% of 117 |
| Aden – Madras | 5 | regular | 90% of 41 | 81% of 58 | 77% of 74 |
| Bombay – Calcutta | 5 | regular | 92% of 39 | 85% of 67 | 85% of 98 |
