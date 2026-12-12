# eurasia-ring-stories.json 审校（15 站 + 27 条路线）

底本：`git show claude/eurasia-ring:scripts/config/eurasia-ring-stories.json`。依据只有 names-ring / names-west / names-east / names-tarim 四份笔记。未上网，未凭记忆改动。

分类：A 如文有据；B 有据但笔记标了未核到/存疑/单一弱来源/有分歧而正文没说；C 笔记里找不到；D 与笔记相抵。

「」引文 15 处（全在 card.name），逐字与笔记比对，全部一致。15 站坐标逐个与笔记比对，全部一致。

## 1. B / C / D 清单

| # | id | 字段 | 原句 | 类 | 笔记怎么说 | 改后（已写入 ring-stories-fixed.json） |
|---|---|---|---|---|---|---|
| 1 | huoxun | story | 712年大食将领屈底波征服这里 | C | ring §16.4：“712 年被呼罗珊总督屈底波征服”。笔记里他是总督，没有“将领”的说法 | 712年大食的呼罗珊总督屈底波征服这里。（story 82 字） |
| 2 | laiyi | story | 这一站代表呼罗珊大道上的波斯 | C | “呼罗珊大道”在笔记里只出现一次，说的是木鹿（west §8.5）。赖伊一节（ring §15）没有提这条路，且注明“丝路上的具体事件未核到” | 棋盘上这一站代表波斯，放在今伊朗德黑兰省的赖伊。（story 67 字） |
| 3 | shanguo | card.doubt | Hisham 常住在 Resafa，不常在大马士革 | C | ring §13.4 只有“常居 Resafa”，没有“不常在大马士革” | 732年的哈里发 Hisham 常住在 Resafa。（doubt 45 字） |
| 4 | guangzhou | card.name | 南海郡这个名字只在742至758年间使用 | D | 同一字段所引《旧唐书》原文就是“隋南海郡”，隋代已用此名。笔记 ring §1.1 的原意是唐代“天寶元年，改為南海郡。乾元元年，復為廣州” | 唐代只在742至758年间改称南海郡。（name 57 字） |
| 5 | guangzhou | card.doubt | （蕃坊）最早的记载在9世纪 | B | ring §1.1：只有 zh.wikipedia 一处说9世纪形成蕃坊；所引卢钧传（开成年间）原文是“俾華蠻異處”，没有“蕃坊”二字；出现“蕃坊”字样的引文是宋人《萍洲可谈》。笔记给的置信度是“低” | 蕃坊这个词在732年以前的用例没有查到，查到最早的相关记载在9世纪。（doubt 51 字） |
| 6 | shiziguo | story | 法显、义净、慧超都这样写（师子国） | D | ring §6.1：义净原文是“到師子洲，觀禮佛牙”，写的是师子洲；本站 card.name 自己也引的是“師子洲” | 唐称师子国，法显、慧超都这样写，义净写作师子洲，玄奘写作僧伽罗国。（story 77 字） |
| 7 | shazhou-xizhou | story | 这条路唐人叫大海道。 | B | tarim“山口与沙碛”表：名称与里数都“仅见澎湃新闻转引，未见可靠录文”，置信度中。正文只给里数加了“据转引的”，名称说成了定论 | 据转引的《西州图经》残卷，这条路叫大海道，出柳中县界，向东南到沙州一千三百六十里。（41 字） |
| 8 | jiantuoluo-tiyu | story | 贾耽约七十年后记提䫻国… | D | 前一句讲玄奘（笔记作约 630 年），接“约七十年后”就成了约 700 年；笔记：贾耽书 798 年进呈，距玄奘约 170 年。七十年只对 732 年成立 | 贾耽798年进呈的书记提䫻国有弥兰太河，又叫新头河。（50 字） |
| 9 | foshi-jietu | story | 贾耽约七十年后记出海峡… | D | 前一句讲义净（笔记：671–695 年），接“约七十年后”与 798 年不合 | 贾耽798年进呈的书记出海峡西行三日到葛葛僧祇国，北岸是箇罗国。（54 字） |

合计：B 2，C 3，D 4。

### 没有列为问题、但请知道的三点

- “原字形未能确认”这句话出现在 laiyi、yajuluo、moluo、shanguo、fulin、guangzhou、tiyu 的 card.local。笔记其实给了这些字形（ری、الْكُوفَة、ܥܩܘܠܐ、ٱلْبَصْرَة、دِمَشْق、Κωνστᾰντῑνούπολῐς、خانفو、ديبل），但每个都只有维基百科一处来源；唯一印出原字的 huoxun（خوارزم）有两处来源。这样处理前后一致，按 A 计。若想印字形，笔记里有。
- zhanpo-foshi 和 tiyu-moluo 也以“贾耽约七十年后记”开头，但前面没有别的年代，只能读成 732 年之后（798−732=66），按 A 计，未改。
- yajuluo 的“亚俱罗即库法”：ring 评为中高，west 附录 (b) 说“只见于中文维基，未另行核对”。正文在 card.local 用了“应当是”，按 A 计。

## 2. 每条的 A/B/C/D 计数

### 站点（story + card 四栏）

| id | A | B | C | D |
|---|---|---|---|---|
| huoxun | 16 | 0 | 1 | 0 |
| laiyi | 16 | 0 | 1 | 0 |
| yajuluo | 19 | 0 | 0 | 0 |
| moluo | 19 | 0 | 0 | 0 |
| shanguo | 15 | 0 | 1 | 0 |
| fulin | 17 | 0 | 0 | 0 |
| kesa | 14 | 0 | 0 | 0 |
| qunvcheng | 20 | 0 | 0 | 0 |
| guangzhou | 18 | 1 | 0 | 1 |
| zhanpo | 21 | 0 | 0 | 0 |
| foshi | 20 | 0 | 0 | 0 |
| jietu | 17 | 0 | 0 | 0 |
| shiziguo | 17 | 0 | 0 | 1 |
| danmolidi | 16 | 0 | 0 | 0 |
| tiyu | 21 | 0 | 0 | 0 |
| 小计 | 266 | 1 | 3 | 2 |

### 路线（story）

| id | A | B | C | D |
|---|---|---|---|---|
| shazhou-xizhou | 2 | 1 | 0 | 0 |
| xizhou-qiuci | 4 | 0 | 0 | 0 |
| xizhou-suiye | 4 | 0 | 0 | 0 |
| qiuci-shule | 4 | 0 | 0 | 0 |
| qiuci-suiye | 5 | 0 | 0 | 0 |
| changan-luoxie | 3 | 0 | 0 | 0 |
| luoxie-qunvcheng | 3 | 0 | 0 | 0 |
| suiye-kangguo | 3 | 0 | 0 | 0 |
| shule-fuhe | 4 | 0 | 0 | 0 |
| kangguo-fuhe | 4 | 0 | 0 | 0 |
| kangguo-mulu | 3 | 0 | 0 | 0 |
| fuhe-jiantuoluo | 3 | 0 | 0 | 0 |
| jiantuoluo-tiyu | 2 | 0 | 0 | 1 |
| huoxun-kesa | 2 | 0 | 0 | 0 |
| yajuluo-moluo | 4 | 0 | 0 | 0 |
| yajuluo-shanguo | 2 | 0 | 0 | 0 |
| shanguo-fulin | 2 | 0 | 0 | 0 |
| kesa-fulin | 2 | 0 | 0 | 0 |
| guangzhou-zhanpo | 5 | 0 | 0 | 0 |
| zhanpo-foshi | 4 | 0 | 0 | 0 |
| foshi-jietu | 4 | 0 | 0 | 1 |
| jietu-shiziguo | 3 | 0 | 0 | 0 |
| jietu-danmolidi | 3 | 0 | 0 | 0 |
| danmolidi-shiziguo | 3 | 0 | 0 | 0 |
| shiziguo-tiyu | 4 | 0 | 0 | 0 |
| tiyu-moluo | 5 | 0 | 0 | 0 |
| shiziguo-moluo | 3 | 0 | 0 | 0 |
| 小计 | 90 | 1 | 0 | 2 |

总计：A 356，B 2，C 3，D 4（共 365 个事实性分句；分句是按句读手工切的，A 的数目是近似值，B/C/D 是确数）。

## 3. 修订文件

`ring-stories-fixed.json`：在原文本上做了 9 处字符串替换，其余字节不变（键与顺序、2 空格缩进、UTF-8、结尾换行都保留）。已验证能解析，28 站、27 条路线，全部在字数上限内。
