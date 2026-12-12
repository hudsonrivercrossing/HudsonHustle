# Balance simulation — 中国 · 万里山河 (china)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 54 routes, 61 tickets, 33 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 83.7 | 30.7 | 115 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 68.0 | 58.4 | 169 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 54.2 | 72.2 | 227 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 55% | 44% |  |  | 0% |
| 3 | 33% | 33% | 32% |  | 2% |
| 4 | 30% | 22% | 24% | 21% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 成都 – 西安 | 2 | ivory | tunnel | 0% | 0% | 59% |
| 昆明 – 拉萨 | 5 | cobalt | tunnel | 5% | 30% | 44% |
| 成都 – 拉萨 | 5 | crimson | tunnel | 7% | 27% | 47% |
| 武汉 – 长沙 | 1 | emerald | normal | 0% | 0% | 91% |
| 成都 – 重庆 | 1 | cobalt | normal | 1% | 0% | 94% |
| 兰州 – 西安 | 2 | amber | normal | 0% | 0% | 96% |
| 南京 – 上海 | 1 | cobalt | normal | 0% | 0% | 97% |
| 武汉 – 重庆 | 3 | ivory | tunnel | 12% | 24% | 74% |
| 乌鲁木齐 – 喀什 | 5 | amber | normal | 28% | 37% | 46% |
| 南宁 – 昆明 | 3 | obsidian | tunnel | 11% | 47% | 55% |
| 成都 – 昆明 | 3 | emerald | tunnel | 11% | 41% | 67% |
| 香港 – 海口 | 2 | violet | ferry | 19% | 42% | 73% |
| 贵阳 – 广州 | 3 | obsidian | tunnel | 10% | 51% | 74% |
| 台北 – 香港 | 3 | gray | ferry | 29% | 57% | 61% |
| 贵阳 – 昆明 | 2 | crimson | tunnel | 26% | 54% | 73% |
| 郑州 – 重庆 | 3 | obsidian | tunnel | 19% | 60% | 83% |
| 重庆 – 贵阳 | 2 | emerald | tunnel | 16% | 72% | 75% |
| 敦煌 – 呼和浩特 | 6 | rose | normal | 50% | 56% | 62% |
| 喀什 – 格尔木 | 6 | gray | normal | 38% | 56% | 74% |
| 北京 – 太原 | 2 | crimson | normal | 36% | 55% | 83% |
| 郑州 – 太原 | 1 | amber | normal | 34% | 58% | 84% |
| 福州 – 台北 | 1 | rose | ferry | 36% | 58% | 86% |
| 南京 – 武汉 | 2 | rose | normal | 30% | 56% | 95% |
| 沈阳 – 济南 | 3 | gray | ferry | 43% | 69% | 79% |
| 南宁 – 广州 | 2 | ivory | normal | 28% | 76% | 88% |
| 台北 – 上海 | 3 | amber | ferry | 49% | 58% | 87% |
| 成都 – 西安 | 2 | violet | tunnel | 31% | 70% | 94% |
| 沈阳 – 北京 | 2 | violet | normal | 43% | 65% | 89% |
| 哈尔滨 – 呼和浩特 | 6 | gray | normal | 50% | 69% | 87% |
| 格尔木 – 拉萨 | 3 | amber | tunnel | 51% | 74% | 82% |
| 上海 – 福州 | 2 | crimson | normal | 53% | 73% | 94% |
| 济南 – 南京 | 2 | obsidian | normal | 46% | 75% | 99% |
| 长沙 – 贵阳 | 2 | violet | normal | 51% | 79% | 96% |
| 成都 – 重庆 | 1 | amber | normal | 39% | 88% | 100% |
| 敦煌 – 格尔木 | 2 | ivory | normal | 58% | 76% | 93% |
| 哈尔滨 – 沈阳 | 2 | obsidian | normal | 56% | 82% | 94% |
| 呼和浩特 – 兰州 | 4 | emerald | normal | 68% | 80% | 87% |
| 广州 – 香港 | 1 | gray | normal | 54% | 89% | 97% |
| 北京 – 济南 | 2 | amber | normal | 67% | 81% | 94% |
| 敦煌 – 兰州 | 4 | obsidian | normal | 76% | 77% | 91% |
| 福州 – 广州 | 3 | violet | normal | 71% | 86% | 94% |
| 乌鲁木齐 – 敦煌 | 3 | crimson | normal | 73% | 84% | 94% |
| 郑州 – 济南 | 1 | crimson | normal | 68% | 90% | 98% |
| 北京 – 郑州 | 3 | cobalt | normal | 76% | 84% | 96% |
| 广州 – 海口 | 2 | rose | ferry | 72% | 88% | 97% |
| 郑州 – 南京 | 2 | ivory | normal | 73% | 87% | 100% |
| 格尔木 – 兰州 | 3 | crimson | normal | 72% | 89% | 99% |
| 郑州 – 武汉 | 2 | violet | normal | 92% | 94% | 99% |
| 北京 – 呼和浩特 | 2 | ivory | normal | 89% | 97% | 100% |
| 郑州 – 西安 | 2 | emerald | normal | 95% | 97% | 100% |
| 南京 – 上海 | 1 | emerald | normal | 93% | 99% | 100% |
| 长沙 – 广州 | 2 | cobalt | normal | 94% | 99% | 100% |
| 武汉 – 长沙 | 1 | gray | normal | 95% | 100% | 100% |
| 兰州 – 西安 | 2 | cobalt | normal | 97% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 拉萨 – 香港 | 11 | regular | 50% of 38 | 33% of 57 | 29% of 102 |
| 上海 – 拉萨 | 12 | regular | 61% of 74 | 39% of 107 | 36% of 163 |
| 武汉 – 拉萨 | 9 | regular | 74% of 23 | 46% of 37 | 33% of 70 |
| 乌鲁木齐 – 海口 | 18 | long | 75% of 81 | 47% of 110 | 26% of 155 |
| 昆明 – 台北 | 9 | regular | 55% of 22 | 57% of 44 | 38% of 71 |
| 敦煌 – 昆明 | 10 | regular | 70% of 23 | 50% of 52 | 39% of 80 |
| 哈尔滨 – 上海 | 8 | regular | 68% of 22 | 55% of 29 | 35% of 43 |
| 哈尔滨 – 台北 | 11 | regular | 65% of 62 | 51% of 78 | 40% of 121 |
| 呼和浩特 – 昆明 | 11 | regular | 69% of 49 | 54% of 80 | 40% of 124 |
| 乌鲁木齐 – 台北 | 17 | long | 76% of 46 | 56% of 72 | 34% of 93 |
| 南京 – 乌鲁木齐 | 13 | regular | 72% of 93 | 63% of 110 | 32% of 148 |
| 兰州 – 昆明 | 7 | regular | 80% of 5 | 47% of 32 | 54% of 48 |
| 济南 – 拉萨 | 10 | regular | 64% of 47 | 54% of 76 | 49% of 116 |
| 喀什 – 西安 | 11 | regular | 77% of 43 | 58% of 62 | 45% of 130 |
| 敦煌 – 广州 | 13 | regular | 73% of 93 | 59% of 126 | 45% of 176 |
| 沈阳 – 昆明 | 11 | regular | 71% of 55 | 59% of 104 | 50% of 141 |
| 喀什 – 台北 | 19 | long | 86% of 49 | 59% of 73 | 42% of 101 |
| 长沙 – 格尔木 | 10 | regular | 83% of 46 | 57% of 80 | 46% of 114 |
| 沈阳 – 台北 | 9 | regular | 60% of 35 | 67% of 55 | 49% of 72 |
| 成都 – 台北 | 10 | regular | 62% of 42 | 56% of 78 | 59% of 123 |
| 上海 – 海口 | 7 | regular | 62% of 13 | 65% of 34 | 53% of 47 |
| 北京 – 拉萨 | 12 | regular | 77% of 75 | 62% of 98 | 51% of 167 |
| 格尔木 – 贵阳 | 10 | regular | 82% of 56 | 59% of 87 | 52% of 123 |
| 郑州 – 乌鲁木齐 | 11 | regular | 80% of 60 | 72% of 87 | 41% of 114 |
| 沈阳 – 海口 | 11 | regular | 68% of 62 | 70% of 87 | 52% of 137 |
| 哈尔滨 – 兰州 | 10 | regular | 84% of 38 | 63% of 52 | 51% of 105 |
| 兰州 – 台北 | 10 | regular | 73% of 56 | 64% of 83 | 58% of 128 |
| 北京 – 南宁 | 10 | regular | 80% of 61 | 59% of 96 | 58% of 140 |
| 西安 – 乌鲁木齐 | 9 | regular | 69% of 26 | 58% of 50 | 68% of 77 |
| 上海 – 敦煌 | 11 | regular | 79% of 66 | 65% of 94 | 59% of 134 |
| 哈尔滨 – 海口 | 13 | long | 88% of 57 | 73% of 92 | 49% of 113 |
| 上海 – 南宁 | 7 | regular | 83% of 12 | 71% of 24 | 56% of 34 |
| 福州 – 兰州 | 9 | regular | 91% of 54 | 64% of 73 | 56% of 104 |
| 贵阳 – 台北 | 7 | regular | 78% of 18 | 73% of 41 | 58% of 53 |
| 长沙 – 兰州 | 7 | regular | 84% of 31 | 57% of 54 | 68% of 71 |
| 沈阳 – 广州 | 9 | regular | 80% of 56 | 67% of 98 | 62% of 113 |
| 呼和浩特 – 广州 | 10 | regular | 88% of 58 | 72% of 92 | 55% of 121 |
| 哈尔滨 – 武汉 | 8 | regular | 86% of 22 | 73% of 51 | 58% of 65 |
| 郑州 – 拉萨 | 9 | regular | 79% of 34 | 68% of 77 | 65% of 113 |
| 兰州 – 喀什 | 9 | regular | 79% of 38 | 64% of 67 | 67% of 97 |
| 太原 – 海口 | 8 | regular | 87% of 38 | 71% of 58 | 58% of 72 |
| 福州 – 重庆 | 8 | regular | 83% of 18 | 65% of 46 | 68% of 72 |
| 西安 – 海口 | 9 | regular | 89% of 46 | 67% of 73 | 63% of 102 |
| 北京 – 台北 | 8 | regular | 81% of 31 | 75% of 52 | 64% of 77 |
| 西安 – 台北 | 8 | regular | 83% of 30 | 78% of 54 | 60% of 68 |
| 太原 – 昆明 | 8 | regular | 80% of 30 | 71% of 59 | 68% of 74 |
| 成都 – 海口 | 8 | regular | 80% of 15 | 67% of 39 | 72% of 57 |
| 北京 – 海口 | 10 | regular | 82% of 67 | 82% of 93 | 60% of 133 |
| 济南 – 海口 | 8 | regular | 92% of 37 | 76% of 63 | 60% of 80 |
| 武汉 – 格尔木 | 9 | regular | 80% of 40 | 81% of 80 | 62% of 92 |
| 南京 – 格尔木 | 9 | regular | 84% of 56 | 80% of 80 | 61% of 93 |
| 重庆 – 海口 | 7 | regular | 100% of 13 | 77% of 26 | 68% of 56 |
| 成都 – 香港 | 7 | regular | 75% of 16 | 73% of 33 | 77% of 43 |
| 南京 – 海口 | 7 | regular | 86% of 29 | 79% of 43 | 69% of 68 |
| 哈尔滨 – 喀什 | 19 | long | 92% of 12 | 76% of 17 | 68% of 25 |
| 哈尔滨 – 拉萨 | 15 | long | 79% of 19 | 81% of 31 | 74% of 43 |
| 福州 – 敦煌 | 13 | long | 98% of 43 | 82% of 73 | 70% of 102 |
| 北京 – 广州 | 8 | regular | 95% of 37 | 88% of 72 | 68% of 94 |
| 上海 – 兰州 | 7 | regular | 92% of 36 | 80% of 55 | 87% of 82 |
| 沈阳 – 拉萨 | 13 | long | 100% of 14 | 92% of 24 | 75% of 32 |
| 太原 – 台北 | 7 | regular | 100% of 20 | 86% of 42 | 86% of 51 |
