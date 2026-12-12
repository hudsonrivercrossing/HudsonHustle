# Balance simulation — 西域 · 开元二十年 (western-regions)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 27 stations, 48 routes, 69 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 66.8 | 26.9 | 95 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 56.5 | 46.3 | 139 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 43.5 | 65.2 | 189 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 57% | 42% |  |  | 1% |
| 3 | 36% | 33% | 30% |  | 1% |
| 4 | 27% | 29% | 21% | 21% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 康国 – 安国 | 1 | cobalt | normal | 0% | 0% | 52% |
| 伊州 – 西州 | 1 | emerald | normal | 0% | 0% | 83% |
| 凉州 – 甘州 | 1 | crimson | normal | 0% | 0% | 84% |
| 缚喝 – 健驮逻 | 3 | emerald | tunnel | 20% | 35% | 65% |
| 石国 – 拔汗那 | 1 | rose | normal | 24% | 38% | 64% |
| 疏勒 – 葱岭镇 | 1 | cobalt | tunnel | 17% | 44% | 66% |
| 鄯州 – 甘州 | 2 | rose | tunnel | 16% | 43% | 69% |
| 鄯州 – 逻些 | 6 | gray | tunnel | 30% | 44% | 58% |
| 葱岭镇 – 个失蜜 | 3 | rose | tunnel | 26% | 43% | 65% |
| 康国 – 缚喝 | 2 | amber | tunnel | 24% | 42% | 73% |
| 葱岭镇 – 缚喝 | 3 | ivory | tunnel | 22% | 45% | 75% |
| 健驮逻 – 个失蜜 | 1 | amber | normal | 24% | 43% | 77% |
| 缚喝 – 木鹿 | 2 | cobalt | normal | 24% | 47% | 80% |
| 拨换 – 碎叶 | 2 | rose | tunnel | 26% | 51% | 76% |
| 长安 – 兰州 | 2 | emerald | normal | 28% | 57% | 78% |
| 西州 – 庭州 | 1 | rose | tunnel | 25% | 58% | 82% |
| 长安 – 灵州 | 3 | violet | normal | 41% | 54% | 74% |
| 甘州 – 同城 | 2 | violet | normal | 31% | 56% | 84% |
| 灵州 – 凉州 | 1 | obsidian | normal | 36% | 57% | 78% |
| 灵州 – 同城 | 3 | cobalt | ferry | 47% | 68% | 75% |
| 安国 – 木鹿 | 2 | rose | ferry | 45% | 64% | 86% |
| 康国 – 安国 | 1 | emerald | normal | 47% | 64% | 88% |
| 长安 – 鄯州 | 3 | obsidian | normal | 41% | 69% | 89% |
| 于阗 – 葱岭镇 | 2 | crimson | normal | 38% | 71% | 94% |
| 鄯州 – 石城镇 | 5 | crimson | ferry | 43% | 74% | 88% |
| 沙州 – 西州 | 3 | violet | ferry | 54% | 72% | 82% |
| 长安 – 凉州 | 3 | cobalt | normal | 59% | 65% | 85% |
| 拔汗那 – 康国 | 2 | crimson | normal | 54% | 69% | 87% |
| 沙州 – 伊州 | 2 | crimson | ferry | 52% | 76% | 90% |
| 庭州 – 碎叶 | 5 | amber | normal | 54% | 75% | 91% |
| 石国 – 康国 | 1 | violet | normal | 49% | 77% | 93% |
| 拨换 – 于阗 | 3 | emerald | ferry | 62% | 74% | 86% |
| 西州 – 石城镇 | 3 | ivory | ferry | 51% | 79% | 93% |
| 拨换 – 疏勒 | 2 | amber | normal | 60% | 79% | 90% |
| 沙州 – 石城镇 | 2 | emerald | ferry | 62% | 78% | 93% |
| 于阗 – 疏勒 | 2 | ivory | normal | 59% | 82% | 92% |
| 伊州 – 庭州 | 2 | violet | normal | 56% | 85% | 94% |
| 疏勒 – 拔汗那 | 1 | emerald | tunnel | 64% | 81% | 93% |
| 碎叶 – 石国 | 2 | cobalt | normal | 59% | 85% | 96% |
| 兰州 – 鄯州 | 1 | amber | normal | 65% | 82% | 97% |
| 同城 – 伊州 | 2 | ivory | ferry | 61% | 87% | 100% |
| 兰州 – 凉州 | 1 | rose | normal | 77% | 86% | 94% |
| 伊州 – 西州 | 1 | amber | normal | 73% | 91% | 98% |
| 石城镇 – 于阗 | 3 | obsidian | ferry | 75% | 96% | 100% |
| 龟兹 – 拨换 | 1 | violet | normal | 84% | 96% | 99% |
| 西州 – 龟兹 | 2 | obsidian | normal | 85% | 97% | 100% |
| 凉州 – 甘州 | 1 | ivory | normal | 89% | 97% | 100% |
| 甘州 – 沙州 | 2 | obsidian | normal | 89% | 97% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 庭州 – 健驮逻 | 11 | regular | 49% of 49 | 49% of 70 | 27% of 119 |
| 凉州 – 安国 | 14 | long | 84% of 49 | 48% of 77 | 26% of 105 |
| 龟兹 – 木鹿 | 9 | regular | 78% of 37 | 56% of 62 | 32% of 113 |
| 逻些 – 碎叶 | 18 | long | 53% of 43 | 59% of 66 | 36% of 85 |
| 长安 – 逻些 | 9 | regular | 67% of 27 | 57% of 68 | 43% of 154 |
| 灵州 – 木鹿 | 16 | long | 75% of 44 | 57% of 63 | 31% of 86 |
| 长安 – 健驮逻 | 17 | long | 56% of 34 | 62% of 50 | 38% of 66 |
| 兰州 – 疏勒 | 11 | regular | 76% of 75 | 63% of 90 | 26% of 133 |
| 逻些 – 西州 | 13 | regular | 71% of 59 | 56% of 96 | 40% of 184 |
| 同城 – 碎叶 | 8 | regular | 71% of 49 | 60% of 67 | 37% of 122 |
| 兰州 – 龟兹 | 9 | regular | 85% of 66 | 60% of 78 | 28% of 116 |
| 长安 – 康国 | 16 | long | 68% of 38 | 57% of 56 | 41% of 73 |
| 康国 – 健驮逻 | 5 | regular | 50% of 6 | 54% of 24 | 56% of 90 |
| 安国 – 个失蜜 | 7 | regular | 78% of 23 | 62% of 50 | 47% of 110 |
| 甘州 – 疏勒 | 9 | regular | 90% of 62 | 63% of 96 | 35% of 133 |
| 沙州 – 石国 | 9 | regular | 79% of 53 | 61% of 72 | 42% of 115 |
| 石城镇 – 缚喝 | 8 | regular | 72% of 36 | 60% of 60 | 48% of 92 |
| 西州 – 缚喝 | 9 | regular | 74% of 58 | 55% of 83 | 54% of 131 |
| 凉州 – 龟兹 | 8 | regular | 82% of 56 | 64% of 64 | 47% of 101 |
| 灵州 – 龟兹 | 8 | regular | 82% of 45 | 71% of 66 | 45% of 108 |
| 龟兹 – 康国 | 6 | regular | 83% of 23 | 63% of 43 | 52% of 60 |
| 鄯州 – 于阗 | 8 | regular | 76% of 59 | 70% of 82 | 48% of 105 |
| 庭州 – 于阗 | 7 | regular | 78% of 41 | 68% of 68 | 53% of 99 |
| 石城镇 – 康国 | 8 | regular | 90% of 51 | 71% of 77 | 45% of 114 |
| 鄯州 – 个失蜜 | 13 | long | 72% of 25 | 71% of 35 | 52% of 44 |
| 石国 – 健驮逻 | 6 | regular | 83% of 12 | 68% of 34 | 59% of 75 |
| 凉州 – 于阗 | 8 | regular | 81% of 59 | 75% of 77 | 46% of 106 |
| 伊州 – 康国 | 9 | regular | 81% of 59 | 66% of 76 | 55% of 122 |
| 沙州 – 拔汗那 | 8 | regular | 85% of 62 | 69% of 83 | 50% of 113 |
| 甘州 – 于阗 | 7 | regular | 86% of 56 | 78% of 77 | 46% of 102 |
| 长安 – 石城镇 | 8 | regular | 79% of 62 | 68% of 96 | 61% of 155 |
| 庭州 – 缚喝 | 10 | long | 78% of 18 | 69% of 29 | 63% of 40 |
| 缚喝 – 个失蜜 | 4 | regular | 78% of 9 | 59% of 29 | 71% of 73 |
| 疏勒 – 个失蜜 | 4 | regular | 83% of 6 | 81% of 31 | 60% of 47 |
| 碎叶 – 木鹿 | 6 | regular | 92% of 24 | 73% of 51 | 63% of 81 |
| 木鹿 – 葱岭镇 | 5 | regular | 75% of 16 | 76% of 38 | 67% of 69 |
| 伊州 – 碎叶 | 6 | regular | 89% of 19 | 82% of 45 | 61% of 80 |
| 拨换 – 安国 | 6 | regular | 88% of 32 | 71% of 56 | 66% of 95 |
| 木鹿 – 健驮逻 | 5 | regular | 100% of 17 | 71% of 49 | 67% of 81 |
| 西州 – 拔汗那 | 6 | regular | 83% of 36 | 71% of 52 | 67% of 67 |
| 于阗 – 缚喝 | 5 | regular | 94% of 18 | 69% of 45 | 69% of 78 |
| 庭州 – 石国 | 7 | regular | 82% of 44 | 71% of 58 | 70% of 87 |
| 灵州 – 石城镇 | 6 | regular | 89% of 38 | 80% of 59 | 64% of 111 |
| 于阗 – 个失蜜 | 5 | regular | 85% of 13 | 77% of 30 | 70% of 66 |
| 兰州 – 西州 | 7 | regular | 83% of 48 | 70% of 73 | 73% of 131 |
| 长安 – 同城 | 6 | regular | 81% of 32 | 79% of 57 | 70% of 125 |
| 兰州 – 石城镇 | 6 | regular | 87% of 31 | 81% of 53 | 65% of 89 |
| 甘州 – 庭州 | 6 | regular | 87% of 38 | 74% of 61 | 69% of 84 |
| 鄯州 – 伊州 | 6 | regular | 84% of 32 | 75% of 56 | 71% of 99 |
| 长安 – 西州 | 9 | regular | 84% of 73 | 80% of 119 | 67% of 184 |
| 葱岭镇 – 康国 | 4 | regular | 92% of 13 | 65% of 46 | 78% of 85 |
| 同城 – 龟兹 | 5 | regular | 88% of 26 | 78% of 41 | 67% of 61 |
| 西州 – 碎叶 | 5 | regular | 96% of 23 | 70% of 46 | 73% of 75 |
| 碎叶 – 缚喝 | 5 | regular | 94% of 17 | 74% of 35 | 72% of 68 |
| 鄯州 – 西州 | 7 | regular | 84% of 49 | 83% of 98 | 70% of 155 |
| 灵州 – 沙州 | 4 | regular | 87% of 23 | 80% of 46 | 74% of 87 |
| 沙州 – 于阗 | 5 | regular | 100% of 26 | 77% of 39 | 71% of 70 |
| 伊州 – 疏勒 | 6 | regular | 92% of 36 | 82% of 65 | 71% of 90 |
| 庭州 – 拨换 | 4 | regular | 85% of 20 | 88% of 40 | 71% of 62 |
| 长安 – 沙州 | 6 | regular | 82% of 44 | 89% of 55 | 73% of 98 |
| 沙州 – 龟兹 | 5 | regular | 100% of 18 | 84% of 31 | 71% of 55 |
| 同城 – 于阗 | 9 | long | 100% of 46 | 83% of 75 | 69% of 102 |
| 兰州 – 伊州 | 6 | regular | 91% of 53 | 85% of 67 | 73% of 100 |
| 西州 – 于阗 | 6 | regular | 94% of 32 | 84% of 57 | 76% of 86 |
| 西州 – 疏勒 | 5 | regular | 95% of 19 | 95% of 41 | 73% of 77 |
| 石城镇 – 疏勒 | 5 | regular | 93% of 29 | 87% of 47 | 78% of 63 |
| 龟兹 – 于阗 | 4 | regular | 100% of 16 | 81% of 31 | 81% of 48 |
| 凉州 – 西州 | 6 | regular | 92% of 37 | 90% of 63 | 81% of 97 |
| 长安 – 甘州 | 4 | regular | 100% of 20 | 91% of 47 | 84% of 92 |
