import { useEffect } from "react";
import type { JSX } from "react";
import type { PlaceQuote } from "@hudson-hustle/game-core";
import { useMapWords } from "./mapWords";

export interface ClaimQuoteView {
  /** Changes for every claim, so the same line twice in a row still shows. */
  key: string;
  playerName: string;
  /** The seat colour of whoever claimed. */
  color: string;
  /** "A → B" for a route, the station's name for a station. */
  place: string;
  quote: PlaceQuote;
}

interface ClaimQuoteCardProps {
  view: ClaimQuoteView;
  onDone: () => void;
}

/** Long enough to read two lines of text; the card goes by itself after this. */
export const CLAIM_QUOTE_SHOWN_MS = 3200;

/**
 * A line from the map's source text, shown to everyone at the table when a route is claimed or a
 * station built: the words, who says them, and where they are from. It sits over the board without
 * taking clicks from it, leaves by itself, and can be closed sooner: claims happen every other turn,
 * so the table is never made to wait for it.
 */
export function ClaimQuoteCard({ view, onDone }: ClaimQuoteCardProps): JSX.Element {
  const words = useMapWords();
  useEffect(() => {
    const timeout = window.setTimeout(onDone, CLAIM_QUOTE_SHOWN_MS);
    return () => window.clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [view.key]);

  const { text, speaker, where, source } = view.quote;
  const from = speaker ?? where;

  return (
    <div className="claim-quote" role="status" style={{ ["--seat-color" as string]: view.color, ["--shown" as string]: `${CLAIM_QUOTE_SHOWN_MS}ms` }}>
      <figure key={view.key} className="claim-quote__card">
        <figcaption className="claim-quote__eyebrow">
          <span className="claim-quote__seat" aria-hidden="true" />
          <span className="claim-quote__player">{view.playerName}</span>
          <span className="claim-quote__place">{view.place}</span>
        </figcaption>
        <blockquote className="claim-quote__text">{text}</blockquote>
        {from || source ? (
          <p className="claim-quote__from">
            {from ? <span className={speaker ? "claim-quote__speaker" : "claim-quote__where"}>{from}</span> : null}
            {source ? <span className="claim-quote__source">{source}</span> : null}
          </p>
        ) : null}
        <span className="claim-quote__timer" aria-hidden="true" />
        <button type="button" className="claim-quote__close" aria-label={words.reword("Close")} onClick={onDone}>
          ×
        </button>
      </figure>
    </div>
  );
}
