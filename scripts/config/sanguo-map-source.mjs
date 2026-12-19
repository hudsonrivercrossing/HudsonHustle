// The Three Kingdoms map (after the Ming novel 《三国演义》), written once as tables and turned into the
// snapshot's map.json and tickets.json.
//   node scripts/config/sanguo-map-source.mjs
// The novel is the authority here, not the histories: a place is on the sheet because something in the
// novel happens there, and it stands where the story needs it. Wei is the north of the sheet, Shu the
// south-west behind its mountain roads, Wu the south-east behind the Yangtze, and Jingzhou the middle
// that all three fight over. Three places outside the three kingdoms hold three corners: Xiliang,
// Bailangshan and Yinkengdong.
// Stations have no surveyed latitude or longitude. The lat and lon written to map.json are made from
// the board position (see `pseudoGeo`) only because the snapshot format asks for them.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shortestPaths as shortestPathsBetween } from "./lib/shortest-paths.mjs";
import { spaceLength } from "./lib/space-length.mjs";
import { routeQuotes, stationQuotes } from "./sanguo-quotes.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/sanguo");

export const board = { width: 1200, height: 900, padX: 90, padY: 90 };

// id, name, realm, tier, board x/y, label dx/dy/anchor
const S = (id, name, realm, tier, x, y, dx, dy, anchor) => ({ id, name, realm, tier, x, y, dx, dy, anchor });
export const stations = [
  // 三国之外
  S("xiliang", "西凉", "outside", "other", 95, 112, 16, 6, "start"),
  S("bailangshan", "白狼山", "outside", "other", 1108, 100, 0, -18, "middle"),
  S("yinkengdong", "银坑洞", "outside", "other", 112, 842, 16, 6, "start"),
  // 魏
  S("changan", "长安", "wei", "anchor", 300, 248, 14, -14, "start"),
  S("tongguan", "潼关", "wei", "other", 438, 232, 0, -18, "middle"),
  S("luoyang", "洛阳", "wei", "anchor", 578, 252, 14, -14, "start"),
  S("hulaoguan", "虎牢关", "wei", "first-ring", 708, 232, 0, -18, "middle"),
  S("guandu", "官渡", "wei", "first-ring", 840, 252, 14, 28, "start"),
  S("tongquetai", "铜雀台", "wei", "first-ring", 762, 108, 0, -18, "middle"),
  S("taoyuan", "桃园", "wei", "anchor", 938, 96, 0, -18, "middle"),
  S("xuzhou", "徐州", "wei", "first-ring", 1024, 270, 16, 6, "start"),
  S("baimenlou", "白门楼", "wei", "other", 1112, 392, 16, 6, "start"),
  S("xuchang", "许昌", "wei", "anchor", 768, 388, 14, 28, "start"),
  S("xiaoyaojin", "逍遥津", "wei", "first-ring", 938, 446, -14, 28, "end"),
  // 蜀
  S("jieting", "街亭", "shu", "first-ring", 118, 262, -14, 28, "middle"),
  S("qishan", "祁山", "shu", "other", 84, 400, 0, 34, "middle"),
  S("wuzhangyuan", "五丈原", "shu", "first-ring", 268, 384, 16, 6, "start"),
  S("dingjunshan", "定军山", "shu", "first-ring", 196, 506, 16, 6, "start"),
  S("jiange", "剑阁", "shu", "other", 132, 616, 16, 6, "start"),
  S("luofengpo", "落凤坡", "shu", "other", 92, 728, 0, 34, "middle"),
  S("chengdu", "成都", "shu", "anchor", 244, 722, 14, -14, "start"),
  S("baidicheng", "白帝城", "shu", "first-ring", 372, 628, 0, -18, "middle"),
  S("lushui", "泸水", "shu", "other", 312, 836, 16, 6, "start"),
  // 荆州
  S("xinye", "新野", "jing", "first-ring", 602, 394, -14, 6, "end"),
  S("longzhong", "隆中", "jing", "anchor", 532, 506, -14, 6, "end"),
  S("changbanpo", "长坂坡", "jing", "first-ring", 498, 622, -14, 6, "end"),
  S("maicheng", "麦城", "jing", "other", 652, 626, 16, 6, "start"),
  S("jingzhou", "荆州城", "jing", "anchor", 588, 746, 14, 28, "start"),
  S("huarongdao", "华容道", "jing", "other", 722, 746, 0, 34, "middle"),
  // 吴
  S("yiling", "夷陵", "wu", "first-ring", 452, 762, -6, 34, "middle"),
  S("chibi", "赤壁", "wu", "anchor", 852, 716, 0, -18, "middle"),
  S("chaisang", "柴桑", "wu", "first-ring", 978, 772, 0, 34, "middle"),
  S("ruxukou", "濡须口", "wu", "first-ring", 988, 586, -14, 6, "end"),
  S("jianye", "建业", "wu", "anchor", 1112, 626, 0, 34, "middle")
];

/** What each station is in the novel, shown when the station is opened. Chapters in brackets. */
export const stationStories = {
  xiliang: "西凉太守马腾的地方。马腾入许昌被害，长子马超尽起西凉之兵报仇，身后还有韩遂的八部军马。（第 57–58 回）",
  bailangshan: "曹操追袁尚、袁熙，深入沙漠，在白狼山大破乌桓。回军时郭嘉已死，留下一封书，定了辽东。（第 33 回）",
  yinkengdong: "蛮王孟获的老家。祝融夫人的飞刀、木鹿大王的虎豹、乌戈国的藤甲军，都是从这里搬出来的。（第 89–90 回）",
  changan: "董卓烧了洛阳，把天子迁到长安。王允用貂蝉设下连环计，吕布在殿门外一戟刺死了董卓。（第 6、8–9 回）",
  tongguan: "马超杀到潼关。曹操割了胡须、弃了红袍才逃得性命；许褚与马超斗了二百多合不分胜负，索性卸了盔甲，赤着上身再战。（第 58–59 回）",
  luoyang: "汉的旧都。董卓在这里废了少帝；七十多年后，司马炎在这里受禅称帝，三分归了晋。（第 3–4、119–120 回）",
  hulaoguan: "十八路诸侯讨董卓，吕布在关下无人能敌。张飞先出，关公、刘备相继上前，三匹马围住他转灯儿般厮杀。（第 5 回）",
  guandu: "曹操与袁绍相持，粮草将尽。许攸来投，献计夜袭乌巢；一把火烧掉了袁绍七十万大军的粮。（第 30 回）",
  tongquetai: "曹操平了河北，在邺城漳河边筑铜雀台。台成之日大宴文武，武将射箭夺锦袍，文官献诗。（第 34、56 回）",
  taoyuan: "涿郡张飞庄后的桃园。刘备、关羽、张飞祭告天地，结为兄弟：不求同年同月同日生，只愿同年同月同日死。（第 1 回）",
  xuzhou: "陶谦三次要把徐州让给刘备。后来吕布夺了去，曹操又夺了去，刘备得而复失，兄弟三人在这里失散。（第 12、14、24 回）",
  baimenlou: "下邳城被水淹了。吕布被部下捆了献给曹操，在白门楼上求饶；刘备只说了一句话，他便被缢死。（第 19 回）",
  xuchang: "曹操把天子迎到许都，从此挟天子以令诸侯。青梅煮酒论英雄，许田围猎，都在这里。（第 14、20–21 回）",
  xiaoyaojin: "孙权领十万大军来打合淝。张辽在逍遥津设下埋伏，拆了小师桥；孙权纵马跳过断桥才逃脱，江南小儿听见张辽的名字不敢夜啼。（第 67 回）",
  jieting: "马谡不听王平的话，把营扎在山上。司马懿断了水道，街亭失守；孔明只得用一座空城退了敌兵。（第 95 回）",
  qishan: "孔明北伐，兵出祁山。天水收了姜维，阵前骂死了王朗；前后六次出兵，都从这一带走。（第 92–93 回）",
  wuzhangyuan: "孔明最后一次出兵屯在这里。帐中点起七星灯祈寿，被魏延闯进来扑灭了主灯；秋风里，大星落在营中。（第 103–104 回）",
  dingjunshan: "汉中的门户。老将黄忠依法正之计占了对山，等夏侯渊的兵懈怠了，一马冲下去，把他连头带肩砍为两段。（第 71 回）",
  jiange: "入蜀的咽喉。姜维在这里挡住了钟会的大军，邓艾却从阴平小路裹着毡子滚下摩天岭，直取成都。（第 116–117 回）",
  luofengpo: "庞统骑着刘备换给他的白马走小路。问到地名叫落凤坡，他道号凤雏，心中一惊，乱箭已从山坡上射下来。（第 63 回）",
  chengdu: "刘璋开城出降，刘备自领益州牧。后来他在沔阳进位汉中王，又回到这里即皇帝位；后主也是在这里出降的。（第 65、73、80、118 回）",
  baidicheng: "刘备在夷陵大败，退到白帝城，把馆驿改作永安宫。病重时把孔明从成都请来，把儿子和天下都托付给他。（第 85 回）",
  lushui: "五月渡泸，深入不毛。泸水有毒，要到夜静水冷时才渡得；班师时孔明用面做成馒头，祭了水里的亡魂。（第 88、91 回）",
  xinye: "刘备依附刘表，屯在这座小城。孔明出山后在博望坡烧了一把火，在新野又烧了一把，曹兵两次大败。（第 39–40 回）",
  longzhong: "卧龙冈上的草庐。刘备三次来访，第三次才见到孔明；他未出茅庐，已知天下要三分。（第 37–38 回）",
  changbanpo: "赵云怀抱阿斗，杀透曹军重围，砍倒大旗两面，杀了曹营名将五十余员。张飞在长坂桥上一声大喝，夏侯杰惊得肝胆碎裂，倒撞马下。（第 41–42 回）",
  maicheng: "关公失了荆州，困在麦城，手下只剩三百余人。夜走小路，被长钩套索绊倒了马；父子都不肯降，一同遇害。（第 76–77 回）",
  jingzhou: "刘备向东吴借的，一直不还。关公镇守多年，水淹七军时威震华夏；吕蒙叫兵士扮作商人渡江，一夜之间丢了。（第 54、74–75 回）",
  huarongdao: "曹操赤壁兵败，只剩三百余骑，偏走这条小路。关公念着旧日的恩义，把马头勒回，放他过去了。（第 50 回）",
  yiling: "刘备为关公报仇，连营七百里，扎在山林里避暑。陆逊等到东南风起，一把火烧了四十多座营寨。（第 84 回）",
  chibi: "周瑜打黄盖，庞统献连环计，孔明借来东风。二十只火船撞进曹军水寨，满江都是火。（第 46–49 回）",
  chaisang: "孔明过江到这里，说动了孙权和周瑜。几年后周瑜死了，他又过江来吊丧，哭得东吴众将都信了。（第 43–44、57 回）",
  ruxukou: "东吴在濡须水口筑坞防曹。曹操看见吴军船阵严整，叹道：生子当如孙仲谋。甘宁带一百骑夜劫了曹营。（第 61、68 回）",
  jianye: "孙权把治所迁到秣陵，改名建业，筑了石头城。吴亡在最后：晋兵顺江而下，孙皓出降。（第 61、120 回）"
};

// from, to, length, colour, type, options: { suffix, bend, via, loco }
// Types as the board names them: "ferry" is 天险 (a mountain road or a river crossing, which needs 锦囊,
// the wild card: `loco` says how many), "tunnel" is 埋伏 (a road where an ambush is laid in the novel).
const R = (from, to, length, color, type = "normal", options = {}) => ({ from, to, length, color, type, ...options });
const barrier = (from, to, length, color, options = {}) => R(from, to, length, color, "ferry", { loco: length >= 5 ? 2 : 1, ...options });
const ambush = (from, to, length, color, options = {}) => R(from, to, length, color, "tunnel", options);
export const routes = [
  // 西凉和陇右
  R("xiliang", "jieting", 2, "amber"),
  R("xiliang", "changan", 4, "ivory", "normal", { bend: -18 }),
  R("jieting", "changan", 3, "crimson"),
  R("jieting", "qishan", 2, "emerald"),
  // 进蜀的三条路
  barrier("qishan", "dingjunshan", 2, "violet"),
  ambush("changan", "wuzhangyuan", 2, "obsidian"),
  barrier("wuzhangyuan", "dingjunshan", 2, "rose"),
  barrier("dingjunshan", "jiange", 2, "cobalt"),
  ambush("jiange", "luofengpo", 2, "amber"),
  R("jiange", "chengdu", 2, "gray"),
  R("luofengpo", "chengdu", 2, "ivory"),
  R("chengdu", "baidicheng", 2, "crimson"),
  barrier("baidicheng", "yiling", 2, "emerald"),
  // 南中
  R("chengdu", "lushui", 2, "obsidian"),
  barrier("lushui", "yinkengdong", 3, "amber"),
  barrier("lushui", "jingzhou", 5, "gray", { via: [[400, 866], [520, 858]] }),
  // 中原
  R("changan", "tongguan", 2, "cobalt"),
  ambush("tongguan", "luoyang", 2, "rose"),
  R("luoyang", "hulaoguan", 2, "violet"),
  ambush("hulaoguan", "guandu", 2, "ivory"),
  R("guandu", "xuzhou", 3, "obsidian"),
  R("xuzhou", "baimenlou", 2, "crimson"),
  R("luoyang", "tongquetai", 3, "emerald"),
  R("guandu", "tongquetai", 2, "amber"),
  R("tongquetai", "taoyuan", 3, "cobalt"),
  ambush("taoyuan", "bailangshan", 2, "obsidian"),
  R("taoyuan", "xuzhou", 3, "rose"),
  R("hulaoguan", "xuchang", 2, "gray"),
  R("guandu", "xuchang", 2, "violet"),
  R("xuchang", "xiaoyaojin", 3, "crimson"),
  R("baimenlou", "xiaoyaojin", 3, "emerald"),
  // 荆州
  R("luoyang", "xinye", 2, "gray"),
  ambush("xinye", "xuchang", 2, "cobalt"),
  R("xinye", "longzhong", 2, "ivory"),
  ambush("longzhong", "changbanpo", 2, "crimson"),
  R("changbanpo", "jingzhou", 2, "violet"),
  ambush("jingzhou", "maicheng", 2, "obsidian"),
  R("yiling", "jingzhou", 2, "rose"),
  R("jingzhou", "huarongdao", 2, "emerald"),
  ambush("huarongdao", "chibi", 2, "amber"),
  // 长江
  barrier("chibi", "chaisang", 2, "cobalt"),
  barrier("chibi", "ruxukou", 3, "ivory"),
  R("chaisang", "ruxukou", 3, "violet"),
  R("chaisang", "jianye", 3, "crimson"),
  R("ruxukou", "jianye", 2, "obsidian"),
  barrier("xiaoyaojin", "ruxukou", 2, "rose"),
  barrier("baimenlou", "jianye", 3, "amber")
];

/** Why each route is there, shown when the route is opened. Keyed "from>to" as in the table above. */
export const routeStories = {
  "xiliang>jieting": "陇右的大路。街亭虽小，却是汉中的咽喉；司马懿听说蜀兵把营扎在山上，连夜亲自来看了一遍。（第 95 回）",
  "xiliang>changan": "马超、韩遂起二十万西凉兵东进，先破长安，钟繇弃城退守潼关。（第 58 回）",
  "jieting>changan": "街亭一失，魏兵从关中长驱而来，孔明安排各路人马连夜退回汉中。（第 95–96 回）",
  "jieting>qishan": "孔明在祁山大寨点将，问谁敢去守街亭，马谡立下了军令状。（第 95 回）",
  "qishan>dingjunshan": "出祁山、回汉中，蜀兵来去走的山路；粮草要靠木牛流马往前搬。（第 96、102 回）",
  "changan>wuzhangyuan": "司马懿领兵出长安，在渭水边扎营，与五丈原上的蜀兵对峙；孔明送他女人的衣服，他也不出战。（第 103 回）",
  "wuzhangyuan>dingjunshan": "出斜谷的栈道。孔明死后棺木由这条路运回，遗命葬在定军山，不用砖石，不用祭物。（第 104–105 回）",
  "dingjunshan>jiange": "从汉中入蜀，一路都是栈道。钟会取了汉中，再往前就被姜维挡在剑阁关下。（第 116–117 回）",
  "jiange>luofengpo": "入川的小路，两山狭窄，树木丛杂。张任带三千军抄小路，就埋伏在这样的山坡上。（第 63 回）",
  "jiange>chengdu": "邓艾从阴平偷渡，过江油、涪城、绵竹，诸葛瞻父子战死，前面就是成都。（第 117 回）",
  "luofengpo>chengdu": "庞统死后，孔明从荆州入川，会合张飞、赵云，取了雒城，兵临成都。（第 63–65 回）",
  "chengdu>baidicheng": "出川的水路。刘备起七十五万大军东征，从成都出发，经白帝城下三峡。（第 81–82 回）",
  "baidicheng>yiling": "三峡。刘备的营寨从巫峡、建平一直连到夷陵地界，前后七百里。（第 82–83 回）",
  "chengdu>lushui": "孔明亲领五十万兵南征，说的是攻心为上；一路平了三郡，解了永昌之围，才到泸水。（第 87–88 回）",
  "lushui>yinkengdong": "过了泸水往南，有哑泉、灭泉、黑泉、柔泉四口毒泉，还有瘴气，要等人指点才过得去。（第 89 回）",
  "lushui>jingzhou": "这条路小说里没有：从南中绕到荆州的后门，是为了蜀和荆州之间多一条走法。又远又险，要两张锦囊。",
  "changan>tongguan": "钟繇失了长安，退到潼关；曹洪守了九天，被西凉兵骂得出关，又丢了潼关。（第 58 回）",
  "tongguan>luoyang": "马超在潼关道上追得曹操割须弃袍。再往东，就是曹操赶来时走的大路。（第 58 回）",
  "luoyang>hulaoguan": "虎牢关离洛阳五十里。董卓亲领十五万兵把住这座关，叫吕布在关前扎下大寨。（第 5 回）",
  "hulaoguan>guandu": "关公辞了曹操去寻兄长，一路过关：东岭关、洛阳、汜水关、荥阳，到黄河渡口，斩了六员守将。（第 27 回）",
  "guandu>xuzhou": "刘备在徐州兵败，匹马投了袁绍；后来袁、曹两军就在官渡相持。（第 24、30 回）",
  "xuzhou>baimenlou": "吕布夺了徐州，自己住在下邳。曹操和刘备合兵来攻，决泗水、沂水灌城。（第 18–19 回）",
  "luoyang>tongquetai": "曹操晚年从摩陂班师回到洛阳，要盖建始殿，砍了跃龙祠前的大梨树，从此头风不止。（第 77–78 回）",
  "guandu>tongquetai": "官渡之后，袁绍又败于仓亭，不久病死。曹操一路打下冀州，夜里见金光从地而起，掘出一只铜雀，便在漳河上筑台。（第 31–34 回）",
  "tongquetai>taoyuan": "河北的平原大路。曹操取了冀州，再往北就是幽州；涿郡在幽州地界。（第 33 回）",
  "taoyuan>bailangshan": "出卢龙塞往北，黄沙漠漠，狂风四起，道路崎岖，人马难行。曹操几乎想回兵。（第 33 回）",
  "taoyuan>xuzhou": "三兄弟从涿郡起兵，辗转多年。北海孔融求救，刘备领兵解了围，才来到徐州。（第 11 回）",
  "hulaoguan>xuchang": "关公带着两位嫂嫂离了许都，头一站是东岭关，然后是洛阳、汜水关。（第 27 回）",
  "guandu>xuchang": "官渡离许都不远。曹操军粮将尽，写信回许昌催粮，信使被袁军拿住，许攸就是拿着这封信来的。（第 30 回）",
  "xuchang>xiaoyaojin": "曹操去打汉中，把合淝交给张辽、李典、乐进，留下一个木匣，上写“贼来乃发”。（第 67 回）",
  "baimenlou>xiaoyaojin": "张辽原是吕布的部将，在白门楼被擒，是关公替他求的情；后来他在逍遥津威震江东。（第 19–20、67 回）",
  "luoyang>xinye": "南阳的大路。刘备在汝南兵败，往南投了刘表，刘表叫他屯在新野。（第 31、34 回）",
  "xinye>xuchang": "夏侯惇领十万兵从许昌杀奔新野，在博望坡被孔明一把火烧了回去。（第 39 回）",
  "xinye>longzhong": "刘备带着关、张，从新野到隆中，来回走了三趟；头两趟都没见着人。（第 37–38 回）",
  "longzhong>changbanpo": "刘备弃了新野、樊城，带着十几万百姓往江陵走，一天只走十几里，在当阳被曹操的五千铁骑追上。（第 41 回）",
  "changbanpo>jingzhou": "刘备原想去江陵。长坂坡一败，只得斜投汉津；江陵落到了曹操手里。（第 42 回）",
  "jingzhou>maicheng": "荆州已失，关公腹背受敌，退守麦城。这是一条有去无回的路。（第 76 回）",
  "yiling>jingzhou": "陆逊烧了连营，一路追到鱼腹浦，撞进孔明摆下的八阵图，才退兵。（第 84 回）",
  "jingzhou>huarongdao": "曹操逃出华容道，前面便是南郡，曹仁出城接着了他。（第 50 回）",
  "huarongdao>chibi": "曹操从赤壁逃走，乌林遇赵云，葫芦口遇张飞，最后在华容道撞见关云长。（第 49–50 回）",
  "chibi>chaisang": "孔明随鲁肃坐船到柴桑见孙权；破曹之后，周瑜的病也是在回柴桑的路上重的。（第 43、57 回）",
  "chibi>ruxukou": "顺江而下的水路。东吴的水军在这条江上往来，从夏口到濡须，都是它的门户。（第 61 回）",
  "chaisang>ruxukou": "孙权听了吕蒙的话，差几万兵在濡须水口筑坞，日夜赶工。（第 61 回）",
  "chaisang>jianye": "张纮临终写信劝孙权迁都，说秣陵山川有帝王之气。孙权于是离了柴桑一带，移治建业。（第 61 回）",
  "ruxukou>jianye": "濡须是建业的门户。曹操几次南下都从这里来，都没过得去。（第 61、68 回）",
  "baimenlou>jianye": "从淮南下广陵过江的水路。曹丕亲领龙舟到广陵，望见江南岸连城数百里，一夜之间都是徐盛扎的假城。（第 86 回）",
  "xiaoyaojin>ruxukou": "孙权从逍遥津败回，在濡须收拾军马；曹操领四十万兵到了，两家又在濡须对垒。（第 67–68 回）"
};

// What the table calls its pieces on this map. Display only; the rules do not know these words.
//   兵马    the soldiers and horses a commander leads: one set down on each space of a route
//   锦囊    the sealed silk bags Zhuge Liang hands Zhao Yun, to be opened in order (ch. 54): the wild card
//   军令状  the written pledge Guan Yu gives before Huarong and Ma Su before Jieting (ch. 49, 95): the ticket
//   营寨    a camp: the piece built in a city
// The eight cards are things of the novel, each near its card's colour, all two characters.
export const vocabulary = {
  train: "兵马",
  locomotive: "锦囊",
  ticket: "军令状",
  station: "营寨",
  cards: { crimson: "赤兔", amber: "虎符", emerald: "青梅", cobalt: "青釭", violet: "锦袍", obsidian: "蛇矛", ivory: "羽扇", rose: "桃花" },
  // What is said while an 埋伏 route turns its cards over. {player}, {card}, {wild} and {count} are filled in.
  tunnelMoment: {
    title: "{player} 过这一路",
    paying: "出的是{card}。翻出{card}或{wild}，每张多付一张。",
    spare: "无事",
    clear: "一路无伏兵，不用多付。",
    paid: "中伏！多付 {count} 张，杀了出去。",
    failed: "中伏！还差 {count} 张，付不出，只得退兵。",
    noCards: "牌堆空了，无牌可翻。"
  }
};

const stationById = new Map(stations.map((station) => [station.id, station]));

/** A smooth line through the given points, as closely spaced waypoints (the two ends left out). */
function curveThrough(points, stepsPerSpan = 6) {
  const p = [points[0], ...points, points.at(-1)];
  const out = [];
  for (let i = 1; i < p.length - 2; i += 1) {
    for (let step = i === 1 ? 1 : 0; step < stepsPerSpan; step += 1) {
      const t = step / stepsPerSpan;
      const at = (k) =>
        0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t * t * t);
      out.push({ x: Math.round(at(0)), y: Math.round(at(1)) });
    }
  }
  return out;
}

function storyOf(table, key) {
  if (!table[key]) throw new Error(`no story for ${key}`);
  return table[key];
}

/**
 * The quote as the snapshot holds it: the words (a passage cut off mid-sentence ends in an ellipsis),
 * who says them or what they are written on, and the chapter. A line of plain narration has neither.
 */
function quoteOf(table, key) {
  if (!table[key]) {
    if (process.argv.includes("--draft")) return undefined;
    throw new Error(`no quote for ${key}`);
  }
  const [text, chapter, from = {}] = table[key];
  const cut = text.replace(/[，、；：]$/, "");
  return { text: `${cut}${/[。！？”’]$/.test(cut) ? "" : "……"}`, ...from, source: `第 ${chapter} 回` };
}

/** The quote as a field, or nothing while the tables are still being filled (`--draft`). */
function withQuote(table, key) {
  const quote = quoteOf(table, key);
  return quote ? { quote } : {};
}

export function waypointsFor(route) {
  const a = stationById.get(route.from);
  const b = stationById.get(route.to);
  if (route.via) return curveThrough([[a.x, a.y], ...route.via, [b.x, b.y]]);
  if (!route.bend) return [];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const nx = dy / length;
  const ny = -dx / length;
  return [0.25, 0.5, 0.75].map((t) => {
    const lift = route.bend * (1 - (2 * t - 1) ** 2 * 0.55);
    return { x: Math.round(a.x + dx * t + nx * lift), y: Math.round(a.y + dy * t + ny * lift) };
  });
}

/** Stand-in coordinates: north is up the sheet and east is to the right. */
const pseudoGeo = (station) => ({ lat: Math.round((board.height - station.y) / 1.5) / 10, lon: Math.round(station.x / 1.2) / 10 });

export const routeId = (route) => `${route.from}-${route.to}${route.suffix ? `-${route.suffix}` : ""}`;

export function buildMap() {
  return {
    schemaVersion: 1,
    mapId: "sanguo-v1",
    name: "三国演义 · 三分天下",
    // The table is in Chinese on this map: every sentence, not only the names.
    lang: "zh-Hans",
    board,
    typeLabelOverrides: { ferry: "天险", tunnel: "埋伏" },
    vocabulary,
    stations: stations.map((station) => ({
      id: station.id,
      name: station.name,
      label: station.name,
      active: true,
      tier: station.tier,
      ...pseudoGeo(station),
      boardX: station.x,
      boardY: station.y,
      labelDx: station.dx,
      labelDy: station.dy,
      labelAnchor: station.anchor,
      story: storyOf(stationStories, station.id),
      ...withQuote(stationQuotes, station.id)
    })),
    routes: routes.map((route) => ({
      id: routeId(route),
      from: route.from,
      to: route.to,
      length: route.length,
      color: route.color,
      type: route.type,
      ...(route.loco !== undefined ? { locomotiveCost: route.loco } : {}),
      waypoints: waypointsFor(route),
      story: storyOf(routeStories, `${route.from}>${route.to}`),
      ...withQuote(routeQuotes, `${route.from}>${route.to}`)
    }))
  };
}

// A ticket is worth the fewest spaces that connect its two stations, so the deck follows the board
// whenever a route length changes. No ticket joins two stations that share a route. The tickets worth
// the most are dealt as the long ones.
// The last is whose ticket it is: the one person of the novel the line is about, printed on the ticket.
const T = (from, to, story, person) => ({ from, to, story, person });
export const LONG_TICKET_COUNT = 8;
export const ticketList = [
  // 一个人的一生
  T("taoyuan", "baidicheng", "刘备：从桃园里的一拜，到白帝城的托孤。（第 1、85 回）", "刘备"),
  T("taoyuan", "maicheng", "关羽：桃园里排行第二的那一个，最后走的是麦城。（第 1、77 回）", "关羽"),
  T("taoyuan", "changbanpo", "张飞：桃园原是他庄后的园子；长坂桥上他一个人喝退了曹操的大军。（第 1、42 回）", "张飞"),
  T("longzhong", "wuzhangyuan", "诸葛亮：二十七岁出草庐，五十四岁星落五丈原。（第 38、104 回）", "诸葛亮"),
  T("guandu", "chibi", "曹操：官渡以少胜多，赤壁以多败于少。（第 30、49 回）", "曹操"),
  T("changan", "baimenlou", "吕布：在长安一戟刺死了义父董卓，在白门楼被一条绳子缢死。（第 9、19 回）", "吕布"),
  T("xiliang", "chengdu", "马超：西凉起兵报父仇，兵败后辗转投了刘备，成都城下一露面，刘璋就降了。（第 58、65 回）", "马超"),
  T("changbanpo", "chengdu", "阿斗：长坂坡上赵云怀里睡着的孩子，后来在成都做了四十一年皇帝。（第 41、118 回）", "阿斗"),
  T("changbanpo", "dingjunshan", "赵云：长坂坡怀抱阿斗杀透重围；汉水边大开营门，一人一枪立在门外，刘备说他一身都是胆。（第 41、71 回）", "赵云"),
  T("luofengpo", "longzhong", "伏龙、凤雏，两人得一，可安天下。刘备两个都得了，一个折在落凤坡。（第 35、63 回）", "庞统"),
  T("jiange", "luoyang", "姜维守住了剑阁，没守住蜀汉；后主被送到洛阳，说此间乐，不思蜀。（第 116、119 回）", "姜维"),
  T("jieting", "baidicheng", "马谡：刘备在白帝城临终时说过，此人言过其实，不可大用。孔明没有听。（第 85、96 回）", "马谡"),
  T("xuzhou", "chengdu", "陶谦三次让徐州，刘备都不肯受；二十年后取同宗刘璋的成都，他受了。（第 12、65 回）", "刘备"),
  // 全图最远的几张
  T("bailangshan", "yinkengdong", "曹操北征乌桓到白狼山，孔明南征孟获到银坑洞：一个极北，一个极南。（第 33、90 回）", "孟获"),
  T("bailangshan", "luofengpo", "两个早死的谋士：郭嘉北征路上病倒，留在易州，曹操回军时他已死了；庞统中箭死在落凤坡。（第 33、63 回）", "郭嘉"),
  T("xiliang", "jianye", "从西凉到江东。曹操两头都要防：马超在西，孙权在东。（第 57–58 回）", "曹操"),
  T("taoyuan", "chengdu", "涿郡卖草鞋的人，三十多年后在成都即了皇帝位。（第 1、80 回）", "刘备"),
  T("luoyang", "jianye", "晋兵水陆二十余万伐吴，王濬的楼船顺江而下，石头城上竖起降旗：三分归一统。（第 120 回）", "司马炎"),
  T("yinkengdong", "wuzhangyuan", "孔明先南征，七擒孟获，后方安了，才六出祁山。（第 87–104 回）", "诸葛亮"),
  T("bailangshan", "chibi", "曹操平了北方，回头便下江南：他以为剩下的事不难了。（第 33、48 回）", "曹操"),
  // 赤壁前后
  T("xinye", "chibi", "孔明初出茅庐：博望、新野两把火之后，是赤壁的一场大火。（第 39–49 回）", "诸葛亮"),
  T("longzhong", "chaisang", "孔明只身过江，在东吴的堂上与张昭等人辩了一场。（第 43 回）", "诸葛亮"),
  T("tongquetai", "chibi", "孔明把《铜雀台赋》念给周瑜听：揽二乔于东南兮，乐朝夕之与共。周瑜当场大怒。（第 44 回）", "周瑜"),
  T("xuchang", "huarongdao", "关公在许都受过曹操的厚待，挂印封金而去；这笔账，在华容道还了。（第 25–27、50 回）", "关羽"),
  T("tongguan", "huarongdao", "曹操两次险些丢了性命：潼关割须弃袍，华容道上向关公求情。（第 50、58 回）", "曹操"),
  T("changbanpo", "chaisang", "长坂坡败后，刘备退到江夏，派孔明去柴桑求孙权。（第 42–43 回）", "诸葛亮"),
  T("jingzhou", "jianye", "刘备过江招亲，带着孙夫人逃回荆州；周瑜赔了夫人又折兵。（第 54–55 回）", "刘备"),
  T("xuchang", "jianye", "曹操得了荆州，写信给孙权：今统雄兵百万，上将千员，欲与将军会猎于江夏。（第 43 回）", "曹操"),
  // 荆州
  T("maicheng", "jianye", "吕蒙白衣渡江取了荆州。关公的首级送到孙权面前，孙权又转送给了曹操。（第 75–77 回）", "吕蒙"),
  T("maicheng", "luoyang", "曹操在洛阳打开木匣，见关公面如平日，笑问：云长公别来无恙？那颗头口开目动，须发皆张。（第 77 回）", "关羽"),
  T("maicheng", "chengdu", "关公的死讯传到成都，刘备哭倒在地，三天水米不进。（第 77–78 回）", "关羽"),
  T("yiling", "taoyuan", "桃园里说过同年同月同日死。关、张都不在了，刘备不听劝，起倾国之兵伐吴。（第 1、81 回）", "刘备"),
  T("baidicheng", "jianye", "刘备死后，邓芝出使东吴，见了油鼎也不怕，说动孙权重新联蜀。（第 86 回）", "邓芝"),
  T("xuzhou", "xinye", "刘备失了徐州，投袁绍，奔汝南，投刘表，最后落脚在新野。（第 24–34 回）", "刘备"),
  T("longzhong", "chengdu", "隆中对里说的：先取荆州为家，后取西川建基业。这张军令状就是那篇话。（第 38 回）", "诸葛亮"),
  T("luofengpo", "jingzhou", "庞统一死，孔明只得离开荆州入川，把荆州交给了关公：后来的事从这里起。（第 63 回）", "庞统"),
  // 中原
  T("taoyuan", "hulaoguan", "三兄弟头一回扬名天下，是在虎牢关前。（第 5 回）", "张飞"),
  T("guandu", "bailangshan", "袁绍官渡兵败，两个儿子一路往北逃，直逃到乌桓、辽东。（第 30–33 回）", "袁绍"),
  T("xiliang", "xuchang", "马腾奉诏入许昌，想除掉曹操，事情败露，父子三人都被杀了。（第 57 回）", "马腾"),
  T("xiliang", "tongguan", "马超带西凉兵杀到潼关，要为父亲报仇。（第 58 回）", "马超"),
  T("dingjunshan", "xiaoyaojin", "曹操在西边取汉中，孙权就在东边打合淝；后来夏侯渊死在定军山，张辽在逍遥津成了名。（第 67、71 回）", "张辽"),
  // 北伐与南征
  T("qishan", "luoyang", "《出师表》里写的：兴复汉室，还于旧都。旧都是洛阳，孔明只走到祁山。（第 91–92 回）", "诸葛亮"),
  T("chengdu", "changan", "魏延献计：给他五千精兵，出子午谷，十天可到长安。孔明没有用。（第 92 回）", "魏延"),
  T("qishan", "chengdu", "孔明出祁山正占上风，后主在成都听了流言，下诏叫他回来；下一次又被李严一封假书骗回。（第 100–101 回）", "诸葛亮"),
  T("yinkengdong", "baidicheng", "刘备在白帝城一死，南中就反了。孔明先和了东吴，再去收孟获。（第 85–87 回）", "孟获"),
  T("dingjunshan", "baidicheng", "定军山一战，刘备得了汉中，进位汉中王；没过几年，他病死在白帝城。（第 71–73、85 回）", "黄忠"),
  T("lushui", "qishan", "渡泸水是为了没有后顾之忧，出祁山才是孔明想做的事。（第 88、92 回）", "诸葛亮")
];

/** The fewest spaces, and the fewest routes, between every two stations. */
export function shortestPaths() {
  return shortestPathsBetween(stations, routes);
}

export function buildTickets() {
  const { spaces, hops } = shortestPaths();
  const built = ticketList.map((ticket) => {
    if (hops[ticket.from][ticket.to] < 2) {
      throw new Error(`ticket ${ticket.from}-${ticket.to} joins two stations that share a route`);
    }
    return { id: `t-${ticket.from}-${ticket.to}`, from: ticket.from, to: ticket.to, points: spaces[ticket.from][ticket.to], story: ticket.story, person: ticket.person };
  });
  const byPoints = [...built].sort((a, b) => b.points - a.points);
  const long = new Set(byPoints.slice(0, LONG_TICKET_COUNT).map((ticket) => ticket.id));
  return { schemaVersion: 1, ticketSetId: "sanguo-v1-tickets", long: built.filter((ticket) => long.has(ticket.id)), regular: built.filter((ticket) => !long.has(ticket.id)) };
}

/** How long each space of each route is drawn, shortest first: a quick look before the layout tests. */
function spaceReport() {
  return routes
    .map((route) => {
      const a = stationById.get(route.from);
      const b = stationById.get(route.to);
      const points = [[a.x, a.y], ...waypointsFor(route).map((point) => [point.x, point.y]), [b.x, b.y]];
      let total = 0;
      for (let i = 1; i < points.length; i += 1) total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      return { id: routeId(route), length: route.length, total: Math.round(total), space: Math.round(spaceLength(total, route.length, points.length > 2)) };
    })
    .sort((left, right) => left.space - right.space);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = buildMap();
  const tickets = buildTickets();
  writeFileSync(path.join(outDir, "map.json"), `${JSON.stringify(map, null, 2)}\n`);
  writeFileSync(path.join(outDir, "tickets.json"), `${JSON.stringify(tickets, null, 2)}\n`);
  const spaces = routes.reduce((sum, route) => sum + route.length, 0);
  console.log(`wrote ${path.relative(rootDir, outDir)}: ${map.stations.length} stations, ${map.routes.length} routes, ${spaces} spaces, ${tickets.long.length + tickets.regular.length} tickets`);
  if (process.argv.includes("--tickets")) {
    for (const ticket of [...tickets.long, ...tickets.regular]) console.log(String(ticket.points).padStart(3), ticket.from, "-", ticket.to);
  }
  if (process.argv.includes("--spaces")) {
    for (const row of spaceReport()) console.log(String(row.space).padStart(4), `x${row.length}`, String(row.total).padStart(4), row.id);
  }
}
