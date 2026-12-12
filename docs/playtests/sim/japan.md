# Balance simulation — 日本 1988 · 一本列島 (japan)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 30 stations, 49 routes, 49 tickets, 32 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 76.3 | 27.5 | 111 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 64.8 | 51.3 | 164 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 53.9 | 67.2 | 207 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 51% | 47% |  |  | 2% |
| 3 | 38% | 29% | 32% |  | 1% |
| 4 | 24% | 29% | 24% | 22% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 下関 Shimonoseki – 福岡 Fukuoka | 2 | ivory | tunnel | 0% | 1% | 45% |
| 東京 Tokyo – 新潟 Niigata | 4 | rose | tunnel | 8% | 23% | 48% |
| 高松 Takamatsu – 高知 Kōchi | 2 | violet | tunnel | 19% | 27% | 43% |
| 京都 Kyoto – 大阪 Osaka | 1 | violet | normal | 0% | 1% | 91% |
| 東京 Tokyo – 静岡 Shizuoka | 2 | cobalt | tunnel | 15% | 31% | 54% |
| 仙台 Sendai – 東京 Tokyo | 4 | ivory | normal | 19% | 11% | 72% |
| 鹿児島 Kagoshima – 那覇 Naha | 3 | gray | ferry | 19% | 34% | 60% |
| 熊本 Kumamoto – 大分 Ōita | 2 | crimson | tunnel | 22% | 39% | 56% |
| 下関 Shimonoseki – 大分 Ōita | 3 | amber | tunnel | 17% | 45% | 61% |
| 名古屋 Nagoya – 金沢 Kanazawa | 4 | gray | tunnel | 11% | 43% | 74% |
| 東京 Tokyo – 名古屋 Nagoya | 6 | ivory | normal | 35% | 49% | 54% |
| 東京 Tokyo – 長野 Nagano | 3 | violet | tunnel | 24% | 43% | 76% |
| 札幌 Sapporo – 釧路 Kushiro | 4 | ivory | tunnel | 31% | 49% | 66% |
| 秋田 Akita – 盛岡 Morioka | 2 | gray | tunnel | 17% | 46% | 86% |
| 青森 Aomori – 函館 Hakodate | 2 | rose | tunnel | 26% | 50% | 82% |
| 函館 Hakodate – 室蘭 Muroran | 2 | amber | normal | 24% | 52% | 86% |
| 岡山 Okayama – 松江 Matsue | 3 | obsidian | tunnel | 27% | 56% | 81% |
| 札幌 Sapporo – 旭川 Asahikawa | 2 | crimson | normal | 25% | 51% | 89% |
| 新潟 Niigata – 金沢 Kanazawa | 4 | amber | normal | 38% | 54% | 72% |
| 高松 Takamatsu – 松山 Matsuyama | 3 | amber | normal | 38% | 63% | 79% |
| 函館 Hakodate – 札幌 Sapporo | 3 | emerald | normal | 37% | 59% | 86% |
| 松山 Matsuyama – 高知 Kōchi | 2 | gray | normal | 27% | 64% | 96% |
| 金沢 Kanazawa – 京都 Kyoto | 3 | emerald | tunnel | 47% | 69% | 80% |
| 静岡 Shizuoka – 名古屋 Nagoya | 2 | crimson | normal | 44% | 70% | 89% |
| 福岡 Fukuoka – 長崎 Nagasaki | 2 | emerald | normal | 45% | 67% | 94% |
| 盛岡 Morioka – 仙台 Sendai | 2 | amber | normal | 36% | 77% | 96% |
| 仙台 Sendai – 東京 Tokyo | 4 | emerald | normal | 47% | 75% | 95% |
| 福岡 Fukuoka – 熊本 Kumamoto | 2 | rose | normal | 45% | 79% | 95% |
| 下関 Shimonoseki – 福岡 Fukuoka | 2 | obsidian | tunnel | 58% | 74% | 87% |
| 広島 Hiroshima – 松山 Matsuyama | 2 | gray | ferry | 52% | 76% | 93% |
| 熊本 Kumamoto – 鹿児島 Kagoshima | 3 | cobalt | normal | 53% | 75% | 96% |
| 大分 Ōita – 鹿児島 Kagoshima | 4 | violet | normal | 66% | 84% | 86% |
| 室蘭 Muroran – 札幌 Sapporo | 2 | obsidian | normal | 56% | 85% | 99% |
| 長野 Nagano – 新潟 Niigata | 2 | crimson | normal | 67% | 86% | 97% |
| 松山 Matsuyama – 大分 Ōita | 2 | gray | ferry | 64% | 90% | 96% |
| 松江 Matsue – 下関 Shimonoseki | 4 | rose | normal | 70% | 87% | 97% |
| 岡山 Okayama – 高松 Takamatsu | 1 | cobalt | normal | 69% | 88% | 98% |
| 青森 Aomori – 盛岡 Morioka | 2 | crimson | normal | 66% | 93% | 99% |
| 長野 Nagano – 名古屋 Nagoya | 3 | amber | normal | 77% | 87% | 95% |
| 京都 Kyoto – 大阪 Osaka | 1 | amber | normal | 73% | 92% | 97% |
| 名古屋 Nagoya – 大阪 Osaka | 3 | rose | normal | 76% | 91% | 97% |
| 岡山 Okayama – 広島 Hiroshima | 2 | ivory | normal | 76% | 89% | 99% |
| 青森 Aomori – 室蘭 Muroran | 3 | gray | ferry | 70% | 96% | 99% |
| 広島 Hiroshima – 下関 Shimonoseki | 2 | crimson | normal | 75% | 93% | 99% |
| 青森 Aomori – 秋田 Akita | 2 | obsidian | normal | 75% | 93% | 100% |
| 名古屋 Nagoya – 京都 Kyoto | 2 | obsidian | normal | 78% | 95% | 100% |
| 京都 Kyoto – 松江 Matsue | 4 | cobalt | normal | 82% | 98% | 100% |
| 秋田 Akita – 新潟 Niigata | 3 | violet | normal | 84% | 97% | 100% |
| 大阪 Osaka – 岡山 Okayama | 2 | emerald | normal | 98% | 100% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 那覇 Naha – 広島 Hiroshima | 11 | regular | 53% of 62 | 38% of 117 | 41% of 143 |
| 東京 Tokyo – 長崎 Nagasaki | 17 | long | 49% of 61 | 40% of 86 | 41% of 115 |
| 東京 Tokyo – 広島 Hiroshima | 11 | regular | 51% of 75 | 51% of 111 | 33% of 132 |
| 大阪 Osaka – 鹿児島 Kagoshima | 12 | regular | 71% of 82 | 44% of 131 | 35% of 159 |
| 長野 Nagano – 下関 Shimonoseki | 12 | regular | 64% of 83 | 50% of 143 | 34% of 157 |
| 仙台 Sendai – 広島 Hiroshima | 15 | long | 49% of 47 | 54% of 79 | 46% of 104 |
| 京都 Kyoto – 長崎 Nagasaki | 11 | regular | 78% of 74 | 51% of 116 | 35% of 145 |
| 盛岡 Morioka – 京都 Kyoto | 12 | regular | 63% of 75 | 55% of 142 | 44% of 161 |
| 青森 Aomori – 岡山 Okayama | 15 | long | 83% of 54 | 60% of 84 | 33% of 120 |
| 金沢 Kanazawa – 松山 Matsuyama | 10 | regular | 73% of 59 | 52% of 111 | 40% of 105 |
| 金沢 Kanazawa – 鹿児島 Kagoshima | 16 | long | 81% of 63 | 56% of 97 | 40% of 124 |
| 静岡 Shizuoka – 高知 Kōchi | 10 | regular | 78% of 60 | 58% of 102 | 41% of 107 |
| 那覇 Naha – 福岡 Fukuoka | 8 | regular | 64% of 33 | 57% of 84 | 54% of 128 |
| 釧路 Kushiro – 盛岡 Morioka | 11 | regular | 71% of 59 | 59% of 126 | 52% of 148 |
| 新潟 Niigata – 岡山 Okayama | 10 | regular | 69% of 80 | 63% of 134 | 47% of 141 |
| 秋田 Akita – 松江 Matsue | 14 | long | 82% of 33 | 69% of 51 | 45% of 75 |
| 名古屋 Nagoya – 高知 Kōchi | 8 | regular | 85% of 53 | 62% of 84 | 43% of 79 |
| 名古屋 Nagoya – 大分 Ōita | 11 | regular | 84% of 87 | 64% of 146 | 46% of 154 |
| 函館 Hakodate – 東京 Tokyo | 10 | regular | 65% of 62 | 69% of 109 | 57% of 126 |
| 金沢 Kanazawa – 下関 Shimonoseki | 10 | regular | 80% of 61 | 64% of 112 | 54% of 114 |
| 京都 Kyoto – 福岡 Fukuoka | 9 | regular | 81% of 73 | 67% of 96 | 55% of 110 |
| 大阪 Osaka – 大分 Ōita | 8 | regular | 81% of 54 | 74% of 76 | 52% of 79 |
| 旭川 Asahikawa – 秋田 Akita | 9 | regular | 78% of 58 | 62% of 113 | 68% of 146 |
| 金沢 Kanazawa – 静岡 Shizuoka | 6 | regular | 73% of 22 | 68% of 63 | 69% of 85 |
| 長崎 Nagasaki – 鹿児島 Kagoshima | 7 | regular | 60% of 15 | 78% of 49 | 66% of 74 |
| 函館 Hakodate – 長野 Nagano | 9 | regular | 84% of 55 | 71% of 114 | 63% of 123 |
| 静岡 Shizuoka – 松江 Matsue | 8 | regular | 68% of 31 | 73% of 49 | 68% of 63 |
| 釧路 Kushiro – 青森 Aomori | 9 | regular | 80% of 44 | 65% of 97 | 70% of 132 |
| 広島 Hiroshima – 鹿児島 Kagoshima | 8 | regular | 76% of 51 | 71% of 96 | 67% of 112 |
| 秋田 Akita – 静岡 Shizuoka | 9 | regular | 85% of 59 | 68% of 116 | 67% of 141 |
| 高松 Takamatsu – 熊本 Kumamoto | 7 | regular | 77% of 22 | 69% of 55 | 74% of 76 |
| 岡山 Okayama – 熊本 Kumamoto | 8 | regular | 78% of 50 | 77% of 87 | 67% of 106 |
| 仙台 Sendai – 長野 Nagano | 7 | regular | 77% of 22 | 74% of 54 | 72% of 102 |
| 室蘭 Muroran – 仙台 Sendai | 7 | regular | 75% of 28 | 78% of 67 | 68% of 76 |
| 大阪 Osaka – 福岡 Fukuoka | 8 | regular | 86% of 64 | 75% of 80 | 63% of 93 |
| 長野 Nagano – 大阪 Osaka | 6 | regular | 71% of 34 | 75% of 64 | 73% of 94 |
| 松江 Matsue – 松山 Matsuyama | 7 | regular | 78% of 32 | 72% of 57 | 73% of 85 |
| 釧路 Kushiro – 新潟 Niigata | 14 | long | 88% of 41 | 77% of 57 | 65% of 82 |
| 名古屋 Nagoya – 高松 Takamatsu | 6 | regular | 93% of 42 | 82% of 60 | 60% of 70 |
| 室蘭 Muroran – 新潟 Niigata | 8 | regular | 87% of 55 | 80% of 100 | 69% of 127 |
| 函館 Hakodate – 新潟 Niigata | 7 | regular | 83% of 41 | 74% of 77 | 78% of 82 |
| 札幌 Sapporo – 盛岡 Morioka | 7 | regular | 83% of 42 | 82% of 78 | 73% of 89 |
| 札幌 Sapporo – 名古屋 Nagoya | 15 | long | 92% of 61 | 75% of 88 | 74% of 102 |
| 岡山 Okayama – 大分 Ōita | 6 | regular | 83% of 30 | 80% of 70 | 77% of 77 |
| 青森 Aomori – 東京 Tokyo | 8 | regular | 86% of 44 | 77% of 86 | 78% of 124 |
| 旭川 Asahikawa – 青森 Aomori | 7 | regular | 72% of 43 | 81% of 78 | 81% of 111 |
| 松山 Matsuyama – 福岡 Fukuoka | 6 | regular | 92% of 24 | 74% of 54 | 81% of 89 |
| 京都 Kyoto – 下関 Shimonoseki | 7 | regular | 91% of 53 | 84% of 93 | 77% of 93 |
| 室蘭 Muroran – 盛岡 Morioka | 5 | regular | 89% of 37 | 83% of 59 | 83% of 82 |
