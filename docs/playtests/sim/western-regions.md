# Balance simulation — 西域 · 开元二十年 (western-regions)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 27 stations, 50 routes, 69 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 69.2 | 28.2 | 98 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 54.3 | 46.6 | 143 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 44.3 | 62.5 | 191 | 0.01 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 53% | 46% |  |  | 0% |
| 3 | 36% | 33% | 30% |  | 1% |
| 4 | 27% | 27% | 23% | 21% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 康国 – 安国 | 1 | cobalt | normal | 0% | 2% | 42% |
| 石国 – 康国 | 1 | obsidian | normal | 0% | 0% | 48% |
| 沙州 – 伊州 | 2 | rose | ferry | 0% | 0% | 70% |
| 健驮逻 – 个失蜜 | 1 | crimson | tunnel | 8% | 23% | 47% |
| 龟兹 – 拨换 | 1 | cobalt | normal | 0% | 0% | 86% |
| 凉州 – 甘州 | 1 | amber | normal | 0% | 0% | 87% |
| 伊州 – 西州 | 1 | emerald | normal | 0% | 0% | 91% |
| 葱岭镇 – 个失蜜 | 3 | ivory | tunnel | 14% | 28% | 55% |
| 疏勒 – 葱岭镇 | 1 | violet | tunnel | 10% | 42% | 69% |
| 鄯州 – 逻些 | 6 | gray | tunnel | 31% | 38% | 52% |
| 缚喝 – 健驮逻 | 3 | rose | tunnel | 15% | 40% | 69% |
| 缚喝 – 木鹿 | 2 | emerald | normal | 20% | 47% | 80% |
| 葱岭镇 – 缚喝 | 3 | obsidian | tunnel | 24% | 48% | 75% |
| 康国 – 安国 | 1 | emerald | normal | 28% | 45% | 77% |
| 鄯州 – 甘州 | 2 | obsidian | tunnel | 22% | 54% | 75% |
| 康国 – 缚喝 | 2 | crimson | tunnel | 28% | 52% | 74% |
| 石国 – 拔汗那 | 1 | violet | normal | 30% | 55% | 75% |
| 伊州 – 庭州 | 2 | obsidian | tunnel | 22% | 63% | 82% |
| 长安 – 灵州 | 3 | violet | normal | 38% | 60% | 80% |
| 甘州 – 同城 | 2 | rose | normal | 35% | 63% | 86% |
| 于阗 – 葱岭镇 | 2 | cobalt | normal | 35% | 65% | 87% |
| 安国 – 木鹿 | 2 | ivory | ferry | 46% | 61% | 83% |
| 庭州 – 碎叶 | 5 | amber | normal | 35% | 69% | 86% |
| 拨换 – 碎叶 | 2 | ivory | tunnel | 40% | 69% | 89% |
| 鄯州 – 石城镇 | 5 | crimson | ferry | 41% | 75% | 87% |
| 石国 – 康国 | 1 | ivory | normal | 43% | 70% | 89% |
| 灵州 – 凉州 | 1 | obsidian | normal | 55% | 69% | 83% |
| 西州 – 庭州 | 1 | crimson | tunnel | 43% | 75% | 91% |
| 拔汗那 – 康国 | 2 | rose | ferry | 56% | 68% | 85% |
| 长安 – 兰州 | 2 | amber | normal | 50% | 73% | 88% |
| 长安 – 凉州 | 3 | cobalt | normal | 55% | 73% | 89% |
| 灵州 – 同城 | 3 | emerald | ferry | 57% | 77% | 86% |
| 沙州 – 西州 | 3 | cobalt | ferry | 62% | 81% | 80% |
| 沙州 – 伊州 | 2 | ivory | ferry | 52% | 81% | 95% |
| 拨换 – 于阗 | 3 | emerald | ferry | 65% | 76% | 91% |
| 碎叶 – 石国 | 2 | emerald | normal | 55% | 84% | 98% |
| 拨换 – 疏勒 | 2 | crimson | normal | 69% | 76% | 94% |
| 于阗 – 疏勒 | 2 | amber | normal | 68% | 84% | 94% |
| 西州 – 石城镇 | 3 | obsidian | ferry | 65% | 87% | 96% |
| 沙州 – 石城镇 | 2 | amber | ferry | 74% | 86% | 96% |
| 兰州 – 凉州 | 1 | ivory | normal | 80% | 84% | 93% |
| 疏勒 – 拔汗那 | 1 | emerald | tunnel | 73% | 88% | 98% |
| 同城 – 伊州 | 2 | cobalt | ferry | 70% | 95% | 100% |
| 兰州 – 鄯州 | 1 | rose | normal | 73% | 93% | 99% |
| 伊州 – 西州 | 1 | amber | normal | 82% | 96% | 100% |
| 石城镇 – 于阗 | 3 | violet | ferry | 81% | 98% | 100% |
| 凉州 – 甘州 | 1 | crimson | normal | 91% | 98% | 99% |
| 甘州 – 沙州 | 2 | violet | normal | 90% | 98% | 100% |
| 龟兹 – 拨换 | 1 | rose | normal | 92% | 99% | 99% |
| 西州 – 龟兹 | 2 | violet | normal | 96% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 庭州 – 健驮逻 | 11 | regular | 46% of 46 | 44% of 70 | 24% of 114 |
| 逻些 – 龟兹 | 15 | long | 60% of 52 | 32% of 75 | 32% of 95 |
| 兰州 – 龟兹 | 9 | regular | 81% of 52 | 49% of 83 | 23% of 119 |
| 安国 – 个失蜜 | 7 | regular | 84% of 19 | 42% of 62 | 42% of 93 |
| 逻些 – 西州 | 13 | regular | 61% of 71 | 50% of 108 | 43% of 172 |
| 凉州 – 康国 | 13 | long | 88% of 51 | 49% of 78 | 34% of 105 |
| 长安 – 逻些 | 9 | regular | 71% of 34 | 53% of 62 | 45% of 130 |
| 石城镇 – 缚喝 | 8 | regular | 68% of 40 | 55% of 69 | 43% of 88 |
| 凉州 – 龟兹 | 8 | regular | 78% of 55 | 51% of 70 | 39% of 97 |
| 灵州 – 拔汗那 | 12 | long | 92% of 74 | 52% of 107 | 33% of 144 |
| 龟兹 – 木鹿 | 9 | regular | 71% of 45 | 55% of 69 | 46% of 127 |
| 兰州 – 疏勒 | 11 | regular | 84% of 82 | 55% of 98 | 32% of 114 |
| 沙州 – 石国 | 9 | regular | 77% of 66 | 59% of 78 | 43% of 127 |
| 石国 – 健驮逻 | 6 | regular | 75% of 12 | 57% of 28 | 54% of 90 |
| 西州 – 缚喝 | 9 | regular | 72% of 68 | 62% of 86 | 47% of 124 |
| 缚喝 – 个失蜜 | 4 | regular | 38% of 8 | 55% of 33 | 61% of 84 |
| 疏勒 – 个失蜜 | 4 | regular | 80% of 5 | 58% of 26 | 56% of 59 |
| 甘州 – 疏勒 | 9 | regular | 81% of 70 | 62% of 94 | 42% of 128 |
| 灵州 – 龟兹 | 8 | regular | 80% of 61 | 59% of 70 | 45% of 107 |
| 康国 – 健驮逻 | 5 | regular | 25% of 4 | 63% of 43 | 58% of 66 |
| 同城 – 碎叶 | 8 | regular | 85% of 53 | 67% of 75 | 42% of 125 |
| 于阗 – 个失蜜 | 5 | regular | 88% of 8 | 47% of 32 | 62% of 58 |
| 鄯州 – 于阗 | 8 | regular | 76% of 59 | 56% of 85 | 51% of 94 |
| 凉州 – 于阗 | 8 | regular | 90% of 61 | 61% of 76 | 43% of 108 |
| 长安 – 疏勒 | 13 | long | 91% of 34 | 67% of 51 | 44% of 68 |
| 木鹿 – 葱岭镇 | 5 | regular | 69% of 16 | 71% of 38 | 57% of 79 |
| 庭州 – 石国 | 7 | regular | 69% of 42 | 62% of 60 | 61% of 94 |
| 石城镇 – 康国 | 8 | regular | 79% of 48 | 70% of 73 | 52% of 105 |
| 长安 – 碎叶 | 14 | long | 93% of 54 | 68% of 80 | 46% of 102 |
| 葱岭镇 – 康国 | 4 | regular | 69% of 13 | 60% of 35 | 68% of 75 |
| 沙州 – 拔汗那 | 8 | regular | 90% of 60 | 75% of 73 | 50% of 135 |
| 同城 – 龟兹 | 5 | regular | 88% of 33 | 73% of 44 | 53% of 70 |
| 庭州 – 于阗 | 7 | regular | 83% of 47 | 70% of 79 | 57% of 96 |
| 甘州 – 于阗 | 7 | regular | 87% of 60 | 66% of 77 | 55% of 92 |
| 木鹿 – 健驮逻 | 5 | regular | 92% of 13 | 79% of 42 | 58% of 84 |
| 碎叶 – 木鹿 | 6 | regular | 83% of 24 | 68% of 56 | 63% of 76 |
| 拨换 – 安国 | 6 | regular | 76% of 33 | 76% of 58 | 63% of 94 |
| 长安 – 石城镇 | 8 | regular | 84% of 61 | 70% of 96 | 63% of 126 |
| 灵州 – 石城镇 | 6 | regular | 85% of 41 | 64% of 70 | 69% of 99 |
| 碎叶 – 缚喝 | 5 | regular | 83% of 18 | 67% of 45 | 70% of 46 |
| 伊州 – 康国 | 9 | regular | 84% of 69 | 74% of 99 | 63% of 144 |
| 庭州 – 拨换 | 4 | regular | 94% of 16 | 81% of 42 | 56% of 52 |
| 鄯州 – 个失蜜 | 13 | long | 88% of 24 | 82% of 34 | 55% of 44 |
| 伊州 – 碎叶 | 6 | regular | 78% of 32 | 70% of 57 | 71% of 102 |
| 于阗 – 缚喝 | 5 | regular | 80% of 20 | 70% of 40 | 72% of 65 |
| 长安 – 西州 | 9 | regular | 87% of 83 | 81% of 106 | 63% of 166 |
| 鄯州 – 西州 | 7 | regular | 86% of 49 | 77% of 88 | 68% of 136 |
| 兰州 – 石城镇 | 6 | regular | 81% of 37 | 82% of 55 | 66% of 77 |
| 西州 – 拔汗那 | 6 | regular | 92% of 37 | 76% of 58 | 69% of 90 |
| 沙州 – 龟兹 | 5 | regular | 95% of 21 | 73% of 40 | 73% of 66 |
| 甘州 – 庭州 | 6 | regular | 96% of 28 | 80% of 59 | 68% of 87 |
| 沙州 – 于阗 | 5 | regular | 100% of 29 | 79% of 43 | 66% of 74 |
| 鄯州 – 伊州 | 6 | regular | 82% of 34 | 72% of 58 | 77% of 106 |
| 兰州 – 西州 | 7 | regular | 92% of 51 | 75% of 79 | 72% of 115 |
| 龟兹 – 康国 | 6 | regular | 88% of 26 | 71% of 41 | 77% of 83 |
| 长安 – 同城 | 6 | regular | 86% of 37 | 73% of 67 | 78% of 109 |
| 西州 – 碎叶 | 5 | regular | 85% of 26 | 78% of 54 | 78% of 92 |
| 长安 – 沙州 | 6 | regular | 91% of 45 | 86% of 59 | 70% of 107 |
| 同城 – 于阗 | 9 | long | 98% of 52 | 85% of 80 | 67% of 107 |
| 兰州 – 伊州 | 6 | regular | 92% of 50 | 85% of 68 | 71% of 92 |
| 庭州 – 缚喝 | 10 | long | 75% of 16 | 83% of 24 | 86% of 29 |
| 伊州 – 疏勒 | 6 | regular | 96% of 48 | 84% of 76 | 74% of 85 |
| 凉州 – 西州 | 6 | regular | 98% of 40 | 82% of 65 | 78% of 106 |
| 西州 – 于阗 | 6 | regular | 95% of 40 | 84% of 56 | 78% of 97 |
| 西州 – 疏勒 | 5 | regular | 95% of 22 | 83% of 53 | 81% of 68 |
| 石城镇 – 疏勒 | 5 | regular | 89% of 28 | 81% of 53 | 84% of 64 |
| 灵州 – 沙州 | 4 | regular | 95% of 22 | 91% of 46 | 79% of 80 |
| 龟兹 – 于阗 | 4 | regular | 88% of 16 | 80% of 25 | 89% of 61 |
| 长安 – 甘州 | 4 | regular | 96% of 25 | 98% of 50 | 81% of 97 |
