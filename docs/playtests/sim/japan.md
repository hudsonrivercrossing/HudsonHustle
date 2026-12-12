# Balance simulation — 日本 1988 · 一本列島 (japan)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 30 stations, 49 routes, 49 tickets, 32 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 74.8 | 27.7 | 112 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 61.8 | 52.8 | 165 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 53.9 | 66.4 | 208 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 47% | 52% |  |  | 1% |
| 3 | 37% | 32% | 30% |  | 1% |
| 4 | 21% | 31% | 28% | 19% | 1% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 下関 Shimonoseki – 福岡 Fukuoka | 2 | ivory | tunnel | 0% | 1% | 53% |
| 東京 Tokyo – 新潟 Niigata | 4 | rose | tunnel | 9% | 23% | 49% |
| 東京 Tokyo – 静岡 Shizuoka | 2 | ivory | tunnel | 13% | 31% | 51% |
| 京都 Kyoto – 大阪 Osaka | 1 | violet | normal | 0% | 2% | 92% |
| 高松 Takamatsu – 高知 Kōchi | 2 | violet | tunnel | 20% | 29% | 49% |
| 仙台 Sendai – 東京 Tokyo | 4 | ivory | normal | 21% | 13% | 73% |
| 東京 Tokyo – 名古屋 Nagoya | 6 | cobalt | normal | 23% | 38% | 49% |
| 鹿児島 Kagoshima – 那覇 Naha | 3 | gray | ferry | 17% | 38% | 63% |
| 名古屋 Nagoya – 金沢 Kanazawa | 4 | gray | tunnel | 11% | 39% | 78% |
| 下関 Shimonoseki – 大分 Ōita | 3 | amber | tunnel | 17% | 44% | 67% |
| 熊本 Kumamoto – 大分 Ōita | 2 | crimson | tunnel | 23% | 44% | 64% |
| 東京 Tokyo – 長野 Nagano | 3 | violet | tunnel | 25% | 43% | 75% |
| 秋田 Akita – 盛岡 Morioka | 2 | gray | tunnel | 18% | 46% | 82% |
| 札幌 Sapporo – 釧路 Kushiro | 4 | ivory | tunnel | 33% | 53% | 67% |
| 岡山 Okayama – 松江 Matsue | 3 | obsidian | tunnel | 26% | 50% | 78% |
| 青森 Aomori – 函館 Hakodate | 2 | rose | tunnel | 25% | 55% | 83% |
| 札幌 Sapporo – 旭川 Asahikawa | 2 | crimson | normal | 24% | 52% | 88% |
| 函館 Hakodate – 室蘭 Muroran | 2 | amber | normal | 26% | 55% | 85% |
| 新潟 Niigata – 金沢 Kanazawa | 4 | amber | normal | 39% | 60% | 75% |
| 高松 Takamatsu – 松山 Matsuyama | 3 | amber | normal | 40% | 58% | 80% |
| 函館 Hakodate – 札幌 Sapporo | 3 | emerald | normal | 33% | 60% | 92% |
| 松山 Matsuyama – 高知 Kōchi | 2 | gray | normal | 30% | 65% | 96% |
| 静岡 Shizuoka – 名古屋 Nagoya | 2 | crimson | normal | 45% | 65% | 85% |
| 金沢 Kanazawa – 京都 Kyoto | 3 | emerald | tunnel | 45% | 69% | 83% |
| 福岡 Fukuoka – 長崎 Nagasaki | 2 | emerald | normal | 47% | 66% | 92% |
| 盛岡 Morioka – 仙台 Sendai | 2 | amber | normal | 38% | 73% | 96% |
| 仙台 Sendai – 東京 Tokyo | 4 | emerald | normal | 49% | 77% | 94% |
| 下関 Shimonoseki – 福岡 Fukuoka | 2 | obsidian | tunnel | 57% | 76% | 89% |
| 広島 Hiroshima – 松山 Matsuyama | 2 | gray | ferry | 52% | 79% | 92% |
| 熊本 Kumamoto – 鹿児島 Kagoshima | 3 | cobalt | normal | 53% | 78% | 93% |
| 福岡 Fukuoka – 熊本 Kumamoto | 2 | rose | normal | 47% | 83% | 96% |
| 大分 Ōita – 鹿児島 Kagoshima | 4 | violet | normal | 65% | 85% | 87% |
| 室蘭 Muroran – 札幌 Sapporo | 2 | obsidian | normal | 57% | 85% | 97% |
| 松山 Matsuyama – 大分 Ōita | 2 | gray | ferry | 65% | 87% | 97% |
| 長野 Nagano – 新潟 Niigata | 2 | crimson | normal | 70% | 85% | 97% |
| 岡山 Okayama – 高松 Takamatsu | 1 | cobalt | normal | 69% | 89% | 98% |
| 松江 Matsue – 下関 Shimonoseki | 4 | rose | normal | 72% | 91% | 96% |
| 青森 Aomori – 盛岡 Morioka | 2 | crimson | normal | 65% | 94% | 100% |
| 京都 Kyoto – 大阪 Osaka | 1 | amber | normal | 74% | 87% | 98% |
| 長野 Nagano – 名古屋 Nagoya | 3 | amber | normal | 76% | 88% | 97% |
| 名古屋 Nagoya – 大阪 Osaka | 3 | rose | normal | 76% | 90% | 97% |
| 岡山 Okayama – 広島 Hiroshima | 2 | ivory | normal | 76% | 90% | 98% |
| 青森 Aomori – 室蘭 Muroran | 3 | gray | ferry | 72% | 98% | 99% |
| 広島 Hiroshima – 下関 Shimonoseki | 2 | crimson | normal | 77% | 94% | 99% |
| 京都 Kyoto – 松江 Matsue | 4 | cobalt | normal | 78% | 94% | 99% |
| 名古屋 Nagoya – 京都 Kyoto | 2 | obsidian | normal | 79% | 94% | 99% |
| 青森 Aomori – 秋田 Akita | 2 | obsidian | normal | 78% | 97% | 99% |
| 秋田 Akita – 新潟 Niigata | 3 | violet | normal | 87% | 98% | 100% |
| 大阪 Osaka – 岡山 Okayama | 2 | emerald | normal | 97% | 100% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 那覇 Naha – 広島 Hiroshima | 11 | regular | 42% of 67 | 33% of 113 | 40% of 141 |
| 仙台 Sendai – 広島 Hiroshima | 15 | long | 38% of 47 | 38% of 79 | 41% of 104 |
| 東京 Tokyo – 広島 Hiroshima | 11 | regular | 43% of 72 | 43% of 108 | 36% of 127 |
| 東京 Tokyo – 長崎 Nagasaki | 17 | long | 52% of 61 | 42% of 86 | 33% of 115 |
| 長野 Nagano – 下関 Shimonoseki | 12 | regular | 60% of 90 | 44% of 149 | 27% of 171 |
| 大阪 Osaka – 鹿児島 Kagoshima | 12 | regular | 71% of 83 | 43% of 129 | 37% of 167 |
| 盛岡 Morioka – 京都 Kyoto | 12 | regular | 59% of 76 | 51% of 136 | 43% of 167 |
| 京都 Kyoto – 長崎 Nagasaki | 11 | regular | 68% of 80 | 47% of 118 | 41% of 150 |
| 金沢 Kanazawa – 松山 Matsuyama | 10 | regular | 67% of 61 | 52% of 107 | 39% of 103 |
| 金沢 Kanazawa – 鹿児島 Kagoshima | 16 | long | 76% of 63 | 55% of 97 | 35% of 124 |
| 青森 Aomori – 岡山 Okayama | 15 | long | 78% of 54 | 62% of 84 | 33% of 120 |
| 静岡 Shizuoka – 高知 Kōchi | 10 | regular | 76% of 63 | 50% of 106 | 40% of 98 |
| 新潟 Niigata – 岡山 Okayama | 10 | regular | 70% of 84 | 57% of 134 | 46% of 136 |
| 名古屋 Nagoya – 大分 Ōita | 11 | regular | 80% of 85 | 57% of 135 | 46% of 153 |
| 函館 Hakodate – 東京 Tokyo | 10 | regular | 72% of 60 | 55% of 119 | 58% of 131 |
| 那覇 Naha – 福岡 Fukuoka | 8 | regular | 65% of 34 | 63% of 86 | 61% of 138 |
| 名古屋 Nagoya – 高知 Kōchi | 8 | regular | 85% of 55 | 61% of 82 | 48% of 80 |
| 釧路 Kushiro – 盛岡 Morioka | 11 | regular | 82% of 61 | 62% of 117 | 54% of 148 |
| 秋田 Akita – 松江 Matsue | 14 | long | 79% of 33 | 69% of 51 | 53% of 75 |
| 金沢 Kanazawa – 下関 Shimonoseki | 10 | regular | 84% of 62 | 62% of 102 | 55% of 115 |
| 京都 Kyoto – 福岡 Fukuoka | 9 | regular | 76% of 71 | 63% of 90 | 58% of 111 |
| 大阪 Osaka – 大分 Ōita | 8 | regular | 90% of 49 | 59% of 76 | 58% of 78 |
| 金沢 Kanazawa – 静岡 Shizuoka | 6 | regular | 74% of 19 | 68% of 63 | 64% of 77 |
| 長崎 Nagasaki – 鹿児島 Kagoshima | 7 | regular | 65% of 20 | 60% of 57 | 72% of 76 |
| 静岡 Shizuoka – 松江 Matsue | 8 | regular | 68% of 31 | 73% of 56 | 62% of 66 |
| 松江 Matsue – 松山 Matsuyama | 7 | regular | 62% of 37 | 64% of 47 | 72% of 88 |
| 函館 Hakodate – 長野 Nagano | 9 | regular | 88% of 52 | 68% of 110 | 59% of 121 |
| 仙台 Sendai – 長野 Nagano | 7 | regular | 70% of 23 | 67% of 57 | 71% of 109 |
| 旭川 Asahikawa – 秋田 Akita | 9 | regular | 73% of 56 | 72% of 100 | 68% of 140 |
| 高松 Takamatsu – 熊本 Kumamoto | 7 | regular | 89% of 28 | 58% of 48 | 72% of 86 |
| 秋田 Akita – 静岡 Shizuoka | 9 | regular | 84% of 70 | 66% of 119 | 68% of 149 |
| 札幌 Sapporo – 名古屋 Nagoya | 15 | long | 90% of 61 | 70% of 88 | 62% of 102 |
| 長野 Nagano – 大阪 Osaka | 6 | regular | 73% of 37 | 71% of 69 | 73% of 98 |
| 釧路 Kushiro – 青森 Aomori | 9 | regular | 83% of 41 | 73% of 102 | 70% of 118 |
| 広島 Hiroshima – 鹿児島 Kagoshima | 8 | regular | 80% of 49 | 72% of 87 | 73% of 114 |
| 岡山 Okayama – 熊本 Kumamoto | 8 | regular | 81% of 54 | 69% of 100 | 75% of 109 |
| 大阪 Osaka – 福岡 Fukuoka | 8 | regular | 89% of 56 | 76% of 82 | 65% of 95 |
| 名古屋 Nagoya – 高松 Takamatsu | 6 | regular | 93% of 44 | 80% of 59 | 60% of 68 |
| 釧路 Kushiro – 新潟 Niigata | 14 | long | 88% of 41 | 77% of 57 | 70% of 82 |
| 青森 Aomori – 東京 Tokyo | 8 | regular | 84% of 45 | 78% of 85 | 73% of 102 |
| 室蘭 Muroran – 仙台 Sendai | 7 | regular | 88% of 25 | 80% of 66 | 70% of 73 |
| 室蘭 Muroran – 新潟 Niigata | 8 | regular | 81% of 58 | 78% of 100 | 74% of 110 |
| 岡山 Okayama – 大分 Ōita | 6 | regular | 78% of 32 | 72% of 74 | 81% of 86 |
| 札幌 Sapporo – 盛岡 Morioka | 7 | regular | 84% of 43 | 83% of 83 | 70% of 83 |
| 函館 Hakodate – 新潟 Niigata | 7 | regular | 92% of 36 | 76% of 74 | 77% of 84 |
| 旭川 Asahikawa – 青森 Aomori | 7 | regular | 75% of 40 | 78% of 82 | 83% of 109 |
| 松山 Matsuyama – 福岡 Fukuoka | 6 | regular | 77% of 26 | 80% of 66 | 80% of 91 |
| 京都 Kyoto – 下関 Shimonoseki | 7 | regular | 90% of 59 | 85% of 87 | 77% of 93 |
| 室蘭 Muroran – 盛岡 Morioka | 5 | regular | 94% of 31 | 82% of 57 | 86% of 76 |
