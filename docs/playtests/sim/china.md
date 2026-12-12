# Balance simulation — 中国 · 万里山河 (china)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 54 routes, 61 tickets, 33 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 83.6 | 32.7 | 114 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 65.8 | 57.0 | 169 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 55.0 | 73.8 | 224 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 56% | 43% |  |  | 1% |
| 3 | 41% | 30% | 29% |  | 0% |
| 4 | 23% | 28% | 25% | 22% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 成都 – 西安 | 2 | ivory | tunnel | 0% | 0% | 57% |
| 成都 – 拉萨 | 5 | crimson | tunnel | 4% | 22% | 43% |
| 成都 – 重庆 | 1 | cobalt | tunnel | 0% | 0% | 73% |
| 昆明 – 拉萨 | 5 | cobalt | tunnel | 10% | 34% | 49% |
| 武汉 – 长沙 | 1 | emerald | normal | 0% | 0% | 94% |
| 兰州 – 西安 | 2 | amber | normal | 0% | 0% | 96% |
| 南京 – 上海 | 1 | cobalt | normal | 0% | 0% | 96% |
| 乌鲁木齐 – 喀什 | 5 | amber | normal | 28% | 29% | 47% |
| 武汉 – 重庆 | 3 | ivory | tunnel | 9% | 31% | 72% |
| 南宁 – 昆明 | 3 | obsidian | tunnel | 11% | 48% | 61% |
| 成都 – 昆明 | 3 | emerald | tunnel | 10% | 47% | 70% |
| 郑州 – 太原 | 1 | amber | tunnel | 21% | 40% | 68% |
| 香港 – 海口 | 2 | violet | ferry | 18% | 42% | 72% |
| 贵阳 – 广州 | 3 | obsidian | tunnel | 9% | 53% | 72% |
| 台北 – 香港 | 3 | gray | ferry | 27% | 55% | 57% |
| 重庆 – 贵阳 | 2 | emerald | tunnel | 13% | 70% | 75% |
| 郑州 – 重庆 | 3 | obsidian | tunnel | 17% | 63% | 79% |
| 贵阳 – 昆明 | 2 | crimson | tunnel | 31% | 60% | 72% |
| 敦煌 – 呼和浩特 | 6 | rose | normal | 53% | 57% | 58% |
| 喀什 – 格尔木 | 6 | gray | normal | 44% | 56% | 70% |
| 北京 – 太原 | 2 | crimson | normal | 33% | 59% | 80% |
| 福州 – 台北 | 1 | rose | ferry | 36% | 62% | 82% |
| 南京 – 武汉 | 2 | rose | normal | 30% | 61% | 92% |
| 成都 – 西安 | 2 | violet | tunnel | 30% | 62% | 91% |
| 成都 – 重庆 | 1 | amber | tunnel | 23% | 70% | 94% |
| 台北 – 上海 | 3 | amber | ferry | 46% | 59% | 84% |
| 沈阳 – 济南 | 3 | gray | ferry | 45% | 68% | 80% |
| 南宁 – 广州 | 2 | ivory | normal | 30% | 75% | 89% |
| 哈尔滨 – 呼和浩特 | 6 | gray | normal | 46% | 68% | 80% |
| 沈阳 – 北京 | 2 | violet | normal | 43% | 72% | 88% |
| 格尔木 – 拉萨 | 3 | amber | tunnel | 51% | 74% | 81% |
| 上海 – 福州 | 2 | crimson | normal | 54% | 73% | 91% |
| 济南 – 南京 | 2 | obsidian | normal | 48% | 75% | 98% |
| 敦煌 – 兰州 | 4 | obsidian | normal | 69% | 69% | 90% |
| 哈尔滨 – 沈阳 | 2 | obsidian | normal | 56% | 82% | 92% |
| 敦煌 – 格尔木 | 2 | ivory | normal | 57% | 79% | 94% |
| 长沙 – 贵阳 | 2 | violet | normal | 54% | 85% | 95% |
| 呼和浩特 – 兰州 | 4 | emerald | normal | 68% | 79% | 89% |
| 广州 – 香港 | 1 | gray | normal | 52% | 90% | 96% |
| 福州 – 广州 | 3 | violet | normal | 70% | 85% | 93% |
| 乌鲁木齐 – 敦煌 | 3 | crimson | normal | 74% | 82% | 94% |
| 北京 – 济南 | 2 | amber | normal | 73% | 84% | 95% |
| 北京 – 郑州 | 3 | cobalt | normal | 76% | 84% | 92% |
| 郑州 – 南京 | 2 | ivory | normal | 74% | 85% | 100% |
| 广州 – 海口 | 2 | rose | ferry | 72% | 91% | 95% |
| 格尔木 – 兰州 | 3 | crimson | normal | 75% | 90% | 96% |
| 郑州 – 济南 | 1 | crimson | normal | 72% | 91% | 99% |
| 北京 – 呼和浩特 | 2 | ivory | normal | 91% | 98% | 99% |
| 郑州 – 武汉 | 2 | violet | normal | 93% | 97% | 100% |
| 长沙 – 广州 | 2 | cobalt | normal | 93% | 99% | 99% |
| 南京 – 上海 | 1 | emerald | normal | 93% | 100% | 100% |
| 兰州 – 西安 | 2 | cobalt | normal | 95% | 98% | 100% |
| 郑州 – 西安 | 2 | emerald | normal | 96% | 98% | 100% |
| 武汉 – 长沙 | 1 | gray | normal | 95% | 100% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 拉萨 – 香港 | 11 | regular | 57% of 35 | 30% of 61 | 27% of 105 |
| 上海 – 拉萨 | 12 | regular | 72% of 68 | 42% of 102 | 34% of 155 |
| 乌鲁木齐 – 海口 | 18 | long | 74% of 81 | 46% of 111 | 33% of 156 |
| 敦煌 – 昆明 | 10 | regular | 68% of 25 | 55% of 42 | 36% of 76 |
| 哈尔滨 – 台北 | 11 | regular | 67% of 60 | 54% of 83 | 36% of 104 |
| 济南 – 拉萨 | 10 | regular | 63% of 43 | 51% of 69 | 45% of 113 |
| 呼和浩特 – 昆明 | 11 | regular | 77% of 47 | 54% of 98 | 43% of 134 |
| 武汉 – 拉萨 | 9 | regular | 74% of 23 | 57% of 58 | 46% of 90 |
| 乌鲁木齐 – 台北 | 17 | long | 79% of 47 | 55% of 73 | 39% of 94 |
| 沈阳 – 台北 | 9 | regular | 54% of 35 | 54% of 50 | 53% of 74 |
| 喀什 – 西安 | 11 | regular | 74% of 38 | 49% of 57 | 49% of 118 |
| 喀什 – 台北 | 19 | long | 84% of 50 | 54% of 74 | 42% of 102 |
| 昆明 – 台北 | 9 | regular | 65% of 20 | 65% of 46 | 45% of 60 |
| 敦煌 – 广州 | 13 | regular | 78% of 88 | 51% of 118 | 48% of 176 |
| 沈阳 – 昆明 | 11 | regular | 75% of 55 | 56% of 99 | 53% of 127 |
| 南京 – 乌鲁木齐 | 13 | regular | 71% of 92 | 58% of 106 | 50% of 139 |
| 长沙 – 格尔木 | 10 | regular | 73% of 45 | 59% of 70 | 52% of 103 |
| 兰州 – 昆明 | 7 | regular | 55% of 11 | 60% of 25 | 60% of 52 |
| 郑州 – 乌鲁木齐 | 11 | regular | 78% of 64 | 58% of 74 | 50% of 119 |
| 上海 – 海口 | 7 | regular | 67% of 15 | 61% of 31 | 56% of 45 |
| 北京 – 拉萨 | 12 | regular | 69% of 71 | 65% of 91 | 52% of 153 |
| 成都 – 台北 | 10 | regular | 57% of 44 | 63% of 75 | 59% of 120 |
| 西安 – 乌鲁木齐 | 9 | regular | 74% of 27 | 59% of 39 | 57% of 80 |
| 沈阳 – 海口 | 11 | regular | 77% of 64 | 69% of 89 | 48% of 122 |
| 哈尔滨 – 兰州 | 10 | regular | 82% of 39 | 56% of 50 | 56% of 103 |
| 成都 – 香港 | 7 | regular | 79% of 14 | 52% of 33 | 63% of 49 |
| 兰州 – 台北 | 10 | regular | 73% of 52 | 60% of 77 | 58% of 105 |
| 北京 – 南宁 | 10 | regular | 78% of 63 | 73% of 88 | 49% of 129 |
| 上海 – 敦煌 | 11 | regular | 85% of 67 | 62% of 92 | 53% of 123 |
| 格尔木 – 贵阳 | 10 | regular | 72% of 57 | 67% of 83 | 57% of 117 |
| 哈尔滨 – 上海 | 8 | regular | 70% of 20 | 62% of 34 | 63% of 49 |
| 郑州 – 拉萨 | 9 | regular | 76% of 33 | 65% of 68 | 63% of 115 |
| 成都 – 海口 | 8 | regular | 100% of 11 | 63% of 38 | 60% of 55 |
| 哈尔滨 – 海口 | 13 | long | 93% of 56 | 68% of 91 | 50% of 112 |
| 长沙 – 兰州 | 7 | regular | 79% of 34 | 58% of 55 | 65% of 72 |
| 呼和浩特 – 广州 | 10 | regular | 84% of 58 | 72% of 93 | 54% of 129 |
| 福州 – 重庆 | 8 | regular | 77% of 22 | 61% of 36 | 67% of 66 |
| 上海 – 南宁 | 7 | regular | 90% of 10 | 59% of 22 | 66% of 38 |
| 南京 – 海口 | 7 | regular | 81% of 27 | 65% of 54 | 64% of 53 |
| 西安 – 海口 | 9 | regular | 85% of 48 | 72% of 71 | 58% of 100 |
| 北京 – 台北 | 8 | regular | 78% of 32 | 71% of 52 | 64% of 66 |
| 武汉 – 格尔木 | 9 | regular | 81% of 42 | 81% of 75 | 55% of 94 |
| 贵阳 – 台北 | 7 | regular | 68% of 19 | 68% of 40 | 73% of 40 |
| 北京 – 海口 | 10 | regular | 75% of 63 | 75% of 88 | 64% of 118 |
| 福州 – 兰州 | 9 | regular | 93% of 54 | 66% of 85 | 63% of 104 |
| 兰州 – 喀什 | 9 | regular | 78% of 36 | 74% of 57 | 67% of 90 |
| 济南 – 海口 | 8 | regular | 86% of 37 | 77% of 73 | 58% of 71 |
| 太原 – 海口 | 8 | regular | 91% of 35 | 77% of 56 | 57% of 68 |
| 哈尔滨 – 喀什 | 19 | long | 92% of 13 | 61% of 18 | 70% of 27 |
| 沈阳 – 广州 | 9 | regular | 84% of 58 | 75% of 80 | 65% of 115 |
| 福州 – 敦煌 | 13 | long | 95% of 43 | 71% of 73 | 66% of 102 |
| 太原 – 昆明 | 8 | regular | 81% of 32 | 72% of 53 | 73% of 66 |
| 南京 – 格尔木 | 9 | regular | 91% of 54 | 77% of 79 | 64% of 101 |
| 西安 – 台北 | 8 | regular | 90% of 29 | 76% of 46 | 69% of 64 |
| 上海 – 兰州 | 7 | regular | 94% of 34 | 66% of 53 | 75% of 80 |
| 哈尔滨 – 武汉 | 8 | regular | 85% of 27 | 79% of 57 | 71% of 62 |
| 太原 – 台北 | 7 | regular | 73% of 15 | 78% of 32 | 80% of 51 |
| 北京 – 广州 | 8 | regular | 95% of 40 | 82% of 74 | 73% of 95 |
| 重庆 – 海口 | 7 | regular | 93% of 15 | 72% of 29 | 83% of 53 |
| 哈尔滨 – 拉萨 | 15 | long | 83% of 18 | 83% of 29 | 85% of 39 |
| 沈阳 – 拉萨 | 13 | long | 100% of 14 | 91% of 23 | 87% of 31 |
