import type { BotDifficulty, NameLanguage } from "@hudson-hustle/game-core";

/**
 * What the bots are called. Every bot is somebody: a figure the map's own place, period or book
 * would recognise. A name says how strong the bot is, because each set climbs a ladder: someone
 * famous for getting it wrong, someone who made the journey, someone who mastered it, and on top
 * the ones even the masters answer to.
 * Three names per rung, because a table seats at most three bots.
 */
type BotNameSet = Record<BotDifficulty, readonly [string, string, string]>;

/** Used by any map that has no set of its own. */
const defaultNames: BotNameSet = {
  easy: ["Don Quixote", "Sancho Panza", "Mr Toad"],
  standard: ["Casey Jones", "John Henry", "Dr Watson"],
  hard: ["George Stephenson", "I. K. Brunel", "Sherlock Holmes"],
  expert: ["Professor Moriarty", "Mycroft Holmes", "Irene Adler"]
};

const newYorkNames: BotNameSet = {
  // Washington Irving's Hudson Valley, then people who crossed the harbour, then the ones who owned the rails.
  easy: ["Rip Van Winkle", "Ichabod Crane", "Father Knickerbocker"],
  standard: ["Henry Hudson", "Nellie Bly", "Mayor La Guardia"],
  hard: ["Commodore Vanderbilt", "J. P. Morgan", "Emily Roebling"],
  expert: ["Robert Moses", "DeWitt Clinton", "Alexander Hamilton"]
};

const silkRoadNames: BotNameSet = {
  // Poets who wrote about the road from home, then people who walked it, then the ones who opened it.
  easy: ["王维", "岑参", "王之涣"],
  standard: ["石染典", "慧超", "杜环"],
  hard: ["玄奘", "张骞", "高仙芝"],
  expert: ["汉武帝", "班超", "霍去病"]
};

const namesByConfigId: Record<string, BotNameSet> = {
  "v0.3-atlantic-hoboken": newYorkNames,
  "v0.4-flushing-newark-airport": newYorkNames,
  "v0.5-river-crossings": newYorkNames,
  berlin: {
    // Storybook simpletons, then storybook rogues, then the Berliners who built the machines.
    easy: ["Hans im Glück", "Struwwelpeter", "Zappelphilipp"],
    standard: ["Till Eulenspiegel", "Baron Münchhausen", "Hauptmann von Köpenick"],
    hard: ["Werner von Siemens", "August Borsig", "A. von Humboldt"],
    expert: ["Frederick the Great", "Otto von Bismarck", "Albert Einstein"]
  },
  "eighty-days": {
    // The novel's own ladder: the people Fogg leaves behind, the ones who keep up, and Fogg.
    easy: ["Passepartout", "Colonel Proctor", "Judge Obadiah"],
    standard: ["Detective Fix", "Mrs Aouda", "Sir Francis Cromarty"],
    hard: ["Phileas Fogg", "Captain Speedy", "John Bunsby"],
    // Above Fogg, the author's other travellers.
    expert: ["Captain Nemo", "Michel Strogoff", "Professor Lidenbrock"]
  },
  henan: {
    // Three Henan proverbs about getting nowhere, then three who made their name here, then the giants.
    easy: ["愚公", "杞人", "守株人"],
    standard: ["花木兰", "杜甫", "张择端"],
    hard: ["老子", "岳飞", "包青天"],
    expert: ["鬼谷子", "张衡", "韩非子"]
  },
  china: {
    // Bywords for losing, then the great travellers, then the planners.
    easy: ["阿斗", "赵括", "南郭先生"],
    standard: ["徐霞客", "郑和", "张骞"],
    hard: ["诸葛亮", "孙武", "詹天佑"],
    expert: ["姜子牙", "刘伯温", "李冰"]
  },
  japan: {
    // The Tōkaidō's two comic pilgrims and a man who lost track of time; folk heroes; then the masters.
    easy: ["弥次さん", "喜多さん", "浦島太郎"],
    standard: ["桃太郎", "牛若丸", "松尾芭蕉"],
    hard: ["伊能忠敬", "宮本武蔵", "十河信二"],
    expert: ["織田信長", "徳川家康", "安倍晴明"]
  },
  xiyou: {
    // Errand demons, then demon kings, then the ones even Wukong has to take seriously.
    easy: ["小钻风", "奔波儿灞", "伶俐虫"],
    standard: ["红孩儿", "金角大王", "黄风怪"],
    hard: ["二郎神", "牛魔王", "太上老君"],
    expert: ["如来佛祖", "观音菩萨", "镇元大仙"]
  },
  "western-regions": silkRoadNames,
  "eurasia-ring": silkRoadNames
};

/** The name of the `index`th bot (from 0) at a table of the given difficulty on the given map. */
export function botName(configId: string, difficulty: BotDifficulty, index: number): string {
  const names = (namesByConfigId[configId] ?? defaultNames)[difficulty];
  const name = names[index % names.length];
  // A fourth bot cannot be seated today; if it ever is, it still gets a name of its own.
  return index < names.length ? name : `${name} ${Math.floor(index / names.length) + 1}`;
}

/**
 * Each bot's name in the languages its set was not written in. A bot is seated under the name in its
 * set, and that is the name a game or a room stores; these are only what a reader of another language
 * is shown. Each is the name the figure already goes by in that language: the usual Chinese name of
 * a foreign figure, pinyin (or the long-standing English name) of a Chinese one, romaji of a Japanese one.
 */
export const botNameTranslations: Record<string, Partial<Record<NameLanguage, string>>> = {
  "Don Quixote": { zh: "堂吉诃德" },
  "Sancho Panza": { zh: "桑丘·潘沙" },
  "Mr Toad": { zh: "蛤蟆先生" },
  "Casey Jones": { zh: "凯西·琼斯" },
  "John Henry": { zh: "约翰·亨利" },
  "Dr Watson": { zh: "华生医生" },
  "George Stephenson": { zh: "乔治·斯蒂芬森" },
  "I. K. Brunel": { zh: "布鲁内尔" },
  "Sherlock Holmes": { zh: "福尔摩斯" },
  "Professor Moriarty": { zh: "莫里亚蒂教授" },
  "Mycroft Holmes": { zh: "迈克罗夫特" },
  "Irene Adler": { zh: "艾琳·艾德勒" },

  "Rip Van Winkle": { zh: "瑞普·凡·温克尔" },
  "Ichabod Crane": { zh: "伊卡博德·克兰" },
  "Father Knickerbocker": { zh: "尼克博克老爹" },
  "Henry Hudson": { zh: "亨利·哈德逊" },
  "Nellie Bly": { zh: "娜丽·布莱" },
  "Mayor La Guardia": { zh: "拉瓜迪亚市长" },
  "Commodore Vanderbilt": { zh: "范德比尔特" },
  "J. P. Morgan": { zh: "J. P. 摩根" },
  "Emily Roebling": { zh: "艾米莉·罗布林" },
  "Robert Moses": { zh: "罗伯特·摩西" },
  "DeWitt Clinton": { zh: "德威特·克林顿" },
  "Alexander Hamilton": { zh: "汉密尔顿" },

  "Hans im Glück": { zh: "幸运的汉斯" },
  "Struwwelpeter": { zh: "蓬头彼得" },
  Zappelphilipp: { zh: "坐不住的菲利普" },
  "Till Eulenspiegel": { zh: "梯尔·欧伦施皮格尔" },
  "Baron Münchhausen": { zh: "闵希豪森男爵" },
  "Hauptmann von Köpenick": { zh: "科佩尼克上尉" },
  "Werner von Siemens": { zh: "维尔纳·冯·西门子" },
  "August Borsig": { zh: "奥古斯特·博尔西希" },
  "A. von Humboldt": { zh: "亚历山大·冯·洪堡" },
  "Frederick the Great": { zh: "腓特烈大帝" },
  "Otto von Bismarck": { zh: "俾斯麦" },
  "Albert Einstein": { zh: "爱因斯坦" },

  Passepartout: { zh: "路路通" },
  "Detective Fix": { zh: "费克斯侦探" },
  "Mrs Aouda": { zh: "艾娥达夫人" },
  "Phileas Fogg": { zh: "斐利亚·福克" },
  "Colonel Proctor": { zh: "普洛克托上校" },
  "Judge Obadiah": { zh: "奥巴代亚法官" },
  "Sir Francis Cromarty": { zh: "柯罗马蒂爵士" },
  "Captain Speedy": { zh: "斯皮蒂船长" },
  "John Bunsby": { zh: "约翰·班斯比" },
  "Captain Nemo": { zh: "尼摩船长" },
  "Michel Strogoff": { zh: "米歇尔·斯特罗戈夫" },
  "Professor Lidenbrock": { zh: "黎登布洛克教授" },

  王维: { en: "Wang Wei" },
  岑参: { en: "Cen Shen" },
  王之涣: { en: "Wang Zhihuan" },
  石染典: { en: "Shi Randian" },
  慧超: { en: "Hyecho" },
  杜环: { en: "Du Huan" },
  玄奘: { en: "Xuanzang" },
  张骞: { en: "Zhang Qian" },
  高仙芝: { en: "Gao Xianzhi" },
  汉武帝: { en: "Emperor Wu of Han" },
  班超: { en: "Ban Chao" },
  霍去病: { en: "Huo Qubing" },

  愚公: { en: "Yu Gong" },
  杞人: { en: "The Man of Qi" },
  守株人: { en: "The Stump Watcher" },
  花木兰: { en: "Hua Mulan" },
  杜甫: { en: "Du Fu" },
  张择端: { en: "Zhang Zeduan" },
  老子: { en: "Laozi" },
  岳飞: { en: "Yue Fei" },
  包青天: { en: "Judge Bao" },
  鬼谷子: { en: "Guiguzi" },
  张衡: { en: "Zhang Heng" },
  韩非子: { en: "Han Feizi" },

  阿斗: { en: "Adou" },
  赵括: { en: "Zhao Kuo" },
  南郭先生: { en: "Mr Nanguo" },
  徐霞客: { en: "Xu Xiake" },
  郑和: { en: "Zheng He" },
  诸葛亮: { en: "Zhuge Liang" },
  孙武: { en: "Sun Tzu" },
  詹天佑: { en: "Zhan Tianyou" },
  姜子牙: { en: "Jiang Ziya" },
  刘伯温: { en: "Liu Bowen" },
  李冰: { en: "Li Bing" },

  "弥次さん": { en: "Yaji-san", zh: "弥次" },
  "喜多さん": { en: "Kita-san", zh: "喜多" },
  浦島太郎: { en: "Urashima Tarō", zh: "浦岛太郎" },
  桃太郎: { en: "Momotarō" },
  牛若丸: { en: "Ushiwakamaru" },
  松尾芭蕉: { en: "Matsuo Bashō" },
  伊能忠敬: { en: "Inō Tadataka" },
  宮本武蔵: { en: "Miyamoto Musashi", zh: "宫本武藏" },
  十河信二: { en: "Sogō Shinji" },
  織田信長: { en: "Oda Nobunaga", zh: "织田信长" },
  徳川家康: { en: "Tokugawa Ieyasu", zh: "德川家康" },
  安倍晴明: { en: "Abe no Seimei" },

  小钻风: { en: "Little Wind Cutter" },
  奔波儿灞: { en: "Benbo'erba" },
  伶俐虫: { en: "Clever Bug" },
  红孩儿: { en: "Red Boy" },
  金角大王: { en: "King Golden Horn" },
  黄风怪: { en: "Yellow Wind Demon" },
  二郎神: { en: "Erlang Shen" },
  牛魔王: { en: "Bull Demon King" },
  太上老君: { en: "Taishang Laojun" },
  如来佛祖: { en: "The Buddha" },
  观音菩萨: { en: "Guanyin" },
  镇元大仙: { en: "Master Zhenyuan" }
};

/**
 * A player's name as a reader of `language` is shown it: a bot's name in that language where it has
 * one, and anything else, a person's own name included, exactly as it was given.
 */
export function botNameIn(name: string, language: NameLanguage): string {
  return botNameTranslations[name]?.[language] ?? name;
}

/** Every config id that has a name set of its own, for tests. */
export const botNameConfigIds: readonly string[] = Object.keys(namesByConfigId);
