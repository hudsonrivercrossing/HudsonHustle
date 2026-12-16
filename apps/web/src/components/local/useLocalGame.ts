import { useCallback, useEffect, useState } from "react";
import type { GameAction } from "@hudson-hustle/game-core";
import type { LocalStartSetup } from "./localGame.utils";
import { playBotTurnsInBackground } from "./botTurns";
import {
  actInSession,
  clearSavedSession,
  isBotTurn,
  passLaptop,
  readSavedSession,
  rematchSession,
  saveSession,
  showHand,
  startSession,
  timeOutTurn,
  type LocalSession
} from "./localSession";

const BOT_TURN_DELAY_MS = 350;

interface UseLocalGameOptions {
  /** Told when an action is refused or a bot cannot move, so the table can say so. */
  onProblem: (message: string) => void;
}

/**
 * The pass-and-play game as the screen sees it: the current session, and the things a table can do
 * to it. Saving, bot turns and the turn clock happen in here.
 */
export function useLocalGame({ onProblem }: UseLocalGameOptions) {
  const [session, setSession] = useState<LocalSession | null>(null);
  const [gameNumber, setGameNumber] = useState(0);
  const [hasSavedGame, setHasSavedGame] = useState(() => typeof window !== "undefined" && readSavedSession() !== null);
  const [turnStartedAt, setTurnStartedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  const begin = useCallback((next: LocalSession) => {
    setSession(next);
    setGameNumber((current) => current + 1);
  }, []);

  useEffect(() => {
    if (session) {
      saveSession(session);
      setHasSavedGame(true);
    }
  }, [session]);

  // The clock restarts whenever the turn passes to someone else, and only runs for a person who can
  // see their hand: not for a bot, not while the screen is changing hands, not after the game.
  const activePlayerIndex = session?.game.activePlayerIndex;
  const phase = session?.game.phase;
  const clockRuns = Boolean(session && session.visibility === "visible" && phase !== "gameOver" && !isBotTurn(session));
  useEffect(() => {
    setTurnStartedAt(Date.now());
    setNow(Date.now());
  }, [activePlayerIndex, phase, clockRuns]);

  const timeLimit = session?.turnTimeLimitSeconds ?? 0;
  const secondsRemaining = timeLimit > 0 ? (clockRuns ? Math.max(0, Math.ceil(timeLimit - (now - turnStartedAt) / 1000)) : timeLimit) : null;
  // The same clock the online table keeps: when it runs out the turn is played and passed on.
  useEffect(() => {
    if (session && clockRuns && secondsRemaining === 0 && now - turnStartedAt >= timeLimit * 1000) {
      onProblem("Time is up. The turn was finished for you.");
      setSession(timeOutTurn(session));
    }
  }, [clockRuns, now, onProblem, secondsRemaining, session, timeLimit, turnStartedAt]);
  useEffect(() => {
    if (timeLimit <= 0) {
      return;
    }
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [timeLimit]);

  // Bots play after a short pause, so the table can follow what happened. A bot that cannot move is
  // reported once and left alone: trying the same position again would only fail the same way.
  const [stuckGame, setStuckGame] = useState<LocalSession["game"] | null>(null);
  useEffect(() => {
    if (!session || !isBotTurn(session) || session.game === stuckGame) {
      return;
    }
    // The bots think on a worker; an answer that arrives after the table has moved on is dropped.
    let current = true;
    const timeout = window.setTimeout(() => {
      playBotTurnsInBackground(session).then(
        (next) => {
          if (current) setSession(next);
        },
        () => {
          if (!current) return;
          onProblem("A bot could not finish its turn. Leave this game from the menu and start a new one.");
          setStuckGame(session.game);
        }
      );
    }, BOT_TURN_DELAY_MS);
    return () => {
      current = false;
      window.clearTimeout(timeout);
    };
  }, [onProblem, session, stuckGame]);

  return {
    session,
    /** Changes with every new game, so per-game screen state can reset. */
    gameNumber,
    hasSavedGame,
    secondsRemaining,
    start: (setup: LocalStartSetup) => begin(startSession(setup)),
    resume: () => {
      const saved = readSavedSession();
      if (saved) {
        begin(saved);
      } else {
        setHasSavedGame(false);
      }
    },
    rematch: () => {
      if (session) {
        begin(rematchSession(session));
      }
    },
    leave: () => {
      clearSavedSession();
      setHasSavedGame(false);
      setSession(null);
    },
    act: (action: GameAction) => {
      if (!session) {
        return;
      }
      try {
        setSession(actInSession(session, action));
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : "Something went wrong.";
        onProblem(message);
      }
    },
    pass: () => {
      if (session) {
        setSession(passLaptop(session));
      }
    },
    ready: () => {
      if (session) {
        setSession(showHand(session));
      }
    }
  };
}
