import type { JSX } from "react";
import { Button } from "../ui/primitives/Button";
import { ModalShell } from "../ui/primitives/ModalShell";
import { SectionHeader } from "../ui/primitives/SectionHeader";
import { useMapWords } from "../ui/game/mapWords";
import type { TableMessage } from "../ui/game/tableMessages";

interface HandoffModalProps {
  playerName: string;
  /** What the previous player just did, so the table can follow along. */
  previousTurnSummary?: TableMessage | null;
  onReady: () => void;
}

/** Shown while the laptop changes hands: private info is covered until the next player says so. */
export function HandoffModal({ playerName, previousTurnSummary, onReady }: HandoffModalProps): JSX.Element {
  const words = useMapWords();
  return (
    <ModalShell variant="default" width="md" align="center" aria-label={words.say("takeOverLabel", { player: playerName })}>
      <SectionHeader eyebrow={words.reword("Next player")} title={words.say("takeOver", { player: playerName })} variant="ceremony" />
      {previousTurnSummary ? <p>{words.show(previousTurnSummary)}</p> : null}
      <p>{words.reword("The board is safe to look at. Your cards and tickets stay hidden until you are ready.")}</p>
      <Button variant="primary" onClick={onReady}>
        {words.reword("I'm ready")}
      </Button>
    </ModalShell>
  );
}
