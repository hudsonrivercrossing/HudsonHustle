import { useLanguage } from "../../app/language";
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
  const { t } = useLanguage();

  return (
    <SetupShell
      eyebrow="NYC / NJ transit strategy"
      title="Hudson Hustle"
      lead="Choose your line"
      backgroundImageUrl={setupHeroImageUrl}
      className="setup-board-shell--gateway"
    >
      <div className="setup-first-game">
        <p className="setup-first-game__copy">
          {t("Collect cards, claim routes on the map, and connect the cities on your tickets. Most points wins.")}
        </p>
        <Button variant="primary" onClick={onQuickStart} data-testid="gateway-first-game">
          Play your first game
        </Button>
        <p className="setup-first-game__note">{t("You against one easy bot on New York Harbor. Tips appear as you play.")}</p>
      </div>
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
          kicker="Start Game"
          code="ONLINE"
          copy="Create a room, claim a seat."
          status=""
        />
      </div>
      <Button
        variant="link"
        className="setup-guide-link"
        onClick={onOpenGuide}
        data-testid="gateway-onboarding"
      >
        First time? Open the rulebook →
      </Button>
    </SetupShell>
  );
}
