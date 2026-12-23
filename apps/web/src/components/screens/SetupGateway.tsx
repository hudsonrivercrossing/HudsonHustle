import type { JSX } from "react";
import { Button } from "../ui/primitives";
import { DepartureBoardTile, SetupShell } from "../setup";

interface SetupGatewayProps {
  /** Straight into a first game: one person, one easy bot, the starter map. */
  onQuickStart: () => void;
  onChooseLocal: () => void;
  onChooseOnline: () => void;
  onOpenGuide: () => void;
}

export function SetupGateway({ onQuickStart, onChooseLocal, onChooseOnline, onOpenGuide }: SetupGatewayProps): JSX.Element {
  const setupHeroImageUrl = "/setup/landing-bg.webp";

  return (
    <SetupShell
      eyebrow="A route-building game on nine maps"
      title="Hudson Hustle"
      lead="Collect cards, claim routes, connect the cities on your tickets"
      backgroundImageUrl={setupHeroImageUrl}
      className="setup-board-shell--gateway"
    >
      <div className="setup-entry-grid setup-entry-grid--gateway">
        <DepartureBoardTile
          className="setup-entry-artifact--local"
          onClick={onChooseLocal}
          testId="gateway-local"
          ariaLabel="Choose Local mode"
          kicker="Pass-and-play"
          code="LOCAL_"
          copy="One screen. All players welcome."
          status=""
        />

        <DepartureBoardTile
          className="setup-entry-artifact--online"
          onClick={onChooseOnline}
          testId="gateway-online"
          ariaLabel="Choose Online mode"
          kicker="Play with friends"
          code="ONLINE"
          copy="Open a room and send friends the link."
          status=""
        />
      </div>
      {/* Two quiet ways in for a newcomer, under the two boards: straight into a game against an easy bot, or the rules. */}
      <div className="setup-guide-links">
        <Button variant="link" className="setup-guide-link" onClick={onQuickStart} data-testid="gateway-first-game">
          First time? Play a game now →
        </Button>
        <Button variant="link" className="setup-guide-link" onClick={onOpenGuide} data-testid="gateway-onboarding">
          Rulebook →
        </Button>
      </div>
    </SetupShell>
  );
}
