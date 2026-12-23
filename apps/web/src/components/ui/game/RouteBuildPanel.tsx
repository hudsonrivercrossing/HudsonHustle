import type { JSX } from "react";
import type { MapConfig, RouteDef, TrainCardColor } from "@hudson-hustle/game-core";
import { getCityName, routePoints } from "@hudson-hustle/game-core";
import { ChoiceChipButton } from "../primitives/ChoiceChipButton";
import { SurfaceCard } from "../primitives/SurfaceCard";
import { CardSwatch } from "./CardSwatch";
import { useMapWords } from "./mapWords";
import { PlaceStory } from "./PlaceStory";

interface RouteBuildPanelProps {
  route: RouteDef;
  config: MapConfig;
  options: TrainCardColor[];
  unavailableReason: string | null;
  cardPalette: Record<string, string>;
  disabled: boolean;
  onClaim: (color: TrainCardColor) => void;
  onPaymentPreviewEnter: (preview: { color: TrainCardColor; totalCost: number; minimumLocomotives?: number }) => void;
  onPaymentPreviewLeave: () => void;
  claimedByName?: string | null;
  /** The route's price in plain words, shown while it is still open. */
  costSummary: string;
  /** What a tunnel risks, a sentence a line; the last says how much room this hand has. Empty for other routes. */
  riskNotes?: string[];
  /** On a phone the story starts folded to one line. */
  foldStory?: boolean;
}

export function RouteBuildPanel({
  route,
  config,
  options,
  unavailableReason,
  cardPalette,
  disabled,
  onClaim,
  onPaymentPreviewEnter,
  onPaymentPreviewLeave,
  claimedByName,
  costSummary,
  riskNotes = [],
  foldStory = false
}: RouteBuildPanelProps): JSX.Element {
  const words = useMapWords();
  // A map may give its tunnels and ferries a name of its own. The usual word goes beside it, because
  // the rules a new player has read or been told are written in the usual words.
  const usualKind = words.reword(route.type);
  const mapKind = config.typeLabelOverrides?.[route.type];
  const kind = mapKind && route.type !== "normal" && mapKind !== usualKind ? `${mapKind} · ${usualKind}` : (mapKind ?? usualKind);
  const points = routePoints(route.length);
  return (
    <SurfaceCard
      variant="detail"
      className="detail-card"
      data-detail-kind="route"
      title={`${getCityName(config, route.from)} → ${getCityName(config, route.to)}`}
    >
      <div className="detail-card__summary">
        <div className="detail-card__facts">
          <span className="detail-card__fact">{route.length} {words.train(route.length)}</span>
          {route.type === "normal" ? null : <span className="detail-card__fact">{kind}</span>}
          <span className="detail-card__fact">{route.color === "gray" ? words.reword("gray route") : words.card(route.color).toLowerCase()}</span>
          {route.locomotiveCost ? (
            <span className="detail-card__fact">{route.locomotiveCost} {words.locomotive(route.locomotiveCost)}</span>
          ) : null}
          <span className="detail-card__fact detail-card__fact--worth">{words.say("routeWorth", { points })}</span>
        </div>
        {claimedByName ? null : <p className="detail-card__prompt">{costSummary}</p>}
        {claimedByName
          ? null
          : riskNotes.map((note) => (
              <p key={note} className="detail-card__caution">
                {note}
              </p>
            ))}
      </div>
      <div className="detail-card__decision-shelf chip-row">
        {options.length > 0 ? (
          options.map((color) => (
            <ChoiceChipButton
              key={color}
              className="choice-chip-button--card"
              style={{ ["--choice-chip-accent" as string]: cardPalette[color] }}
              disabled={disabled}
              onMouseEnter={() => onPaymentPreviewEnter({ color, totalCost: route.length, minimumLocomotives: route.locomotiveCost ?? 0 })}
              onMouseLeave={onPaymentPreviewLeave}
              onFocus={() => onPaymentPreviewEnter({ color, totalCost: route.length, minimumLocomotives: route.locomotiveCost ?? 0 })}
              onBlur={onPaymentPreviewLeave}
              onClick={() => onClaim(color)}
            >
              <CardSwatch face={color} color={cardPalette[color]} />
              {words.say("claimWith", { card: color })}
            </ChoiceChipButton>
          ))
        ) : (
          <span className="muted-copy">{unavailableReason}</span>
        )}
      </div>
      {/* Keyed by route, so each route's story starts folded on a phone. */}
      <PlaceStory key={route.id} story={route.story} quote={route.quote} folded={foldStory} />
    </SurfaceCard>
  );
}
