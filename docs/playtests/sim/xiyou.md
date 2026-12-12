# Balance simulation — 西游记 · 十万八千里 (xiyou)

Generated 2026-12-12 by `scripts/sim/balance-sim.mjs`. Every seat is the same deterministic bot.
Read this as how the map behaves under that one policy. It finds dead routes and unreachable tickets; it does not predict human play.

Map: 28 stations, 46 routes, 44 tickets, 36 trains per player.

## Games

| Players | Seeds | Finished | Stuck | Crashed | Mean score | Mean spread (first − last) | Mean actions | Stations built per player |
|---|---|---|---|---|---|---|---|---|
| 2 | 300 | 300 | 0 | 0 | 76.5 | 36.1 | 119 | 0.00 |
| 3 | 300 | 300 | 0 | 0 | 70.2 | 54.2 | 174 | 0.00 |
| 4 | 300 | 300 | 0 | 0 | 61.5 | 64.3 | 227 | 0.01 |

## Seat order

Share of outright wins by seat. An even table would give each seat the same share.

| Players | Seat 1 | Seat 2 | Seat 3 | Seat 4 | Ties |
|---|---|---|---|---|---|
| 2 | 56% | 44% |  |  | 0% |
| 3 | 37% | 32% | 30% |  | 1% |
| 4 | 30% | 24% | 22% | 23% | 1% |

## Routes

How often each route ends the game claimed. Sorted by the average across player counts, least used first.

| Route | Length | Color | Type | 2p | 3p | 4p |
|---|---|---|---|---|---|---|
| 狮驼岭 – 比丘国 | 3 | emerald | tunnel | 7% | 24% | 58% |
| 花果山 – 地府 | 4 | obsidian | tunnel | 11% | 35% | 65% |
| 长安 – 地府 | 3 | violet | tunnel | 14% | 32% | 68% |
| 高老庄 – 流沙河 | 3 | cobalt | tunnel | 10% | 38% | 72% |
| 长安 – 五行山 | 3 | crimson | tunnel | 12% | 38% | 76% |
| 宝象国 – 平顶山 | 2 | ivory | tunnel | 15% | 38% | 75% |
| 通天河 – 女儿国 | 3 | ivory | tunnel | 21% | 40% | 71% |
| 乌鸡国 – 火云洞 | 3 | crimson | tunnel | 23% | 46% | 74% |
| 花果山 – 天宫 | 6 | crimson | ferry | 24% | 53% | 69% |
| 比丘国 – 无底洞 | 2 | rose | tunnel | 27% | 47% | 79% |
| 白虎岭 – 宝象国 | 3 | obsidian | tunnel | 31% | 49% | 80% |
| 普陀山 – 流沙河 | 5 | emerald | ferry | 32% | 56% | 73% |
| 天宫 – 平顶山 | 4 | cobalt | ferry | 29% | 57% | 84% |
| 天宫 – 女儿国 | 5 | amber | ferry | 28% | 62% | 84% |
| 狮驼岭 – 灵山 | 4 | violet | ferry | 42% | 61% | 79% |
| 流沙河 – 五庄观 | 2 | violet | normal | 35% | 57% | 92% |
| 天宫 – 无底洞 | 6 | obsidian | ferry | 37% | 65% | 86% |
| 三星洞 – 灵山 | 4 | emerald | normal | 49% | 60% | 80% |
| 平顶山 – 乌鸡国 | 2 | emerald | normal | 36% | 68% | 97% |
| 火云洞 – 车迟国 | 2 | obsidian | tunnel | 55% | 67% | 82% |
| 普陀山 – 朱紫国 | 5 | cobalt | ferry | 53% | 72% | 85% |
| 普陀山 – 五庄观 | 4 | ivory | ferry | 51% | 75% | 89% |
| 蓬莱 – 天宫 | 5 | violet | ferry | 59% | 72% | 84% |
| 普陀山 – 火云洞 | 4 | rose | ferry | 49% | 76% | 91% |
| 天宫 – 五行山 | 5 | rose | ferry | 53% | 76% | 92% |
| 东海龙宫 – 普陀山 | 6 | gray | ferry | 49% | 78% | 95% |
| 女儿国 – 火焰山 | 2 | crimson | tunnel | 50% | 80% | 93% |
| 三星洞 – 无底洞 | 3 | ivory | normal | 59% | 75% | 91% |
| 无底洞 – 天竺国 | 2 | amber | normal | 53% | 77% | 96% |
| 平顶山 – 女儿国 | 2 | gray | normal | 49% | 83% | 98% |
| 五行山 – 高老庄 | 2 | amber | normal | 62% | 76% | 97% |
| 朱紫国 – 狮驼岭 | 2 | gray | tunnel | 61% | 80% | 95% |
| 五庄观 – 火云洞 | 2 | gray | normal | 61% | 82% | 97% |
| 祭赛国 – 朱紫国 | 2 | amber | normal | 65% | 83% | 95% |
| 火焰山 – 祭赛国 | 2 | cobalt | normal | 64% | 83% | 97% |
| 祭赛国 – 比丘国 | 2 | gray | normal | 65% | 88% | 99% |
| 比丘国 – 天竺国 | 2 | obsidian | normal | 75% | 85% | 95% |
| 五庄观 – 白虎岭 | 2 | rose | normal | 72% | 87% | 98% |
| 天竺国 – 灵山 | 3 | crimson | normal | 79% | 81% | 98% |
| 花果山 – 东海龙宫 | 2 | cobalt | normal | 69% | 91% | 99% |
| 车迟国 – 通天河 | 2 | violet | normal | 76% | 86% | 97% |
| 蓬莱 – 花果山 | 3 | amber | normal | 75% | 88% | 97% |
| 长安 – 高老庄 | 2 | emerald | normal | 88% | 94% | 100% |
| 高老庄 – 白虎岭 | 2 | gray | normal | 88% | 97% | 99% |
| 车迟国 – 朱紫国 | 2 | gray | normal | 89% | 95% | 100% |
| 花果山 – 长安 | 3 | ivory | normal | 94% | 96% | 100% |

## Tickets

Of the times a ticket was held at the end of a game, how often it was completed. Hardest first.

| Ticket | Points | Kind | 2p done / held | 3p done / held | 4p done / held |
|---|---|---|---|---|---|
| 花果山 – 火焰山 | 13 | regular | 41% of 73 | 43% of 109 | 29% of 154 |
| 地府 – 灵山 | 21 | long | 22% of 23 | 44% of 39 | 40% of 62 |
| 蓬莱 – 比丘国 | 13 | regular | 38% of 82 | 42% of 118 | 35% of 175 |
| 花果山 – 灵山 | 17 | long | 29% of 21 | 43% of 40 | 47% of 62 |
| 五行山 – 火焰山 | 12 | regular | 58% of 57 | 44% of 89 | 36% of 108 |
| 五行山 – 天竺国 | 13 | regular | 50% of 92 | 44% of 119 | 41% of 179 |
| 长安 – 狮驼岭 | 14 | regular | 69% of 83 | 42% of 121 | 33% of 163 |
| 车迟国 – 东海龙宫 | 12 | regular | 51% of 77 | 49% of 107 | 42% of 159 |
| 长安 – 灵山 | 18 | long | 53% of 30 | 55% of 44 | 38% of 66 |
| 长安 – 通天河 | 12 | regular | 70% of 66 | 54% of 107 | 35% of 156 |
| 五庄观 – 蓬莱 | 12 | regular | 57% of 67 | 53% of 112 | 43% of 157 |
| 流沙河 – 狮驼岭 | 10 | regular | 57% of 49 | 57% of 67 | 40% of 88 |
| 三星洞 – 长安 | 17 | long | 74% of 19 | 54% of 41 | 40% of 57 |
| 天宫 – 地府 | 10 | regular | 57% of 69 | 52% of 122 | 53% of 165 |
| 普陀山 – 灵山 | 11 | regular | 66% of 68 | 56% of 96 | 47% of 129 |
| 三星洞 – 花果山 | 15 | long | 48% of 46 | 57% of 69 | 62% of 73 |
| 乌鸡国 – 天宫 | 6 | regular | 55% of 51 | 55% of 62 | 60% of 86 |
| 通天河 – 灵山 | 10 | regular | 81% of 54 | 55% of 84 | 48% of 102 |
| 女儿国 – 普陀山 | 11 | regular | 68% of 72 | 58% of 130 | 53% of 155 |
| 乌鸡国 – 狮驼岭 | 9 | regular | 92% of 37 | 53% of 60 | 44% of 72 |
| 通天河 – 无底洞 | 10 | regular | 72% of 60 | 59% of 81 | 51% of 112 |
| 宝象国 – 花果山 | 10 | regular | 73% of 75 | 60% of 111 | 51% of 155 |
| 高老庄 – 灵山 | 16 | long | 76% of 37 | 69% of 48 | 42% of 64 |
| 蓬莱 – 普陀山 | 11 | regular | 52% of 73 | 64% of 94 | 60% of 141 |
| 平顶山 – 普陀山 | 9 | regular | 69% of 36 | 58% of 91 | 57% of 120 |
| 天宫 – 东海龙宫 | 8 | regular | 66% of 47 | 61% of 83 | 56% of 108 |
| 火云洞 – 东海龙宫 | 10 | regular | 59% of 63 | 63% of 113 | 58% of 139 |
| 天竺国 – 天宫 | 8 | regular | 67% of 61 | 60% of 116 | 58% of 132 |
| 五行山 – 东海龙宫 | 8 | regular | 71% of 62 | 61% of 85 | 57% of 110 |
| 乌鸡国 – 祭赛国 | 8 | regular | 65% of 40 | 66% of 61 | 58% of 71 |
| 火焰山 – 天宫 | 7 | regular | 57% of 30 | 68% of 59 | 66% of 67 |
| 白虎岭 – 花果山 | 7 | regular | 74% of 38 | 67% of 66 | 62% of 99 |
| 火云洞 – 火焰山 | 8 | regular | 85% of 47 | 66% of 88 | 57% of 106 |
| 平顶山 – 朱紫国 | 8 | regular | 73% of 41 | 59% of 76 | 67% of 101 |
| 长安 – 普陀山 | 10 | regular | 75% of 65 | 71% of 112 | 57% of 148 |
| 通天河 – 普陀山 | 8 | regular | 73% of 48 | 74% of 87 | 57% of 99 |
| 火云洞 – 女儿国 | 7 | regular | 70% of 33 | 59% of 61 | 74% of 91 |
| 女儿国 – 天竺国 | 8 | regular | 74% of 35 | 70% of 61 | 64% of 80 |
| 灵山 – 流沙河 | 14 | long | 70% of 33 | 70% of 44 | 67% of 57 |
| 五行山 – 普陀山 | 10 | regular | 82% of 74 | 70% of 120 | 66% of 154 |
| 高老庄 – 普陀山 | 8 | regular | 78% of 76 | 69% of 118 | 68% of 141 |
| 宝象国 – 火云洞 | 7 | regular | 81% of 42 | 74% of 80 | 74% of 95 |
| 车迟国 – 比丘国 | 6 | regular | 90% of 52 | 78% of 82 | 65% of 100 |
| 流沙河 – 宝象国 | 7 | regular | 91% of 33 | 76% of 59 | 72% of 92 |
