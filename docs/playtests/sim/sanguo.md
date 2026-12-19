# Balance simulation — 三国演义 · 三分天下 (sanguo)

Generated 2026-12-19 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 34 stations, 47 routes, 47 tickets, 26 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 50.7 | 32.1 | 93 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 35.6 | 54.8 | 136 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 22.6 | 68.9 | 171 | 0.00 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 54% | 45% |  |  | 1% |
| 3 | 40% | 37% | 22% |  | 1% |
| 4 | 26% | 27% | 23% | 21% | 2% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 剑阁 – 落凤坡 | 2 | amber | tunnel | 11% | 22% | 32% |
| 虎牢关 – 官渡 | 2 | ivory | tunnel | 8% | 19% | 47% |
| 街亭 – 长安 | 3 | crimson | normal | 14% | 20% | 44% |
| 泸水 – 银坑洞 | 3 | amber | ferry | 19% | 27% | 39% |
| 西凉 – 街亭 | 2 | amber | normal | 15% | 24% | 59% |
| 泸水 – 荆州城 | 5 | gray | ferry | 13% | 35% | 58% |
| 桃园 – 白狼山 | 2 | obsidian | tunnel | 26% | 43% | 56% |
| 柴桑 – 濡须口 | 3 | violet | normal | 27% | 35% | 70% |
| 柴桑 – 建业 | 3 | crimson | normal | 25% | 42% | 72% |
| 荆州城 – 麦城 | 2 | obsidian | tunnel | 31% | 52% | 61% |
| 西凉 – 长安 | 4 | ivory | normal | 37% | 45% | 62% |
| 赤壁 – 柴桑 | 2 | cobalt | ferry | 28% | 46% | 75% |
| 祁山 – 定军山 | 2 | violet | ferry | 37% | 50% | 64% |
| 长安 – 五丈原 | 2 | obsidian | tunnel | 43% | 53% | 56% |
| 街亭 – 祁山 | 2 | emerald | normal | 28% | 45% | 78% |
| 白门楼 – 建业 | 3 | amber | ferry | 26% | 48% | 82% |
| 新野 – 许昌 | 2 | cobalt | tunnel | 31% | 51% | 75% |
| 桃园 – 徐州 | 3 | rose | normal | 23% | 54% | 81% |
| 落凤坡 – 成都 | 2 | ivory | normal | 29% | 50% | 82% |
| 官渡 – 徐州 | 3 | obsidian | normal | 31% | 52% | 89% |
| 濡须口 – 建业 | 2 | obsidian | normal | 40% | 55% | 78% |
| 徐州 – 白门楼 | 2 | crimson | normal | 30% | 60% | 87% |
| 五丈原 – 定军山 | 2 | rose | ferry | 48% | 63% | 69% |
| 白门楼 – 逍遥津 | 3 | emerald | normal | 40% | 60% | 84% |
| 官渡 – 铜雀台 | 2 | amber | normal | 36% | 63% | 89% |
| 官渡 – 许昌 | 2 | violet | normal | 37% | 64% | 90% |
| 成都 – 泸水 | 2 | obsidian | normal | 36% | 71% | 97% |
| 赤壁 – 濡须口 | 3 | ivory | ferry | 51% | 71% | 86% |
| 洛阳 – 铜雀台 | 3 | emerald | normal | 55% | 75% | 84% |
| 荆州城 – 华容道 | 2 | emerald | normal | 49% | 76% | 90% |
| 华容道 – 赤壁 | 2 | amber | tunnel | 53% | 75% | 88% |
| 洛阳 – 虎牢关 | 2 | violet | normal | 57% | 75% | 89% |
| 虎牢关 – 许昌 | 2 | gray | normal | 51% | 76% | 97% |
| 隆中 – 长坂坡 | 2 | crimson | tunnel | 64% | 81% | 84% |
| 铜雀台 – 桃园 | 3 | cobalt | normal | 57% | 83% | 91% |
| 许昌 – 逍遥津 | 3 | crimson | normal | 63% | 82% | 88% |
| 白帝城 – 夷陵 | 2 | emerald | ferry | 67% | 80% | 89% |
| 成都 – 白帝城 | 2 | crimson | normal | 65% | 83% | 91% |
| 潼关 – 洛阳 | 2 | rose | tunnel | 75% | 83% | 89% |
| 夷陵 – 荆州城 | 2 | rose | normal | 72% | 88% | 92% |
| 逍遥津 – 濡须口 | 2 | rose | ferry | 69% | 88% | 96% |
| 新野 – 隆中 | 2 | ivory | normal | 71% | 88% | 94% |
| 定军山 – 剑阁 | 2 | cobalt | ferry | 68% | 90% | 95% |
| 洛阳 – 新野 | 2 | gray | normal | 71% | 89% | 98% |
| 剑阁 – 成都 | 2 | gray | normal | 70% | 92% | 100% |
| 长安 – 潼关 | 2 | cobalt | normal | 75% | 92% | 99% |
| 长坂坡 – 荆州城 | 2 | violet | normal | 79% | 97% | 99% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 白狼山 – 落凤坡 | 20 | long | 17% of 24 | 14% of 42 | 5% of 59 |
| 白狼山 – 银坑洞 | 24 | long | 21% of 19 | 21% of 28 | 3% of 38 |
| 潼关 – 华容道 | 12 | regular | 46% of 59 | 17% of 87 | 7% of 117 |
| 定军山 – 逍遥津 | 15 | regular | 49% of 55 | 17% of 109 | 15% of 183 |
| 长坂坡 – 定军山 | 12 | regular | 44% of 52 | 24% of 98 | 12% of 162 |
| 徐州 – 成都 | 19 | long | 45% of 31 | 32% of 50 | 14% of 72 |
| 落凤坡 – 隆中 | 12 | regular | 50% of 52 | 29% of 100 | 18% of 148 |
| 长安 – 白门楼 | 13 | regular | 54% of 61 | 35% of 109 | 13% of 160 |
| 白狼山 – 赤壁 | 15 | regular | 45% of 49 | 36% of 109 | 19% of 188 |
| 隆中 – 五丈原 | 10 | regular | 48% of 42 | 30% of 73 | 18% of 85 |
| 白帝城 – 建业 | 13 | regular | 65% of 37 | 26% of 102 | 25% of 159 |
| 桃园 – 成都 | 18 | long | 50% of 50 | 37% of 78 | 15% of 87 |
| 麦城 – 建业 | 11 | regular | 42% of 24 | 34% of 68 | 32% of 94 |
| 桃园 – 白帝城 | 18 | long | 59% of 54 | 42% of 78 | 15% of 96 |
| 银坑洞 – 五丈原 | 11 | regular | 57% of 46 | 39% of 84 | 29% of 120 |
| 街亭 – 白帝城 | 10 | regular | 63% of 49 | 38% of 88 | 33% of 125 |
| 夷陵 – 桃园 | 16 | long | 71% of 31 | 50% of 52 | 21% of 72 |
| 桃园 – 长坂坡 | 12 | regular | 75% of 53 | 46% of 111 | 28% of 170 |
| 西凉 – 许昌 | 12 | regular | 68% of 40 | 52% of 84 | 27% of 129 |
| 西凉 – 建业 | 19 | long | 51% of 53 | 48% of 71 | 33% of 99 |
| 铜雀台 – 赤壁 | 12 | regular | 64% of 66 | 48% of 120 | 37% of 167 |
| 隆中 – 成都 | 10 | regular | 58% of 43 | 53% of 76 | 38% of 103 |
| 剑阁 – 洛阳 | 10 | regular | 66% of 56 | 52% of 109 | 31% of 102 |
| 麦城 – 洛阳 | 10 | regular | 62% of 63 | 55% of 85 | 32% of 102 |
| 许昌 – 华容道 | 10 | regular | 67% of 45 | 49% of 80 | 38% of 94 |
| 隆中 – 柴桑 | 10 | regular | 67% of 33 | 56% of 63 | 35% of 85 |
| 新野 – 赤壁 | 10 | regular | 62% of 55 | 53% of 94 | 45% of 109 |
| 洛阳 – 建业 | 11 | regular | 76% of 59 | 56% of 126 | 41% of 153 |
| 银坑洞 – 白帝城 | 7 | regular | 64% of 25 | 53% of 58 | 52% of 75 |
| 官渡 – 赤壁 | 10 | regular | 60% of 60 | 60% of 107 | 48% of 132 |
| 泸水 – 祁山 | 8 | regular | 71% of 41 | 59% of 61 | 45% of 82 |
| 桃园 – 麦城 | 16 | long | 81% of 26 | 60% of 45 | 42% of 64 |
| 长坂坡 – 柴桑 | 8 | regular | 71% of 34 | 69% of 48 | 37% of 62 |
| 官渡 – 白狼山 | 7 | regular | 59% of 34 | 59% of 76 | 52% of 98 |
| 祁山 – 洛阳 | 9 | regular | 61% of 38 | 58% of 55 | 53% of 73 |
| 西凉 – 成都 | 10 | regular | 71% of 42 | 58% of 79 | 51% of 104 |
| 长坂坡 – 成都 | 8 | regular | 69% of 45 | 47% of 77 | 62% of 86 |
| 荆州城 – 建业 | 9 | regular | 59% of 39 | 55% of 66 | 60% of 95 |
| 麦城 – 成都 | 8 | regular | 70% of 43 | 57% of 96 | 58% of 106 |
| 徐州 – 新野 | 7 | regular | 85% of 34 | 54% of 72 | 55% of 105 |
| 桃园 – 虎牢关 | 7 | regular | 71% of 48 | 58% of 121 | 58% of 136 |
| 定军山 – 白帝城 | 6 | regular | 70% of 37 | 59% of 63 | 63% of 65 |
| 落凤坡 – 荆州城 | 8 | regular | 73% of 48 | 64% of 108 | 65% of 139 |
| 许昌 – 建业 | 7 | regular | 78% of 46 | 61% of 92 | 65% of 105 |
| 成都 – 长安 | 8 | regular | 76% of 45 | 69% of 83 | 62% of 105 |
| 西凉 – 潼关 | 6 | regular | 78% of 37 | 64% of 66 | 79% of 89 |
| 祁山 – 成都 | 6 | regular | 84% of 49 | 75% of 67 | 67% of 76 |
