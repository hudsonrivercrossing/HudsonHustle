# Balance simulation — 中国 · 万里山河 (china)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 30 stations, 55 routes, 61 tickets, 33 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 78.6 | 33.6 | 115 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 61.9 | 57.8 | 170 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 52.8 | 73.5 | 227 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 58% | 41% |  |  | 1% |
| 3 | 37% | 32% | 30% |  | 1% |
| 4 | 26% | 27% | 22% | 25% | 0% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 成都 – 拉萨 | 5 | crimson | tunnel | 8% | 24% | 42% |
| 香港 – 澳门 | 1 | gray | ferry | 4% | 20% | 53% |
| 西宁 – 兰州 | 1 | violet | normal | 0% | 0% | 82% |
| 成都 – 西安 | 2 | ivory | tunnel | 0% | 0% | 90% |
| 昆明 – 拉萨 | 5 | cobalt | tunnel | 5% | 38% | 48% |
| 武汉 – 长沙 | 1 | emerald | normal | 0% | 0% | 93% |
| 南京 – 上海 | 1 | cobalt | normal | 0% | 0% | 94% |
| 成都 – 重庆 | 1 | cobalt | normal | 0% | 0% | 95% |
| 兰州 – 西安 | 2 | amber | normal | 0% | 0% | 96% |
| 乌鲁木齐 – 喀什 | 5 | amber | normal | 26% | 32% | 46% |
| 敦煌 – 呼和浩特 | 6 | rose | normal | 36% | 41% | 51% |
| 成都 – 昆明 | 3 | emerald | tunnel | 10% | 45% | 79% |
| 沈阳 – 济南 | 3 | gray | ferry | 28% | 47% | 64% |
| 香港 – 海口 | 2 | violet | ferry | 20% | 45% | 78% |
| 南宁 – 昆明 | 3 | obsidian | tunnel | 11% | 61% | 72% |
| 贵阳 – 广州 | 3 | obsidian | tunnel | 19% | 54% | 86% |
| 福州 – 台北 | 2 | rose | ferry | 28% | 51% | 80% |
| 喀什 – 格尔木 | 6 | gray | normal | 38% | 51% | 71% |
| 广州 – 澳门 | 1 | gray | normal | 19% | 54% | 89% |
| 贵阳 – 昆明 | 2 | crimson | tunnel | 32% | 61% | 77% |
| 武汉 – 重庆 | 3 | ivory | tunnel | 28% | 58% | 87% |
| 台北 – 香港 | 3 | gray | ferry | 34% | 66% | 77% |
| 台北 – 上海 | 3 | amber | ferry | 47% | 55% | 77% |
| 南宁 – 广州 | 2 | ivory | normal | 17% | 77% | 92% |
| 重庆 – 贵阳 | 2 | emerald | tunnel | 30% | 69% | 87% |
| 格尔木 – 拉萨 | 3 | amber | tunnel | 30% | 74% | 86% |
| 哈尔滨 – 呼和浩特 | 6 | gray | normal | 50% | 70% | 80% |
| 呼和浩特 – 兰州 | 4 | emerald | normal | 57% | 70% | 85% |
| 敦煌 – 兰州 | 4 | obsidian | normal | 59% | 71% | 87% |
| 敦煌 – 格尔木 | 2 | ivory | normal | 49% | 79% | 94% |
| 上海 – 福州 | 2 | crimson | normal | 53% | 75% | 96% |
| 太原 – 西安 | 2 | rose | normal | 52% | 81% | 96% |
| 乌鲁木齐 – 敦煌 | 3 | crimson | normal | 68% | 75% | 90% |
| 成都 – 西安 | 2 | violet | tunnel | 47% | 91% | 99% |
| 哈尔滨 – 沈阳 | 2 | obsidian | normal | 63% | 84% | 90% |
| 长沙 – 贵阳 | 2 | violet | normal | 60% | 84% | 96% |
| 沈阳 – 北京 | 2 | violet | normal | 67% | 83% | 95% |
| 成都 – 重庆 | 1 | amber | normal | 55% | 92% | 100% |
| 南京 – 武汉 | 2 | rose | normal | 67% | 82% | 98% |
| 福州 – 广州 | 3 | violet | normal | 69% | 88% | 91% |
| 广州 – 香港 | 1 | gray | normal | 63% | 88% | 99% |
| 广州 – 海口 | 2 | rose | ferry | 72% | 89% | 97% |
| 格尔木 – 西宁 | 2 | emerald | normal | 71% | 89% | 98% |
| 北京 – 郑州 | 3 | cobalt | normal | 77% | 89% | 93% |
| 北京 – 太原 | 2 | crimson | normal | 74% | 91% | 96% |
| 郑州 – 西安 | 2 | emerald | normal | 80% | 85% | 98% |
| 北京 – 济南 | 2 | amber | normal | 85% | 90% | 98% |
| 西宁 – 兰州 | 1 | gray | normal | 78% | 96% | 100% |
| 济南 – 南京 | 2 | obsidian | normal | 87% | 94% | 100% |
| 北京 – 呼和浩特 | 2 | ivory | normal | 88% | 96% | 100% |
| 兰州 – 西安 | 2 | cobalt | normal | 91% | 96% | 100% |
| 南京 – 上海 | 1 | emerald | normal | 91% | 99% | 100% |
| 长沙 – 广州 | 2 | cobalt | normal | 94% | 98% | 99% |
| 郑州 – 武汉 | 2 | violet | normal | 94% | 99% | 100% |
| 武汉 – 长沙 | 1 | gray | normal | 97% | 99% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 哈尔滨 – 台北 | 11 | regular | 48% of 58 | 49% of 80 | 25% of 118 |
| 喀什 – 台北 | 21 | long | 65% of 55 | 44% of 82 | 34% of 110 |
| 敦煌 – 昆明 | 10 | regular | 79% of 24 | 34% of 61 | 42% of 98 |
| 拉萨 – 广州 | 10 | regular | 56% of 32 | 52% of 91 | 42% of 118 |
| 昆明 – 台北 | 9 | regular | 52% of 31 | 49% of 61 | 45% of 95 |
| 呼和浩特 – 昆明 | 11 | regular | 64% of 50 | 51% of 88 | 42% of 159 |
| 沈阳 – 海口 | 12 | regular | 72% of 72 | 57% of 96 | 31% of 144 |
| 郑州 – 乌鲁木齐 | 11 | regular | 76% of 51 | 49% of 84 | 40% of 113 |
| 兰州 – 台北 | 12 | regular | 58% of 73 | 60% of 102 | 43% of 177 |
| 乌鲁木齐 – 海口 | 18 | long | 76% of 75 | 52% of 102 | 38% of 144 |
| 哈尔滨 – 海口 | 14 | long | 87% of 54 | 48% of 90 | 39% of 114 |
| 喀什 – 西安 | 11 | regular | 68% of 47 | 53% of 75 | 46% of 157 |
| 长沙 – 格尔木 | 10 | regular | 84% of 62 | 47% of 91 | 41% of 137 |
| 南京 – 格尔木 | 11 | regular | 72% of 82 | 55% of 103 | 38% of 130 |
| 济南 – 海口 | 9 | regular | 74% of 42 | 58% of 77 | 39% of 92 |
| 北京 – 拉萨 | 11 | regular | 65% of 57 | 51% of 99 | 51% of 133 |
| 上海 – 西宁 | 10 | regular | 67% of 49 | 45% of 66 | 55% of 126 |
| 西宁 – 昆明 | 8 | regular | 42% of 12 | 50% of 38 | 60% of 63 |
| 敦煌 – 广州 | 13 | regular | 74% of 85 | 53% of 125 | 47% of 175 |
| 乌鲁木齐 – 台北 | 19 | long | 79% of 24 | 51% of 43 | 48% of 58 |
| 武汉 – 拉萨 | 9 | regular | 80% of 15 | 63% of 43 | 46% of 71 |
| 福州 – 兰州 | 11 | regular | 67% of 75 | 60% of 106 | 49% of 160 |
| 北京 – 海口 | 10 | regular | 60% of 75 | 59% of 103 | 52% of 127 |
| 哈尔滨 – 兰州 | 10 | regular | 85% of 33 | 54% of 68 | 52% of 122 |
| 格尔木 – 贵阳 | 10 | regular | 80% of 61 | 53% of 104 | 53% of 146 |
| 沈阳 – 台北 | 9 | regular | 69% of 35 | 55% of 56 | 57% of 80 |
| 成都 – 澳门 | 7 | regular | 72% of 18 | 64% of 53 | 54% of 82 |
| 哈尔滨 – 上海 | 8 | regular | 83% of 24 | 47% of 34 | 57% of 44 |
| 南京 – 昆明 | 7 | regular | 83% of 18 | 57% of 54 | 56% of 70 |
| 西安 – 乌鲁木齐 | 9 | regular | 88% of 24 | 60% of 48 | 52% of 83 |
| 郑州 – 台北 | 8 | regular | 80% of 41 | 66% of 68 | 46% of 85 |
| 成都 – 台北 | 10 | regular | 74% of 42 | 59% of 86 | 57% of 131 |
| 郑州 – 昆明 | 7 | regular | 72% of 25 | 67% of 48 | 55% of 66 |
| 太原 – 台北 | 10 | regular | 84% of 51 | 66% of 68 | 47% of 92 |
| 北京 – 昆明 | 9 | regular | 79% of 47 | 70% of 81 | 52% of 122 |
| 济南 – 广州 | 7 | regular | 82% of 28 | 60% of 47 | 59% of 66 |
| 福州 – 重庆 | 8 | regular | 78% of 23 | 66% of 50 | 61% of 80 |
| 济南 – 成都 | 8 | regular | 80% of 20 | 70% of 27 | 59% of 58 |
| 西安 – 台北 | 10 | regular | 76% of 71 | 60% of 103 | 65% of 140 |
| 上海 – 海口 | 7 | regular | 88% of 16 | 61% of 44 | 64% of 56 |
| 成都 – 海口 | 8 | regular | 80% of 30 | 55% of 62 | 71% of 79 |
| 贵阳 – 台北 | 7 | regular | 84% of 25 | 65% of 54 | 62% of 69 |
| 福州 – 敦煌 | 15 | long | 87% of 23 | 68% of 38 | 60% of 52 |
| 沈阳 – 广州 | 10 | regular | 79% of 61 | 66% of 101 | 65% of 123 |
| 哈尔滨 – 武汉 | 9 | regular | 95% of 44 | 73% of 84 | 53% of 98 |
| 太原 – 贵阳 | 7 | regular | 77% of 30 | 65% of 49 | 68% of 68 |
| 郑州 – 澳门 | 6 | regular | 81% of 31 | 67% of 49 | 64% of 64 |
| 武汉 – 格尔木 | 9 | regular | 79% of 47 | 70% of 74 | 63% of 100 |
| 呼和浩特 – 武汉 | 7 | regular | 77% of 26 | 70% of 54 | 66% of 68 |
| 上海 – 成都 | 7 | regular | 89% of 19 | 76% of 38 | 61% of 66 |
| 南京 – 海口 | 7 | regular | 87% of 30 | 75% of 56 | 59% of 74 |
| 兰州 – 喀什 | 9 | regular | 83% of 36 | 70% of 71 | 65% of 101 |
| 北京 – 广州 | 8 | regular | 93% of 41 | 72% of 72 | 61% of 96 |
| 北京 – 台北 | 8 | regular | 85% of 33 | 66% of 74 | 71% of 94 |
| 长沙 – 兰州 | 7 | regular | 85% of 40 | 70% of 56 | 70% of 82 |
| 重庆 – 海口 | 7 | regular | 75% of 16 | 72% of 39 | 74% of 61 |
| 西安 – 海口 | 9 | regular | 89% of 57 | 67% of 91 | 72% of 124 |
| 太原 – 上海 | 7 | regular | 96% of 24 | 77% of 31 | 68% of 44 |
| 沈阳 – 拉萨 | 13 | long | 88% of 24 | 85% of 40 | 70% of 50 |
| 哈尔滨 – 喀什 | 19 | long | 85% of 20 | 79% of 28 | 79% of 38 |
| 哈尔滨 – 拉萨 | 15 | long | 91% of 23 | 74% of 31 | 82% of 39 |
