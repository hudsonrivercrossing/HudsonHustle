import { useEffect, useRef, useState, type ReactNode } from "react";
import type { JSX } from "react";
import { SectionHeader } from "../primitives/SectionHeader";
import { useMapWords } from "./mapWords";

interface GameOverPanelProps {
  title: string;
  subtitle: string;
  actions: ReactNode;
  /** When the headline may appear: after the last line of the count. */
  headlineDelayMs: number;
  /** Start with the count already finished, as when the sheet comes back after the map was looked at. */
  settled?: boolean;
  children: ReactNode;
}

/**
 * The final count. Scores are read out a line at a time and the winner is named last;
 * a click or a key press anywhere skips straight to the result.
 */
export function GameOverPanel({ title, subtitle, actions, headlineDelayMs, settled: settledAtStart = false, children }: GameOverPanelProps): JSX.Element {
  const words = useMapWords();
  const [settled, setSettled] = useState(settledAtStart);
  const settle = () => setSettled(true);
  const layerRef = useRef<HTMLElement>(null);

  // Focus moves onto the sheet's first action, and any key skips the count wherever focus is.
  useEffect(() => {
    layerRef.current?.querySelector<HTMLElement>(".game-over-layer__actions button")?.focus({ preventScroll: true });
    const onKey = () => setSettled(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section ref={layerRef} className={`game-over-layer ${settled ? "game-over-layer--settled" : ""}`} aria-label={words.reword("Final scoreboard")} onClick={settle}>
      <div className="game-over-layer__header">
        <div className="game-over-layer__headline" style={{ animationDelay: `${headlineDelayMs}ms` }}>
          <SectionHeader eyebrow={words.reword("Game over")} title={title} variant="ceremony" />
          <p>{subtitle}</p>
        </div>
        <div className="game-over-layer__actions">{actions}</div>
      </div>
      <div className="game-over-layer__scores">{children}</div>
    </section>
  );
}
