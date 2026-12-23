import { useEffect, useState, type RefObject } from "react";
import type { GameAction, GameState } from "@hudson-hustle/game-core";
import { storageGet, storageSet } from "../../shared/safeStorage";

/** The phone arrangement of the table: a narrow screen, or a phone turned on its side. Mirrors the CSS. */
export const PHONE_TABLE = "(max-width: 760px), (orientation: landscape) and (max-height: 500px) and (min-width: 560px)";

/** A desk too narrow for three or four seats and the menu's words in one bar. */
export const NARROW_DESK = "(max-width: 1699px)";

const PAN_HINT_KEY = "hudson-hustle:pan-hint-seen";

/** Whether a media query matches right now; follows rotation and resizing. */
export function useMediaMatch(media: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(media).matches);
  useEffect(() => {
    const query = window.matchMedia(media);
    const onChange = () => setMatches(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [media]);
  return matches;
}

/** Whether the table is in its phone arrangement right now. */
export function usePhoneTable(): boolean {
  return useMediaMatch(PHONE_TABLE);
}

/**
 * Whether the menu's words fold into one Menu button. On a phone they never fit beside the turn; at a
 * table of three or four on a narrower desk they would leave each seat too little room for its name and counts.
 */
export function foldsTableMenu({ phone, narrowDesk, seatCount }: { phone: boolean; narrowDesk: boolean; seatCount: number }): boolean {
  return phone || (narrowDesk && seatCount >= 3);
}

/** A short tick under the finger for the moves that put something on the table. Android only: iOS has no such API. */
export function buzzFor(action: GameAction): void {
  if (action.type !== "draw_card" && action.type !== "claim_route" && action.type !== "build_station") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(action.type === "draw_card" ? 8 : 16);
}

/**
 * On a phone held upright the board is wider than the screen. When a route is claimed, by anyone,
 * the board slides so that route is in view: a move the player cannot see did not happen for them.
 */
export function useBoardFollow(board: RefObject<HTMLElement | null>, events: GameState["events"]): void {
  const lastClaim = [...events].reverse().find((event) => event.type === "route_claimed");
  const routeId = lastClaim?.type === "route_claimed" ? lastClaim.routeId : null;
  const seq = lastClaim?.seq ?? null;

  useEffect(() => {
    const scroller = board.current;
    if (!scroller || !routeId || scroller.scrollWidth <= scroller.clientWidth + 1) return;
    const route = scroller.querySelector(`[data-route-id="${routeId}"]`);
    if (!route) return;
    const box = route.getBoundingClientRect();
    const frame = scroller.getBoundingClientRect();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({
      left: scroller.scrollLeft + box.left + box.width / 2 - (frame.left + frame.width / 2),
      top: scroller.scrollTop + box.top + box.height / 2 - (frame.top + frame.height / 2),
      behavior: calm ? "auto" : "smooth"
    });
  }, [board, routeId, seq]);
}

/** True until the player has moved the board once on this device; then the hint is never shown again. */
export function usePanHint(board: RefObject<HTMLElement | null>): boolean {
  const [show, setShow] = useState(() => storageGet(PAN_HINT_KEY) === null && window.matchMedia(PHONE_TABLE).matches);

  useEffect(() => {
    const scroller = board.current;
    if (!show || !scroller) return;
    const seen = () => {
      storageSet(PAN_HINT_KEY, "1");
      setShow(false);
    };
    scroller.addEventListener("scroll", seen, { once: true, passive: true });
    return () => scroller.removeEventListener("scroll", seen);
  }, [board, show]);

  return show;
}
