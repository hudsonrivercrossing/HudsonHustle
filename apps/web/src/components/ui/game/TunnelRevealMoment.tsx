import { useEffect, useRef, useState } from "react";
import type { JSX } from "react";
import { tunnelSurcharge, type TrainCardColor, type TrainCardFace as Face, type TunnelMomentPhrases } from "@hudson-hustle/game-core";
import { useMapWords } from "./mapWords";
import { tableMessage, type TableLine } from "./tableMessages";
import { LOCOMOTIVE_COLOR, TrainCardFace } from "./TrainCardFace";

export interface TunnelRevealView {
  /** Changes for every attempt, so the same cards twice in a row still play. */
  key: string;
  playerId: string;
  playerName: string;
  routeId: string;
  routeLabel: string;
  cards: Face[];
  extraCost: number;
  /** The colour the claim was paid in, or null for an attempt recorded before that was kept. */
  paidColor: TrainCardColor | null;
  claimed: boolean;
  /** What the route scored, 0 when the claim failed. */
  points: number;
}

interface TunnelRevealMomentProps {
  reveal: TunnelRevealView;
  /** What the map calls a tunnel, for the line above the headline. */
  typeLabel?: string;
  /** The map's own lines for this moment; the usual English ones where it gives none. */
  phrases?: TunnelMomentPhrases;
  cardPalette: Record<string, string>;
  /** The verdict is on screen: the table may now show the outcome. */
  onSettle: () => void;
  onDone: () => void;
}

/** Time between one card turning over and the next. Long enough to read a card, short enough to stay a beat. */
export const TUNNEL_CARD_STEP_MS = 520;
const VERDICT_HOLD_MS = 2400;

/** Whether a turned-over card adds one to the price of a claim paid in `paidColor`. */
export function addsToTunnelCost(face: Face, paidColor: TrainCardColor | null): boolean {
  return paidColor !== null && tunnelSurcharge([face], paidColor) > 0;
}

/** A map's line with its blanks filled in. */
export function fillTunnelPhrase(phrase: string, blanks: { player?: string; card?: string; wild?: string; count?: number }): string {
  return phrase.replace(/\{(player|card|wild|count)\}/g, (_, name: "player" | "card" | "wild" | "count") => String(blanks[name] ?? ""));
}

/** How the attempt came out: in the map's own words where it has them, already said; otherwise a line of the table's. */
export function tunnelVerdict(reveal: Pick<TunnelRevealView, "claimed" | "extraCost">, phrases?: TunnelMomentPhrases): TableLine {
  if (phrases) {
    return fillTunnelPhrase(reveal.claimed ? (reveal.extraCost === 0 ? phrases.clear : phrases.paid) : phrases.failed, { count: reveal.extraCost });
  }
  if (!reveal.claimed) {
    return tableMessage("tunnelFailed", { count: reveal.extraCost });
  }
  return reveal.extraCost === 0 ? "Clear. No extra cost." : tableMessage("tunnelPaid", { count: reveal.extraCost });
}

/**
 * The one gamble in the game, played out: the cards turn over one at a time, then the price is read out.
 * A key or a click first skips to the verdict and then closes it, so the verdict is never skipped unread.
 * It also closes by itself, and never blocks the table for longer than that.
 */
export function TunnelRevealMoment({ reveal, typeLabel, phrases, cardPalette, onSettle, onDone }: TunnelRevealMomentProps): JSX.Element {
  const words = useMapWords();
  const [settled, setSettled] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const settledRef = useRef(false);

  function settle(viaSkip: boolean) {
    if (settledRef.current) {
      return;
    }
    settledRef.current = true;
    setSettled(true);
    setSkipped(viaSkip);
    onSettle();
  }

  useEffect(() => {
    const staged = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => settle(false), staged ? reveal.cards.length * TUNNEL_CARD_STEP_MS + 200 : 0);
    return () => window.clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, []);

  useEffect(() => {
    if (!settled) {
      return;
    }
    const timeout = window.setTimeout(onDone, VERDICT_HOLD_MS);
    return () => window.clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [settled]);

  const advance = () => (settledRef.current ? onDone() : settle(true));

  useEffect(() => {
    // Only the keys that mean "go on". Tab, Shift or a screen reader's own keys must not skip the verdict.
    const onKey = (event: KeyboardEvent) => {
      // Someone typing in the chat when a rival digs keeps their keys.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) {
        return;
      }
      if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
        event.preventDefault();
        advance();
      }
    };
    // Capture phase: an open panel underneath must not swallow the key first.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, []);

  // A map's own lines are already in its language; the usual ones are said in the reader's.
  const said = tunnelVerdict(reveal, phrases);
  const verdict = phrases && typeof said === "string" ? said : words.show(said);
  const paidCard = reveal.paidColor ? words.card(reveal.paidColor) : "";
  const wildCard = words.cardFace("locomotive");
  // Where the colour's name stands differs by language, so the line comes in the pieces around the swatch.
  const payingName = reveal.paidColor ? words.say("tunnelPayingName", { card: reveal.paidColor }) : "";

  return (
    <div className={`tunnel-moment ${settled ? "tunnel-moment--settled" : ""} ${skipped ? "tunnel-moment--skipped" : ""}`} role="status" onClick={advance}>
      <div className="tunnel-moment__card">
        <p className="tunnel-moment__eyebrow">
          {typeLabel ?? words.reword("Tunnel")} · {reveal.routeLabel}
        </p>
        <p className="tunnel-moment__title">{phrases ? fillTunnelPhrase(phrases.title, { player: reveal.playerName }) : words.say("digs", { player: reveal.playerName })}</p>
        {reveal.paidColor ? (
          phrases ? (
            <p className="tunnel-moment__paid">
              <span className="tunnel-moment__swatch" style={{ ["--card-color" as string]: cardPalette[reveal.paidColor] }} aria-hidden="true" />
              {fillTunnelPhrase(phrases.paying, { card: paidCard, wild: wildCard })}
            </p>
          ) : (
            <p className="tunnel-moment__paid">
              {words.say("tunnelPayingLead", {})}
              <span className="tunnel-moment__swatch" style={{ ["--card-color" as string]: cardPalette[reveal.paidColor] }} aria-hidden="true" />
              {payingName ? <strong>{payingName}</strong> : null}
              {words.say("tunnelPayingRest", { card: reveal.paidColor })}
            </p>
          )
        ) : null}
        {reveal.cards.length > 0 ? (
          <ul className="tunnel-moment__cards">
            {reveal.cards.map((face, index) => {
              const adds = addsToTunnelCost(face, reveal.paidColor);
              return (
                <li
                  key={index}
                  className={`tunnel-moment__slot ${reveal.paidColor && !adds && settled ? "tunnel-moment__slot--spare" : ""}`}
                  style={{ animationDelay: `${index * TUNNEL_CARD_STEP_MS}ms` }}
                >
                  <TrainCardFace face={face} color={face === "locomotive" ? LOCOMOTIVE_COLOR : cardPalette[face]} />
                  {reveal.paidColor ? (
                    <span className={`tunnel-moment__tally ${adds ? "tunnel-moment__tally--adds" : ""}`}>{adds ? "+1" : (phrases?.spare ?? words.reword("no cost"))}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="tunnel-moment__note">{phrases?.noCards ?? words.reword("No cards left to turn over.")}</p>
        )}
        {settled ? (
          <p className={`tunnel-moment__verdict ${reveal.claimed ? "" : "tunnel-moment__verdict--failed"}`}>{verdict}</p>
        ) : (
          <p className="tunnel-moment__verdict tunnel-moment__verdict--waiting" aria-hidden="true">
            &nbsp;
          </p>
        )}
      </div>
    </div>
  );
}
