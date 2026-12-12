import type { BotDifficulty } from "@hudson-hustle/game-core";

/**
 * What the bots are called. Every bot is somebody: a figure the map's own place, period or book
 * would recognise. A name says how strong the bot is, because each set climbs a ladder: someone
 * famous for getting it wrong, someone who made the journey, and someone nobody beats.
 * Three names per rung, because a table seats at most three bots.
 */
type BotNameSet = Record<BotDifficulty, readonly [string, string, string]>;

/** Used by any map that has no set of its own. */
const defaultNames: BotNameSet = {
  easy: ["Don Quixote", "Sancho Panza", "Mr Toad"],
  standard: ["Casey Jones", "John Henry", "Dr Watson"],
  hard: ["George Stephenson", "I. K. Brunel", "Sherlock Holmes"]
};

const newYorkNames: BotNameSet = {
  // Washington Irving's Hudson Valley, then people who crossed the harbour, then the ones who owned the rails.
  easy: ["Rip Van Winkle", "Ichabod Crane", "Father Knickerbocker"],
  standard: ["Henry Hudson", "Nellie Bly", "Mayor La Guardia"],
  hard: ["Commodore Vanderbilt", "J. P. Morgan", "Emily Roebling"]
};

const silkRoadNames: BotNameSet = {
  // Poets who wrote about the road from home, then people who walked it, then the ones who opened it.
  easy: ["王维", "岑参", "王之涣"],
  standard: ["石染典", "慧超", "杜环"],
  hard: ["玄奘", "张骞", "高仙芝"]
};

const namesByConfigId: Record<string, BotNameSet> = {
  "v0.3-atlantic-hoboken": newYorkNames,
  "v0.4-flushing-newark-airport": newYorkNames,
  "v0.5-river-crossings": newYorkNames,
  berlin: {
    // Storybook simpletons, then storybook rogues, then the Berliners who built the machines.
    easy: ["Hans im Glück", "Struwwelpeter", "Zappelphilipp"],
    standard: ["Till Eulenspiegel", "Baron Münchhausen", "Hauptmann von Köpenick"],
    hard: ["Werner von Siemens", "August Borsig", "A. von Humboldt"]
  },
  "eighty-days": {
    // The novel's own ladder: the people Fogg leaves behind, the ones who keep up, and Fogg.
    easy: ["Passepartout", "Colonel Proctor", "Judge Obadiah"],
    standard: ["Detective Fix", "Mrs Aouda", "Sir Francis Cromarty"],
    hard: ["Phileas Fogg", "Captain Speedy", "John Bunsby"]
  },
  henan: {
    // Three Henan proverbs about getting nowhere, then three who made their name here, then the giants.
    easy: ["愚公", "杞人", "守株人"],
    standard: ["花木兰", "杜甫", "张择端"],
    hard: ["老子", "岳飞", "包青天"]
  },
  china: {
    // Bywords for losing, then the great travellers, then the planners.
    easy: ["阿斗", "赵括", "南郭先生"],
    standard: ["徐霞客", "郑和", "张骞"],
    hard: ["诸葛亮", "孙武", "詹天佑"]
  },
  japan: {
    // The Tōkaidō's two comic pilgrims and a man who lost track of time; folk heroes; then the masters.
    easy: ["弥次さん", "喜多さん", "浦島太郎"],
    standard: ["桃太郎", "牛若丸", "松尾芭蕉"],
    hard: ["伊能忠敬", "宮本武蔵", "十河信二"]
  },
  xiyou: {
    // Errand demons, then demon kings, then the ones even Wukong has to take seriously.
    easy: ["小钻风", "奔波儿灞", "伶俐虫"],
    standard: ["红孩儿", "金角大王", "黄风怪"],
    hard: ["二郎神", "牛魔王", "太上老君"]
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

/** Every config id that has a name set of its own, for tests. */
export const botNameConfigIds: readonly string[] = Object.keys(namesByConfigId);
