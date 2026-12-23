import type { JSX } from "react";
import type { PlaceQuote } from "@hudson-hustle/game-core";
import { useMapWords } from "./mapWords";
import { splitStorySource } from "./storySource";

interface PlaceStoryProps {
  story?: string;
  quote?: PlaceQuote;
  /** On a phone the panel is a sheet over the hand: the story starts as one line, opened on request. */
  folded?: boolean;
}

/**
 * The lower half of a route or station panel: the line from the source first, who said it and where,
 * then the story, its chapter note set apart. Nothing here bears on a move, so it sits under a rule,
 * below what does.
 */
export function PlaceStory({ story, quote, folded = false }: PlaceStoryProps): JSX.Element | null {
  const words = useMapWords();
  if (!story && !quote) {
    return null;
  }
  const told = story ? splitStorySource(story) : null;
  const from = quote ? (quote.speaker ?? quote.where) : undefined;
  const credit = [from, quote?.source].filter(Boolean).join(" · ");
  const body = (
    <>
      {quote ? (
        <figure className="place-story__quote">
          <blockquote>
            <p>{quote.text}</p>
          </blockquote>
          {credit ? <figcaption className="place-story__credit">{credit}</figcaption> : null}
        </figure>
      ) : null}
      {told ? (
        <p className="place-story__text">
          {told.text}
          {told.source ? <span className="place-story__credit place-story__credit--inline">{told.source}</span> : null}
        </p>
      ) : null}
    </>
  );
  if (!folded) {
    return <section className="place-story">{body}</section>;
  }
  return (
    <details className="place-story place-story--folded">
      <summary>
        <span className="place-story__peek">{quote?.text ?? told?.text}</span>
        <span className="place-story__toggle">{words.reword("Read more")}</span>
      </summary>
      {body}
    </details>
  );
}
