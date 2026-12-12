# Balance simulation — 丝路 · 陆与海 (eurasia-ring)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 50 routes, 62 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 62.6 | 27.9 | 97 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 52.0 | 44.3 | 143 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 48.3 | 53.2 | 186 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 50% | 49% |  |  | 1% |
| 3 | 31% | 40% | 27% |  | 2% |
| 4 | 31% | 21% | 24% | 23% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 龟兹 – 碎叶 | 1 | emerald | tunnel | 6% | 13% | 27% |
| 波斯 – 拂菻 | 5 | amber | tunnel | 3% | 15% | 33% |
| 亚俱罗 – 小拂临 | 1 | rose | normal | 0% | 0% | 51% |
| 疏勒 – 缚喝 | 2 | cobalt | tunnel | 5% | 19% | 46% |
| 广州 – 林邑 | 1 | crimson | ferry | 0% | 1% | 75% |
| 康国 – 缚喝 | 1 | emerald | tunnel | 10% | 31% | 39% |
| 木鹿 – 波斯 | 2 | emerald | normal | 1% | 1% | 77% |
| 康国 – 木鹿 | 1 | obsidian | normal | 0% | 0% | 81% |
| 林邑 – 室利佛逝 | 2 | obsidian | ferry | 0% | 1% | 80% |
| 长安 – 凉州 | 2 | obsidian | normal | 0% | 1% | 84% |
| 室利佛逝 – 羯荼 | 1 | amber | ferry | 0% | 0% | 87% |
| 凉州 – 沙州 | 1 | ivory | normal | 0% | 0% | 87% |
| 师子国 – 末罗 | 6 | crimson | ferry | 26% | 44% | 64% |
| 长安 – 逻些 | 4 | cobalt | tunnel | 27% | 59% | 60% |
| 于阗 – 健驮逻 | 2 | cobalt | tunnel | 27% | 61% | 63% |
| 西州 – 碎叶 | 3 | crimson | normal | 29% | 56% | 74% |
| 于阗 – 疏勒 | 1 | crimson | normal | 31% | 57% | 84% |
| 小拂临 – 拂菻 | 4 | ivory | normal | 38% | 64% | 72% |
| 提䫻 – 末罗 | 4 | rose | ferry | 47% | 67% | 78% |
| 逻些 – 曲女城 | 2 | rose | tunnel | 44% | 75% | 77% |
| 沙州 – 于阗 | 3 | rose | normal | 39% | 66% | 92% |
| 可萨 – 拂菻 | 4 | obsidian | ferry | 49% | 72% | 78% |
| 碎叶 – 康国 | 2 | amber | normal | 40% | 71% | 89% |
| 缚喝 – 健驮逻 | 1 | ivory | tunnel | 44% | 76% | 83% |
| 缚喝 – 木鹿 | 1 | rose | normal | 43% | 72% | 90% |
| 货利习弥 – 波斯 | 3 | cobalt | normal | 60% | 66% | 79% |
| 亚俱罗 – 小拂临 | 1 | obsidian | normal | 47% | 76% | 85% |
| 羯荼 – 耽摩立底 | 3 | ivory | ferry | 56% | 67% | 92% |
| 羯荼 – 师子国 | 4 | violet | ferry | 55% | 76% | 91% |
| 波斯 – 亚俱罗 | 2 | ivory | tunnel | 59% | 78% | 89% |
| 货利习弥 – 可萨 | 3 | emerald | normal | 62% | 82% | 91% |
| 西州 – 龟兹 | 1 | amber | normal | 72% | 79% | 87% |
| 健驮逻 – 曲女城 | 3 | violet | normal | 65% | 87% | 92% |
| 师子国 – 提䫻 | 3 | amber | ferry | 65% | 85% | 94% |
| 亚俱罗 – 末罗 | 1 | violet | normal | 64% | 89% | 94% |
| 康国 – 货利习弥 | 1 | violet | normal | 65% | 90% | 94% |
| 木鹿 – 波斯 | 2 | crimson | normal | 65% | 87% | 97% |
| 长安 – 广州 | 4 | emerald | normal | 70% | 87% | 95% |
| 耽摩立底 – 师子国 | 2 | emerald | ferry | 68% | 89% | 96% |
| 广州 – 林邑 | 1 | ivory | ferry | 67% | 90% | 97% |
| 曲女城 – 耽摩立底 | 1 | crimson | normal | 70% | 91% | 96% |
| 健驮逻 – 提䫻 | 3 | obsidian | normal | 71% | 91% | 95% |
| 龟兹 – 疏勒 | 1 | rose | normal | 76% | 88% | 96% |
| 疏勒 – 康国 | 1 | ivory | tunnel | 78% | 88% | 96% |
| 林邑 – 室利佛逝 | 2 | violet | ferry | 73% | 90% | 98% |
| 沙州 – 西州 | 1 | cobalt | normal | 79% | 88% | 99% |
| 康国 – 木鹿 | 1 | cobalt | normal | 80% | 91% | 99% |
| 长安 – 凉州 | 2 | violet | normal | 79% | 95% | 98% |
| 室利佛逝 – 羯荼 | 1 | rose | ferry | 81% | 97% | 99% |
| 凉州 – 沙州 | 1 | amber | normal | 84% | 97% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 羯荼 – 末罗 | 10 | regular | 53% of 49 | 44% of 112 | 45% of 152 |
| 长安 – 师子国 | 9 | regular | 49% of 63 | 53% of 104 | 41% of 151 |
| 亚俱罗 – 可萨 | 8 | regular | 61% of 31 | 46% of 91 | 44% of 116 |
| 林邑 – 末罗 | 13 | regular | 64% of 50 | 45% of 86 | 47% of 147 |
| 凉州 – 逻些 | 6 | regular | 70% of 20 | 52% of 50 | 46% of 102 |
| 师子国 – 亚俱罗 | 7 | regular | 50% of 40 | 57% of 72 | 46% of 74 |
| 于阗 – 末罗 | 8 | regular | 64% of 45 | 55% of 86 | 42% of 79 |
| 逻些 – 广州 | 8 | regular | 68% of 41 | 45% of 76 | 51% of 113 |
| 耽摩立底 – 末罗 | 8 | regular | 65% of 54 | 54% of 103 | 45% of 128 |
| 长安 – 曲女城 | 6 | regular | 50% of 24 | 54% of 48 | 52% of 84 |
| 广州 – 健驮逻 | 11 | regular | 77% of 71 | 47% of 105 | 45% of 147 |
| 广州 – 波斯 | 14 | long | 75% of 40 | 44% of 62 | 51% of 85 |
| 广州 – 提䫻 | 11 | regular | 75% of 56 | 48% of 93 | 49% of 150 |
| 逻些 – 室利佛逝 | 7 | regular | 76% of 29 | 47% of 49 | 52% of 88 |
| 逻些 – 提䫻 | 8 | regular | 78% of 46 | 55% of 84 | 46% of 102 |
| 碎叶 – 小拂临 | 8 | regular | 82% of 49 | 54% of 105 | 49% of 132 |
| 耽摩立底 – 康国 | 6 | regular | 67% of 30 | 52% of 52 | 56% of 61 |
| 末罗 – 健驮逻 | 7 | regular | 63% of 38 | 61% of 76 | 52% of 90 |
| 长安 – 小拂临 | 13 | long | 73% of 67 | 52% of 93 | 54% of 127 |
| 室利佛逝 – 提䫻 | 8 | regular | 84% of 49 | 53% of 91 | 51% of 125 |
| 长安 – 室利佛逝 | 7 | regular | 69% of 36 | 53% of 66 | 57% of 104 |
| 广州 – 康国 | 11 | long | 70% of 50 | 58% of 71 | 54% of 93 |
| 康国 – 拂菻 | 8 | regular | 59% of 63 | 64% of 118 | 59% of 160 |
| 龟兹 – 可萨 | 6 | regular | 70% of 30 | 64% of 61 | 55% of 89 |
| 货利习弥 – 拂菻 | 7 | regular | 54% of 41 | 67% of 102 | 59% of 128 |
| 长安 – 木鹿 | 8 | regular | 86% of 74 | 52% of 112 | 59% of 176 |
| 提䫻 – 波斯 | 7 | regular | 69% of 49 | 65% of 68 | 57% of 86 |
| 长安 – 拂菻 | 15 | long | 68% of 41 | 54% of 63 | 67% of 91 |
| 货利习弥 – 末罗 | 6 | regular | 81% of 32 | 73% of 51 | 46% of 61 |
| 师子国 – 碎叶 | 10 | long | 84% of 38 | 75% of 53 | 43% of 67 |
| 凉州 – 货利习弥 | 6 | regular | 85% of 27 | 59% of 51 | 62% of 107 |
| 广州 – 末罗 | 14 | long | 65% of 48 | 59% of 74 | 68% of 97 |
| 长安 – 林邑 | 5 | regular | 62% of 26 | 72% of 53 | 61% of 83 |
| 林邑 – 曲女城 | 7 | regular | 80% of 41 | 52% of 66 | 67% of 112 |
| 疏勒 – 亚俱罗 | 6 | regular | 74% of 31 | 72% of 76 | 56% of 90 |
| 亚俱罗 – 拂菻 | 5 | regular | 66% of 29 | 65% of 68 | 65% of 78 |
| 羯荼 – 提䫻 | 7 | regular | 74% of 50 | 72% of 85 | 63% of 106 |
| 逻些 – 亚俱罗 | 11 | long | 77% of 30 | 73% of 45 | 62% of 58 |
| 于阗 – 曲女城 | 5 | regular | 82% of 17 | 70% of 44 | 64% of 47 |
| 长安 – 于阗 | 6 | regular | 84% of 44 | 75% of 71 | 63% of 118 |
| 沙州 – 健驮逻 | 5 | regular | 81% of 26 | 67% of 58 | 69% of 42 |
| 木鹿 – 可萨 | 5 | regular | 76% of 29 | 69% of 45 | 70% of 76 |
| 健驮逻 – 师子国 | 6 | regular | 86% of 37 | 72% of 78 | 63% of 78 |
| 广州 – 耽摩立底 | 7 | regular | 91% of 46 | 59% of 75 | 72% of 110 |
| 沙州 – 波斯 | 7 | regular | 84% of 56 | 71% of 92 | 68% of 130 |
| 凉州 – 碎叶 | 4 | regular | 76% of 21 | 65% of 48 | 76% of 71 |
| 长安 – 康国 | 7 | regular | 87% of 52 | 76% of 96 | 65% of 144 |
| 木鹿 – 亚俱罗 | 4 | regular | 77% of 13 | 80% of 46 | 66% of 62 |
| 曲女城 – 提䫻 | 6 | regular | 83% of 30 | 72% of 57 | 69% of 67 |
| 长安 – 西州 | 4 | regular | 78% of 23 | 66% of 56 | 77% of 71 |
| 西州 – 末罗 | 9 | long | 90% of 48 | 72% of 65 | 67% of 85 |
| 西州 – 货利习弥 | 4 | regular | 80% of 45 | 76% of 68 | 70% of 73 |
| 林邑 – 师子国 | 7 | regular | 84% of 44 | 77% of 75 | 73% of 115 |
| 缚喝 – 提䫻 | 4 | regular | 94% of 16 | 78% of 49 | 73% of 63 |
| 羯荼 – 曲女城 | 4 | regular | 95% of 22 | 74% of 50 | 73% of 49 |
| 康国 – 可萨 | 4 | regular | 94% of 17 | 76% of 49 | 81% of 57 |
| 沙州 – 康国 | 4 | regular | 93% of 29 | 79% of 76 | 83% of 86 |
| 耽摩立底 – 提䫻 | 5 | regular | 91% of 43 | 83% of 64 | 81% of 67 |
| 室利佛逝 – 师子国 | 5 | regular | 84% of 19 | 80% of 45 | 87% of 82 |
| 广州 – 羯荼 | 4 | regular | 79% of 24 | 83% of 46 | 88% of 91 |
| 室利佛逝 – 耽摩立底 | 4 | regular | 94% of 17 | 79% of 39 | 89% of 75 |
| 健驮逻 – 耽摩立底 | 4 | regular | 92% of 25 | 91% of 47 | 83% of 54 |
