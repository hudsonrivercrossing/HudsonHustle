import type { MapVocabulary, TrainCardFace } from "@hudson-hustle/game-core";
import { createContext, useContext } from "react";
import { formatCardLabel } from "./formatCardLabel";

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
  /** A sentence written with the usual words, said in the map's. "Station" means two things in the
      usual words: the piece a player builds, which the map may rename, and a city on the board, which
      it may not. The sentences that mean a city all say "two stations" (a ticket's two ends), so that
      phrase is left as it is and every other "station" is taken to be the piece. */
  reword(text: string): string;
}

const plural = (one: string, count: number): string => (count === 1 ? one : `${one}s`);

const usualWords: MapWords = {
  card: formatCardLabel,
  cardFace: (face) => (face === "locomotive" ? "Wild" : formatCardLabel(face)),
  train: (count) => plural("train", count),
  locomotive: (count) => plural("locomotive", count),
  ticket: (count) => plural("ticket", count),
  station: (count) => plural("station", count),
  reword: (text) => text
};

/** The words for a map. A word the map does not give keeps its usual form; a word it gives is used for one and for many. */
export function mapWords(vocabulary: MapVocabulary | undefined): MapWords {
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
  return {
    card: (face) => card(face) ?? usualWords.card(face),
    cardFace: (face) => card(face) ?? usualWords.cardFace(face),
    train: (count) => vocabulary.train ?? usualWords.train(count),
    locomotive: (count) => vocabulary.locomotive ?? usualWords.locomotive(count),
    ticket: (count) => vocabulary.ticket ?? usualWords.ticket(count),
    station: (count) => vocabulary.station ?? usualWords.station(count),
    reword: (text) => replacements.reduce((said, [pattern, word]) => said.replace(pattern, word), text)
  };
}

const MapWordsContext = createContext<MapWords>(usualWords);

/** Gives everything beneath it the words of one map. */
export const MapWordsProvider = MapWordsContext.Provider;

/** The words of the map being played; the usual words where no map has been given. */
export function useMapWords(): MapWords {
  return useContext(MapWordsContext);
}
