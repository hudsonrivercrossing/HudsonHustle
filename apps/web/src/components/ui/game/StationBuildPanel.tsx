import { useState } from "react";
import type { JSX } from "react";
import type { MapConfig, PlaceQuote, PlaceRecordRow, TrainCardColor } from "@hudson-hustle/game-core";
import { ChoiceChipButton } from "../primitives/ChoiceChipButton";
import { SurfaceCard } from "../primitives/SurfaceCard";
import { CardSwatch } from "./CardSwatch";
import { useMapWords } from "./mapWords";
import { PlaceStory } from "./PlaceStory";

interface CityDef {
  id: string;
  name: string;
  story?: string;
  quote?: PlaceQuote;
  record?: PlaceRecordRow[];
}

interface StationBuildPanelProps {
  city: CityDef;
  config: MapConfig;
  options: TrainCardColor[];
  /** What this map calls the fuller record on a place, when that word is in the reader's language. */
  recordLabel?: string;
  cityOccupied: boolean;
  /** A rival has a route into this city, which is the only thing a station here can use. */
  rivalRouteHere: boolean;
  /** What each station left unbuilt scores at the end. */
  stationValue: number;
  stationCost: number;
  cardPalette: Record<string, string>;
  disabled: boolean;
  turnStage: string;
  /** Why nothing can be built here now, whatever the hand holds (tickets being chosen, the game over). The panel is then only read. */
  lockedReason?: string | null;
  /** On a phone the story starts folded to one line. */
  foldStory?: boolean;
  onBuild: (color: TrainCardColor) => void;
  onPaymentPreviewEnter: (preview: { color: TrainCardColor; totalCost: number }) => void;
  onPaymentPreviewLeave: () => void;
}

export function StationBuildPanel({
  city,
  config,
  options,
  recordLabel,
  cityOccupied,
  rivalRouteHere,
  stationValue,
  stationCost,
  cardPalette,
  disabled,
  turnStage,
  lockedReason = null,
  foldStory = false,
  onBuild,
  onPaymentPreviewEnter,
  onPaymentPreviewLeave
}: StationBuildPanelProps): JSX.Element {
  const words = useMapWords();
  const station = words.station(1);
  // A station where no rival has a route does nothing yet. The player may still want one there, so
  // it is not refused: it is explained, and takes a second press. The table gives each city its own panel.
  const [buildAnyway, setBuildAnyway] = useState(false);
  const pointless = !lockedReason && !cityOccupied && !rivalRouteHere && options.length > 0 && !buildAnyway;
  return (
    <SurfaceCard variant="detail" className="detail-card" title={city.name}>
      <div className="detail-card__summary">
        <div className="detail-card__facts">
          <span className="detail-card__fact">{station.charAt(0).toUpperCase() + station.slice(1)}</span>
        </div>
        {pointless ? (
          <p className="detail-card__caution">
            {words.say("stationWouldNotHelp", { points: stationValue })}
          </p>
        ) : lockedReason || cityOccupied ? null : (
          <p className="detail-card__prompt">{words.reword("Choose payment color.")}</p>
        )}
      </div>
      <div className="detail-card__decision-shelf chip-row">
        {cityOccupied ? (
          <span className="muted-copy">{words.reword("A station is already built in this city.")}</span>
        ) : lockedReason ? (
          <span className="muted-copy">{lockedReason}</span>
        ) : pointless ? (
          <ChoiceChipButton disabled={disabled} onClick={() => setBuildAnyway(true)}>
            {words.reword("Build here anyway")}
          </ChoiceChipButton>
        ) : options.length > 0 ? (
          options.map((color) => (
            <ChoiceChipButton
              key={color}
              className="choice-chip-button--card"
              style={{ ["--choice-chip-accent" as string]: cardPalette[color] }}
              disabled={disabled}
              onMouseEnter={() => onPaymentPreviewEnter({ color, totalCost: stationCost })}
              onMouseLeave={onPaymentPreviewLeave}
              onFocus={() => onPaymentPreviewEnter({ color, totalCost: stationCost })}
              onBlur={onPaymentPreviewLeave}
              onClick={() => onBuild(color)}
            >
              <CardSwatch face={color} color={cardPalette[color]} />
              {words.say("buildWith", { card: color })}
            </ChoiceChipButton>
          ))
        ) : (
          <span className="muted-copy">
            {words.reword(turnStage === "idle" ? "No affordable station payment colors right now." : "Finish the current draw before building a station.")}
          </span>
        )}
      </div>
      <PlaceStory story={city.story} quote={city.quote} folded={foldStory} />
      {city.record && city.record.length > 0 ? (
        <details className="detail-card__record">
          <summary>{recordLabel ?? words.reword("More about this place")}</summary>
          <dl>
            {city.record.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </SurfaceCard>
  );
}
