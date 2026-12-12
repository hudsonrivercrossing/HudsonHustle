// The Journey to the West map (after the Ming novel 《西游记》), written once as tables and turned into
// the snapshot's map.json and tickets.json.
//   node scripts/config/xiyou-map-source.mjs
// The sheet is a scroll of the novel's world, not of any real country: the West (Lingshan) is at the
// left edge and the Eastern Ocean (Huaguoshan) at the right, Heaven runs along the top and the Southern
// Sea and the Underworld along the bottom. The pilgrims' road is the band in the middle. The novel gives
// the order of its places and almost never their bearings, so the road is laid out as three rows that
// the journey snakes through, column by column; every station on it keeps its place in the order.
// Stations have no real latitude or longitude. The lat and lon written to map.json are made from the
// board position (see `pseudoGeo`) only because the snapshot format asks for them.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(rootDir, "configs/hudson-hustle/releases/xiyou");

export const board = { width: 1200, height: 900, padX: 90, padY: 90 };

// id, name, tier, board x/y, label dx/dy/anchor
const S = (id, name, tier, x, y, dx, dy, anchor) => ({ id, name, tier, x, y, dx, dy, anchor });
export const stations = [
  // 南赡部洲：大唐
  S("changan", "长安", "anchor", 1030, 455, 16, 6, "start"),
  // 取经路，第一列（自上而下）
  S("wuxingshan", "五行山", "first-ring", 915, 300, 14, -14, "start"),
  S("gaolaozhuang", "高老庄", "other", 905, 455, 14, 28, "start"),
  S("liushahe", "流沙河", "first-ring", 925, 610, 16, 6, "start"),
  // 第二列（自下而上）
  S("wuzhuangguan", "五庄观", "first-ring", 795, 630, 12, 30, "start"),
  S("baihuling", "白虎岭", "other", 770, 480, 14, 28, "start"),
  S("baoxiangguo", "宝象国", "first-ring", 790, 330, 14, -14, "start"),
  // 第三列（自上而下）
  S("pingdingshan", "平顶山", "first-ring", 655, 300, 14, -14, "start"),
  S("wujiguo", "乌鸡国", "other", 640, 450, 14, 28, "start"),
  S("huoyundong", "火云洞", "first-ring", 660, 605, 16, 6, "start"),
  // 第四列（自下而上）
  S("chechiguo", "车迟国", "other", 530, 635, -12, 30, "end"),
  S("tongtianhe", "通天河", "anchor", 510, 485, 14, 28, "start"),
  S("nverguo", "女儿国", "first-ring", 525, 335, 14, -14, "start"),
  // 第五列（自上而下）
  S("huoyanshan", "火焰山", "anchor", 395, 300, 14, -14, "start"),
  S("jisaiguo", "祭赛国", "other", 380, 455, 14, 28, "start"),
  S("zhuziguo", "朱紫国", "first-ring", 400, 610, 14, -14, "start"),
  // 第六列（自下而上）
  S("shituoling", "狮驼岭", "first-ring", 275, 630, 12, 30, "start"),
  S("biqiuguo", "比丘国", "other", 255, 485, 14, 28, "start"),
  S("wudidong", "无底洞", "first-ring", 268, 335, 14, -14, "start"),
  // 西牛贺洲的尽头
  S("tianzhuguo", "天竺国", "first-ring", 165, 425, -14, -12, "end"),
  S("lingshan", "灵山", "anchor", 60, 540, 0, 34, "middle"),
  S("sanxingdong", "三星洞", "other", 120, 150, 0, -18, "middle"),
  // 东胜神洲和东洋大海
  S("huaguoshan", "花果山", "anchor", 1135, 290, -4, -18, "middle"),
  S("penglai", "蓬莱", "other", 1090, 110, 0, -18, "middle"),
  S("longgong", "东海龙宫", "other", 1140, 520, -14, 30, "middle"),
  // 天上和地下
  S("tiangong", "天宫", "anchor", 600, 90, 0, -18, "middle"),
  S("putuoshan", "普陀山", "anchor", 650, 835, 0, 34, "middle"),
  S("difu", "地府", "other", 1050, 700, 16, 6, "start")
];

/** What each station is in the novel, shown when the station is opened. Chapters in brackets. */
export const stationStories = {
  changan: "大唐的都城。水陆大会上观音显了本相，玄奘领旨西行；多年后带着真经回到这里。（第 12–13、100 回）",
  wuxingshan: "如来翻掌化作五行山，把大闹天宫的猴王压在山下五百年。唐僧揭去山顶的金字帖，收他做了大徒弟。（第 7、14 回）",
  gaolaozhuang: "乌斯藏国界上的庄子。高太公招的女婿渐渐现了猪相，悟空变作小姐等他上门，收了八戒。（第 18–19 回）",
  liushahe: "八百里流沙河，鹅毛也浮不起。木叉带着红葫芦来，悟净项下的九个骷髅结成法船，渡了师父。（第 22 回）",
  wuzhuangguan: "万寿山镇元大仙的道观。人参果被偷，果树被推倒，悟空访遍海上三岛，最后请来观音的甘露。（第 24–26 回）",
  baihuling: "尸魔三次变化来哄唐僧，三次被悟空打杀。唐僧写下一纸贬书，把悟空赶回了花果山。（第 27 回）",
  baoxiangguo: "公主被黄袍怪摄在碗子山波月洞十三年。唐僧被变作一只老虎，八戒只得去花果山请回悟空。（第 28–31 回）",
  pingdingshan: "莲花洞的金角、银角两个魔头，带着葫芦、净瓶、宝剑、扇子和幌金绳——原是给老君看炉的两个童子。（第 32–35 回）",
  wujiguo: "国王被推在御花园的井里三年，夜里到宝林寺向唐僧托梦。悟空上兜率宫讨来一粒还魂丹。（第 36–39 回）",
  huoyundong: "号山枯松涧，圣婴大王红孩儿的三昧真火，龙王的雨也浇不灭。观音借来天罡刀化作莲台收了他。（第 40–42 回）",
  chechiguo: "虎力、鹿力、羊力三位国师当道，和尚都在做苦工。求雨、坐禅、隔板猜枚，又赌砍头、剖腹、下油锅。（第 44–46 回）",
  tongtianhe: "径过八百里，亘古少人行。陈家庄年年献童男童女给灵感大王；观音提着竹篮收了金鱼。老鼋驮他们过河，回程又把他们淬下水去。（第 47–49、99 回）",
  nverguo: "西梁女国。误饮了子母河的水，要去解阳山取落胎泉；女王要招唐僧为夫，出了城他又被蝎子精摄去。（第 53–55 回）",
  huoyanshan: "八百里火焰，四周寸草不生。悟空三调芭蕉扇，与牛魔王赌斗变化，连扇四十九扇，才断绝了火根。（第 59–61 回）",
  jisaiguo: "金光寺塔上的宝贝被盗，一寺的和尚蒙冤带枷。唐僧扫塔，悟空拿住两个小妖，往碧波潭讨回舍利。（第 62–63 回）",
  zhuziguo: "金圣宫娘娘被赛太岁摄去，国王一病三年。悟空揭了黄榜，悬丝诊脉，再去麒麟山獬豸洞会那妖王。（第 68–71 回）",
  shituoling: "八百里狮驼岭，青狮、白象、大鹏三个魔头。悟空以为师父已被吃了，上灵山去见如来。（第 74–77 回）",
  biqiuguo: "国丈要一千一百一十一个小儿的心肝做药引。悟空连夜把鹅笼摄走，南极寿星来领回了他的白鹿。（第 78–79 回）",
  wudidong: "陷空山的老鼠精，洞里周围有三百余里。悟空拿着她供的牌位上天，告了托塔李天王一状。（第 80–83 回）",
  tianzhuguo: "真公主被风刮到布金禅寺，在彩楼上抛绣球招驸马的是月宫的玉兔。太阴星君亲自来收她回去。（第 93–95 回）",
  lingshan: "凌云渡上一只无底的船，唐僧脱了凡胎。雷音寺里先传的是无字白本，回头才换了有字的真经。（第 98 回）",
  sanxingdong: "西牛贺洲，灵台方寸山，斜月三星洞。须菩提祖师给石猴取名孙悟空，传他七十二般变化和筋斗云。（第 1–2 回）",
  huaguoshan: "东胜神洲傲来国。山顶的仙石迸出一个石猴，跳进水帘洞做了美猴王，后来竖起“齐天大圣”的旗。（第 1–7 回）",
  penglai: "东洋大海上的仙境，福、禄、寿三星在松荫下着棋。悟空为医活人参果树，先到这里求方。（第 26 回）",
  longgong: "悟空来讨兵器，拿走了重一万三千五百斤的天河定底神珍铁，又向四海龙王要了一身披挂。（第 3 回）",
  tiangong: "弼马温、蟠桃园、兜率宫的金丹、八卦炉。后来路上每逢难处，悟空总要到南天门来查一查妖精的来历。（第 4–7 回）",
  putuoshan: "南海落伽山，观音的道场。取经人是她寻来的，三个徒弟是她安排的，悟空一路上来得最多的也是这里。（第 8、17、26、42、49 回）",
  difu: "幽冥界。悟空睡里被勾到这里，一笔勾了猴属的生死簿；后来唐太宗也来走过一遭。（第 3、10–11 回）"
};

// from, to, length, colour, type, options: { twin, suffix, bend, via, loco }
// Types as the board names them: "ferry" is 筋斗云 (a road through the sky or over the sea, and the
// ones that need locomotives say so with `loco`), "tunnel" is 劫难 (a stretch of road with a demon on it).
const R = (from, to, length, color, type = "normal", options = {}) => ({ from, to, length, color, type, ...options });
const cloud = (from, to, length, color, options = {}) => R(from, to, length, color, "ferry", { loco: length >= 6 ? 2 : 1, ...options });
const ordeal = (from, to, length, color, options = {}) => R(from, to, length, color, "tunnel", options);
export const routes = [
  // 取经路：按小说的行程先后
  ordeal("changan", "wuxingshan", 3, "crimson"),
  R("wuxingshan", "gaolaozhuang", 2, "amber"),
  ordeal("gaolaozhuang", "liushahe", 3, "cobalt"),
  R("liushahe", "wuzhuangguan", 2, "violet"),
  R("wuzhuangguan", "baihuling", 2, "rose"),
  ordeal("baihuling", "baoxiangguo", 3, "obsidian"),
  ordeal("baoxiangguo", "pingdingshan", 2, "ivory"),
  R("pingdingshan", "wujiguo", 2, "emerald"),
  ordeal("wujiguo", "huoyundong", 3, "crimson"),
  ordeal("huoyundong", "chechiguo", 2, "obsidian"),
  R("chechiguo", "tongtianhe", 2, "violet"),
  ordeal("tongtianhe", "nverguo", 3, "ivory"),
  ordeal("nverguo", "huoyanshan", 2, "crimson"),
  R("huoyanshan", "jisaiguo", 2, "cobalt"),
  R("jisaiguo", "zhuziguo", 2, "amber"),
  ordeal("zhuziguo", "shituoling", 2, "gray"),
  ordeal("shituoling", "biqiuguo", 3, "emerald"),
  ordeal("biqiuguo", "wudidong", 2, "rose"),
  R("wudidong", "tianzhuguo", 2, "amber"),
  R("tianzhuguo", "lingshan", 3, "crimson"),
  // 近道：小说里没有，为了每一段都有第二条路
  R("changan", "gaolaozhuang", 2, "emerald"),
  R("gaolaozhuang", "baihuling", 2, "gray"),
  R("wuzhuangguan", "huoyundong", 2, "gray"),
  R("pingdingshan", "nverguo", 2, "gray"),
  R("chechiguo", "zhuziguo", 2, "gray"),
  R("jisaiguo", "biqiuguo", 2, "gray"),
  R("biqiuguo", "tianzhuguo", 2, "obsidian"),
  // 西牛贺洲的两头
  cloud("shituoling", "lingshan", 4, "violet"),
  R("sanxingdong", "lingshan", 4, "emerald"),
  R("sanxingdong", "wudidong", 3, "ivory"),
  // 东胜神洲和东洋大海
  R("huaguoshan", "changan", 3, "ivory"),
  R("huaguoshan", "longgong", 2, "cobalt"),
  R("penglai", "huaguoshan", 3, "amber"),
  ordeal("huaguoshan", "difu", 4, "obsidian"),
  ordeal("changan", "difu", 3, "violet"),
  // 上天的筋斗云
  cloud("huaguoshan", "tiangong", 6, "crimson", { bend: -30 }),
  cloud("penglai", "tiangong", 5, "violet", { bend: -12 }),
  cloud("tiangong", "wuxingshan", 5, "rose"),
  cloud("tiangong", "pingdingshan", 4, "cobalt"),
  cloud("tiangong", "nverguo", 5, "amber"),
  cloud("tiangong", "wudidong", 6, "obsidian", { bend: 26 }),
  // 下南海的筋斗云
  cloud("putuoshan", "liushahe", 5, "emerald", { bend: -34 }),
  cloud("putuoshan", "wuzhuangguan", 4, "ivory"),
  cloud("putuoshan", "huoyundong", 4, "rose"),
  cloud("putuoshan", "zhuziguo", 5, "cobalt"),
  cloud("longgong", "putuoshan", 6, "gray", { via: [[1152, 690], [1080, 815], [860, 866]] })
];

/** Why each route is there, shown when the route is opened. Keyed "from>to" as in the table above. */
export const routeStories = {
  "changan>wuxingshan": "出长安，过法门寺、巩州、河州卫，在双叉岭折了两个从人，才到两界山下。（第 13–14 回）",
  "wuxingshan>gaolaozhuang": "鹰愁涧收了白龙马，观音院丢了袈裟又讨回，然后是高老庄。（第 15–18 回）",
  "gaolaozhuang>liushahe": "浮屠山受了乌巢禅师的《心经》，黄风岭吃了三昧神风的亏，前面是流沙河。（第 19–22 回）",
  "liushahe>wuzhuangguan": "黎山老母和观音、普贤、文殊化作母女试禅心，八戒被吊在树上一夜。（第 23 回）",
  "wuzhuangguan>baihuling": "医活了果树，与镇元大仙结为兄弟，辞别上路。（第 26–27 回）",
  "baihuling>baoxiangguo": "悟空走后，唐僧在黑松林里自己撞进了黄袍怪的波月洞。（第 28 回）",
  "baoxiangguo>pingdingshan": "值日功曹变作樵夫来报信：前面平顶山莲花洞，妖精画了和尚的图像，专等唐僧。（第 32 回）",
  "pingdingshan>wujiguo": "还了老君五件宝贝，走到敕建宝林寺借宿。（第 35–36 回）",
  "wujiguo>huoyundong": "山坳里吊着一个赤条条的小儿叫救命，唐僧非要悟空背他。（第 40 回）",
  "huoyundong>chechiguo": "中间隔着黑水河。鼍龙变作艄公把唐僧摄下水去，西海龙王的太子来拿了他。（第 43 回）",
  "chechiguo>tongtianhe": "离了车迟国一路向西，天晚时听见水声，路旁石碑上写着“通天河”。（第 47 回）",
  "tongtianhe>nverguo": "老鼋驮过了河；金兜山的独角兕大王用一个白圈子套走了所有的兵器，老君来牵回他的青牛。（第 49–52 回）",
  "nverguo>huoyanshan": "毒敌山的蝎子精；悟空打死强盗又被赶走，六耳猕猴假扮他，二猴一路打到如来面前。（第 55–58 回）",
  "huoyanshan>jisaiguo": "过了火焰山，秋末冬初到祭赛国，城里的和尚披枷戴锁沿门乞化。（第 62 回）",
  "jisaiguo>zhuziguo": "八百里荆棘岭的木仙庵，小雷音寺的黄眉，七绝山的稀柿衕。（第 64–67 回）",
  "zhuziguo>shituoling": "盘丝洞的七个女妖，黄花观的百眼魔君。（第 72–73 回）",
  "shituoling>biqiuguo": "如来收了大鹏，文殊、普贤各领回坐骑，出了狮驼国向西。（第 77–78 回）",
  "biqiuguo>wudidong": "黑松林里又绑着一个喊救命的女子，唐僧又要救。（第 80 回）",
  "wudidong>tianzhuguo": "灭法国、隐雾山，再往前的凤仙郡、玉华州、金平府已是天竺的外郡。（第 84–93 回）",
  "tianzhuguo>lingshan": "铜台府寇员外斋僧，离灵山只有八百里了。（第 96–98 回）",
  "changan>gaolaozhuang": "近道（小说里没有）。观音东来寻取经人，也是先过福陵山、再过五行山到的长安。（第 8 回）",
  "gaolaozhuang>baihuling": "近道（小说里没有）。",
  "wuzhuangguan>huoyundong": "近道（小说里没有）。",
  "pingdingshan>nverguo": "近道（小说里没有）。",
  "chechiguo>zhuziguo": "近道（小说里没有）。",
  "jisaiguo>biqiuguo": "近道（小说里没有）。",
  "biqiuguo>tianzhuguo": "近道（小说里没有）。",
  "shituoling>lingshan": "悟空一个筋斗云上灵山，如来带着文殊、普贤同来狮驼国。（第 77 回）",
  "sanxingdong>lingshan": "同在西牛贺洲。这条路小说里没有。",
  "sanxingdong>wudidong": "这条路小说里没有，是为了西边多一条走法。",
  "huaguoshan>changan": "猴王撑着木筏漂到南赡部洲，在人间学了八九年的言语礼数。（第 1 回）",
  "huaguoshan>longgong": "水帘洞铁板桥下的水直通东海龙宫。（第 3 回）",
  "penglai>huaguoshan": "都在东洋大海上。悟空求医树的方子，头一处找的就是蓬莱。（第 26 回）",
  "huaguoshan>difu": "两个勾死人把悟空的魂灵索到幽冥界，他一路棒打出来。（第 3 回）",
  "changan>difu": "唐太宗的魂到阴司走了一遭，崔判官替他添了二十年阳寿。（第 10–11 回）",
  "huaguoshan>tiangong": "太白金星两次来招安：头一次做弼马温，第二次是有官无禄的齐天大圣。（第 3–4 回）",
  "penglai>tiangong": "这条路小说里没有，是为了花果山上天多一条走法。",
  "tiangong>wuxingshan": "悟空一路打到灵霄殿外，如来把他压在五行山下。（第 7 回）",
  "tiangong>pingdingshan": "太上老君来讨还五件宝贝，领回两个童子。（第 35 回）",
  "tiangong>nverguo": "悟空到东天门光明宫请昴日星官，一声鸡叫，蝎子精现了原身。（第 55 回）",
  "tiangong>wudidong": "悟空告了御状，李天王和哪吒带兵下陷空山。（第 83 回）",
  "putuoshan>liushahe": "悟空到南海，观音叫木叉带着葫芦去唤悟净。（第 22 回）",
  "putuoshan>wuzhuangguan": "观音带着净瓶里的甘露水来到五庄观，果树又活了。（第 26 回）",
  "putuoshan>huoyundong": "悟空被真火烧得不轻，八戒又被捉，只得亲自到南海请观音。（第 42 回）",
  "putuoshan>zhuziguo": "观音赶来救下赛太岁——那是她跨的金毛犼。（第 71 回）",
  "longgong>putuoshan": "从东洋大海到南海。悟空在东海借不来能灭火的雨，转头就去了落伽山。（第 41–42 回）"
};

/**
 * A line of the novel for each station, shown to the whole table when a station is built there: the
 * words, the chapter they are from, and who says them (`speaker`) or what they are written on or part
 * of (`where`). A speaker who is someone in disguise is given as who they really are. Each is one unbroken passage of the hundred-chapter text on
 * zh.wikisource.org, changed only from traditional to simplified characters and to modern punctuation.
 */
export const stationQuotes = {
  changan: ["谁肯领朕旨意，上西天拜佛求经？", 12, { speaker: "唐太宗" }],
  wuxingshan: ["拜毕，上前将六个金字轻轻揭下。只闻得一阵香风，劈手把压帖儿刮在空中", 14],
  gaolaozhuang: ["此处乃是乌斯藏国界之地，唤做高老庄。一庄人家有大半姓高，故此唤做高老庄。", 18, { speaker: "高才" }],
  liushahe: ["八百流沙界，三千弱水深。鹅毛飘不起，芦花定底沉。", 22, { where: "流沙河岸石碑" }],
  wuzhuangguan: ["长生不老神仙府；与天同寿道人家。", 24, { where: "五庄观二门春联" }],
  baihuling: ["猴头，执此为照，再不要你做徒弟了；如再与你相见，我就堕了阿鼻地狱。", 27, { speaker: "唐僧" }],
  baoxiangguo: ["那里有座城，叫做宝象国。我是那国王的第三个公主，乳名叫做百花羞。", 29, { speaker: "百花羞公主" }],
  pingdingshan: ["我也不与你交兵，我且叫你一声，你敢应我么？", 34, { speaker: "银角大王" }],
  wujiguo: ["他陡起凶心，扑通的把寡人推下井内，将石板盖住井口", 37, { speaker: "乌鸡国国王" }],
  huoyundong: ["这火不是燧人钻木，又不是老子炮丹，非天火，非野火，乃是妖魔修炼成真三昧火。", 41, { where: "写三昧火的诗" }],
  chechiguo: ["会砍下头来，又能安上；剖腹剜心，还再长完；滚油锅里，又能洗澡。", 46, { speaker: "虎力大仙" }],
  tongtianhe: ["三个大字乃“通天河”，十个小字乃“径过八百里，亘古少行人”。", 47, { where: "通天河边石碑" }],
  nverguo: ["我们这一国尽是女人，更无男子，故此见了你们欢喜。", 53, { speaker: "西梁女国老婆婆" }],
  huoyanshan: ["却有八百里火焰，四周围寸草不生。若过得山，就是铜脑盖，铁身躯，也要化成汁哩。", 59, { speaker: "火焰山老者" }],
  jisaiguo: ["我当时离了长安，在法门寺里立愿：上西方逢庙烧香，遇寺拜佛，见塔扫塔。", 62, { speaker: "唐僧" }],
  zhuziguo: ["若见不得生人面啊，我会悬丝诊脉。", 68, { speaker: "孙悟空" }],
  shituoling: ["此山叫做八百里狮驼岭。中间有座狮驼洞。洞里有三个魔头。", 74, { speaker: "太白金星" }],
  biqiuguo: ["单用着一千一百一十一个小儿的心肝，煎汤服药。", 78, { speaker: "比丘国驿丞" }],
  wudidong: ["大圣伏在洞边上，仔细往下看处，咦！深啊，周围足有三百余里。", 82],
  tianzhuguo: ["与你对敌的这个妖邪，是我广寒宫捣玄霜仙药之玉兔也。", 95, { speaker: "太阴星君" }],
  lingshan: ["那船儿来得至近，原来是一只无底的船儿。", 98],
  sanxingdong: ["此山叫做灵台方寸山，山中有座斜月三星洞", 1, { speaker: "樵夫" }],
  huaguoshan: ["碣上有一行楷书大字，镌着“花果山福地，水帘洞洞天”。", 1, { where: "水帘洞石碣" }],
  penglai: ["见白云洞外，松阴之下，有三个老儿围棋，观局者是寿星，对局者是福星、禄星。", 26],
  longgong: ["紧挨箍有镌成的一行字，唤做：“如意金箍棒，重一万三千五百斤。”", 3, { where: "金箍棒上镌字" }],
  tiangong: ["常言道：‘皇帝轮流做，明年到我家。’只教他搬出去，将天宫让与我，便罢了", 7, { speaker: "孙悟空" }],
  putuoshan: ["他是落伽山上慈悲主，潮音洞里活观音。", 8, { where: "赞观音的赋" }],
  difu: ["那城上有一铁牌，牌上有三个大字，乃“幽冥界”。", 3, { where: "幽冥界城上铁牌" }]
};

/**
 * The same for each route, shown when the route is claimed. A route the novel does not have takes a
 * line about the road or the country from a chapter set at one of its two ends.
 */
export const routeQuotes = {
  "changan>wuxingshan": ["此山唤做两界山，东半边属我大唐所管，西半边乃是鞑靼的地界。", 13, { speaker: "刘伯钦" }],
  "wuxingshan>gaolaozhuang": ["我记得此处叫做蛇盘山鹰愁涧，想必是涧里水响。", 15, { speaker: "孙悟空" }],
  "gaolaozhuang>liushahe": ["路途虽远，终须有到之日，却只是魔瘴难消。", 19, { speaker: "乌巢禅师" }],
  "liushahe>wuzhuangguan": ["只听得林深处高声叫道：“师父啊，绷杀我了，救我一救，下次再不敢了。”", 23],
  "wuzhuangguan>baihuling": ["那镇元子与行者结为兄弟，两人情投意合，决不肯放，又安排管待，一连住了五六日。", 27],
  "baihuling>baoxiangguo": ["仔细看处，原来是一座宝塔，金顶放光。", 28],
  "baoxiangguo>pingdingshan": ["那西进的长老，暂停片时，我有一言奉告：此山有一伙毒魔狠怪，专吃你东来西去的人哩。", 32, { speaker: "日值功曹" }],
  "pingdingshan>wujiguo": ["把这青天为屋瓦，日月作窗棂，四山五岳为梁柱，天地犹如一敞厅。", 36, { speaker: "孙悟空" }],
  "wujiguo>huoyundong": ["赤条条的身上无衣，将麻绳捆了手足，高吊在那松树梢头，口口声声只叫：“救人，救人！”", 40],
  "huoyundong>chechiguo": ["唐僧下马道：“徒弟，这水怎么如此浑黑？”八戒道：“是那家泼了靛缸了。”", 43],
  "chechiguo>tongtianhe": ["又行不多时，只听得滔滔浪响。八戒道：“罢了，来到尽头路了。”", 47],
  "tongtianhe>nverguo": ["那老鼋又叫：“大圣，不要打船，我送你师徒过去。”", 49],
  "nverguo>huoyanshan": ["人有二心生祸灾，天涯海角致疑猜。", 58, { where: "写真假猴王的诗" }],
  "huoyanshan>jisaiguo": ["不一日行过了八百之程，师徒们散诞逍遥，向西而去。正值秋末冬初时序", 62],
  "jisaiguo>zhuziguo": ["那岭上荆棘丫叉，薜萝牵绕，虽是有道路的痕迹，左右却都是荆刺棘针。", 64],
  "zhuziguo>shituoling": ["那叫做盘丝岭。岭下有洞，叫做盘丝洞。洞里有七个妖精。", 72, { speaker: "盘丝岭土地" }],
  "shituoling>biqiuguo": ["请如来收了众怪，解脱三藏师徒之难，离狮驼城西行。又经数月，早值冬天。", 78],
  "biqiuguo>wudidong": ["附葛攀藤，近前观之。只见那大树上绑着一个女子", 80],
  "wudidong>tianzhuguo": ["此处乃天竺外郡，地名凤仙郡。连年干旱，郡侯差我等在此出榜，招求法师祈雨救民也。", 87, { speaker: "凤仙郡官员" }],
  "tianzhuguo>lingshan": ["此间到灵山只有八百里路，苦不远也。", 96, { speaker: "寇员外" }],
  "changan>gaolaozhuang": ["师徒们行了五七日荒路，忽一日天色将晚，远远的望见一村人家。", 18],
  "gaolaozhuang>baihuling": ["万古常含元气老，千峰巍列日光寒。", 27, { where: "写山的赋" }],
  "wuzhuangguan>huoyundong": ["根接昆仑脉，顶摩霄汉中。白鹤每来栖桧柏，玄猿时复挂藤萝。", 24, { where: "写万寿山的赋" }],
  "pingdingshan>nverguo": ["说不尽沿路饥餐渴饮，夜住晓行。却又值三春景候", 32],
  "chechiguo>zhuziguo": ["真个是迎风冒雪，戴月披星。行够多时，又值早春天气。", 44],
  "jisaiguo>biqiuguo": ["野菊残英落，新梅嫩蕊生。村村纳禾稼，处处食香羹。", 62, { where: "写初冬景的赋" }],
  "biqiuguo>tianzhuguo": ["唐僧四众餐风宿水，一路平宁，行有半个多月。忽一日，见座高山。", 93],
  "shituoling>lingshan": ["急翻身，驾起筋斗云，径投天竺，那里消一个时辰，早望见灵山不远。", 77],
  "sanxingdong>lingshan": ["果然西方佛地，与他处不同：见了些琪花瑶草，古柏苍松", 98],
  "sanxingdong>wudidong": ["出深林，找上路径，过一山坡，约有七八里远，果然望见一座洞府。", 1],
  "huaguoshan>changan": ["飘洋过海寻仙道，立志潜心建大功。", 1, { where: "写猴王出海的诗" }],
  "huaguoshan>longgong": ["我们这铁板桥下，水通东海龙宫。", 3, { speaker: "四老猴" }],
  "penglai>huaguoshan": ["急纵筋斗云，别了五庄观，径上东洋大海。在半空中，快如掣电，疾如流星，早到蓬莱仙境。", 26],
  "huaguoshan>difu": ["我老孙超出三界外，不在五行中，已不伏他管辖，怎么朦胧，又敢来勾我？", 3, { speaker: "孙悟空" }],
  "changan>difu": ["陛下宽心勿虑，还有二十年阳寿。此一来已是对案明白，请返本还阳。", 11, { speaker: "阎王" }],
  "huaguoshan>tiangong": ["玉帝传旨道：“就除他做个弼马温罢。”", 4],
  "penglai>tiangong": ["金光万道滚红霓，瑞气千条喷紫雾。", 4, { where: "写南天门的赋" }],
  "tiangong>wuxingshan": ["被佛祖翻掌一扑，把这猴王推出西天门外，将五指化作金、木、水、火、土五座联山", 7],
  "tiangong>pingdingshan": ["一个是我看金炉的童子，一个是我看银炉的童子。只因他偷了我的宝贝，走下界来", 35, { speaker: "太上老君" }],
  "tiangong>nverguo": ["你去东天门里光明宫告求昴日星官，方能降伏。", 55, { speaker: "观音菩萨" }],
  "tiangong>wudidong": ["等老孙执此牌位，径上天堂玉帝前告个御状，教天王爷儿们还我师父。", 83, { speaker: "孙悟空" }],
  "putuoshan>liushahe": ["你可将此葫芦，同孙悟空到流沙河水面上，只叫‘悟净’，他就出来了。", 22, { speaker: "观音菩萨" }],
  "putuoshan>wuzhuangguan": ["我这净瓶底的甘露水，善治得仙树灵苗。", 26, { speaker: "观音菩萨" }],
  "putuoshan>huoyundong": ["菩萨听说，心中大怒道：“那泼妖敢变我的模样？”恨了一声，将手中宝珠、净瓶往海心里扑的一掼。", 42],
  "putuoshan>zhuziguo": ["他是我跨的个金毛犼。因牧童盹睡，失于防守，这孽畜咬断铁索走来", 71, { speaker: "观音菩萨" }],
  "longgong>putuoshan": ["慌得他去请四海龙王助雨，又不能灭得我三昧真火，被我烧了一个小发昏", 42, { speaker: "红孩儿" }]
};

/**
 * The quote as the snapshot holds it: the words (a passage cut off mid-sentence ends in an ellipsis),
 * who says them or what they are written on, and the chapter. A line of plain narration has neither.
 */
function quoteOf(table, key) {
  if (!table[key]) throw new Error(`no quote for ${key}`);
  const [text, chapter, from = {}] = table[key];
  const cut = text.replace(/[，、；：]$/, "");
  return { text: `${cut}${/[。！？”’]$/.test(cut) ? "" : "……"}`, ...from, source: `第 ${chapter} 回` };
}

// What the table calls its pieces on this map. Display only; the rules do not know these words.
//   脚力      what Guanyin calls the dragon horse, a mount for the road (ch. 15): one set down on each space of a route
//   七十二变  the seventy-two transformations Wukong learns (ch. 2): the wild card, which stands for any other
//   通关文牒  the travel pass the Tang emperor gives, stamped by each kingdom on the way (ch. 29): the ticket
//   土地庙    the shrine of the local earth god, whom Wukong calls up wherever he needs to know the ground,
//             and which he once turned himself into (ch. 6): the piece built in a city
// The eight cards are things of the novel, each near its card's colour.
export const vocabulary = {
  train: "脚力",
  locomotive: "七十二变",
  ticket: "通关文牒",
  station: "土地庙",
  cards: { crimson: "袈裟", amber: "紧箍", emerald: "芭蕉扇", cobalt: "净瓶", violet: "葫芦", obsidian: "钉钯", ivory: "人参果", rose: "蟠桃" },
  // What is said while a 劫难 route turns its cards over. {player}, {card}, {wild} and {count} are filled in.
  tunnelMoment: {
    title: "{player} 闯这一难",
    paying: "出的是{card}。翻出{card}或{wild}，每张多付一张。",
    spare: "无碍",
    clear: "一路无事，不用多付。",
    paid: "遇妖！多付 {count} 张，过了这一难。",
    failed: "遇妖！还差 {count} 张，付不出，这一难没过。",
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

function waypointsFor(route) {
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

/** Stand-in coordinates for a world that has none: north is up the sheet and east is to the right. */
const pseudoGeo = (station) => ({ lat: Math.round((board.height - station.y) / 1.5) / 10, lon: Math.round(station.x / 1.2) / 10 });

export const routeId = (route) => `${route.from}-${route.to}${route.suffix ? `-${route.suffix}` : ""}`;

export function buildMap() {
  return {
    schemaVersion: 1,
    mapId: "xiyou-v1",
    name: "西游记 · 十万八千里",
    // The table is in Chinese on this map: every sentence, not only the names.
    lang: "zh-Hans",
    board,
    typeLabelOverrides: { ferry: "筋斗云", tunnel: "劫难" },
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
      quote: quoteOf(stationQuotes, station.id)
    })),
    routes: routes.map((route) => ({
      id: routeId(route),
      from: route.from,
      to: route.to,
      length: route.length,
      color: route.color,
      type: route.type,
      ...(route.loco !== undefined ? { locomotiveCost: route.loco } : {}),
      ...(route.twin ? { twinGroup: route.twin } : {}),
      waypoints: waypointsFor(route),
      story: storyOf(routeStories, `${route.from}>${route.to}`),
      quote: quoteOf(routeQuotes, `${route.from}>${route.to}`)
    }))
  };
}

// A ticket is worth the fewest spaces that connect its two stations, so the deck follows the board
// whenever a route length changes. No ticket joins two stations that share a route. The tickets worth
// the most are dealt as the long ones.
const T = (from, to, story) => ({ from, to, story });
export const LONG_TICKET_COUNT = 7;
export const ticketList = [
  // 大行程
  T("changan", "lingshan", "十万八千里，从东土大唐到西天灵山。（第 13–98 回）"),
  T("huaguoshan", "lingshan", "仙石里迸出的猴子，到头来受封斗战胜佛。（第 1、100 回）"),
  T("sanxingdong", "huaguoshan", "祖师赶他下山，悟空一个筋斗云，不到一个时辰就回了花果山。（第 2 回）"),
  T("huaguoshan", "huoyanshan", "当年在花果山结拜的七兄弟，牛魔王是大哥；五百年后为一把扇子反目。（第 3–4、59–61 回）"),
  T("penglai", "biqiuguo", "当年在蓬莱看棋的南极寿星寻鹿而来，领回了偷下界做国丈的白鹿。（第 79 回）"),
  T("tiangong", "difu", "真假两个悟空从南天门打到阴司森罗殿，谛听听出来了，却不敢说。（第 58 回）"),
  T("putuoshan", "lingshan", "观音在灵山领了如来的法旨，往东土寻一个取经人。（第 8 回）"),
  T("changan", "tongtianhe", "陈家庄的老者说，东土到这里有五万四千里。（第 47 回）"),
  T("tongtianhe", "lingshan", "后半程。回来时老鼋问起托的那句话，唐僧答不出，连人带经落了水。（第 49–99 回）"),
  T("sanxingdong", "changan", "石猴在南赡部洲学了人的样子，又漂过西海，才在西牛贺洲访到祖师。（第 1 回）"),
  T("wuxingshan", "tianzhuguo", "从大唐的西界到天竺国的都城。（第 14–93 回）"),
  T("lingshan", "liushahe", "观音东来，头一个遇见的是流沙河里的卷帘大将，叫他在此等候取经人。（第 8 回）"),
  // 一难接一难
  T("liushahe", "baoxiangguo", "师徒四人头一回走散，又在宝象国重聚。（第 22–31 回）"),
  T("baoxiangguo", "huoyundong", "平顶山、乌鸡国，然后是号山的红孩儿。（第 31–40 回）"),
  T("huoyundong", "nverguo", "红孩儿的叔叔如意真仙守着落胎泉，正等着孙悟空来。（第 42、53 回）"),
  T("tongtianhe", "wudidong", "通天河的金鱼是观音池里养的，无底洞的老鼠是李天王的义女：妖精多半有来头。（第 49、83 回）"),
  T("wujiguo", "jisaiguo", "宝林寺的和尚不肯留宿，金光寺的和尚披着枷锁：一处吃了僧人的闭门羹，一处替僧人洗了冤。（第 36、62 回）"),
  T("liushahe", "shituoling", "八百里流沙河，八百里狮驼岭。（第 22、74 回）"),
  T("chechiguo", "biqiuguo", "车迟国的三个国师，比丘国的国丈，都是哄住了国王的道人。（第 44、78 回）"),
  T("wujiguo", "shituoling", "乌鸡国井边的假国王，狮驼岭的大魔头，现了原身都是文殊菩萨座下的青毛狮子。（第 39、77 回）"),
  T("huoyundong", "huoyanshan", "红孩儿是牛魔王和罗刹女的儿子。悟空去借扇子，先被问的就是这笔账。（第 42、59 回）"),
  T("wuxingshan", "huoyanshan", "悟空在五行山下压了五百年；他蹬倒丹炉落下的火，也在这里烧了五百年。（第 7、60 回）"),
  T("gaolaozhuang", "lingshan", "高老庄的女婿一路嚷着散伙，到底走到了灵山，做了净坛使者。（第 19、100 回）"),
  T("nverguo", "tianzhuguo", "女王要招他为夫，公主的绣球也偏打中他。（第 54、93 回）"),
  T("changan", "shituoling", "离长安越远，魔头越大；到狮驼岭，连悟空也放声哭了一场。（第 13–77 回）"),
  T("pingdingshan", "zhuziguo", "金角、银角是老君的童子，赛太岁是观音的坐骑：两处的妖精都有主人来领。（第 35、71 回）"),
  // 求援与来历
  T("baoxiangguo", "huaguoshan", "白龙马含泪求八戒，八戒驾云去花果山，用激将法请回了大师兄。（第 30–31 回）"),
  T("baihuling", "huaguoshan", "悟空被贬，独自回花果山，重竖了齐天大圣的旗。（第 27–28 回）"),
  T("wujiguo", "tiangong", "悟空上离恨天兜率宫，向老君磨了半天，讨来一粒九转还魂丹。（第 39 回）"),
  T("tongtianhe", "putuoshan", "观音不曾梳妆就进了竹林，编一只篮子，收了莲花池里走掉的金鱼。（第 49 回）"),
  T("nverguo", "putuoshan", "观音化作提篮的老妈妈来指点：要降蝎子精，须到光明宫请昴日星官。（第 55 回）"),
  T("gaolaozhuang", "putuoshan", "观音东来，在福陵山劝化了错投猪胎的天蓬元帅，给他起名猪悟能。（第 8 回）"),
  T("wuxingshan", "putuoshan", "观音路过五行山，许了悟空一条出路；后来又是她送来的紧箍。（第 8、14 回）"),
  T("changan", "putuoshan", "观音带着锦襕袈裟和九环锡杖，变作疥癞游僧到长安街上叫卖。（第 12 回）"),
  T("wuzhuangguan", "penglai", "蓬莱、方丈、瀛洲，三岛的神仙都说医不活这棵树。（第 26 回）"),
  T("penglai", "putuoshan", "三岛都没有方子，悟空才转去落伽山。（第 26 回）"),
  T("huoyundong", "longgong", "悟空到东洋大海请龙王下雨，谁知三昧真火遇水更旺。（第 41 回）"),
  T("chechiguo", "longgong", "虎力大仙烧符请雨，悟空在半空拦住了风婆、雷公和四海龙王。（第 45 回）"),
  T("wuxingshan", "longgong", "悟空受不得唐僧絮叨，一气回了东海，龙王拿圯桥进履的画劝他回头。（第 14 回）"),
  T("tiangong", "longgong", "东海龙王上表玉帝，告花果山的妖仙强坐水宅，索去了龙宫的神珍铁。（第 3 回）"),
  T("huoyanshan", "tiangong", "火焰山本是悟空蹬倒八卦炉时落下的几块砖。（第 60 回）"),
  T("tianzhuguo", "tiangong", "玉兔偷开玉关金锁逃出广寒宫；太阴星君带着姮娥仙子来领她回去。（第 95 回）"),
  T("pingdingshan", "putuoshan", "老君说，是海上菩萨向他借了三次，才叫两个童子在此托化妖魔，试取经人的真心。（第 35 回）"),
  T("difu", "lingshan", "二猴从阴司又打到雷音寺，如来说出了六耳猕猴的名字。（第 58 回）")
];

/** The fewest spaces, and the fewest routes, between every two stations. */
export function shortestPaths() {
  const ids = stations.map((station) => station.id);
  const spaces = Object.fromEntries(ids.map((a) => [a, Object.fromEntries(ids.map((b) => [b, a === b ? 0 : Infinity]))]));
  const hops = structuredClone(spaces);
  for (const route of routes) {
    spaces[route.from][route.to] = spaces[route.to][route.from] = Math.min(spaces[route.from][route.to], route.length);
    hops[route.from][route.to] = hops[route.to][route.from] = 1;
  }
  for (const table of [spaces, hops]) {
    for (const k of ids) for (const a of ids) for (const b of ids) table[a][b] = Math.min(table[a][b], table[a][k] + table[k][b]);
  }
  return { spaces, hops };
}

export function buildTickets() {
  const { spaces, hops } = shortestPaths();
  const built = ticketList.map((ticket) => {
    if (hops[ticket.from][ticket.to] < 2) {
      throw new Error(`ticket ${ticket.from}-${ticket.to} joins two stations that share a route`);
    }
    return { id: `t-${ticket.from}-${ticket.to}`, from: ticket.from, to: ticket.to, points: spaces[ticket.from][ticket.to], story: ticket.story };
  });
  const byPoints = [...built].sort((a, b) => b.points - a.points);
  const long = new Set(byPoints.slice(0, LONG_TICKET_COUNT).map((ticket) => ticket.id));
  return { schemaVersion: 1, ticketSetId: "xiyou-v1-tickets", long: built.filter((ticket) => long.has(ticket.id)), regular: built.filter((ticket) => !long.has(ticket.id)) };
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
}
