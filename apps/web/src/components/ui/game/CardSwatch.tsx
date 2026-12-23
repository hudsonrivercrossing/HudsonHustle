import type { JSX } from "react";
import type { TrainCardFace as Face } from "@hudson-hustle/game-core";
import { ColorMark, colorMarkInk } from "./ColorMark";

interface CardSwatchProps {
  face: Face;
  /** The card's colour on this map's palette. */
  color: string;
}

/**
 * A card in small: its colour and its mark, to sit beside the card's name wherever a card is offered
 * as a choice. The name alone may be the map's own word for it, and the colour is what a player matches
 * against the hand.
 */
export function CardSwatch({ face, color }: CardSwatchProps): JSX.Element {
  return (
    <span className="card-swatch" style={{ ["--card-color" as string]: color }} aria-hidden="true">
      {face === "locomotive" ? (
        "★"
      ) : (
        <svg viewBox="-6 -6 12 12" className={`card-swatch__mark card-swatch__mark--${colorMarkInk(face)}`}>
          <ColorMark color={face} />
        </svg>
      )}
    </span>
  );
}
