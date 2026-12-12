# Balance simulation — 中国 · 万里山河 (china)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 54 routes, 61 tickets, 33 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 83.8 | 29.4 | 115 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 63.2 | 57.7 | 169 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 55.7 | 70.8 | 225 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 51% | 48% |  |  | 1% |
| 3 | 35% | 36% | 27% |  | 3% |
| 4 | 23% | 27% | 30% | 18% | 1% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 成都 – 西安 | 2 | ivory | tunnel | 0% | 0% | 66% |
| 格尔木 – 兰州 | 3 | violet | normal | 2% | 2% | 79% |
| 成都 – 拉萨 | 5 | crimson | tunnel | 7% | 29% | 47% |
| 武汉 – 长沙 | 1 | emerald | normal | 0% | 0% | 84% |
| 郑州 – 南京 | 2 | rose | normal | 0% | 1% | 84% |
| 昆明 – 拉萨 | 5 | cobalt | tunnel | 6% | 38% | 44% |
| 成都 – 重庆 | 1 | cobalt | normal | 0% | 1% | 90% |
| 兰州 – 西安 | 2 | amber | normal | 0% | 0% | 94% |
| 南京 – 上海 | 1 | cobalt | normal | 0% | 0% | 99% |
| 乌鲁木齐 – 喀什 | 5 | amber | normal | 28% | 32% | 47% |
| 武汉 – 重庆 | 3 | ivory | tunnel | 16% | 31% | 68% |
| 香港 – 海口 | 2 | violet | ferry | 23% | 44% | 68% |
| 重庆 – 贵阳 | 2 | emerald | tunnel | 14% | 60% | 67% |
| 台北 – 香港 | 3 | gray | ferry | 28% | 56% | 59% |
| 成都 – 昆明 | 3 | emerald | tunnel | 16% | 56% | 80% |
| 贵阳 – 昆明 | 2 | crimson | tunnel | 27% | 58% | 67% |
| 南宁 – 昆明 | 3 | obsidian | tunnel | 14% | 66% | 78% |
| 敦煌 – 呼和浩特 | 6 | rose | normal | 53% | 56% | 56% |
| 北京 – 太原 | 2 | crimson | normal | 34% | 55% | 82% |
| 喀什 – 格尔木 | 6 | gray | normal | 40% | 56% | 77% |
| 福州 – 台北 | 1 | rose | ferry | 35% | 57% | 87% |
| 郑州 – 太原 | 1 | amber | normal | 33% | 63% | 86% |
| 郑州 – 重庆 | 3 | obsidian | tunnel | 26% | 70% | 87% |
| 台北 – 上海 | 3 | amber | ferry | 48% | 53% | 89% |
| 沈阳 – 济南 | 3 | gray | ferry | 45% | 67% | 79% |
| 哈尔滨 – 呼和浩特 | 6 | gray | normal | 47% | 70% | 79% |
| 沈阳 – 北京 | 2 | violet | normal | 43% | 70% | 83% |
| 成都 – 西安 | 2 | violet | tunnel | 37% | 76% | 93% |
| 济南 – 南京 | 2 | obsidian | normal | 50% | 74% | 89% |
| 南宁 – 广州 | 2 | ivory | normal | 32% | 87% | 95% |
| 格尔木 – 拉萨 | 3 | amber | tunnel | 48% | 79% | 88% |
| 敦煌 – 格尔木 | 2 | ivory | normal | 53% | 77% | 89% |
| 上海 – 福州 | 2 | crimson | normal | 52% | 72% | 95% |
| 长沙 – 贵阳 | 2 | violet | normal | 55% | 81% | 91% |
| 北京 – 济南 | 2 | amber | normal | 65% | 79% | 88% |
| 哈尔滨 – 沈阳 | 2 | obsidian | normal | 55% | 85% | 94% |
| 成都 – 重庆 | 1 | amber | normal | 47% | 91% | 99% |
| 敦煌 – 兰州 | 4 | obsidian | normal | 73% | 77% | 88% |
| 呼和浩特 – 兰州 | 4 | emerald | normal | 71% | 78% | 90% |
| 广州 – 香港 | 1 | gray | normal | 58% | 91% | 97% |
| 福州 – 广州 | 3 | violet | normal | 71% | 83% | 94% |
| 乌鲁木齐 – 敦煌 | 3 | crimson | normal | 73% | 84% | 94% |
| 北京 – 郑州 | 3 | cobalt | normal | 72% | 86% | 95% |
| 格尔木 – 兰州 | 3 | crimson | normal | 72% | 88% | 97% |
| 广州 – 海口 | 2 | rose | ferry | 73% | 90% | 96% |
| 郑州 – 南京 | 2 | ivory | normal | 77% | 83% | 99% |
| 郑州 – 济南 | 1 | crimson | normal | 74% | 89% | 96% |
| 北京 – 呼和浩特 | 2 | ivory | normal | 88% | 97% | 100% |
| 长沙 – 广州 | 2 | cobalt | normal | 94% | 99% | 99% |
| 郑州 – 西安 | 2 | emerald | normal | 95% | 98% | 100% |
| 郑州 – 武汉 | 2 | violet | normal | 96% | 98% | 100% |
| 兰州 – 西安 | 2 | cobalt | normal | 94% | 99% | 100% |
| 南京 – 上海 | 1 | emerald | normal | 94% | 100% | 100% |
| 武汉 – 长沙 | 1 | gray | normal | 96% | 100% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 拉萨 – 香港 | 11 | regular | 51% of 39 | 32% of 65 | 22% of 99 |
| 哈尔滨 – 台北 | 11 | regular | 59% of 61 | 38% of 89 | 39% of 127 |
| 乌鲁木齐 – 海口 | 18 | long | 76% of 80 | 44% of 110 | 26% of 155 |
| 上海 – 拉萨 | 12 | regular | 63% of 68 | 42% of 113 | 37% of 175 |
| 武汉 – 拉萨 | 9 | regular | 77% of 13 | 50% of 44 | 37% of 79 |
| 呼和浩特 – 昆明 | 11 | regular | 63% of 59 | 43% of 91 | 42% of 142 |
| 敦煌 – 广州 | 13 | regular | 73% of 88 | 44% of 116 | 37% of 177 |
| 敦煌 – 昆明 | 10 | regular | 59% of 27 | 51% of 55 | 49% of 96 |
| 沈阳 – 昆明 | 11 | regular | 68% of 56 | 48% of 99 | 51% of 148 |
| 南京 – 乌鲁木齐 | 13 | regular | 75% of 81 | 55% of 110 | 42% of 175 |
| 济南 – 拉萨 | 10 | regular | 73% of 44 | 45% of 77 | 52% of 111 |
| 沈阳 – 台北 | 9 | regular | 61% of 31 | 57% of 63 | 49% of 95 |
| 哈尔滨 – 兰州 | 10 | regular | 78% of 41 | 54% of 68 | 45% of 110 |
| 上海 – 海口 | 7 | regular | 71% of 14 | 48% of 44 | 56% of 39 |
| 沈阳 – 海口 | 11 | regular | 71% of 65 | 58% of 106 | 47% of 138 |
| 乌鲁木齐 – 台北 | 17 | long | 82% of 45 | 48% of 71 | 50% of 92 |
| 昆明 – 台北 | 9 | regular | 67% of 15 | 53% of 38 | 56% of 59 |
| 北京 – 南宁 | 10 | regular | 73% of 60 | 58% of 95 | 47% of 113 |
| 兰州 – 台北 | 10 | regular | 67% of 58 | 56% of 71 | 55% of 117 |
| 北京 – 拉萨 | 12 | regular | 77% of 79 | 59% of 102 | 49% of 158 |
| 成都 – 台北 | 10 | regular | 69% of 42 | 54% of 71 | 59% of 129 |
| 喀什 – 西安 | 11 | regular | 81% of 48 | 68% of 63 | 50% of 138 |
| 喀什 – 台北 | 19 | long | 84% of 50 | 54% of 74 | 56% of 102 |
| 兰州 – 昆明 | 7 | regular | 56% of 9 | 55% of 38 | 67% of 52 |
| 贵阳 – 台北 | 8 | regular | 70% of 27 | 62% of 39 | 58% of 57 |
| 上海 – 南宁 | 7 | regular | 73% of 11 | 67% of 24 | 55% of 31 |
| 郑州 – 乌鲁木齐 | 11 | regular | 86% of 59 | 72% of 82 | 49% of 154 |
| 兰州 – 喀什 | 9 | regular | 82% of 39 | 55% of 73 | 61% of 95 |
| 哈尔滨 – 上海 | 8 | regular | 67% of 21 | 59% of 32 | 64% of 44 |
| 西安 – 海口 | 9 | regular | 86% of 49 | 53% of 72 | 59% of 96 |
| 哈尔滨 – 海口 | 13 | long | 89% of 56 | 63% of 90 | 51% of 110 |
| 成都 – 海口 | 9 | regular | 82% of 33 | 66% of 59 | 56% of 77 |
| 格尔木 – 贵阳 | 10 | regular | 82% of 56 | 62% of 82 | 59% of 137 |
| 成都 – 香港 | 8 | regular | 80% of 20 | 65% of 37 | 61% of 67 |
| 沈阳 – 广州 | 9 | regular | 80% of 55 | 67% of 85 | 60% of 120 |
| 郑州 – 拉萨 | 9 | regular | 76% of 34 | 67% of 88 | 63% of 109 |
| 长沙 – 格尔木 | 10 | regular | 80% of 51 | 67% of 75 | 61% of 129 |
| 太原 – 昆明 | 8 | regular | 79% of 28 | 62% of 63 | 67% of 69 |
| 重庆 – 海口 | 8 | regular | 89% of 19 | 60% of 35 | 64% of 55 |
| 呼和浩特 – 广州 | 10 | regular | 92% of 59 | 67% of 94 | 55% of 109 |
| 北京 – 海口 | 10 | regular | 84% of 67 | 74% of 94 | 55% of 130 |
| 武汉 – 格尔木 | 9 | regular | 85% of 27 | 65% of 77 | 66% of 90 |
| 福州 – 兰州 | 9 | regular | 88% of 52 | 63% of 78 | 62% of 108 |
| 西安 – 台北 | 8 | regular | 82% of 34 | 63% of 46 | 65% of 78 |
| 长沙 – 兰州 | 7 | regular | 79% of 38 | 65% of 51 | 66% of 79 |
| 福州 – 重庆 | 8 | regular | 80% of 20 | 68% of 38 | 65% of 60 |
| 北京 – 台北 | 8 | regular | 69% of 32 | 74% of 43 | 66% of 76 |
| 西安 – 乌鲁木齐 | 9 | regular | 79% of 28 | 70% of 47 | 66% of 91 |
| 太原 – 海口 | 8 | regular | 89% of 36 | 72% of 53 | 60% of 68 |
| 哈尔滨 – 武汉 | 8 | regular | 91% of 22 | 75% of 52 | 61% of 61 |
| 南京 – 海口 | 8 | regular | 83% of 30 | 66% of 35 | 70% of 54 |
| 南京 – 格尔木 | 9 | regular | 89% of 61 | 68% of 87 | 68% of 127 |
| 济南 – 海口 | 8 | regular | 93% of 41 | 74% of 61 | 67% of 79 |
| 哈尔滨 – 拉萨 | 15 | long | 83% of 18 | 84% of 31 | 66% of 44 |
| 福州 – 敦煌 | 13 | long | 89% of 44 | 74% of 74 | 72% of 103 |
| 上海 – 成都 | 7 | regular | 90% of 21 | 64% of 44 | 83% of 58 |
| 上海 – 兰州 | 7 | regular | 92% of 38 | 71% of 56 | 75% of 77 |
| 哈尔滨 – 喀什 | 19 | long | 91% of 11 | 81% of 16 | 79% of 24 |
| 太原 – 台北 | 7 | regular | 95% of 21 | 85% of 40 | 80% of 61 |
| 北京 – 广州 | 8 | regular | 95% of 42 | 84% of 77 | 80% of 91 |
| 沈阳 – 拉萨 | 13 | long | 100% of 14 | 84% of 25 | 85% of 33 |
