// Lines of the novel for the Three Kingdoms map; see sanguo-map-source.mjs.
// Every line is one unbroken passage of the 120-chapter Mao Zonggang text on zh.wikisource.org
// (三國演義/第001回 … 第120回), changed only from traditional to simplified characters and to modern
// punctuation. Each entry is the words, the chapter, and who says them (`speaker`) or what they are
// written in or part of (`where`); plain narration has neither.

/** A line for each station, shown when a camp is built there. */
export const stationQuotes = {
  // 三国之外
  xiliang: ["儿愿尽起西凉之兵，随父亲杀入许昌，为天下除害，有何不可？", 57, { speaker: "马超" }],
  bailangshan: ["田畴引张辽前至白狼山，正遇袁熙、袁尚会合冒顿等数万骑前来。", 33],
  yinkengdong: ["山上出银矿，故名为银坑山。山中置宫殿楼台，以为蛮王巢穴。", 90],
  // 魏
  changan: ["吕布从车后厉声出曰：“有诏讨贼！”一戟直刺咽喉，李肃早割头在手。", 9],
  tongguan: ["操就马上急脱下红袍，又听得大叫：“长髯者是曹操！”操惊慌，掣所佩刀断其髯。", 58],
  luoyang: ["兹废皇帝为弘农王，皇太后还政。请奉陈留王为皇帝，应天顺人，以慰生灵之望。", 4, { where: "董卓废少帝的策文" }],
  hulaoguan: ["这三个围住吕布，转灯儿般厮杀。八路人马，都看得呆了。", 5],
  guandu: ["袁绍军粮辎重，尽积乌巢，今拨淳于琼把守。琼嗜酒无备", 30, { speaker: "许攸" }],
  tongquetai: ["若建层台，必立三座：中间高者，名为铜雀；左边一座，名为玉龙；右边一座，名为金凤。", 34, { speaker: "曹植" }],
  taoyuan: ["不求同年同月同日生，只愿同年同月同日死。皇天后土，实鉴此心。背义忘恩，天人共戮！", 1, { where: "桃园结义的誓词" }],
  xuzhou: ["老夫年迈，二子不才，不堪国家重任。刘公乃帝室之胄，德广才高，可领徐州。", 11, { speaker: "陶谦" }],
  baimenlou: ["布叫曰：“缚太急，乞缓之！”操曰：“缚虎不得不急。”", 19],
  xuchang: ["操以手指玄德，后自指曰：“今天下英雄，惟使君与操耳。”", 21],
  xiaoyaojin: ["这一阵杀得江南人人害怕；闻张辽大名，小儿也不敢夜啼。", 67],
  // 蜀
  jieting: ["今观此山，乃绝地也。若魏兵断我汲水之道，军士不战自乱矣。", 95, { speaker: "王平" }],
  qishan: ["兵马出西秦，雄才敌万人。轻摇三寸舌，骂死老奸臣。", 93, { where: "赞孔明骂死王朗的诗" }],
  wuzhangyuan: ["司马懿夜观天文，见一大星，赤色，光芒有角，自东北方流于西南方，坠于蜀营内，三投再起，隐隐有声。", 104],
  dingjunshan: ["夏侯渊措手不及，被黄忠赶到麾盖之下，大喝一声，犹如雷吼。渊未及相迎，黄忠宝刀已落，连头带肩，砍为两段。", 71],
  jiange: ["若有维在，必不容魏来吞蜀也。且守剑阁，徐图退敌之计。", 117, { speaker: "姜维" }],
  luofengpo: ["吾道号凤雏，此处名落凤坡，不利于吾。", 63, { speaker: "庞统" }],
  chengdu: ["吾父子在蜀二十余年，无恩德以加百姓；攻战三年，血肉捐于草野，皆我罪也。", 65, { speaker: "刘璋" }],
  baidicheng: ["君才十倍曹丕，必能安邦定国，终定大事。若嗣子可辅，则辅之；如其不才，君可自为成都之主。", 85, { speaker: "刘备" }],
  lushui: ["目今炎天，毒聚泸水，日间甚热，毒气正发，有人渡水，必中其毒", 88, { speaker: "泸水土人" }],
  // 荆州
  xinye: ["前番一把火，烧了夏侯惇大半人马；今番曹军又来，必教他中这条计。", 40, { speaker: "诸葛亮" }],
  longzhong: ["大梦谁先觉，平生我自知。草堂春睡足，窗外日迟迟。", 38, { speaker: "诸葛亮" }],
  changbanpo: ["我乃燕人张翼德也！谁敢与我决一死战？", 42, { speaker: "张飞" }],
  maicheng: ["玉可碎而不可改其白，竹可焚而不可毁其节。身虽殒，名可垂于竹帛也。", 76, { speaker: "关羽" }],
  jingzhou: ["我劝主人立纸文书，暂借荆州为本；待我主别图得城池之时，便交付还东吴。", 54, { speaker: "诸葛亮" }],
  huarongdao: ["于是把马头勒回，谓众军曰：“四散摆开。”这个分明是放曹操的意思。", 50],
  // 吴
  yiling: ["初更时分，东南风骤起。只见御营左屯火发。方欲救时，御营右屯又火起。", 84],
  chibi: ["火趁风威，风助火势，船如箭发，烟焰障天。二十只火船，撞入水寨。", 49],
  chaisang: ["呜呼公瑾，不幸夭亡，修短故天，人岂不伤？我心实痛，酹酒一觞。", 57, { where: "诸葛亮祭周瑜的祭文" }],
  ruxukou: ["生子当如孙仲谋！若刘景升儿子豚犬耳！", 61, { speaker: "曹操" }],
  jianye: ["王濬楼船下益州，金陵王气黯然收。千寻铁锁沉江底，一片降幡出石头。", 120, { where: "叹吴亡的唐人诗" }]
};

/**
 * The same for each route, shown when the route is claimed. A route the novel does not have takes a
 * line about the road or the country from a chapter set at one of its two ends.
 */
export const routeQuotes = {
  // 西凉和陇右
  "xiliang>jieting": ["街亭虽小，干系甚重：倘街亭有失，吾大军皆休矣。", 95, { speaker: "诸葛亮" }],
  "xiliang>changan": ["八将随着韩遂，合马超手下庞德、马岱共起二十万大兵，杀奔长安来。", 58],
  "jieting>changan": ["孔明乃披鹤氅，戴纶巾，引二小童携琴一张，于城上敌楼前，凭栏而坐，焚香操琴。", 95],
  "jieting>qishan": ["孔明曰：“军中无戏言。”谡曰：“愿立军令状。”孔明从之。谡遂写了军令状呈上。", 95],
  // 进蜀的三条路
  "qishan>dingjunshan": ["教人制造‘木牛流马’，搬运粮米，甚是便利。牛马皆不水食，可以转运，昼夜不绝。", 102, { speaker: "诸葛亮" }],
  "changan>wuzhangyuan": ["仲达既为大将，统领中原之众，不思披坚执锐，以决雌雄，乃甘窟守土巢，谨避刀箭，与妇人又何异哉！", 103, { where: "诸葛亮致司马懿书" }],
  "wuzhangyuan>dingjunshan": ["丞相临终，命葬于定军山，不用墙垣砖石，亦不用一切祭物。", 105, { speaker: "费祎" }],
  "dingjunshan>jiange": ["白水地狭路多，非争战之所，不如且退，去救剑阁可也。若剑阁一失，是绝路矣。", 116, { speaker: "廖化" }],
  "jiange>luofengpo": ["庞统迤逦前进，抬头见两山狭窄，树木丛杂", 63],
  "jiange>chengdu": ["艾取毡自裹其身，先滚下去。副将有毡衫者裹身滚下，无毡衫者各用绳索束腰，攀木挂树，鱼贯而进。", 117],
  "luofengpo>chengdu": ["今孔明、翼德分两路取川，会于雒城，同入成都。", 64, { speaker: "刘备" }],
  "chengdu>baidicheng": ["川将数百员，并五溪番将等，共兵七十五万。择定章武元年七月丙寅日出师。", 81],
  "baidicheng>yiling": ["先主自猇亭布列军马，直至川口，接连七百里，前后四十营寨，昼则旌旗蔽日，夜则火光耀天。", 83],
  // 南中
  "chengdu>lushui": ["夫用兵之道：‘攻心为上，攻城为下；心战为上，兵战为下。’愿丞相但服其心足矣。", 87, { speaker: "马谡" }],
  "lushui>yinkengdong": ["此处更有四个毒泉：一名哑泉，其水颇甜，人若饮之，则不能言，不过旬日必死", 89, { speaker: "朵思大王" }],
  "lushui>jingzhou": ["南方不毛之地，瘴疫之乡；丞相秉钧衡之重任，而自远征，非所宜也。", 87, { speaker: "王连" }],
  // 中原
  "changan>tongguan": ["曹洪失了潼关，奔见曹操。操曰：“与你十日限，如何九日失了潼关？”", 58],
  "tongguan>luoyang": ["操观良久，掷兜鍪于地曰：“马儿不死，吾无葬地矣！”", 59],
  "luoyang>hulaoguan": ["卓自将十五万，同李儒、吕布、樊稠、张济等守虎牢关。这关离洛阳五十里。", 5],
  "hulaoguan>guandu": ["挂印封金辞汉相，寻兄遥望远途还。马骑赤兔行千里，刀偃青龙出五关。", 27, { where: "叹关公过五关的诗" }],
  "guandu>xuzhou": ["玄德匹马投青州，日行三百里，奔至青州城下叫门", 24],
  "xuzhou>baimenlou": ["曹兵皆居高原，坐视水淹下邳。下邳一城，只剩得东门无水；其余各门，都被水淹。", 19],
  "luoyang>tongquetai": ["吾乃梨树之神也。汝盖建始殿，意欲篡逆，却来伐吾神木！吾知汝数尽，特来杀汝！", 78, { speaker: "梨树之神" }],
  "guandu>tongquetai": ["忽见一道金光，从地而起。攸曰：“此必有宝于地下。”操下楼令人随光掘之。", 33],
  "tongquetai>taoyuan": ["袁尚、袁熙知曹兵将至，料难迎敌，乃弃城引兵，星夜奔辽西，投乌桓去了。", 33],
  "taoyuan>bailangshan": ["但见黄沙漠漠，狂风四起；道路崎岖，人马难行。", 33],
  "taoyuan>xuzhou": ["公乃汉室宗亲，今曹操残害百姓，倚强欺弱，何不与融同往救之？", 11, { speaker: "孔融" }],
  "hulaoguan>xuchang": ["吾非欲沿途杀人，奈事不得已也。曹公知之，必以我为负恩之人矣。", 27, { speaker: "关羽" }],
  "guandu>xuchang": ["遂附耳低言曰：“军中止有此月之粮。”攸大声曰：“休瞒我，粮已尽矣！”操愕然曰：“何以知之？”", 30],
  "xuchang>xiaoyaojin": ["忽曹操差薛悌送木匣一个，上有操封，傍书云：“贼来乃发。”", 67],
  "baimenlou>xiaoyaojin": ["关某素知文远忠义之士，愿以性命保之。", 20, { speaker: "关羽" }],
  // 荆州
  "luoyang>xinye": ["吾自颍上来此，闻新野之人歌曰：‘新野牧，刘皇叔，自到此，民丰足。’", 35, { speaker: "徐庶" }],
  "xinye>xuchang": ["一霎时，四方八面，尽皆是火。又值风大，火势愈猛。曹家人马，自相践踏，死者不计其数。", 39],
  "xinye>longzhong": ["时值隆冬，天气严寒，彤云密布。行无数里，忽然朔风凛凛，瑞雪霏霏；山如玉簇，林似银床。", 37],
  "longzhong>changbanpo": ["举大事者必以人为本。今人归我，奈何弃之？", 41, { speaker: "刘备" }],
  "changbanpo>jingzhou": ["今刘备釜中之鱼，阱中之虎；若不就此时擒捉，如放鱼入海，纵虎归山矣。", 42, { speaker: "曹操" }],
  "jingzhou>maicheng": ["军心乱矣。必得城池暂屯，以待援兵。麦城虽小，足可屯扎。", 76, { speaker: "关平" }],
  "yiling>jingzhou": ["功盖三分国，名成八阵图。江流石不转，遗恨失吞吴。", 84, { where: "杜甫咏八阵图的诗" }],
  "jingzhou>huarongdao": ["曹操既脱华容之难，行至谷口，回顾所随军兵，止有二十七骑。", 50],
  "huarongdao>chibi": ["此时人皆饥倒，马尽困乏。焦头烂额者扶策而行，中箭着枪者勉强而走。", 50],
  // 长江
  "chibi>chaisang": ["欲破曹公，宜用火攻；万事俱备，只欠东风。", 49, { where: "诸葛亮写给周瑜的十六字" }],
  "chibi>ruxukou": ["月明星稀，乌鹊南飞，绕树三匝，无枝可依。", 48, { where: "曹操横槊所赋的歌" }],
  "chaisang>ruxukou": ["兵有利钝，战无必胜。如猝然遇敌，步骑相促，人尚不暇及水，何能入船乎？", 61, { speaker: "吕蒙" }],
  "chaisang>jianye": ["书中劝孙权迁秣陵，言秣陵山川有帝王之气，可速迁于此，以为万世之业。", 61],
  "ruxukou>jianye": ["即日春水方生，公当速去。如其不然，复有赤壁之祸矣。", 61, { where: "孙权致曹操书" }],
  "xiaoyaojin>ruxukou": ["孟德有张辽，孤有甘兴霸，足以相敌也。", 68, { speaker: "孙权" }],
  "baimenlou>jianye": ["望见江南一带皆是连城；城楼上枪刀耀日，遍城尽插旌旗号带。", 86]
};
