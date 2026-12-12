# Balance simulation — 西域 · 开元二十年 (western-regions)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 27 stations, 47 routes, 58 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 65.2 | 23.2 | 100 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 56.5 | 39.3 | 146 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 45.7 | 50.9 | 194 | 0.13 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 49% | 48% |  |  | 3% |
| 3 | 35% | 33% | 30% |  | 2% |
| 4 | 24% | 27% | 23% | 24% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 鄯州 – 逻些 | 6 | crimson | tunnel | 15% | 22% | 37% |
| 康国 – 安国 | 1 | emerald | normal | 0% | 0% | 83% |
| 伊州 – 西州 | 1 | ivory | normal | 0% | 0% | 85% |
| 凉州 – 甘州 | 1 | obsidian | normal | 0% | 0% | 96% |
| 康国 – 缚喝 | 2 | rose | tunnel | 13% | 41% | 75% |
| 疏勒 – 葱岭守捉 | 1 | amber | tunnel | 16% | 47% | 78% |
| 拨换 – 碎叶 | 2 | crimson | tunnel | 18% | 47% | 83% |
| 葱岭守捉 – 个失蜜 | 3 | rose | tunnel | 23% | 49% | 81% |
| 石国 – 拔汗那 | 1 | ivory | normal | 24% | 49% | 86% |
| 缚喝 – 犍陀罗 | 3 | cobalt | tunnel | 35% | 56% | 81% |
| 葱岭守捉 – 缚喝 | 3 | ivory | tunnel | 34% | 58% | 83% |
| 鄯州 – 甘州 | 2 | ivory | tunnel | 28% | 63% | 88% |
| 西州 – 庭州 | 1 | cobalt | tunnel | 32% | 65% | 84% |
| 犍陀罗 – 个失蜜 | 1 | emerald | normal | 32% | 61% | 94% |
| 鄯州 – 石城镇 | 5 | amber | ferry | 41% | 73% | 90% |
| 灵州 – 居延 | 3 | violet | ferry | 48% | 72% | 87% |
| 庭州 – 碎叶 | 5 | emerald | normal | 42% | 76% | 90% |
| 长安 – 凉州 | 3 | violet | normal | 56% | 68% | 93% |
| 长安 – 灵州 | 3 | obsidian | normal | 53% | 75% | 92% |
| 石国 – 康国 | 1 | violet | normal | 45% | 81% | 97% |
| 甘州 – 居延 | 2 | cobalt | normal | 50% | 77% | 96% |
| 拔汗那 – 康国 | 2 | amber | normal | 57% | 73% | 94% |
| 于阗 – 葱岭守捉 | 1 | crimson | normal | 49% | 80% | 96% |
| 沙州 – 西州 | 3 | obsidian | ferry | 61% | 74% | 90% |
| 于阗 – 疏勒 | 2 | obsidian | normal | 53% | 80% | 95% |
| 疏勒 – 拔汗那 | 1 | crimson | tunnel | 57% | 78% | 94% |
| 碎叶 – 石国 | 2 | cobalt | normal | 49% | 86% | 94% |
| 灵州 – 凉州 | 1 | cobalt | normal | 59% | 76% | 94% |
| 伊州 – 庭州 | 2 | violet | normal | 53% | 84% | 97% |
| 沙州 – 伊州 | 2 | amber | ferry | 57% | 85% | 94% |
| 长安 – 兰州 | 2 | emerald | normal | 61% | 80% | 96% |
| 拨换 – 疏勒 | 1 | rose | normal | 63% | 81% | 96% |
| 西州 – 石城镇 | 3 | rose | ferry | 61% | 85% | 95% |
| 拨换 – 于阗 | 3 | cobalt | ferry | 69% | 79% | 93% |
| 安国 – 木鹿 | 1 | ivory | ferry | 59% | 86% | 97% |
| 缚喝 – 木鹿 | 1 | amber | normal | 63% | 85% | 95% |
| 沙州 – 石城镇 | 2 | emerald | ferry | 68% | 84% | 97% |
| 康国 – 安国 | 1 | crimson | normal | 63% | 87% | 99% |
| 兰州 – 凉州 | 1 | ivory | normal | 77% | 86% | 96% |
| 居延 – 伊州 | 2 | obsidian | ferry | 68% | 91% | 99% |
| 伊州 – 西州 | 1 | emerald | normal | 76% | 94% | 99% |
| 兰州 – 鄯州 | 1 | rose | normal | 80% | 96% | 100% |
| 石城镇 – 于阗 | 3 | ivory | ferry | 84% | 95% | 99% |
| 龟兹 – 拨换 | 1 | violet | normal | 83% | 96% | 100% |
| 西州 – 龟兹 | 2 | crimson | normal | 90% | 96% | 100% |
| 甘州 – 沙州 | 2 | violet | normal | 94% | 97% | 100% |
| 凉州 – 甘州 | 1 | amber | normal | 95% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 逻些 – 碎叶 | 18 | long | 33% of 46 | 44% of 70 | 34% of 89 |
| 长安 – 逻些 | 9 | regular | 38% of 55 | 43% of 82 | 36% of 166 |
| 凉州 – 安国 | 14 | long | 78% of 51 | 38% of 79 | 20% of 104 |
| 灵州 – 木鹿 | 14 | long | 74% of 78 | 45% of 106 | 25% of 141 |
| 兰州 – 龟兹 | 9 | regular | 72% of 95 | 55% of 109 | 28% of 156 |
| 长安 – 康国 | 16 | long | 75% of 28 | 54% of 46 | 34% of 62 |
| 长安 – 犍陀罗 | 16 | long | 83% of 36 | 56% of 50 | 31% of 65 |
| 石城镇 – 缚喝 | 7 | regular | 76% of 66 | 65% of 123 | 45% of 129 |
| 凉州 – 龟兹 | 8 | regular | 85% of 81 | 59% of 98 | 43% of 130 |
| 庭州 – 石国 | 7 | regular | 71% of 72 | 71% of 114 | 49% of 126 |
| 安国 – 个失蜜 | 6 | regular | 84% of 44 | 61% of 75 | 57% of 136 |
| 伊州 – 碎叶 | 6 | regular | 74% of 50 | 71% of 86 | 60% of 124 |
| 甘州 – 于阗 | 7 | regular | 87% of 107 | 70% of 123 | 46% of 127 |
| 长安 – 沙州 | 6 | regular | 81% of 68 | 66% of 112 | 63% of 133 |
| 龟兹 – 康国 | 5 | regular | 79% of 38 | 77% of 69 | 57% of 75 |
| 石国 – 犍陀罗 | 6 | regular | 83% of 48 | 71% of 90 | 62% of 113 |
| 西州 – 碎叶 | 5 | regular | 88% of 25 | 67% of 72 | 68% of 91 |
| 庭州 – 于阗 | 7 | regular | 82% of 82 | 71% of 126 | 64% of 159 |
| 居延 – 龟兹 | 5 | regular | 89% of 35 | 79% of 58 | 56% of 75 |
| 鄯州 – 个失蜜 | 12 | long | 87% of 15 | 77% of 30 | 64% of 44 |
| 沙州 – 龟兹 | 5 | regular | 91% of 34 | 71% of 55 | 65% of 89 |
| 康国 – 犍陀罗 | 5 | regular | 93% of 27 | 76% of 76 | 64% of 107 |
| 长安 – 居延 | 6 | regular | 77% of 62 | 79% of 111 | 67% of 175 |
| 疏勒 – 缚喝 | 4 | regular | 89% of 9 | 78% of 49 | 69% of 85 |
| 拨换 – 安国 | 5 | regular | 71% of 38 | 76% of 62 | 74% of 114 |
| 碎叶 – 木鹿 | 5 | regular | 79% of 28 | 80% of 64 | 68% of 82 |
| 疏勒 – 个失蜜 | 4 | regular | 77% of 13 | 73% of 44 | 75% of 71 |
| 于阗 – 个失蜜 | 4 | regular | 100% of 12 | 70% of 50 | 73% of 60 |
| 沙州 – 于阗 | 5 | regular | 86% of 49 | 78% of 80 | 66% of 92 |
| 鄯州 – 伊州 | 6 | regular | 90% of 63 | 76% of 100 | 68% of 145 |
| 葱岭守捉 – 犍陀罗 | 4 | regular | 92% of 25 | 68% of 72 | 77% of 104 |
| 鄯州 – 西州 | 7 | regular | 81% of 95 | 80% of 136 | 69% of 170 |
| 木鹿 – 葱岭守捉 | 4 | regular | 71% of 14 | 79% of 48 | 74% of 50 |
| 兰州 – 伊州 | 6 | regular | 92% of 83 | 78% of 113 | 68% of 132 |
| 兰州 – 西州 | 7 | regular | 87% of 92 | 85% of 130 | 66% of 155 |
| 甘州 – 庭州 | 6 | regular | 89% of 76 | 82% of 111 | 67% of 137 |
| 碎叶 – 缚喝 | 5 | regular | 81% of 27 | 81% of 62 | 75% of 103 |
| 灵州 – 石城镇 | 6 | regular | 89% of 80 | 83% of 94 | 69% of 137 |
| 兰州 – 石城镇 | 6 | regular | 88% of 75 | 83% of 108 | 73% of 125 |
| 西州 – 拔汗那 | 5 | regular | 90% of 52 | 81% of 78 | 74% of 89 |
| 庭州 – 缚喝 | 9 | long | 85% of 39 | 86% of 51 | 74% of 69 |
| 庭州 – 拨换 | 4 | regular | 91% of 34 | 81% of 59 | 77% of 73 |
| 葱岭守捉 – 康国 | 4 | regular | 94% of 32 | 80% of 70 | 79% of 98 |
| 石城镇 – 疏勒 | 5 | regular | 94% of 53 | 87% of 85 | 72% of 102 |
| 灵州 – 沙州 | 4 | regular | 93% of 45 | 82% of 72 | 77% of 93 |
| 西州 – 于阗 | 6 | regular | 97% of 65 | 83% of 113 | 76% of 143 |
| 伊州 – 疏勒 | 5 | regular | 88% of 48 | 87% of 75 | 77% of 78 |
| 凉州 – 西州 | 6 | regular | 93% of 89 | 82% of 117 | 79% of 145 |
| 拔汗那 – 缚喝 | 4 | regular | 89% of 35 | 82% of 82 | 84% of 116 |
| 木鹿 – 犍陀罗 | 4 | regular | 95% of 21 | 82% of 34 | 82% of 49 |
| 缚喝 – 个失蜜 | 4 | regular | 90% of 20 | 83% of 54 | 84% of 90 |
| 于阗 – 缚喝 | 4 | regular | 94% of 16 | 83% of 54 | 84% of 58 |
| 长安 – 甘州 | 4 | regular | 87% of 31 | 88% of 64 | 83% of 109 |
| 龟兹 – 于阗 | 4 | regular | 96% of 27 | 88% of 48 | 81% of 62 |
| 居延 – 于阗 | 9 | long | 100% of 51 | 90% of 79 | 78% of 104 |
| 甘州 – 石城镇 | 4 | regular | 95% of 39 | 88% of 73 | 84% of 100 |
| 伊州 – 石城镇 | 4 | regular | 97% of 34 | 87% of 62 | 87% of 95 |
| 西州 – 疏勒 | 4 | regular | 97% of 32 | 90% of 59 | 87% of 71 |
