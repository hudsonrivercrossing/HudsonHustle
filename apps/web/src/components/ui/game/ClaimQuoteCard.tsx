import { useEffect } from "react";

export interface ClaimQuoteView {
  /** Changes for every claim, so the same line twice in a row still shows. */
  key: string;
  playerName: string;
  /** The seat colour of whoever claimed. */
  color: string;
  /** "A → B" for a route, the station's name for a station. */
  place: string;
  quote: string;
}

interface ClaimQuoteCardProps {
  view: ClaimQuoteView;
  onDone: () => void;
}

/** Long enough to read two lines of text; the card goes by itself after this. */
export const CLAIM_QUOTE_SHOWN_MS = 3200;

/**
 * A line from the map's source text, shown to everyone at the table when a route is claimed or a
 * station built. It sits over the board without taking clicks from it, leaves by itself, and can be
 * closed sooner: claims happen every other turn, so the table is never made to wait for it.
 */
export function ClaimQuoteCard({ view, onDone }: ClaimQuoteCardProps): JSX.Element {
  useEffect(() => {
    const timeout = window.setTimeout(onDone, CLAIM_QUOTE_SHOWN_MS);
    return () => window.clearTimeout(timeout);
  }, [view.key]);

  // A quote may end with where it is from, in brackets: that goes on a line of its own.
  const [, words, source] = /^(.*?)\s*([（(][^（()）]*[）)])$/s.exec(view.quote) ?? [null, view.quote, null];

  return (
    <div className="claim-quote" role="status" style={{ ["--seat-color" as string]: view.color }}>
      <div key={view.key} className="claim-quote__card">
        <p className="claim-quote__eyebrow">
          <span className="claim-quote__seat" aria-hidden="true" />
          {view.playerName} · {view.place}
        </p>
        <p className="claim-quote__text">{words}</p>
        {source ? <p className="claim-quote__source">{source.slice(1, -1)}</p> : null}
        <button type="button" className="claim-quote__close" aria-label="Close" onClick={onDone}>
          ×
        </button>
      </div>
    </div>
  );
}
