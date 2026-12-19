import type { BotDifficulty, NameLanguage } from "@hudson-hustle/game-core";

/**
 * What the bots are called. Every bot is somebody: a figure the map's own place, period or book
 * would recognise. Each map climbs one ladder a player can read at a glance (on Xiyou: imps, demon
 * kings, immortals, buddhas), so a name says how strong the bot is. Three figures of a kind on each
 * rung, because a table seats at most three bots and they never share a name. A name is shown in at
 * most four Chinese characters or twelve Latin letters: a seat is narrow on a phone.
 */
type BotNameSet = Record<BotDifficulty, readonly [string, string, string]>;

/** Used by any map that has no set of its own. */
const defaultNames: BotNameSet = {
  // Muddlers, railway legends, engineers, great minds.
  easy: ["Don Quixote", "Sancho Panza", "Mr Toad"],
  standard: ["Casey Jones", "John Henry", "Dr Watson"],
  hard: ["Stephenson", "Brunel", "James Watt"],
  expert: ["Sherlock", "Moriarty", "Irene Adler"]
};

const newYorkNames: BotNameSet = {
  // Folk tales, city figures, tycoons, the people who made the city.
  easy: ["Van Winkle", "Ichabod", "Brom Bones"],
  standard: ["Henry Hudson", "Nellie Bly", "La Guardia"],
  hard: ["Rockefeller", "J. P. Morgan", "Carnegie"],
  expert: ["Hamilton", "Roebling", "Robert Moses"]
};

const silkRoadNames: BotNameSet = {
  // Frontier poets, travellers, generals, emperors.
  easy: ["王维", "岑参", "王之涣"],
  standard: ["玄奘", "法显", "马可波罗"],
  hard: ["霍去病", "卫青", "班超"],
  expert: ["汉武帝", "唐太宗", "成吉思汗"]
};

const namesByConfigId: Record<string, BotNameSet> = {
  "v0.3-atlantic-hoboken": newYorkNames,
  "v0.4-flushing-newark-airport": newYorkNames,
  "v0.5-river-crossings": newYorkNames,
  // Fairy-tale children, rogues, scientists, rulers.
  berlin: {
    easy: ["Hänsel", "Gretel", "Rotkäppchen"],
    standard: ["Münchhausen", "Eulenspiegel", "Köpenick"],
    hard: ["Humboldt", "Planck", "Einstein"],
    expert: ["Friedrich", "Wilhelm I", "Bismarck"]
  },
  // Passers-by, travelling companions, Reform Club gentlemen, Verne's masterminds.
  "eighty-days": {
    easy: ["Proctor", "Obadiah", "Bunsby"],
    standard: ["Passepartout", "Aouda", "Fix"],
    hard: ["Phileas Fogg", "Stuart", "Ralph"],
    expert: ["Captain Nemo", "Robur", "Barbicane"]
  },
  // Fable folk, poets and heroines, statesmen and generals, the philosophers.
  henan: {
    easy: ["愚公", "杞人", "守株人"],
    standard: ["花木兰", "杜甫", "白居易"],
    hard: ["岳飞", "包青天", "张良"],
    expert: ["老子", "庄子", "鬼谷子"]
  },
  // Duds, travellers, generals, the sages of war, arms and wit.
  china: {
    easy: ["阿斗", "赵括", "南郭先生"],
    standard: ["徐霞客", "郑和", "鉴真"],
    hard: ["韩信", "白起", "戚继光"],
    expert: ["孙武", "关羽", "诸葛亮"]
  },
  // Folk-tale boys, travellers, warlords, the unifiers.
  japan: {
    easy: ["桃太郎", "金太郎", "一寸法師"],
    standard: ["松尾芭蕉", "伊能忠敬", "水戸黄門"],
    hard: ["武田信玄", "上杉謙信", "真田幸村"],
    expert: ["織田信長", "豊臣秀吉", "徳川家康"]
  },
  // Imps, demon kings, immortals, buddhas.
  xiyou: {
    easy: ["小钻风", "奔波儿灞", "伶俐虫"],
    standard: ["金角大王", "银角大王", "黄风大王"],
    hard: ["二郎神", "太上老君", "托塔天王"],
    expert: ["如来佛祖", "观音菩萨", "弥勒佛"]
  },
  // Men the novel laughs at, steady captains, generals who held a front alone, the three great strategists.
  sanguo: {
    easy: ["蒋干", "潘凤", "邢道荣"],
    standard: ["鲁肃", "黄盖", "许褚"],
    hard: ["张辽", "赵云", "陆逊"],
    expert: ["司马懿", "周瑜", "诸葛亮"]
  },
  "western-regions": silkRoadNames,
  "eurasia-ring": silkRoadNames
};

export function botName(configId: string, difficulty: BotDifficulty, index: number): string {
  const names = (namesByConfigId[configId] ?? defaultNames)[difficulty];
  const name = names[index % names.length];
  return index < names.length ? name : `${name} ${Math.floor(index / names.length) + 1}`;
}

export const botNameTranslations: Record<string, Partial<Record<NameLanguage, string>>> = {
  "Don Quixote": { zh: "堂吉诃德" },
  "Sancho Panza": { zh: "桑丘" },
  "Mr Toad": { zh: "蛤蟆先生" },
  "Casey Jones": { zh: "凯西琼斯" },
  "John Henry": { zh: "约翰亨利" },
  "Dr Watson": { zh: "华生" },
  Stephenson: { zh: "斯蒂芬森" },
  Brunel: { zh: "布鲁内尔" },
  "James Watt": { zh: "瓦特" },
  Sherlock: { zh: "福尔摩斯" },
  Moriarty: { zh: "莫里亚蒂" },
  "Irene Adler": { zh: "艾德勒" },

  "Van Winkle": { zh: "瑞普" },
  Ichabod: { zh: "伊卡博德" },
  "Brom Bones": { zh: "布罗姆" },
  "Henry Hudson": { zh: "哈德逊" },
  "Nellie Bly": { zh: "娜丽布莱" },
  "La Guardia": { zh: "拉瓜迪亚" },
  Rockefeller: { zh: "洛克菲勒" },
  "J. P. Morgan": { zh: "摩根" },
  Carnegie: { zh: "卡内基" },
  Hamilton: { zh: "汉密尔顿" },
  Roebling: { zh: "罗布林" },
  "Robert Moses": { zh: "摩西" },

  Hänsel: { zh: "汉塞尔" },
  Gretel: { zh: "格蕾特" },
  Rotkäppchen: { zh: "小红帽" },
  Münchhausen: { zh: "吹牛男爵" },
  Eulenspiegel: { zh: "捣蛋提尔" },
  Köpenick: { zh: "假上尉" },
  Humboldt: { zh: "洪堡" },
  Planck: { zh: "普朗克" },
  Einstein: { zh: "爱因斯坦" },
  Friedrich: { zh: "腓特烈" },
  "Wilhelm I": { zh: "威廉一世" },
  Bismarck: { zh: "俾斯麦" },

  Proctor: { zh: "普洛克托" },
  Obadiah: { zh: "奥巴代亚" },
  Bunsby: { zh: "班斯比" },
  Passepartout: { zh: "路路通" },
  Aouda: { zh: "艾娥达" },
  Fix: { zh: "费克斯" },
  "Phileas Fogg": { zh: "福克" },
  Stuart: { zh: "斯图尔特" },
  Ralph: { zh: "拉尔夫" },
  "Captain Nemo": { zh: "尼摩船长" },
  Robur: { zh: "罗布尔" },
  Barbicane: { zh: "巴比康" },

  王维: { en: "Wang Wei" },
  岑参: { en: "Cen Shen" },
  王之涣: { en: "Wang Zhihuan" },
  玄奘: { en: "Xuanzang" },
  法显: { en: "Faxian" },
  马可波罗: { en: "Marco Polo" },
  霍去病: { en: "Huo Qubing" },
  卫青: { en: "Wei Qing" },
  班超: { en: "Ban Chao" },
  汉武帝: { en: "Emperor Wu" },
  唐太宗: { en: "Taizong" },
  成吉思汗: { en: "Genghis Khan" },

  愚公: { en: "Yu Gong" },
  杞人: { en: "Qi Worrier" },
  守株人: { en: "Stump Waiter" },
  花木兰: { en: "Mulan" },
  杜甫: { en: "Du Fu" },
  白居易: { en: "Bai Juyi" },
  岳飞: { en: "Yue Fei" },
  包青天: { en: "Judge Bao" },
  张良: { en: "Zhang Liang" },
  老子: { en: "Laozi" },
  庄子: { en: "Zhuangzi" },
  鬼谷子: { en: "Guiguzi" },

  阿斗: { en: "Adou" },
  赵括: { en: "Zhao Kuo" },
  南郭先生: { en: "Mr Nanguo" },
  徐霞客: { en: "Xu Xiake" },
  郑和: { en: "Zheng He" },
  鉴真: { en: "Jianzhen" },
  韩信: { en: "Han Xin" },
  白起: { en: "Bai Qi" },
  戚继光: { en: "Qi Jiguang" },
  孙武: { en: "Sun Tzu" },
  关羽: { en: "Guan Yu" },
  诸葛亮: { en: "Zhuge Liang" },

  桃太郎: { en: "Momotarō" },
  金太郎: { en: "Kintarō" },
  一寸法師: { en: "Issun-bōshi", zh: "一寸法师" },
  松尾芭蕉: { en: "Bashō" },
  伊能忠敬: { en: "Inō Tadataka" },
  水戸黄門: { en: "Mito Kōmon", zh: "水户黄门" },
  武田信玄: { en: "Shingen" },
  上杉謙信: { en: "Kenshin", zh: "上杉谦信" },
  真田幸村: { en: "Yukimura" },
  織田信長: { en: "Nobunaga", zh: "织田信长" },
  豊臣秀吉: { en: "Hideyoshi", zh: "丰臣秀吉" },
  徳川家康: { en: "Ieyasu", zh: "德川家康" },

  小钻风: { en: "Patrol Imp" },
  奔波儿灞: { en: "Benbo'erba" },
  伶俐虫: { en: "Clever Bug" },
  金角大王: { en: "Golden Horn" },
  银角大王: { en: "Silver Horn" },
  黄风大王: { en: "Yellow Wind" },
  二郎神: { en: "Erlang" },
  太上老君: { en: "Laojun" },
  托塔天王: { en: "Pagoda King" },
  如来佛祖: { en: "Buddha" },
  观音菩萨: { en: "Guanyin" },
  弥勒佛: { en: "Maitreya" },

  蒋干: { en: "Jiang Gan" },
  潘凤: { en: "Pan Feng" },
  邢道荣: { en: "Xing Daorong" },
  鲁肃: { en: "Lu Su" },
  黄盖: { en: "Huang Gai" },
  许褚: { en: "Xu Chu" },
  张辽: { en: "Zhang Liao" },
  赵云: { en: "Zhao Yun" },
  陆逊: { en: "Lu Xun" },
  司马懿: { en: "Sima Yi" },
  周瑜: { en: "Zhou Yu" }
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
