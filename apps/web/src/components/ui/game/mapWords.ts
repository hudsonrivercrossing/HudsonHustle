import type { MapVocabulary, TrainCardFace } from "@hudson-hustle/game-core";
import { createContext, useContext } from "react";
import { formatCardLabel } from "./formatCardLabel";
import { toChinese, type ChineseHelpers } from "./tableChinese";
import { tableMessages, type TableLanguage, type TableLine, type TableMessageId, type TableMessageParams, type TableVocabulary } from "./tableMessages";

/** What the table calls its pieces on one map. A map with no vocabulary of its own gets the usual words. */
export interface MapWords {
  /** A card face as a word: "Crimson", "Locomotive", or the map's own name for it. */
  card(face: TrainCardFace): string;
  /** The short name printed on the card itself: the wild card reads "Wild" unless the map names it. */
  cardFace(face: TrainCardFace): string;
  /** The noun for that many pieces, without the number: "train", "trains". */
  train(count: number): string;
  locomotive(count: number): string;
  ticket(count: number): string;
  /** The piece a player builds in a city, not the city itself. */
  station(count: number): string;
  /** A sentence written with the usual words, said in the map's, and in Chinese on a Chinese table. "Station" means two things in the
      usual words: the piece a player builds, which the map may rename, and a city on the board, which
      it may not. The sentences that mean a city all say "two stations" (a ticket's two ends), so that
      phrase is left as it is and every other "station" is taken to be the piece. */
  reword(text: string): string;
  /** A sentence with something to fill in, by its id: see tableMessages.ts. Nothing is read back out of it. */
  say<Id extends TableMessageId>(id: Id, params: TableMessageParams[Id]): string;
  /** A line that was made elsewhere: a sentence by id, or one that arrived whole and is looked up as it is. */
  show(line: TableLine): string;
}

/** `say` and `show` for one language's sentences and one map's vocabulary. */
function sayer(language: TableLanguage, vocabulary: TableVocabulary, reword: (text: string) => string): Pick<MapWords, "say" | "show"> {
  const messages = tableMessages[language];
  return {
    say: (id, params) => messages[id](params, vocabulary),
    show: (line) => (typeof line === "string" ? reword(line) : (messages[line.id] as (params: unknown, words: TableVocabulary) => string)(line.params, vocabulary))
  };
}

const plural = (one: string, count: number): string => (count === 1 ? one : `${one}s`);

/**
 * The card that stands in for any colour is written "locomotive" in the sentences of the table, the
 * word a railway map would use. A map that does not name it shows "Wild" on the card's face, so the
 * sentences say "wild card" there too: one name for one card.
 */
function sayWildCard(text: string): string {
  return text.replace(/\b(l|L)ocomotive(s?)\b/g, (_, first: string, many: string) => `${first === "L" ? "Wild" : "wild"} card${many}`);
}

const usualPieces = {
  card: (face: TrainCardFace) => (face === "locomotive" ? "Wild" : formatCardLabel(face)),
  cardFace: (face: TrainCardFace) => (face === "locomotive" ? "Wild" : formatCardLabel(face)),
  train: (count: number) => plural("train", count),
  locomotive: (count: number) => plural("wild card", count),
  ticket: (count: number) => plural("ticket", count),
  station: (count: number) => plural("station", count)
};

/**
 * The vocabulary the English sentences are written with: the map's word where it has one, for one
 * and for many, and the usual word where it has not. Inside a sentence a colour is lower case.
 */
function englishVocabulary(vocabulary: MapVocabulary | undefined): TableVocabulary {
  const named = (face: string): string | undefined => (face === "locomotive" ? vocabulary?.locomotive : vocabulary?.cards?.[face as keyof NonNullable<MapVocabulary["cards"]>]);
  return {
    train: (count) => vocabulary?.train ?? usualPieces.train(count),
    ticket: (count) => vocabulary?.ticket ?? usualPieces.ticket(count),
    station: (count) => vocabulary?.station ?? usualPieces.station(count),
    locomotive: (count) => vocabulary?.locomotive ?? usualPieces.locomotive(count),
    locomotiveAtStart: (count) => vocabulary?.locomotive ?? plural("Wild card", count),
    tunnel: "tunnel",
    card: (face) => named(face) ?? (face === "locomotive" ? "wild card" : face),
    cardName: (face) => named(face) ?? usualPieces.card(face as TrainCardFace),
    wildFace: vocabulary?.locomotive ?? "Wild"
  };
}

const usualWords: MapWords = { ...usualPieces, reword: sayWildCard, ...sayer("en", englishVocabulary(undefined), sayWildCard) };

/** What the pieces and the cards are called in Chinese on a map that has no words of its own for them. */
const chineseNouns = { train: "车厢", locomotive: "百搭牌", ticket: "车票", station: "车站", tunnel: "隧道", ferry: "渡轮" };
const chineseCards: Record<string, string> = { crimson: "绯红", amber: "琥珀", emerald: "翠绿", cobalt: "钴蓝", violet: "紫罗兰", obsidian: "墨黑", ivory: "象牙", rose: "玫瑰" };

/** Where a map is played in Chinese: its language, and what it calls its tunnels and ferries. */
export interface MapWordsSetting {
  lang?: string;
  typeLabels?: Record<string, string>;
}

/**
 * The words of a table in Chinese: the map's own words for its pieces where it has them, the usual
 * Chinese ones where it has not, and every sentence the table knows in Chinese said in Chinese.
 */
function chineseWords(vocabulary: MapVocabulary | undefined, typeLabels: Record<string, string> | undefined): MapWords {
  const card = (face: string): string => (face === "locomotive" ? (vocabulary?.locomotive ?? chineseNouns.locomotive) : (vocabulary?.cards?.[face as keyof NonNullable<MapVocabulary["cards"]>] ?? chineseCards[face] ?? face));
  const helpers: ChineseHelpers = {
    train: vocabulary?.train ?? chineseNouns.train,
    locomotive: vocabulary?.locomotive ?? chineseNouns.locomotive,
    ticket: vocabulary?.ticket ?? chineseNouns.ticket,
    station: vocabulary?.station ?? chineseNouns.station,
    tunnel: typeLabels?.tunnel ?? chineseNouns.tunnel,
    ferry: typeLabels?.ferry ?? chineseNouns.ferry
  };
  const reword = (text: string): string => toChinese(text, helpers) ?? text;
  const wildFace = vocabulary?.locomotive ?? "百搭";
  // Chinese has one form for one and for many, and for a card on a button and inside a sentence.
  const said: TableVocabulary = {
    train: () => helpers.train,
    ticket: () => helpers.ticket,
    station: () => helpers.station,
    locomotive: () => helpers.locomotive,
    locomotiveAtStart: () => helpers.locomotive,
    tunnel: helpers.tunnel,
    card,
    cardName: card,
    wildFace
  };
  return {
    card,
    cardFace: (face) => (face === "locomotive" ? wildFace : card(face)),
    train: () => helpers.train,
    locomotive: () => helpers.locomotive,
    ticket: () => helpers.ticket,
    station: () => helpers.station,
    reword,
    ...sayer("zh", said, reword)
  };
}

/**
 * The words for a map. A word the map does not give keeps its usual form; a word it gives is used for
 * one and for many. A map whose language is Chinese has its whole table in Chinese.
 */
export function mapWords(vocabulary: MapVocabulary | undefined, setting: MapWordsSetting = {}): MapWords {
  if (setting.lang?.toLowerCase().startsWith("zh")) return chineseWords(vocabulary, setting.typeLabels);
  if (!vocabulary) return usualWords;
  const card = (face: TrainCardFace): string | undefined => (face === "locomotive" ? vocabulary.locomotive : vocabulary.cards?.[face]);
  const replacements: Array<[RegExp, string]> = [];
  if (vocabulary.locomotive) replacements.push([/\blocomotives?\b/gi, vocabulary.locomotive]);
  if (vocabulary.train) replacements.push([/\btrains?\b/gi, vocabulary.train]);
  if (vocabulary.ticket) replacements.push([/\btickets?\b/gi, vocabulary.ticket]);
  if (vocabulary.station) replacements.push([/(?<!\btwo )\bstations?\b/gi, vocabulary.station]);
  for (const [color, word] of Object.entries(vocabulary.cards ?? {})) {
    if (word) replacements.push([new RegExp(`\\b${color}\\b`, "gi"), word]);
  }
  // A map that names the wild card has had it replaced above; one that does not gets the usual name.
  const reword = (text: string): string => sayWildCard(replacements.reduce((said, [pattern, word]) => said.replace(pattern, word), text));
  return {
    card: (face) => card(face) ?? usualWords.card(face),
    cardFace: (face) => card(face) ?? usualWords.cardFace(face),
    train: (count) => vocabulary.train ?? usualWords.train(count),
    locomotive: (count) => vocabulary.locomotive ?? usualWords.locomotive(count),
    ticket: (count) => vocabulary.ticket ?? usualWords.ticket(count),
    station: (count) => vocabulary.station ?? usualWords.station(count),
    reword,
    ...sayer("en", englishVocabulary(vocabulary), reword)
  };
}

/**
 * What a table on a Chinese map sets on its root so the map's own font files are used first: the
 * attribute the stylesheet keys on and the family name declared for that map in fonts.css. Nothing
 * for other maps, or when the names are shown translated and the system's faces draw them.
 */
export function mapFaceProps(map: { id: string; lang?: string; namesTranslated?: boolean }): { "data-map-face"?: string; style?: Record<string, string> } {
  if (!map.lang?.toLowerCase().startsWith("zh") || map.namesTranslated) {
    return {};
  }
  return { "data-map-face": map.id, style: { "--map-face": `"Map Names ${map.id}"` } };
}

const MapWordsContext = createContext<MapWords>(usualWords);

/** A line in the usual English words: what a notice's time on screen is measured by, whoever reads it. */
export function usualText(line: TableLine): string {
  return usualWords.show(line);
}

/** Gives everything beneath it the words of one map. */
export const MapWordsProvider = MapWordsContext.Provider;

/** The words of the map being played; the usual words where no map has been given. */
export function useMapWords(): MapWords {
  return useContext(MapWordsContext);
}

/**
 * The words of a table for a reader of `language`. A map's own words for its pieces are written in
 * the map's language, so they are used only when that is also the reader's: a Chinese reader at an
 * English map gets the usual Chinese words, and an English reader at a Chinese map the usual English ones.
 */
export function tableWords(
  map: { vocabulary?: MapVocabulary; lang?: string; typeLabelOverrides?: Record<string, string> },
  language: "en" | "zh"
): MapWords {
  const mapIsChinese = Boolean(map.lang?.toLowerCase().startsWith("zh"));
  if (language === "zh") {
    return mapWords(mapIsChinese ? map.vocabulary : undefined, { lang: "zh", typeLabels: mapIsChinese ? map.typeLabelOverrides : undefined });
  }
  return mapWords(mapIsChinese ? undefined : map.vocabulary);
}
