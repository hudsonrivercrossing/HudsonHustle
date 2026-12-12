# Balance simulation — 丝路 · 陆与海 (eurasia-ring)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 42 routes, 64 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 59.5 | 24.2 | 97 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 51.7 | 38.1 | 144 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 41.5 | 47.9 | 196 | 0.07 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 46% | 54% |  |  | 0% |
| 3 | 35% | 29% | 35% |  | 1% |
| 4 | 24% | 25% | 28% | 20% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 赖伊 – 拂菻 | 5 | amber | tunnel | 6% | 13% | 44% |
| 龟兹 – 碎叶 | 1 | ivory | tunnel | 6% | 22% | 68% |
| 疏勒 – 缚喝 | 2 | cobalt | tunnel | 8% | 28% | 74% |
| 师子国 – 末罗 | 6 | crimson | ferry | 26% | 44% | 67% |
| 康国 – 缚喝 | 1 | rose | tunnel | 15% | 42% | 88% |
| 长安 – 逻些 | 4 | cobalt | tunnel | 24% | 55% | 79% |
| 西州 – 碎叶 | 3 | crimson | normal | 36% | 59% | 86% |
| 于阗 – 健驮逻 | 2 | crimson | tunnel | 36% | 62% | 91% |
| 逻些 – 曲女城 | 2 | ivory | tunnel | 34% | 67% | 90% |
| 提䫻 – 末罗 | 4 | rose | ferry | 44% | 66% | 87% |
| 可萨 – 拂菻 | 4 | obsidian | ferry | 44% | 67% | 89% |
| 沙州 – 于阗 | 3 | rose | normal | 49% | 64% | 92% |
| 苫国 – 拂菻 | 4 | ivory | normal | 50% | 67% | 88% |
| 于阗 – 疏勒 | 1 | ivory | normal | 44% | 73% | 93% |
| 羯荼 – 耽摩立底 | 3 | ivory | ferry | 58% | 65% | 88% |
| 长安 – 广州 | 4 | emerald | normal | 46% | 76% | 92% |
| 羯荼 – 师子国 | 4 | violet | ferry | 52% | 72% | 92% |
| 碎叶 – 康国 | 2 | amber | normal | 42% | 78% | 97% |
| 火寻 – 赖伊 | 3 | cobalt | normal | 57% | 70% | 93% |
| 赖伊 – 亚俱罗 | 2 | obsidian | tunnel | 55% | 78% | 94% |
| 师子国 – 提䫻 | 3 | amber | ferry | 56% | 79% | 96% |
| 疏勒 – 康国 | 1 | crimson | tunnel | 61% | 79% | 92% |
| 缚喝 – 健驮逻 | 1 | ivory | tunnel | 57% | 80% | 96% |
| 缚喝 – 木鹿 | 1 | violet | normal | 55% | 84% | 98% |
| 亚俱罗 – 苫国 | 1 | violet | normal | 56% | 84% | 98% |
| 木鹿 – 赖伊 | 2 | rose | normal | 58% | 82% | 98% |
| 林邑 – 室利佛逝 | 2 | emerald | ferry | 65% | 83% | 95% |
| 西州 – 龟兹 | 1 | amber | normal | 69% | 82% | 95% |
| 火寻 – 可萨 | 3 | emerald | normal | 67% | 85% | 95% |
| 康国 – 火寻 | 1 | violet | normal | 64% | 87% | 99% |
| 健驮逻 – 曲女城 | 3 | violet | normal | 72% | 85% | 96% |
| 亚俱罗 – 末罗 | 1 | cobalt | normal | 65% | 90% | 99% |
| 耽摩立底 – 师子国 | 2 | emerald | ferry | 67% | 88% | 98% |
| 广州 – 林邑 | 1 | obsidian | ferry | 68% | 88% | 98% |
| 沙州 – 西州 | 1 | emerald | normal | 69% | 91% | 98% |
| 健驮逻 – 提䫻 | 3 | obsidian | normal | 72% | 89% | 97% |
| 曲女城 – 耽摩立底 | 1 | rose | normal | 70% | 90% | 99% |
| 康国 – 木鹿 | 1 | cobalt | normal | 74% | 88% | 99% |
| 长安 – 凉州 | 2 | violet | normal | 74% | 90% | 98% |
| 室利佛逝 – 羯荼 | 1 | cobalt | ferry | 73% | 92% | 100% |
| 龟兹 – 疏勒 | 1 | obsidian | normal | 73% | 93% | 100% |
| 凉州 – 沙州 | 1 | amber | normal | 77% | 94% | 99% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 广州 – 拂菻 | 19 | long | 39% of 41 | 31% of 64 | 14% of 90 |
| 室利佛逝 – 可萨 | 14 | long | 67% of 42 | 29% of 63 | 13% of 89 |
| 亚俱罗 – 可萨 | 8 | regular | 51% of 53 | 43% of 98 | 36% of 165 |
| 长安 – 室利佛逝 | 7 | regular | 50% of 50 | 53% of 87 | 33% of 147 |
| 长安 – 拂菻 | 15 | long | 73% of 44 | 43% of 69 | 32% of 97 |
| 长安 – 苫国 | 13 | long | 78% of 77 | 52% of 110 | 24% of 151 |
| 逻些 – 广州 | 8 | regular | 57% of 53 | 39% of 93 | 46% of 169 |
| 广州 – 耽摩立底 | 7 | regular | 75% of 48 | 54% of 94 | 35% of 139 |
| 提䫻 – 赖伊 | 7 | regular | 73% of 48 | 58% of 83 | 33% of 131 |
| 耽摩立底 – 末罗 | 8 | regular | 51% of 76 | 52% of 119 | 48% of 204 |
| 师子国 – 亚俱罗 | 7 | regular | 56% of 62 | 48% of 100 | 48% of 128 |
| 火寻 – 末罗 | 6 | regular | 76% of 34 | 58% of 71 | 37% of 103 |
| 凉州 – 逻些 | 6 | regular | 74% of 27 | 53% of 55 | 43% of 82 |
| 长安 – 曲女城 | 6 | regular | 64% of 36 | 61% of 74 | 43% of 124 |
| 长安 – 康国 | 7 | regular | 77% of 75 | 67% of 98 | 34% of 145 |
| 林邑 – 师子国 | 7 | regular | 70% of 47 | 68% of 71 | 44% of 119 |
| 广州 – 末罗 | 14 | long | 67% of 33 | 63% of 56 | 47% of 74 |
| 火寻 – 拂菻 | 7 | regular | 58% of 77 | 63% of 120 | 54% of 212 |
| 长安 – 林邑 | 5 | regular | 69% of 42 | 65% of 77 | 50% of 105 |
| 末罗 – 健驮逻 | 7 | regular | 75% of 59 | 63% of 112 | 51% of 150 |
| 木鹿 – 可萨 | 5 | regular | 76% of 41 | 60% of 60 | 53% of 103 |
| 羯荼 – 提䫻 | 7 | regular | 71% of 58 | 71% of 100 | 52% of 165 |
| 长安 – 于阗 | 6 | regular | 84% of 56 | 73% of 92 | 50% of 123 |
| 室利佛逝 – 师子国 | 5 | regular | 77% of 35 | 78% of 63 | 54% of 116 |
| 曲女城 – 提䫻 | 6 | regular | 81% of 52 | 71% of 83 | 54% of 122 |
| 广州 – 羯荼 | 4 | regular | 77% of 30 | 68% of 56 | 58% of 74 |
| 缚喝 – 提䫻 | 4 | regular | 84% of 37 | 67% of 60 | 55% of 71 |
| 亚俱罗 – 拂菻 | 5 | regular | 83% of 41 | 69% of 81 | 59% of 137 |
| 赖伊 – 苫国 | 3 | regular | 93% of 15 | 73% of 60 | 58% of 99 |
| 羯荼 – 曲女城 | 4 | regular | 84% of 37 | 67% of 55 | 58% of 86 |
| 师子国 – 碎叶 | 10 | long | 89% of 47 | 75% of 69 | 48% of 93 |
| 木鹿 – 亚俱罗 | 4 | regular | 78% of 27 | 74% of 54 | 59% of 86 |
| 凉州 – 碎叶 | 4 | regular | 74% of 27 | 77% of 56 | 58% of 73 |
| 健驮逻 – 师子国 | 6 | regular | 82% of 56 | 73% of 95 | 58% of 124 |
| 逻些 – 耽摩立底 | 3 | regular | 88% of 17 | 77% of 35 | 56% of 52 |
| 长安 – 西州 | 4 | regular | 86% of 44 | 75% of 64 | 56% of 91 |
| 耽摩立底 – 提䫻 | 5 | regular | 85% of 41 | 71% of 79 | 63% of 126 |
| 西州 – 末罗 | 9 | long | 95% of 43 | 86% of 70 | 47% of 100 |
| 健驮逻 – 耽摩立底 | 4 | regular | 90% of 41 | 75% of 65 | 59% of 95 |
| 沙州 – 健驮逻 | 5 | regular | 92% of 36 | 73% of 70 | 64% of 113 |
| 逻些 – 亚俱罗 | 11 | long | 89% of 27 | 79% of 47 | 58% of 59 |
| 于阗 – 曲女城 | 5 | regular | 85% of 34 | 79% of 53 | 62% of 90 |
| 康国 – 可萨 | 4 | regular | 87% of 38 | 79% of 67 | 65% of 94 |
| 凉州 – 龟兹 | 3 | regular | 96% of 24 | 73% of 41 | 67% of 57 |
| 室利佛逝 – 耽摩立底 | 4 | regular | 88% of 43 | 74% of 58 | 70% of 92 |
| 末罗 – 苫国 | 2 | regular | 88% of 24 | 63% of 49 | 84% of 55 |
| 赖伊 – 末罗 | 3 | regular | 92% of 12 | 80% of 45 | 71% of 63 |
| 缚喝 – 赖伊 | 3 | regular | 86% of 36 | 84% of 56 | 70% of 91 |
| 沙州 – 康国 | 4 | regular | 94% of 36 | 75% of 65 | 75% of 115 |
| 广州 – 室利佛逝 | 3 | regular | 81% of 21 | 81% of 53 | 77% of 73 |
| 疏勒 – 健驮逻 | 3 | regular | 85% of 20 | 84% of 50 | 77% of 62 |
| 长安 – 沙州 | 3 | regular | 94% of 34 | 87% of 54 | 69% of 62 |
| 龟兹 – 于阗 | 2 | regular | 100% of 20 | 77% of 44 | 79% of 71 |
| 疏勒 – 木鹿 | 2 | regular | 100% of 17 | 80% of 46 | 79% of 84 |
| 龟兹 – 缚喝 | 3 | regular | 84% of 19 | 81% of 54 | 82% of 84 |
| 林邑 – 羯荼 | 3 | regular | 90% of 31 | 84% of 49 | 79% of 63 |
| 西州 – 康国 | 3 | regular | 83% of 24 | 86% of 59 | 83% of 95 |
| 曲女城 – 师子国 | 3 | regular | 93% of 29 | 88% of 51 | 79% of 82 |
| 康国 – 赖伊 | 3 | regular | 89% of 38 | 87% of 68 | 82% of 99 |
| 沙州 – 疏勒 | 3 | regular | 91% of 32 | 85% of 62 | 84% of 93 |
| 康国 – 健驮逻 | 2 | regular | 96% of 23 | 85% of 47 | 84% of 81 |
| 碎叶 – 火寻 | 3 | regular | 93% of 29 | 84% of 49 | 85% of 66 |
| 碎叶 – 缚喝 | 3 | regular | 87% of 31 | 86% of 80 | 87% of 102 |
| 西州 – 于阗 | 3 | regular | 95% of 38 | 88% of 72 | 84% of 82 |
