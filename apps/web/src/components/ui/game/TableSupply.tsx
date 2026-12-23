import type { JSX } from "react";
import type { TrainCard } from "@hudson-hustle/game-core";
import { useMapWords } from "./mapWords";
import { LOCOMOTIVE_COLOR, TrainCardFace } from "./TrainCardFace";

interface TableSupplyProps {
  market: TrainCard[];
  deckCount: number;
  cardPalette: Record<string, string>;
  disabled: boolean;
  isMarketCardDisabled?: (card: TrainCard) => boolean;
  onDrawFromMarket: (marketIndex: number) => void;
  onDrawFromDeck: () => void;
}

/** The draw pile and the five face-up cards. */
export function TableSupply({ market, deckCount, cardPalette, disabled, isMarketCardDisabled, onDrawFromMarket, onDrawFromDeck }: TableSupplyProps): JSX.Element {
  const words = useMapWords();
  return (
    <section className="table-supply" aria-label={words.reword("Cards to draw")}>
      <h2 className="table-supply__label" aria-hidden="true">
        {words.reword("Cards to draw")}
      </h2>
      <button
        type="button"
        className="table-supply__deck"
        disabled={disabled || deckCount === 0}
        onClick={onDrawFromDeck}
        aria-label={words.say("drawFromDeck", { left: deckCount })}
        data-draw-source="deck"
      >
        <TrainCardFace face="locomotive" color={LOCOMOTIVE_COLOR} back />
        <span className="table-supply__deck-count" aria-hidden="true">
          {deckCount}
        </span>
        <span className="train-card__name table-supply__deck-label" aria-hidden="true">
          {words.reword("Deck")}
        </span>
      </button>
      <ul className="table-supply__market">
        {market.map((card, index) => (
          <li key={card.id}>
            <button
              type="button"
              className="table-supply__card"
              disabled={disabled || Boolean(isMarketCardDisabled?.(card))}
              onClick={() => onDrawFromMarket(index)}
              aria-label={words.say("takeCard", { card: card.color })}
              data-draw-source="market"
            >
              <TrainCardFace face={card.color} color={card.color === "locomotive" ? LOCOMOTIVE_COLOR : cardPalette[card.color]} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
