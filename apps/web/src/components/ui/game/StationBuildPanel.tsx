import type { MapConfig, PlaceRecordRow, TrainCardColor } from "@hudson-hustle/game-core";
import { ChoiceChipButton } from "../primitives/ChoiceChipButton";
import { SurfaceCard } from "../primitives/SurfaceCard";
import { CardSwatch } from "./CardSwatch";
import { useMapWords } from "./mapWords";

interface CityDef {
  id: string;
  name: string;
  story?: string;
  record?: PlaceRecordRow[];
}

interface StationBuildPanelProps {
  city: CityDef;
  config: MapConfig;
  options: TrainCardColor[];
  cityOccupied: boolean;
  stationCost: number;
  cardPalette: Record<string, string>;
  disabled: boolean;
  turnStage: string;
  onBuild: (color: TrainCardColor) => void;
  onPaymentPreviewEnter: (preview: { color: TrainCardColor; totalCost: number }) => void;
  onPaymentPreviewLeave: () => void;
}

export function StationBuildPanel({
  city,
  config,
  options,
  cityOccupied,
  stationCost,
  cardPalette,
  disabled,
  turnStage,
  onBuild,
  onPaymentPreviewEnter,
  onPaymentPreviewLeave
}: StationBuildPanelProps): JSX.Element {
  const words = useMapWords();
  const station = words.station(1);
  return (
    <SurfaceCard variant="detail" className="detail-card" title={city.name}>
      <div className="detail-card__summary">
        <div className="detail-card__facts">
          <span className="detail-card__fact">{station.charAt(0).toUpperCase() + station.slice(1)}</span>
        </div>
        <p className="detail-card__prompt">{words.reword("Choose payment color.")}</p>
        {city.story ? <p className="detail-card__story">{city.story}</p> : null}
        {city.record && city.record.length > 0 ? (
          <details className="detail-card__record">
            <summary>{config.vocabulary?.placeRecord ?? words.reword("More about this place")}</summary>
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
      </div>
      <div className="detail-card__decision-shelf chip-row">
        {cityOccupied ? (
          <span className="muted-copy">{words.reword("A station is already built in this city.")}</span>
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
              {words.reword(`Build ${words.card(color)}`)}
            </ChoiceChipButton>
          ))
        ) : (
          <span className="muted-copy">
            {words.reword(turnStage === "idle" ? "No affordable station payment colors right now." : "Finish the current draw before building a station.")}
          </span>
        )}
      </div>
    </SurfaceCard>
  );
}
