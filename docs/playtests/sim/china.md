# Balance simulation — 中国 · 万里山河 (china)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 54 routes, 61 tickets, 33 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 85.0 | 30.7 | 115 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 68.4 | 57.3 | 169 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 56.0 | 70.0 | 226 | 0.01 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 57% | 43% |  |  | 0% |
| 3 | 33% | 33% | 33% |  | 1% |
| 4 | 29% | 22% | 26% | 21% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 成都 – 西安 | 2 | ivory | tunnel | 0% | 0% | 62% |
| 成都 – 拉萨 | 5 | crimson | tunnel | 6% | 27% | 50% |
| 昆明 – 拉萨 | 5 | cobalt | tunnel | 6% | 35% | 44% |
| 成都 – 重庆 | 1 | cobalt | normal | 0% | 0% | 91% |
| 武汉 – 长沙 | 1 | emerald | normal | 0% | 0% | 92% |
| 兰州 – 西安 | 2 | amber | normal | 0% | 0% | 96% |
| 南京 – 上海 | 1 | cobalt | normal | 0% | 0% | 96% |
| 乌鲁木齐 – 喀什 | 5 | amber | normal | 28% | 35% | 45% |
| 武汉 – 重庆 | 3 | ivory | tunnel | 10% | 25% | 74% |
| 南宁 – 昆明 | 3 | obsidian | tunnel | 7% | 50% | 57% |
| 贵阳 – 广州 | 3 | obsidian | tunnel | 9% | 47% | 74% |
| 香港 – 海口 | 2 | violet | ferry | 19% | 38% | 74% |
| 成都 – 昆明 | 3 | emerald | tunnel | 14% | 46% | 72% |
| 台北 – 香港 | 3 | gray | ferry | 28% | 55% | 60% |
| 郑州 – 重庆 | 3 | obsidian | tunnel | 20% | 58% | 81% |
| 南宁 – 广州 | 2 | ivory | normal | 10% | 68% | 83% |
| 重庆 – 贵阳 | 2 | emerald | tunnel | 16% | 70% | 79% |
| 敦煌 – 呼和浩特 | 6 | rose | normal | 53% | 52% | 61% |
| 喀什 – 格尔木 | 6 | gray | normal | 38% | 57% | 75% |
| 福州 – 台北 | 1 | rose | ferry | 35% | 54% | 83% |
| 郑州 – 太原 | 1 | amber | normal | 34% | 59% | 83% |
| 北京 – 太原 | 2 | crimson | normal | 36% | 57% | 85% |
| 贵阳 – 昆明 | 2 | crimson | tunnel | 37% | 62% | 80% |
| 南京 – 武汉 | 2 | rose | normal | 33% | 58% | 95% |
| 台北 – 上海 | 3 | amber | ferry | 47% | 56% | 84% |
| 沈阳 – 济南 | 3 | gray | ferry | 46% | 68% | 78% |
| 沈阳 – 北京 | 2 | violet | normal | 44% | 65% | 89% |
| 成都 – 西安 | 2 | violet | tunnel | 34% | 73% | 93% |
| 哈尔滨 – 呼和浩特 | 6 | gray | normal | 47% | 71% | 83% |
| 格尔木 – 拉萨 | 3 | amber | tunnel | 51% | 76% | 81% |
| 上海 – 福州 | 2 | crimson | normal | 50% | 70% | 92% |
| 济南 – 南京 | 2 | obsidian | normal | 47% | 77% | 98% |
| 成都 – 重庆 | 1 | amber | normal | 41% | 87% | 100% |
| 敦煌 – 格尔木 | 2 | ivory | normal | 61% | 77% | 90% |
| 呼和浩特 – 兰州 | 4 | emerald | normal | 66% | 77% | 88% |
| 广州 – 香港 | 1 | gray | normal | 50% | 86% | 97% |
| 哈尔滨 – 沈阳 | 2 | obsidian | normal | 60% | 82% | 93% |
| 长沙 – 贵阳 | 2 | violet | normal | 60% | 85% | 96% |
| 敦煌 – 兰州 | 4 | obsidian | normal | 75% | 76% | 92% |
| 北京 – 济南 | 2 | amber | normal | 67% | 83% | 94% |
| 乌鲁木齐 – 敦煌 | 3 | crimson | normal | 72% | 84% | 92% |
| 福州 – 广州 | 3 | violet | normal | 69% | 88% | 93% |
| 格尔木 – 兰州 | 3 | crimson | normal | 73% | 87% | 98% |
| 郑州 – 南京 | 2 | ivory | normal | 75% | 85% | 99% |
| 广州 – 海口 | 2 | rose | ferry | 73% | 88% | 98% |
| 北京 – 郑州 | 3 | cobalt | normal | 77% | 87% | 96% |
| 郑州 – 济南 | 1 | crimson | normal | 72% | 91% | 99% |
| 北京 – 呼和浩特 | 2 | ivory | normal | 90% | 97% | 99% |
| 郑州 – 武汉 | 2 | violet | normal | 93% | 94% | 100% |
| 郑州 – 西安 | 2 | emerald | normal | 93% | 97% | 100% |
| 长沙 – 广州 | 2 | cobalt | normal | 94% | 97% | 100% |
| 南京 – 上海 | 1 | emerald | normal | 93% | 99% | 100% |
| 兰州 – 西安 | 2 | cobalt | normal | 95% | 99% | 99% |
| 武汉 – 长沙 | 1 | gray | normal | 96% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 上海 – 拉萨 | 12 | regular | 63% of 73 | 41% of 98 | 36% of 157 |
| 乌鲁木齐 – 海口 | 18 | long | 75% of 81 | 46% of 109 | 25% of 154 |
| 武汉 – 拉萨 | 9 | regular | 70% of 23 | 49% of 39 | 40% of 77 |
| 拉萨 – 广州 | 10 | regular | 75% of 28 | 47% of 64 | 42% of 101 |
| 乌鲁木齐 – 台北 | 17 | long | 78% of 46 | 54% of 71 | 29% of 92 |
| 哈尔滨 – 上海 | 8 | regular | 79% of 19 | 48% of 33 | 35% of 43 |
| 哈尔滨 – 台北 | 11 | regular | 66% of 67 | 49% of 79 | 39% of 120 |
| 敦煌 – 昆明 | 10 | regular | 73% of 30 | 40% of 52 | 46% of 85 |
| 呼和浩特 – 昆明 | 11 | regular | 70% of 53 | 54% of 80 | 42% of 130 |
| 昆明 – 台北 | 9 | regular | 57% of 23 | 66% of 41 | 43% of 60 |
| 沈阳 – 台北 | 9 | regular | 55% of 33 | 61% of 54 | 51% of 67 |
| 济南 – 拉萨 | 10 | regular | 66% of 50 | 55% of 74 | 51% of 104 |
| 南京 – 乌鲁木齐 | 13 | regular | 73% of 90 | 64% of 106 | 39% of 150 |
| 上海 – 海口 | 7 | regular | 58% of 12 | 60% of 35 | 53% of 40 |
| 敦煌 – 广州 | 13 | regular | 78% of 99 | 59% of 121 | 43% of 181 |
| 喀什 – 西安 | 11 | regular | 80% of 44 | 63% of 59 | 48% of 122 |
| 北京 – 拉萨 | 12 | regular | 72% of 81 | 59% of 98 | 51% of 161 |
| 喀什 – 台北 | 19 | long | 86% of 49 | 62% of 73 | 44% of 100 |
| 成都 – 台北 | 10 | regular | 63% of 49 | 56% of 72 | 60% of 121 |
| 沈阳 – 昆明 | 11 | regular | 71% of 56 | 65% of 110 | 50% of 147 |
| 兰州 – 昆明 | 7 | regular | 100% of 6 | 56% of 27 | 57% of 44 |
| 沈阳 – 海口 | 11 | regular | 69% of 64 | 74% of 85 | 47% of 125 |
| 哈尔滨 – 兰州 | 10 | regular | 88% of 41 | 64% of 50 | 52% of 103 |
| 郑州 – 乌鲁木齐 | 11 | regular | 86% of 63 | 69% of 85 | 46% of 109 |
| 格尔木 – 贵阳 | 10 | regular | 82% of 56 | 63% of 84 | 54% of 112 |
| 长沙 – 格尔木 | 10 | regular | 84% of 50 | 62% of 73 | 57% of 114 |
| 兰州 – 台北 | 10 | regular | 76% of 59 | 65% of 83 | 59% of 126 |
| 上海 – 敦煌 | 11 | regular | 79% of 70 | 63% of 96 | 60% of 126 |
| 西安 – 乌鲁木齐 | 9 | regular | 76% of 25 | 60% of 48 | 66% of 74 |
| 太原 – 海口 | 8 | regular | 86% of 35 | 69% of 54 | 54% of 70 |
| 哈尔滨 – 海口 | 13 | long | 89% of 56 | 69% of 91 | 53% of 113 |
| 呼和浩特 – 广州 | 10 | regular | 87% of 63 | 70% of 93 | 55% of 122 |
| 郑州 – 拉萨 | 9 | regular | 79% of 38 | 68% of 68 | 63% of 103 |
| 长沙 – 兰州 | 7 | regular | 80% of 30 | 52% of 54 | 74% of 73 |
| 贵阳 – 台北 | 7 | regular | 74% of 19 | 64% of 39 | 68% of 59 |
| 兰州 – 喀什 | 9 | regular | 79% of 38 | 67% of 64 | 63% of 89 |
| 福州 – 兰州 | 9 | regular | 87% of 62 | 68% of 78 | 61% of 110 |
| 济南 – 海口 | 8 | regular | 85% of 39 | 74% of 58 | 59% of 81 |
| 北京 – 昆明 | 10 | regular | 79% of 57 | 72% of 105 | 65% of 147 |
| 北京 – 台北 | 8 | regular | 79% of 33 | 78% of 49 | 61% of 71 |
| 太原 – 昆明 | 8 | regular | 84% of 32 | 70% of 60 | 65% of 78 |
| 北京 – 海口 | 10 | regular | 81% of 67 | 79% of 89 | 60% of 128 |
| 哈尔滨 – 喀什 | 19 | long | 90% of 10 | 80% of 15 | 58% of 24 |
| 重庆 – 海口 | 7 | regular | 100% of 10 | 65% of 26 | 69% of 55 |
| 西安 – 海口 | 9 | regular | 85% of 48 | 68% of 72 | 67% of 101 |
| 福州 – 重庆 | 8 | regular | 78% of 18 | 69% of 45 | 72% of 72 |
| 沈阳 – 广州 | 9 | regular | 82% of 56 | 73% of 91 | 67% of 121 |
| 哈尔滨 – 武汉 | 8 | regular | 77% of 22 | 83% of 46 | 64% of 70 |
| 武汉 – 格尔木 | 9 | regular | 80% of 45 | 81% of 78 | 62% of 89 |
| 成都 – 海口 | 8 | regular | 81% of 16 | 67% of 39 | 74% of 62 |
| 成都 – 香港 | 7 | regular | 71% of 14 | 75% of 28 | 73% of 44 |
| 南京 – 格尔木 | 9 | regular | 85% of 60 | 73% of 73 | 69% of 102 |
| 哈尔滨 – 拉萨 | 15 | long | 79% of 19 | 81% of 31 | 67% of 43 |
| 济南 – 昆明 | 8 | regular | 93% of 29 | 74% of 68 | 72% of 75 |
| 西安 – 台北 | 8 | regular | 83% of 30 | 80% of 45 | 71% of 65 |
| 南京 – 海口 | 7 | regular | 88% of 26 | 88% of 42 | 66% of 71 |
| 福州 – 敦煌 | 13 | long | 98% of 43 | 83% of 72 | 72% of 101 |
| 北京 – 广州 | 8 | regular | 89% of 44 | 88% of 72 | 73% of 96 |
| 上海 – 兰州 | 7 | regular | 92% of 36 | 75% of 53 | 83% of 81 |
| 沈阳 – 拉萨 | 13 | long | 100% of 14 | 91% of 23 | 74% of 31 |
| 太原 – 台北 | 7 | regular | 94% of 18 | 84% of 38 | 84% of 45 |
