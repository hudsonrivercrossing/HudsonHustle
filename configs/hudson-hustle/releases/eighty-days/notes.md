# Eighty Days · 1872（eighty-days v1）设计说明

## 一句话

凡尔纳《八十天环游地球》里的 1872 年世界，画成一幅长卷：伦敦在最左，纽约在最右，大西洋不画。福格本人的路线是主干，每个窄口都配一条当年真实存在的绕路。所有海上线路叫 **Mail Steamer**（`ferry`），其中 4 格以上的远洋航线要机车牌；小说里出意外的路段叫 **The Unforeseen**（`tunnel`）。规则完全沿用现有规则，只有每人车厢数是本图自己的设置。

## 怎么改这张图

- `map.json` 和 `tickets.json` 由 `scripts/config/eighty-days-map-source.mjs` 写出。站点、线路、车票都在那个文件的表里，改完运行 `node scripts/config/eighty-days-map-source.mjs`，再 `pnpm config:registry`。
- 车票分值等于两站之间最少要占的格数，脚本自动算；两站之间有直达线路的车票会被脚本拒绝，所以没有“一条线就能完成”的车票。
- 每个站点、每条线路、每张车票都带一句英文说明（`story` 字段）：点站点或线路时显示在建造面板里，指到或选中车票时显示在车票栏下方。站点和线路的说明在源表的 `stationStories` 和 `routeStories` 里，缺一条脚本会报错。这个字段是可选的，另外三张图没有填，界面不受影响。
- 说明里讲小说情节的句子已对照原文逐条核对，讲史实的句子已联网核对（都在 2026-12-12），来源和没找到来源的几条见下文。
- 底图由 `scripts/config/eighty-days-basemap.mjs` 画出，海岸线数据在 `scripts/config/eighty-days-coastlines.mjs`。挪了站点要重画底图。
- 改完跑 `pnpm --filter @hudson-hustle/game-data test`。

## 取舍

- **版面**：长卷，接缝在大西洋。圆环（北极俯视）方案画过草图，地理辨认度差，没有采用。
- **没有整圈的赌约票**：福格全程最短也要 40 格以上，每人只有 32 节车，做不出来。最长的票是 London → Calcutta（19 分），七张长票各是他行程的一大段。
- **比例不是均匀的**：欧洲、印度、美国画得大，海洋画得小，太平洋尤其窄（横滨到旧金山只有 122 个单位宽，航线向北拱成弧线来容纳 6 格）。站点之间东西、南北的先后顺序是对的，唯一的例外是上海画在香港正北偏东一点（现实里更靠东）。
- **利物浦和昆士敦不在图上**：大西洋不画，Henrietta 号烧船那一段只在底图右上角和左上角各写一行字。
- **好望角航线是小说里没有的**：直布罗陀、圣赫勒拿、开普敦、毛里求斯四站和巴达维亚，是为了让苏伊士和新加坡不成为唯一通道而加的。它们对应运河通航前的老路和茶叶快船走的巽他海峡。整条可以一起删，见下表。
- **Mail Steamer 的机车牌**：全部 27 条海上线路都显示为 Mail Steamer，但只有 4 格以上的 14 条要机车牌（4、5 格要 1 张，6 格要 2 张）。如果 27 条都要，110 张牌里只有 14 张机车牌，根本不够用。
- **The Unforeseen 只放在小说里真出了事的路段**，共 4 条：孟买—阿拉哈巴德（铁路中断，骑象）、香港—上海（Tankadere 号遇台风）、旧金山—盐湖城（野牛群拦车）、盐湖城—奥马哈（苏族袭击，风帆雪橇）。Mont Cenis 隧道在小说里没有出事，巴黎—布林迪西是普通线路。
- **双线 2 组**：伦敦—巴黎、苏伊士—亚丁。按现有规则只在 4 人局同时开放。
- **站名**：全部用 1872 年英文旅行者的叫法。Aspinwall 是巴拿马铁路大西洋端的科隆，当时美国人这样叫；Galle 是锡兰南端的 Point de Galle；Batavia 是雅加达。盐湖城在棋盘上缩写为 Salt Lake。

## 来源，以及哪些没有核对

已对照维基百科英文条目核对的（2026-12-11）：

- 小说的行程表（八段、每段天数与交通方式、合计 80 天）、船名（Mongolia、Rangoon、Carnatic、Tankadere、General Grant、China）、赌注 £20,000、Reform Club、1872 年 10 月 2 日出发、12 月 21 日晚 8 点 45 分为限、铁路在印度未完工而骑象到阿拉哈巴德、乘风帆雪橇到奥马哈：[Around the World in Eighty Days](https://en.wikipedia.org/wiki/Around_the_World_in_Eighty_Days)
- Mont Cenis（Fréjus）铁路隧道 1871 年 9 月通车：[Fréjus Rail Tunnel](https://en.wikipedia.org/wiki/Fr%C3%A9jus_Rail_Tunnel)
- 苏伊士运河 1869 年 11 月通航：[Suez Canal](https://en.wikipedia.org/wiki/Suez_Canal)
- 美国横贯铁路 1869 年 5 月贯通，东端在奥马哈 / Council Bluffs：[First transcontinental railroad](https://en.wikipedia.org/wiki/First_transcontinental_railroad)
- 印度孟买—加尔各答经 Jubbulpore 贯通（1870）、孟买线在 Raichur 与马德拉斯铁路接轨：[Great Indian Peninsula Railway](https://en.wikipedia.org/wiki/Great_Indian_Peninsula_Railway)
- 太平洋邮轮 1867 年开通旧金山—横滨—香港定期航线并延伸到上海：[Pacific Mail Steamship Company](https://en.wikipedia.org/wiki/Pacific_Mail_Steamship_Company)
- 巴拿马铁路 1855 年 1 月全线通车；科隆曾被美国侨民称为 Aspinwall：[Panama Canal Railway](https://en.wikipedia.org/wiki/Panama_Canal_Railway)、[Colón, Panama](https://en.wikipedia.org/wiki/Col%C3%B3n,_Panama)
- 法国邮船公司从马赛经红海、印度洋到中国海，并有毛里求斯 / 留尼汪线：[Messageries Maritimes](https://en.wikipedia.org/wiki/Messageries_Maritimes)
- Union Line 1857 年起承运英国到开普殖民地的邮件：[Union-Castle Line](https://en.wikipedia.org/wiki/Union-Castle_Line)

已对照小说原文核对的（Project Gutenberg 的 Towle 英译本，2026-12-12）：

- 底图上的全部日期：10 月 2 日晚 8 点 45 分离开伦敦（第 7 章）、9 日到苏伊士（第 7 章）、20 日到孟买，比预定早两天（第 9 章）、25 日到加尔各答（第 14 章）、11 月 6 日到香港，晚一天（第 18 章）、14 日到横滨（第 24 章）、12 月 3 日到旧金山（第 24 章）、11 日晚到纽约，China 号已开走三刻钟（第 31 章）、21 日上午 11 点 40 分在利物浦上岸（第 33 章）。
- 铁路在 Kholby 村中断，到阿拉哈巴德才接上（第 11 章）；Tankadere 号遇台风（第 21 章）；野牛群在内华达州拦车三小时（第 26 章）；苏族袭击发生在 Fort Kearney 车站外，之后乘带帆的雪橇到奥马哈（第 29、31 章）；Henrietta 号原定去波尔多，福格在昆士敦下船，经都柏林到利物浦（第 32、33 章）。
- 八段行程表在小说里出自 Daily Telegraph（第 3 章）。
- 原文自身有几处不一致（例如第 7 章把 10 月 9 日又写成星期五），底图按福格记事本的写法。

[原文](https://www.gutenberg.org/ebooks/103)

说明文字里的史实，另行联网核对过（2026-12-12）。有来源确认的：

- P&O 自 1870 年 12 月起在布林迪西接“印度邮件”：[P&O Heritage](https://www.pandosnco.co.uk/indianmail.html)
- 直布罗陀在运河通航后成为加煤港：[Port of Gibraltar](https://en.wikipedia.org/wiki/Port_of_Gibraltar)
- 东印度商船回程停靠圣赫勒拿：[Saint Helena](https://en.wikipedia.org/wiki/Saint_Helena)
- 毛里求斯是以蔗糖为主的英国殖民地：[British Mauritius](https://en.wikipedia.org/wiki/British_Mauritius)
- 孟买线与马德拉斯铁路 1871 年在 Raichur 接轨：[Raichur railway station](https://en.wikipedia.org/wiki/Raichur_railway_station)
- 马德拉斯—加尔各答沿海铁路到 1901 年才贯通：[Howrah–Chennai main line](https://en.wikipedia.org/wiki/Howrah%E2%80%93Chennai_main_line)
- Galle 的地位保持到 1873 年科伦坡建人工港：[Galle Harbour](https://en.wikipedia.org/wiki/Galle_Harbour)
- 巴达维亚是荷属东印度首府；1866 年运茶竞赛的快船经 Anjer 过巽他海峡：[Batavia](https://en.wikipedia.org/wiki/Batavia,_Dutch_East_Indies)
- 上海在长江口南岸、黄浦江上，1842 年《南京条约》开埠：[Shanghai](https://en.wikipedia.org/wiki/Shanghai)
- 夏威夷 1872 年是独立王国，1867 年起有旧金山—檀香山定期邮轮：[Hawaiian Kingdom](https://en.wikipedia.org/wiki/Hawaiian_Kingdom)
- 1852 年起有中国契约劳工到夏威夷的甘蔗种植园（第一批从厦门出发）：[University of Hawaii](https://evols.library.manoa.hawaii.edu/handle/10524/330)
- 太平洋邮轮 1848 年为巴拿马—旧金山航线成立；纽约—Aspinwall 由 U.S. Mail Steamship Company 经营：[U.S. Mail Steamship Company](https://en.wikipedia.org/wiki/U.S._Mail_Steamship_Company)
- 圣路易斯 1874 年 Eads 桥通车前靠渡轮过密西西比河：[Ohio and Mississippi Railway](https://en.wikipedia.org/wiki/Ohio_and_Mississippi_Railway)
- 芝加哥大火在 1871 年 10 月：[Great Chicago Fire](https://en.wikipedia.org/wiki/Great_Chicago_Fire)
- 好望角旧称“风暴角”；加尔各答到 1911 年为英属印度首府；孟买因向中国出口鸦片和原棉而兴起。

**没有找到 1872 年当年直接来源的**，这些线路在设计上保留，但说明文字已经改成不下断言的写法：

- 开普邮轮 1872 年是否停靠圣赫勒拿（找到的是 1857 年和 1876 年以后）。
- 法国邮船的毛里求斯线开通年份和走法。
- 马德拉斯—加尔各答的沿海轮船（只有 P&O 1857 年合同的间接依据）。
- P&O 1870 年前后远东干线的确切停靠顺序（1845、1857 年的合同都经 Galle，孟买另有苏伊士线）。
- 奥马哈—圣路易斯的铁路（找到 Council Bluffs—St. Joseph 1868 年通车、堪萨斯城 1869 年有桥，St. Joseph—圣路易斯一段没有查到）。
- 圣路易斯—新奥尔良 1872 年是否有全程铁路。
- 新奥尔良到哈瓦那或 Aspinwall 的轮船（只找到 1850 年代的）。
- 为可玩性做的虚构：开普邮轮实际从南安普敦出发、停靠马德拉而不是直布罗陀；毛里求斯—巴达维亚没有定期邮轮，这条线代表的是帆船时代经巽他海峡的航路。

## 平衡数据

模拟器：`pnpm sim`，每个座位都是同一个标准机器人，每种人数 300 局。纽约、柏林、河南三列引自 `releases/henan/notes.md`，是 2026-11-23 那次的数字，这次没有重跑。

| 指标 | 纽约（v0.5） | 柏林 | 河南 | 八十天 |
|---|---|---|---|---|
| 站点 / 线路 / 总格数 | 20 / 32 / 91 | 25 / 38 / 95 | 25 / 40 / 113 | 29 / 42 / 136 |
| 每人车厢 | 24 | 28 | 30 | 32 |
| 线路长度 2 / 3 / 4 / 5 / 6 格 | 15 / 10 / 5 / 1 / 1 | 25 / 8 / 4 / 1 / 0 | 20 / 10 / 7 / 3 / 0 | 14 / 14 / 7 / 4 / 3 |
| 4 格以上线路占比 | 22% | 13% | 25% | 33% |
| 特殊线路 | 隧道 6、渡轮 3 | 过境 11 | 黄河大桥 5、山岭隧道 8 | Mail Steamer 27（14 条要机车牌）、The Unforeseen 4 |
| 车票（长 + 普通） | 5 + 28 | 6 + 33 | 6 + 38 | 7 + 48 |
| 一条线就能完成的车票 | 10 | 1 | 0 | 0 |
| 平均行动数（2 / 3 / 4 人） | 86 / 124 / 157 | 99 / 142 / 183 | 102 / 152 / 195 | 105 / 156 / 204 |
| 平均得分（2 / 3 / 4 人） | 65 / 58 / 51 | 69 / 58 / 50 | 72 / 63 / 56 | 73 / 67 / 60 |
| 强机器人对标准机器人胜率（300 局） | 64% | 69% | 65% | 69% |

- **每人 32 节车的依据**：34 节时行动数是 112 / 166 / 216（150 局），比河南长一成；32 节降到 105 / 156 / 204，比河南多 3% 到 5%。4 人局是 128 节车对 136 格。
- **车票分值**：4 到 19 分，其中 6 分 9 张、7 分 10 张、9 分 9 张；15 分以上 6 张。
- **最难的车票**（2 / 3 / 4 人局完成率）：Cape Town – Batavia 38% / 24% / 34%，Yokohama – Aspinwall 29% / 42% / 30%，London – Cape Town 46% / 40% / 37%。3 人局的 24% 比另外三张图最难的车票（27% 到 33%）略低，是最该先试的一张。
- **最冷门的线路**（2 / 3 / 4 人局被占比例）：Mauritius – Batavia 12% / 20% / 40%，Bombay – Allahabad 12% / 26% / 49%，London – Gibraltar 19% / 32% / 53%，Salt Lake City – Omaha 18% / 36% / 63%。双线的第二条在 2、3 人局按规则不开放。
- **福格自己的路在机器人手里偏冷**：标准机器人给 `tunnel` 线路扣分，所以它宁可走孟买—马德拉斯—加尔各答（5 格，无意外）也不走孟买—阿拉哈巴德—加尔各答（5 格，有意外）。真人未必这样选，值得试玩时看。
- **咽喉点**：苏伊士—亚丁（2、3 人局只开一条）、新加坡—香港、横滨—旧金山。每一处都有绕路：好望角、巴达维亚、檀香山或巴拿马。
- **座位**：4 人局四个座位的胜率是 25% / 24% / 25% / 23%。
- **模拟器的局限**：它只说明这一个机器人怎么打，机器人不建车站。完整报告在 `docs/playtests/sim/eighty-days.md`。
- **真人对局**：没有真人打过。我用脚本通过真实界面（本地对战，对标准机器人）从选图一路点到 GAME OVER 打完过一局，占了 16 条线，包括 Mail Steamer 和 The Unforeseen；那是验证流程，不是验证好不好玩。

## 底图

- `apps/web/public/basemaps/eighty-days-1872-v1.webp`（约 84 KB）由脚本画成，没有用图片模型，也没有下载任何地理数据。
- 海岸线是手工录入的简化经纬度折线。因为棋盘比例不均匀，脚本用薄板样条把海岸线弯到站点所在的位置：每个站点是一个固定点，另有约 75 个锚点把海岸从航线下面挪开。所以非洲、印度、中南半岛的形状是示意性的。
- 图上的文字：图名框、福格的时刻表（放在非洲内陆的空白处）、他到各站的日期、船名、Kholby 和 Fort Kearney 两处事故、180° 经线旁的“a day gained, going east”，以及当时的国名和海名。
- 字体用渲染机器上的 Baskerville，画进图片里，应用不需要加载字体。换机器重画时字形可能略有不同。
- 运行需要 Playwright 自带的 Chromium 和 `cwebp`。`--preview out.png` 会把线路和站名叠在上面。
- 已知不足：底图上的小字在桌面宽度下偏小，只能当装饰看；日本和太平洋因为被压窄而变形明显。

## 站点（29）

“线路 / 车票”是以该站为端点的线路条数和车票张数。“可删”表示删掉该站及其线路后其余站点仍然连通；删站时要同时删掉或改写以它为端点的车票。

| 站点 | 依据 | 为什么留 | 线路 / 车票 | 可删 |
|---|---|---|---|---|
| London | 小说 | 起点和终点，Reform Club | 3 / 4 | 否 |
| Paris | 小说 | 福格经巴黎去布林迪西；欧洲的分岔点 | 4 / 1 | 否 |
| Brindisi | 小说、史实 | Mongolia 号的出发港；1871 年起“印度邮件”走这里 | 2 / 2 | 否 |
| Marseille | 史实 | 法国邮船去东方的出发港，布林迪西之外的另一条路 | 2 / 2 | 可删 |
| Gibraltar | 史实，位置有虚构 | 好望角老路的起点 | 2 / 1 | 随好望角航线一起删 |
| St. Helena | 史实（未核对） | 好望角航线的中途岛 | 2 / 1 | 可删，要把两段并成一条 6 格线 |
| Cape Town | 史实 | 运河通航前去印度的必经之地 | 2 / 4 | 随好望角航线一起删 |
| Mauritius | 史实 | 好望角航线进印度洋后的分岔点 | 3 / 3 | 随好望角航线一起删 |
| Suez | 小说 | Fix 在这里等福格；1869 年通航的运河 | 4 / 4 | 否 |
| Aden | 小说 | Mongolia 号加煤 | 4 / 5 | 否 |
| Bombay | 小说 | Passepartout 闯进寺庙；印度铁路的起点 | 3 / 7 | 否 |
| Allahabad | 小说 | 骑象之后重新上火车的地方 | 2 / 2 | 否 |
| Calcutta | 小说 | 法庭一幕；Rangoon 号的出发港 | 3 / 6 | 否 |
| Madras | 史实 | 印度南线，孟买—加尔各答的另一条路 | 3 / 3 | 可删 |
| Galle | 史实（未核对） | P&O 干线在锡兰的停靠港，印度洋的十字路口 | 4 / 4 | 不建议，三条绕路在这里交汇 |
| Singapore | 小说 | Rangoon 号停靠，福格和 Aouda 坐马车游览 | 4 / 7 | 否 |
| Batavia | 为可玩性 | 巽他海峡，绕过新加坡的路 | 3 / 4 | 可删 |
| Hong Kong | 小说 | 误了 Carnatic 号；英国领土的最后一站 | 4 / 6 | 否 |
| Shanghai | 小说 | Tankadere 号在上海外海拦下去横滨的美国轮船 | 2 / 4 | 可删 |
| Yokohama | 小说 | Passepartout 进马戏团 | 4 / 7 | 否 |
| Honolulu | 史实 | 太平洋中途，横滨—旧金山之外的另一条路 | 2 / 5 | 可删 |
| San Francisco | 小说 | 登陆美国，选举集会一幕 | 4 / 7 | 否 |
| Salt Lake City | 小说 | 摩门教一章 | 2 / 4 | 否 |
| Omaha | 小说 | 风帆雪橇的终点，联合太平洋铁路的东端 | 3 / 2 | 否 |
| Chicago | 小说（只是路过） | 奥马哈到纽约的北线 | 2 / 3 | 可删 |
| St. Louis | 史实 | 奥马哈到纽约的南线，通往新奥尔良 | 3 / 2 | 可删 |
| New Orleans | 史实 | 墨西哥湾的港口，接巴拿马 | 2 / 3 | 可删 |
| New York | 小说 | 误了 China 号，包下 Henrietta 号 | 3 / 3 | 否 |
| Aspinwall | 史实 | 巴拿马铁路，横贯铁路通车前东西海岸之间的主路 | 3 / 4 | 可删，连同它的三条线 |

**成组删减的建议**：好望角航线（Gibraltar、St. Helena、Cape Town、Mauritius 四站和它们之间的 5 条线，再加 Mauritius – Batavia）可以整组拿掉，剩下的 25 站仍然连通，但苏伊士—亚丁会变成欧洲通往东方的唯一通道，要一起删掉 8 张以这四站为端点的车票。

## 线路（42 条，其中两组双线）

类型：普通 = 铁路；MS = Mail Steamer；MS+1 / MS+2 = 要 1 / 2 张机车牌；UF = The Unforeseen。

| 线路 | 格数 | 类型 | 依据 | 理由 |
|---|---|---|---|---|
| London – Paris（双线） | 2 | 普通 | 小说 | 福格出发的第一段，含海峡渡轮 |
| Paris – Brindisi | 3 | 普通 | 小说、史实 | 经 Mont Cenis 隧道（1871）和都灵，“印度邮件”的路 |
| Paris – Marseille | 2 | 普通 | 史实 | 去法国邮船 |
| Brindisi – Suez | 3 | MS | 小说 | Mongolia 号 |
| Marseille – Suez | 4 | MS+1 | 史实 | 法国邮船公司，可删 |
| London – Gibraltar | 4 | MS+1 | 史实，有虚构 | 好望角老路第一段 |
| Gibraltar – St. Helena | 5 | MS+1 | 史实，有虚构 | 沿非洲西岸南下 |
| St. Helena – Cape Town | 3 | MS | 史实（未核对） | 开普邮轮 |
| Cape Town – Mauritius | 3 | MS | 史实 | 绕过好望角进印度洋 |
| Mauritius – Galle | 3 | MS | 史实 | 好望角航线接回锡兰 |
| Mauritius – Batavia | 6 | MS+2 | 为可玩性 | 巽他海峡的帆船航路，最冷门，可删 |
| Suez – Aden（双线） | 3 | MS | 小说 | 红海，Mongolia 号 |
| Aden – Bombay | 3 | MS | 小说 | Mongolia 号提前两天到 |
| Aden – Galle | 4 | MS+1 | 史实 | P&O 去远东的干线，不经孟买 |
| Bombay – Allahabad | 3 | UF | 小说 | 铁路在 Kholby 中断，买象 |
| Allahabad – Calcutta | 2 | 普通 | 小说 | 经贝拿勒斯的火车 |
| Bombay – Madras | 2 | 普通 | 史实 | 经 Raichur 接轨的南线 |
| Madras – Calcutta | 3 | MS | 史实（未核对） | 沿科罗曼德海岸的轮船 |
| Madras – Galle | 2 | MS | 史实 | 马德拉斯到锡兰 |
| Galle – Singapore | 3 | MS | 史实 | P&O 干线经马六甲海峡 |
| Calcutta – Singapore | 4 | MS+1 | 小说 | Rangoon 号 |
| Singapore – Batavia | 2 | MS | 史实 | 海峡殖民地到荷属东印度 |
| Singapore – Hong Kong | 4 | MS+1 | 小说 | Rangoon 号，遇风晚到一天 |
| Batavia – Hong Kong | 5 | MS+1 | 为可玩性 | 绕过新加坡，可删 |
| Hong Kong – Shanghai | 2 | UF | 小说 | Tankadere 号遇台风 |
| Shanghai – Yokohama | 2 | MS | 小说、史实 | 福格搭上的那艘经长崎去横滨的美国轮船（小说没有给船名）；太平洋邮轮的上海延伸线 |
| Hong Kong – Yokohama | 4 | MS+1 | 小说 | Carnatic 号，福格没赶上 |
| Yokohama – San Francisco | 6 | MS+2 | 小说 | General Grant 号，22 天 |
| Yokohama – Honolulu | 5 | MS+1 | 为可玩性 | 太平洋的南路，可删 |
| Honolulu – San Francisco | 4 | MS+1 | 史实 | 夏威夷到加州的轮船，可删 |
| San Francisco – Salt Lake City | 3 | UF | 小说 | 中央太平洋铁路，野牛群拦车 |
| Salt Lake City – Omaha | 3 | UF | 小说 | 联合太平洋铁路，苏族袭击，雪橇 |
| Omaha – Chicago | 2 | 普通 | 小说 | 福格换车去芝加哥 |
| Chicago – New York | 2 | 普通 | 小说 | 最后一段火车 |
| Omaha – St. Louis | 2 | 普通 | 史实 | 南线，可删 |
| St. Louis – New York | 2 | 普通 | 史实 | 南线，可删 |
| St. Louis – New Orleans | 2 | 普通 | 史实 | 沿密西西比河，可删 |
| New Orleans – Aspinwall | 3 | MS | 史实 | 墨西哥湾到地峡，可删 |
| New York – Aspinwall | 5 | MS+1 | 史实 | 横贯铁路之前东岸去加州的路，可删 |
| San Francisco – Aspinwall | 6 | MS+2 | 史实 | 太平洋邮轮的巴拿马线，可删 |

## 车票怎么对应小说

- **长票 7 张**：London – Calcutta（赌约的前半）、Suez – Hong Kong（Fix 的追捕，逮捕令只在英国领土有效）、Bombay – Yokohama（从 Passepartout 闯寺庙到他进马戏团）、Calcutta – San Francisco（三条船）、Yokohama – New York（General Grant 号加横贯铁路）、London – Singapore（P&O 干线）、Cape Town – Yokohama（茶叶快船的老路，非小说）。
- **福格行程表上的段落**：London – Suez、Suez – Bombay、Bombay – Calcutta、Calcutta – Hong Kong、San Francisco – New York 各是一张普通票。Hong Kong – Yokohama 和 Yokohama – San Francisco 两段因为有直达线路，不能做成车票，分别由 Singapore – Yokohama 和 Hong Kong / Shanghai – San Francisco 代替。Shanghai – San Francisco 对应的是 Tankadere 号拦下横滨轮船、福格赶上 General Grant 号那一段。
- 其余普通票是 1872 年别的走法，每张的一句话出处在 `tickets.json` 里。
