# Balance simulation — 丝路 · 陆与海 (eurasia-ring)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 45 routes, 62 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 60.2 | 29.0 | 97 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 51.3 | 44.5 | 141 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 42.7 | 59.7 | 189 | 0.01 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 53% | 46% |  |  | 1% |
| 3 | 32% | 34% | 31% |  | 3% |
| 4 | 24% | 27% | 26% | 22% | 1% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 龟兹 – 碎叶 | 1 | emerald | tunnel | 5% | 10% | 40% |
| 波斯 – 拂菻 | 5 | amber | tunnel | 6% | 15% | 37% |
| 疏勒 – 缚喝 | 2 | cobalt | tunnel | 5% | 19% | 53% |
| 林邑 – 室利佛逝 | 2 | cobalt | ferry | 0% | 1% | 89% |
| 广州 – 林邑 | 1 | violet | ferry | 0% | 1% | 91% |
| 室利佛逝 – 羯荼 | 1 | rose | ferry | 0% | 0% | 96% |
| 康国 – 缚喝 | 1 | obsidian | tunnel | 7% | 28% | 62% |
| 师子国 – 末罗 | 6 | crimson | ferry | 32% | 53% | 72% |
| 西州 – 碎叶 | 3 | crimson | normal | 28% | 51% | 84% |
| 长安 – 逻些 | 4 | cobalt | tunnel | 23% | 62% | 79% |
| 于阗 – 健驮逻 | 2 | crimson | tunnel | 35% | 61% | 77% |
| 于阗 – 疏勒 | 1 | amber | normal | 30% | 56% | 89% |
| 小拂临 – 拂菻 | 4 | ivory | normal | 50% | 64% | 78% |
| 沙州 – 于阗 | 3 | rose | normal | 46% | 62% | 85% |
| 碎叶 – 康国 | 2 | amber | normal | 38% | 64% | 93% |
| 缚喝 – 健驮逻 | 1 | ivory | tunnel | 38% | 69% | 89% |
| 逻些 – 曲女城 | 2 | ivory | tunnel | 40% | 72% | 89% |
| 可萨 – 拂菻 | 4 | obsidian | ferry | 49% | 70% | 84% |
| 提䫻 – 末罗 | 4 | rose | ferry | 48% | 68% | 87% |
| 缚喝 – 木鹿 | 1 | violet | normal | 40% | 72% | 92% |
| 羯荼 – 耽摩立底 | 3 | ivory | ferry | 53% | 68% | 93% |
| 波斯 – 亚俱罗 | 2 | obsidian | tunnel | 55% | 73% | 88% |
| 亚俱罗 – 小拂临 | 1 | rose | normal | 49% | 77% | 95% |
| 长安 – 广州 | 4 | emerald | normal | 51% | 77% | 94% |
| 货利习弥 – 可萨 | 3 | emerald | normal | 55% | 78% | 94% |
| 货利习弥 – 波斯 | 3 | cobalt | normal | 65% | 75% | 91% |
| 木鹿 – 波斯 | 2 | rose | normal | 56% | 83% | 97% |
| 羯荼 – 师子国 | 4 | violet | ferry | 64% | 81% | 98% |
| 耽摩立底 – 师子国 | 2 | emerald | ferry | 59% | 88% | 98% |
| 师子国 – 提䫻 | 3 | amber | ferry | 63% | 85% | 98% |
| 西州 – 龟兹 | 1 | obsidian | normal | 72% | 83% | 92% |
| 健驮逻 – 曲女城 | 3 | violet | normal | 66% | 86% | 96% |
| 康国 – 货利习弥 | 1 | ivory | normal | 62% | 89% | 100% |
| 健驮逻 – 提䫻 | 3 | obsidian | normal | 65% | 90% | 96% |
| 亚俱罗 – 末罗 | 1 | ivory | normal | 65% | 89% | 99% |
| 康国 – 木鹿 | 1 | crimson | normal | 69% | 88% | 97% |
| 疏勒 – 康国 | 1 | emerald | tunnel | 75% | 89% | 91% |
| 沙州 – 西州 | 1 | violet | normal | 74% | 88% | 98% |
| 曲女城 – 耽摩立底 | 1 | cobalt | normal | 71% | 92% | 98% |
| 龟兹 – 疏勒 | 1 | rose | normal | 74% | 90% | 97% |
| 林邑 – 室利佛逝 | 2 | emerald | ferry | 76% | 87% | 99% |
| 广州 – 林邑 | 1 | amber | ferry | 74% | 90% | 100% |
| 长安 – 凉州 | 2 | violet | normal | 79% | 95% | 98% |
| 凉州 – 沙州 | 1 | amber | normal | 82% | 97% | 100% |
| 室利佛逝 – 羯荼 | 1 | obsidian | ferry | 83% | 96% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 广州 – 拂菻 | 19 | long | 33% of 46 | 34% of 70 | 28% of 92 |
| 长安 – 师子国 | 9 | regular | 40% of 67 | 43% of 100 | 33% of 168 |
| 碎叶 – 小拂临 | 8 | regular | 70% of 50 | 42% of 91 | 29% of 126 |
| 林邑 – 末罗 | 13 | regular | 54% of 52 | 51% of 85 | 34% of 177 |
| 广州 – 健驮逻 | 11 | regular | 57% of 69 | 56% of 98 | 33% of 175 |
| 长安 – 小拂临 | 13 | long | 70% of 67 | 48% of 93 | 31% of 127 |
| 亚俱罗 – 可萨 | 8 | regular | 64% of 33 | 48% of 103 | 43% of 153 |
| 耽摩立底 – 末罗 | 8 | regular | 58% of 45 | 56% of 111 | 38% of 158 |
| 长安 – 拂菻 | 15 | long | 56% of 41 | 51% of 63 | 42% of 91 |
| 广州 – 提䫻 | 11 | regular | 66% of 59 | 47% of 102 | 42% of 164 |
| 逻些 – 广州 | 8 | regular | 79% of 39 | 45% of 62 | 41% of 125 |
| 羯荼 – 末罗 | 10 | regular | 55% of 56 | 50% of 107 | 46% of 158 |
| 逻些 – 提䫻 | 8 | regular | 79% of 39 | 55% of 71 | 35% of 104 |
| 长安 – 木鹿 | 8 | regular | 88% of 59 | 65% of 100 | 27% of 147 |
| 长安 – 曲女城 | 6 | regular | 52% of 23 | 49% of 53 | 52% of 86 |
| 龟兹 – 可萨 | 6 | regular | 66% of 29 | 54% of 57 | 45% of 87 |
| 室利佛逝 – 提䫻 | 8 | regular | 78% of 50 | 42% of 74 | 48% of 153 |
| 林邑 – 曲女城 | 7 | regular | 70% of 40 | 56% of 62 | 44% of 112 |
| 于阗 – 末罗 | 8 | regular | 73% of 37 | 54% of 69 | 44% of 95 |
| 长安 – 室利佛逝 | 7 | regular | 55% of 38 | 52% of 60 | 53% of 112 |
| 逻些 – 室利佛逝 | 7 | regular | 88% of 33 | 44% of 48 | 48% of 96 |
| 凉州 – 逻些 | 6 | regular | 80% of 20 | 62% of 55 | 40% of 60 |
| 提䫻 – 波斯 | 7 | regular | 67% of 49 | 59% of 63 | 45% of 88 |
| 耽摩立底 – 康国 | 6 | regular | 53% of 36 | 60% of 43 | 54% of 65 |
| 末罗 – 健驮逻 | 7 | regular | 63% of 35 | 59% of 82 | 51% of 102 |
| 师子国 – 亚俱罗 | 7 | regular | 61% of 41 | 55% of 78 | 55% of 92 |
| 广州 – 康国 | 11 | long | 70% of 50 | 66% of 71 | 43% of 93 |
| 货利习弥 – 拂菻 | 7 | regular | 51% of 35 | 56% of 102 | 60% of 152 |
| 广州 – 末罗 | 14 | long | 60% of 48 | 53% of 74 | 66% of 97 |
| 康国 – 拂菻 | 8 | regular | 71% of 55 | 66% of 117 | 54% of 168 |
| 木鹿 – 可萨 | 5 | regular | 76% of 25 | 55% of 56 | 61% of 66 |
| 货利习弥 – 末罗 | 6 | regular | 89% of 36 | 63% of 54 | 49% of 73 |
| 沙州 – 波斯 | 7 | regular | 90% of 50 | 61% of 83 | 52% of 117 |
| 逻些 – 亚俱罗 | 11 | long | 83% of 30 | 71% of 45 | 48% of 58 |
| 广州 – 耽摩立底 | 7 | regular | 89% of 38 | 61% of 74 | 60% of 128 |
| 疏勒 – 亚俱罗 | 6 | regular | 76% of 34 | 67% of 72 | 60% of 77 |
| 长安 – 康国 | 7 | regular | 84% of 45 | 81% of 88 | 52% of 134 |
| 凉州 – 货利习弥 | 6 | regular | 81% of 21 | 78% of 54 | 55% of 71 |
| 沙州 – 健驮逻 | 5 | regular | 75% of 20 | 72% of 50 | 63% of 82 |
| 凉州 – 碎叶 | 4 | regular | 89% of 19 | 65% of 40 | 64% of 66 |
| 羯荼 – 提䫻 | 7 | regular | 84% of 51 | 64% of 78 | 65% of 124 |
| 亚俱罗 – 拂菻 | 5 | regular | 78% of 27 | 68% of 66 | 66% of 82 |
| 缚喝 – 提䫻 | 4 | regular | 68% of 19 | 72% of 47 | 67% of 66 |
| 长安 – 林邑 | 5 | regular | 64% of 28 | 67% of 48 | 76% of 92 |
| 师子国 – 碎叶 | 10 | long | 89% of 38 | 79% of 53 | 55% of 67 |
| 康国 – 可萨 | 4 | regular | 78% of 23 | 65% of 52 | 75% of 52 |
| 木鹿 – 亚俱罗 | 4 | regular | 75% of 16 | 73% of 49 | 69% of 59 |
| 于阗 – 曲女城 | 5 | regular | 100% of 15 | 76% of 42 | 62% of 60 |
| 沙州 – 康国 | 4 | regular | 91% of 32 | 71% of 62 | 66% of 92 |
| 健驮逻 – 师子国 | 6 | regular | 88% of 33 | 75% of 63 | 66% of 100 |
| 长安 – 西州 | 4 | regular | 89% of 27 | 78% of 37 | 63% of 62 |
| 长安 – 于阗 | 6 | regular | 94% of 32 | 77% of 78 | 63% of 88 |
| 西州 – 末罗 | 9 | long | 85% of 48 | 88% of 65 | 58% of 85 |
| 曲女城 – 提䫻 | 6 | regular | 91% of 34 | 75% of 65 | 70% of 73 |
| 耽摩立底 – 提䫻 | 5 | regular | 92% of 39 | 79% of 61 | 69% of 68 |
| 林邑 – 师子国 | 7 | regular | 88% of 43 | 77% of 62 | 75% of 119 |
| 西州 – 货利习弥 | 4 | regular | 100% of 35 | 78% of 58 | 70% of 73 |
| 羯荼 – 曲女城 | 4 | regular | 83% of 23 | 83% of 42 | 74% of 54 |
| 广州 – 羯荼 | 4 | regular | 92% of 26 | 66% of 53 | 91% of 93 |
| 室利佛逝 – 师子国 | 5 | regular | 96% of 28 | 75% of 56 | 87% of 103 |
| 健驮逻 – 耽摩立底 | 4 | regular | 100% of 22 | 93% of 40 | 87% of 62 |
| 室利佛逝 – 耽摩立底 | 4 | regular | 94% of 18 | 94% of 32 | 95% of 76 |
