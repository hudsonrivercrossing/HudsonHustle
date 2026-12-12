import { Button } from "../ui/primitives/Button";
import { ModalShell } from "../ui/primitives/ModalShell";
import { SectionHeader } from "../ui/primitives/SectionHeader";
import { useMapWords } from "../ui/game/mapWords";

interface HandoffModalProps {
  playerName: string;
  /** What the previous player just did, so the table can follow along. */
  previousTurnSummary?: string | null;
  onReady: () => void;
}

/** Shown while the laptop changes hands: private info is covered until the next player says so. */
export function HandoffModal({ playerName, previousTurnSummary, onReady }: HandoffModalProps): JSX.Element {
  const words = useMapWords();
  return (
    <ModalShell variant="default" width="md" align="center" aria-label={words.reword(`${playerName}, take over`)}>
      <SectionHeader eyebrow={words.reword("Next player")} title={words.reword(`${playerName}, take over.`)} variant="ceremony" />
      {previousTurnSummary ? <p>{words.reword(previousTurnSummary)}</p> : null}
      <p>{words.reword("The board is safe to look at. Your cards and tickets stay hidden until you are ready.")}</p>
      <Button variant="primary" onClick={onReady}>
        {words.reword("I'm ready")}
      </Button>
    </ModalShell>
  );
}
