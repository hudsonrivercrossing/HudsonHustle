import type { JSX } from "react";
import { Button } from "../primitives/Button";
import { useMapWords } from "./mapWords";
import type { TableMessage } from "./tableMessages";

export type TurnPanelState =
  | { kind: "tickets"; minimumKeep: number }
  | { kind: "idle" }
  | { kind: "drawing" }
  /** `handsOver` is false at a table with one person: the turn ends, but the screen stays where it is. */
  | { kind: "finished"; summary: TableMessage | null; nextPlayerName: string; handsOver?: boolean; onPass: () => void }
  | { kind: "waiting"; activePlayerName: string };

interface TurnPanelProps {
  state: TurnPanelState;
  className?: string;
}

/** Tells the player at the screen what they can do right now, and ends their turn when it is over. */
export function TurnPanel({ state, className = "" }: TurnPanelProps): JSX.Element {
  const words = useMapWords();
  return (
    <div className={["turn-panel", className].filter(Boolean).join(" ")}>
      <div className="turn-panel__body" aria-live="polite">
        {state.kind === "idle" ? (
          <p className="turn-panel__note turn-panel__note--idle">{words.reword("Draw cards, claim a route, build a station, or draw tickets.")}</p>
        ) : null}
        {state.kind === "drawing" ? (
          <>
            <p className="turn-panel__lead">{words.reword("Draw one more card.")}</p>
            <p className="turn-panel__note">{words.reword("A face-up locomotive cannot be your second card.")}</p>
          </>
        ) : null}
        {state.kind === "waiting" ? <p className="turn-panel__note">{words.say("isPlaying", { player: state.activePlayerName })}</p> : null}
        {state.kind === "finished" ? (
          <>
            <p className="turn-panel__lead">{state.summary ? words.show(state.summary) : words.reword("Your action is locked in.")}</p>
            <p className="turn-panel__note">
              {words.reword(state.handsOver === false ? "Check your hand, then end your turn." : "Check your hand, then hand the screen over.")}
            </p>
          </>
        ) : null}
      </div>
      {state.kind === "finished" ? (
        <Button variant="primary" className="turn-panel__pass" onClick={state.onPass}>
          {state.handsOver === false ? words.reword("End turn") : words.say("endTurnPassTo", { player: state.nextPlayerName })}
        </Button>
      ) : null}
    </div>
  );
}
