import { useQuietExit } from "../ui/primitives/useQuietExit";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { JSX } from "react";
import { useMapWords } from "../ui/game";
import { coachHints, markMomentSeen, readSeenMoments, turnOffTips, type CoachMoment } from "./coachHints";

const RING_PADDING = 6;
// Matches the phone arrangement of the table: a narrow screen, or a phone turned on its side.
const PHONE = "(max-width: 760px), (orientation: landscape) and (max-height: 500px) and (min-width: 560px)";
const TIP_GAP = 8;

interface Ring {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface CoachHintProps {
  /** What the player is doing right now; null when there is nothing worth explaining. */
  moment: CoachMoment | null;
  /** Bumped by the caller to forget what has been seen, as when the guide asks to show tips again. */
  resetToken?: number;
  /** Tips the player has made unnecessary by doing what they describe. */
  completed?: CoachMoment[];
}

/**
 * Shows the tip for the current moment as a card at the edge of the table, never over the board,
 * and rings the part of the screen it is about. A tip is retired once it is dismissed or once the
 * player has done what it describes; until then it comes back whenever its moment does.
 */
export function CoachHint({ moment, resetToken = 0, completed = [] }: CoachHintProps): JSX.Element | null {
  const words = useMapWords();
  const [seen, setSeen] = useState(() => readSeenMoments());
  const [ring, setRing] = useState<Ring | null>(null);
  const tipRef = useRef<HTMLElement>(null);
  const [phoneTop, setPhoneTop] = useState<number | null>(null);
  const active = moment && !seen.has(moment) ? moment : null;
  const hint = active ? coachHints[active] : null;

  useEffect(() => {
    setSeen(readSeenMoments());
  }, [resetToken]);

  // Doing what a tip describes is as good as dismissing it.
  const completedKey = completed.join("|");
  useEffect(() => {
    const fresh = completed.filter((done) => !seen.has(done));
    if (fresh.length > 0) {
      let next = seen;
      for (const done of fresh) next = markMomentSeen(done);
      setSeen(next);
    }
    // `seen` is read, not watched: this runs when the list of finished moves grows.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [completedKey, resetToken]);

  useEffect(() => {
    if (!active) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && active) setSeen(markMomentSeen(active));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useQuietExit(tipRef);
  const target = hint?.target;
  useEffect(() => {
    const el = target ? document.querySelector<HTMLElement>(`[data-tour-target="${target}"]`) : null;
    if (!el) {
      setRing(null);
      return;
    }
    function measure() {
      if (!el) return;
      // An element laid out with display: contents has no box of its own; its first child stands in.
      const own = el.getBoundingClientRect();
      const box = own.width === 0 && own.height === 0 && el.firstElementChild ? el.firstElementChild.getBoundingClientRect() : own;
      setRing({ top: box.top - RING_PADDING, left: box.left - RING_PADDING, width: box.width + RING_PADDING * 2, height: box.height + RING_PADDING * 2 });
    }
    measure();
    // A window being dragged wider fires many times a frame; one measurement a frame is enough.
    let frame = 0;
    const onResize = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(frame);
    };
  }, [target]);

  // On a phone the tip spans the width of the screen, so it can land on the very thing it explains.
  // When it would, it moves to sit just above that thing, or just below when there is no room above.
  useLayoutEffect(() => {
    const tip = tipRef.current;
    if (!tip || !ring || !window.matchMedia(PHONE).matches) {
      setPhoneTop(null);
      return;
    }
    const applied = tip.style.top;
    tip.style.top = "";
    const natural = tip.getBoundingClientRect();
    tip.style.top = applied;
    const ringBottom = ring.top + ring.height;
    if (natural.bottom <= ring.top || natural.top >= ringBottom) {
      setPhoneTop(null);
      return;
    }
    const above = ring.top - TIP_GAP - natural.height;
    const below = ringBottom + TIP_GAP;
    setPhoneTop(above >= TIP_GAP ? above : below + natural.height <= window.innerHeight - TIP_GAP ? below : null);
  }, [active, ring]);

  // The region a screen reader listens to is on the page before any tip is, and the tip's words are
  // put into it: a region that arrives already holding its message is usually not read out.
  if (!active || !hint) {
    return <div className="visually-hidden" role="status" aria-live="polite" />;
  }

  return (
    <>
      {/* Three pieces, not one sentence, so no language's punctuation is imposed on another's words. */}
      <div className="visually-hidden" role="status" aria-live="polite">
        <span>{words.reword("Tip")}</span> <span>{words.reword(hint.title)}</span> <span>{words.reword(hint.body)}</span>
      </div>
      {ring ? <div className="table-tip__ring" style={ring} aria-hidden="true" /> : null}
      <aside ref={tipRef} className="table-tip" data-moment={active} aria-label={words.reword("Tip")} style={phoneTop === null ? undefined : { top: phoneTop }}>
        <p className="table-tip__eyebrow">
          {words.reword("Tip")} · {words.reword(hint.eyebrow)}
        </p>
        <h2 className="table-tip__title">{words.reword(hint.title)}</h2>
        <p className="table-tip__body">{words.reword(hint.body)}</p>
        <footer className="table-tip__actions">
          <button type="button" className="table-tip__dismiss" onClick={() => setSeen(markMomentSeen(active))}>
            {words.reword("Got it")}
          </button>
          <button type="button" className="table-tip__off" onClick={() => setSeen(turnOffTips())}>
            {words.reword("Turn off tips")}
          </button>
        </footer>
      </aside>
    </>
  );
}
