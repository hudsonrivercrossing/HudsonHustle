# Balance simulation — 西域 · 开元二十年 (western-regions)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 27 stations, 51 routes, 69 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 69.5 | 26.5 | 96 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 58.2 | 44.5 | 140 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 46.3 | 60.9 | 186 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 53% | 46% |  |  | 1% |
| 3 | 36% | 35% | 29% |  | 0% |
| 4 | 28% | 26% | 25% | 20% | 1% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 康国 – 安国 | 1 | cobalt | normal | 0% | 0% | 26% |
| 石国 – 康国 | 1 | ivory | normal | 0% | 0% | 29% |
| 沙州 – 伊州 | 2 | cobalt | ferry | 0% | 0% | 50% |
| 伊州 – 西州 | 1 | emerald | normal | 0% | 0% | 79% |
| 龟兹 – 拨换 | 1 | violet | normal | 0% | 0% | 81% |
| 凉州 – 甘州 | 1 | crimson | normal | 0% | 0% | 84% |
| 健驮逻 – 个失蜜 | 1 | amber | normal | 12% | 26% | 60% |
| 葱岭镇 – 个失蜜 | 3 | rose | tunnel | 18% | 31% | 51% |
| 疏勒 – 葱岭镇 | 1 | cobalt | tunnel | 9% | 33% | 61% |
| 缚喝 – 健驮逻 | 3 | emerald | tunnel | 14% | 31% | 61% |
| 石国 – 拔汗那 | 1 | amber | normal | 23% | 46% | 56% |
| 葱岭镇 – 缚喝 | 3 | ivory | tunnel | 18% | 38% | 69% |
| 鄯州 – 甘州 | 2 | rose | tunnel | 18% | 43% | 66% |
| 鄯州 – 逻些 | 6 | gray | tunnel | 35% | 38% | 56% |
| 康国 – 安国 | 1 | emerald | normal | 26% | 38% | 68% |
| 缚喝 – 木鹿 | 2 | cobalt | normal | 21% | 42% | 76% |
| 康国 – 缚喝 | 2 | amber | tunnel | 24% | 43% | 72% |
| 拨换 – 碎叶 | 2 | rose | tunnel | 25% | 53% | 73% |
| 西州 – 庭州 | 1 | crimson | tunnel | 23% | 61% | 79% |
| 长安 – 兰州 | 2 | emerald | normal | 35% | 59% | 78% |
| 安国 – 木鹿 | 2 | rose | ferry | 38% | 56% | 77% |
| 甘州 – 同城 | 2 | violet | normal | 35% | 56% | 85% |
| 于阗 – 葱岭镇 | 2 | crimson | normal | 31% | 63% | 82% |
| 灵州 – 凉州 | 1 | obsidian | normal | 49% | 63% | 73% |
| 拔汗那 – 康国 | 2 | crimson | normal | 48% | 60% | 78% |
| 石国 – 康国 | 1 | obsidian | normal | 40% | 66% | 90% |
| 长安 – 灵州 | 3 | violet | normal | 52% | 65% | 79% |
| 长安 – 鄯州 | 3 | obsidian | normal | 42% | 71% | 87% |
| 灵州 – 同城 | 3 | cobalt | ferry | 53% | 78% | 75% |
| 鄯州 – 石城镇 | 5 | crimson | ferry | 42% | 77% | 89% |
| 沙州 – 西州 | 3 | violet | ferry | 56% | 75% | 80% |
| 沙州 – 伊州 | 2 | crimson | ferry | 54% | 74% | 88% |
| 庭州 – 碎叶 | 5 | amber | normal | 47% | 78% | 90% |
| 长安 – 凉州 | 3 | cobalt | normal | 61% | 72% | 85% |
| 西州 – 石城镇 | 3 | ivory | ferry | 52% | 83% | 93% |
| 拨换 – 于阗 | 3 | emerald | ferry | 64% | 82% | 90% |
| 拨换 – 疏勒 | 2 | amber | normal | 65% | 79% | 92% |
| 碎叶 – 石国 | 2 | violet | normal | 54% | 85% | 97% |
| 伊州 – 庭州 | 2 | rose | normal | 57% | 87% | 96% |
| 于阗 – 疏勒 | 2 | ivory | normal | 66% | 82% | 92% |
| 沙州 – 石城镇 | 2 | emerald | ferry | 67% | 83% | 92% |
| 疏勒 – 拔汗那 | 1 | emerald | tunnel | 66% | 84% | 92% |
| 兰州 – 鄯州 | 1 | violet | normal | 67% | 87% | 96% |
| 同城 – 伊州 | 2 | ivory | ferry | 67% | 94% | 100% |
| 兰州 – 凉州 | 1 | amber | normal | 77% | 88% | 96% |
| 伊州 – 西州 | 1 | amber | normal | 77% | 94% | 99% |
| 石城镇 – 于阗 | 3 | obsidian | ferry | 75% | 97% | 99% |
| 龟兹 – 拨换 | 1 | cobalt | normal | 86% | 96% | 99% |
| 西州 – 龟兹 | 2 | obsidian | normal | 87% | 98% | 100% |
| 甘州 – 沙州 | 2 | obsidian | normal | 88% | 99% | 100% |
| 凉州 – 甘州 | 1 | ivory | normal | 91% | 98% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 庭州 – 健驮逻 | 11 | regular | 55% of 44 | 39% of 74 | 28% of 117 |
| 逻些 – 龟兹 | 15 | long | 67% of 51 | 47% of 75 | 39% of 97 |
| 康国 – 健驮逻 | 5 | regular | 60% of 5 | 34% of 32 | 57% of 67 |
| 石国 – 健驮逻 | 6 | regular | 75% of 12 | 44% of 32 | 50% of 88 |
| 逻些 – 西州 | 13 | regular | 74% of 61 | 50% of 106 | 44% of 160 |
| 安国 – 个失蜜 | 7 | regular | 71% of 21 | 58% of 48 | 46% of 112 |
| 长安 – 逻些 | 9 | regular | 72% of 39 | 59% of 74 | 43% of 145 |
| 龟兹 – 木鹿 | 9 | regular | 84% of 37 | 59% of 58 | 42% of 129 |
| 凉州 – 康国 | 13 | long | 84% of 49 | 59% of 76 | 36% of 103 |
| 兰州 – 龟兹 | 9 | regular | 80% of 64 | 59% of 82 | 37% of 113 |
| 西州 – 缚喝 | 9 | regular | 71% of 58 | 62% of 85 | 44% of 130 |
| 灵州 – 拔汗那 | 12 | long | 90% of 60 | 67% of 88 | 30% of 120 |
| 兰州 – 疏勒 | 11 | regular | 88% of 81 | 59% of 92 | 36% of 129 |
| 同城 – 碎叶 | 8 | regular | 68% of 44 | 70% of 71 | 42% of 95 |
| 沙州 – 石国 | 9 | regular | 77% of 48 | 69% of 65 | 43% of 104 |
| 石城镇 – 缚喝 | 8 | regular | 71% of 42 | 63% of 65 | 49% of 82 |
| 甘州 – 疏勒 | 9 | regular | 89% of 62 | 62% of 91 | 42% of 125 |
| 石城镇 – 康国 | 8 | regular | 79% of 42 | 64% of 70 | 48% of 106 |
| 灵州 – 龟兹 | 8 | regular | 75% of 51 | 73% of 62 | 51% of 110 |
| 沙州 – 拔汗那 | 8 | regular | 89% of 62 | 65% of 77 | 46% of 111 |
| 疏勒 – 个失蜜 | 4 | regular | 75% of 4 | 62% of 21 | 63% of 46 |
| 于阗 – 个失蜜 | 5 | regular | 91% of 11 | 60% of 42 | 63% of 64 |
| 庭州 – 石国 | 7 | regular | 73% of 44 | 72% of 64 | 53% of 77 |
| 鄯州 – 个失蜜 | 13 | long | 68% of 25 | 77% of 35 | 52% of 44 |
| 凉州 – 于阗 | 8 | regular | 83% of 59 | 72% of 79 | 51% of 115 |
| 鄯州 – 于阗 | 8 | regular | 76% of 68 | 72% of 74 | 53% of 103 |
| 凉州 – 龟兹 | 8 | regular | 87% of 62 | 60% of 70 | 56% of 101 |
| 伊州 – 康国 | 9 | regular | 80% of 60 | 74% of 84 | 57% of 115 |
| 长安 – 石城镇 | 8 | regular | 86% of 65 | 77% of 93 | 53% of 135 |
| 长安 – 碎叶 | 14 | long | 78% of 46 | 75% of 68 | 59% of 91 |
| 木鹿 – 健驮逻 | 5 | regular | 75% of 16 | 68% of 31 | 68% of 72 |
| 缚喝 – 个失蜜 | 4 | regular | 50% of 6 | 77% of 31 | 67% of 67 |
| 木鹿 – 葱岭镇 | 5 | regular | 71% of 17 | 60% of 40 | 75% of 64 |
| 拨换 – 安国 | 6 | regular | 72% of 29 | 67% of 54 | 72% of 89 |
| 葱岭镇 – 康国 | 4 | regular | 75% of 12 | 73% of 30 | 69% of 62 |
| 甘州 – 于阗 | 7 | regular | 89% of 55 | 77% of 70 | 57% of 96 |
| 于阗 – 缚喝 | 5 | regular | 93% of 15 | 71% of 35 | 70% of 53 |
| 庭州 – 于阗 | 7 | regular | 87% of 47 | 83% of 70 | 61% of 93 |
| 龟兹 – 康国 | 6 | regular | 87% of 30 | 71% of 48 | 72% of 78 |
| 灵州 – 石城镇 | 6 | regular | 91% of 44 | 72% of 57 | 70% of 96 |
| 同城 – 龟兹 | 5 | regular | 89% of 28 | 84% of 43 | 63% of 62 |
| 伊州 – 碎叶 | 6 | regular | 83% of 24 | 85% of 40 | 68% of 68 |
| 长安 – 疏勒 | 13 | long | 79% of 33 | 82% of 50 | 70% of 67 |
| 西州 – 拔汗那 | 6 | regular | 92% of 39 | 79% of 58 | 66% of 76 |
| 沙州 – 龟兹 | 5 | regular | 82% of 17 | 74% of 35 | 76% of 62 |
| 伊州 – 疏勒 | 6 | regular | 92% of 39 | 80% of 66 | 65% of 78 |
| 兰州 – 石城镇 | 6 | regular | 94% of 32 | 80% of 59 | 69% of 87 |
| 兰州 – 西州 | 7 | regular | 87% of 52 | 89% of 82 | 66% of 125 |
| 长安 – 同城 | 6 | regular | 90% of 31 | 77% of 61 | 75% of 109 |
| 庭州 – 缚喝 | 10 | long | 78% of 18 | 83% of 29 | 75% of 40 |
| 长安 – 西州 | 9 | regular | 94% of 84 | 80% of 124 | 69% of 166 |
| 碎叶 – 木鹿 | 6 | regular | 92% of 26 | 78% of 46 | 73% of 67 |
| 石城镇 – 疏勒 | 5 | regular | 85% of 26 | 78% of 40 | 77% of 60 |
| 甘州 – 庭州 | 6 | regular | 88% of 33 | 82% of 56 | 73% of 98 |
| 西州 – 碎叶 | 5 | regular | 91% of 22 | 78% of 51 | 76% of 71 |
| 碎叶 – 缚喝 | 5 | regular | 79% of 19 | 80% of 40 | 79% of 67 |
| 同城 – 于阗 | 9 | long | 100% of 46 | 89% of 75 | 64% of 102 |
| 灵州 – 沙州 | 4 | regular | 92% of 26 | 81% of 43 | 76% of 80 |
| 长安 – 沙州 | 6 | regular | 95% of 41 | 82% of 60 | 76% of 109 |
| 兰州 – 伊州 | 6 | regular | 88% of 51 | 86% of 80 | 76% of 110 |
| 鄯州 – 西州 | 7 | regular | 96% of 56 | 83% of 101 | 77% of 124 |
| 龟兹 – 于阗 | 4 | regular | 88% of 17 | 82% of 28 | 82% of 62 |
| 沙州 – 于阗 | 5 | regular | 93% of 28 | 82% of 45 | 80% of 65 |
| 西州 – 于阗 | 6 | regular | 89% of 35 | 84% of 61 | 81% of 79 |
| 鄯州 – 伊州 | 6 | regular | 90% of 41 | 86% of 64 | 79% of 89 |
| 西州 – 疏勒 | 5 | regular | 88% of 25 | 88% of 49 | 83% of 77 |
| 长安 – 甘州 | 4 | regular | 85% of 27 | 89% of 53 | 88% of 97 |
| 庭州 – 拨换 | 4 | regular | 100% of 15 | 92% of 37 | 82% of 51 |
| 凉州 – 西州 | 6 | regular | 98% of 40 | 90% of 67 | 87% of 105 |
