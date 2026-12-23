import { readLanguage } from "../../app/language";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { JSX } from "react";
import { getCurrentPlayer, minimumTicketsToKeep } from "@hudson-hustle/game-core";
import { useNames, useTableInLanguage } from "../../app/namesInLanguage";
import { botName, hudsonHustleCurrentConfigId, hudsonHustleReleasedConfigs, getHudsonHustleVisualsByConfigId } from "@hudson-hustle/game-data";
import { TurnPanel, tableMessage, type TableLine, type TurnPanelState } from "../ui/game";
import { GuidebookScreen } from "./lazyScreens";
import { HandoffModal, isBotTurn, soloPlayerId, turnEndingMove, useLocalGame } from "../local";
import { SetupScreen } from "./SetupScreen";
import { GameplayScreen } from "./gameplay/GameplayScreen";
import { turnSummaryMessage } from "./gameplay/gameNotifications";
import { useGameNotifications } from "./gameplay/useGameNotifications";

interface LocalPlayScreenProps {
  onReturnToGateway?: () => void;
  /** Skip setup and start a first game: one person against an easy bot on the starter map. */
  quickStart?: boolean;
}

/** Pass-and-play: chooses between setup and the table, and hands the table what the local session holds. */
export function LocalPlayScreen({ onReturnToGateway, quickStart = false }: LocalPlayScreenProps): JSX.Element {
  const [guideOpen, setGuideOpen] = useState(false);
  // The notifier needs the game and the game reports its problems through the notifier,
  // so a problem is held here for one render and announced by the effect below.
  const [problem, setProblem] = useState<{ message: TableLine; id: number } | null>(null);
  const reportProblem = useCallback((message: TableLine) => setProblem((current) => ({ message, id: (current?.id ?? 0) + 1 })), []);
  const local = useLocalGame({ onProblem: reportProblem });
  const { session } = local;
  // Once per visit. "Play a game now" means a table at once: the saved game if there is one (it is
  // never overwritten from here), otherwise a new game against an easy bot.
  const quickStarted = useRef(false);
  useEffect(() => {
    if (!quickStart || quickStarted.current) {
      return;
    }
    quickStarted.current = true;
    if (local.hasSavedGame) {
      local.resume();
    } else {
      local.start({
        playerNames: [readLanguage() === "zh" ? "玩家 1" : "Player 1", botName(hudsonHustleCurrentConfigId, "easy", 0)],
        botSeatIds: ["seat-2"],
        botDifficulty: "easy",
        configId: hudsonHustleCurrentConfigId,
        turnTimeLimitSeconds: 0
      });
    }
  }, [local, quickStart]);
  const configId = session?.configId ?? hudsonHustleCurrentConfigId;
  // Station and bot names are shown in the chosen language; the session keeps the map's own.
  const names = useNames();
  const { config: localMap, game: shownGame } = useTableInLanguage(configId, session?.game ?? null);
  const localVisuals = useMemo(() => getHudsonHustleVisualsByConfigId(configId), [configId]);
  const { notifications, notify } = useGameNotifications(shownGame, localMap);
  useEffect(() => {
    if (problem) {
      notify(problem.message, "warning");
    }
  }, [notify, problem]);

  if (guideOpen) {
    return <GuidebookScreen onBack={() => setGuideOpen(false)} />;
  }

  if (!session) {
    return (
      <SetupScreen
        onStart={local.start}
        canResume={local.hasSavedGame}
        onResume={local.resume}
        onOpenGuide={() => setGuideOpen(true)}
        onBack={onReturnToGateway}
        releasedConfigs={names.maps(hudsonHustleReleasedConfigs)}
        initialConfigId={configId}
      />
    );
  }

  const { visibility } = session;
  const game = shownGame ?? session.game;
  const isCurrentPlayerLocalBot = isBotTurn(session);
  const activePlayer = getCurrentPlayer(game);
  // With one person at the table the screen never changes hands: it always shows their cards, and
  // the bots take their turns in front of them.
  const soloId = soloPlayerId(session);
  const viewerId = soloId ?? activePlayer.id;
  const turnFinished = game.turn.stage === "awaitingHandoff";
  const nextPlayer = game.players[(game.activePlayerIndex + 1) % game.players.length];
  // What a turn did is said from the move the rules recorded, with the names this reader is shown:
  // the game on screen already has bots and stations in the chosen language.
  const said = { players: game.players, config: localMap };
  const finishedMove = turnEndingMove(game);
  const previous = session.previousTurn;
  const previousTurnSummary = !previous
    ? null
    : previous.kind === "move"
      ? turnSummaryMessage(previous.move, said)
      : tableMessage("botPlayed", { player: game.players.find((player) => player.id === previous.playerId)?.name ?? "" });
  const turnPanelState: TurnPanelState = isCurrentPlayerLocalBot
    ? { kind: "waiting", activePlayerName: activePlayer.name }
    : activePlayer.pendingTickets.length > 0
      ? { kind: "tickets", minimumKeep: minimumTicketsToKeep(game.phase) }
      : turnFinished
        ? { kind: "finished", summary: finishedMove ? turnSummaryMessage(finishedMove, said) : null, nextPlayerName: nextPlayer.name, handsOver: soloId === null, onPass: local.pass }
        : game.turn.stage === "drawing"
          ? { kind: "drawing" }
          : { kind: "idle" };

  return (
    <GameplayScreen
      key={local.gameNumber}
      config={localMap}
      visuals={localVisuals}
      game={game}
      viewerPlayerId={viewerId}
      canAct={visibility === "visible" && !isCurrentPlayerLocalBot && !turnFinished}
      privateInfoHidden={visibility !== "visible"}
      ticketChoiceSuppressed={isCurrentPlayerLocalBot}
      avatarSeed={game.players.map((player) => player.id).join("|")}
      turnLabel={tableMessage("turnOf", { player: activePlayer.name })}
      timerLabel={local.secondsRemaining === null ? null : tableMessage("secondsLeftShort", { seconds: local.secondsRemaining })}
      announceTurn={soloId !== null}
      sidePanel={visibility === "visible" && game.phase !== "gameOver" ? <TurnPanel state={turnPanelState} /> : <div />}
      notifications={notifications}
      onAction={local.act}
      copy={{
        initialTicketsTitle: tableMessage("chooseStartingTicketsFor", { player: activePlayer.name }),
        drawnTicketsTitle: tableMessage("keepNewTicketsFor", { player: activePlayer.name }),
        leaveLabel: "Leave game",
        leaveBody: "You will return to setup and the saved game will be deleted."
      }}
      onPlayAgain={local.rematch}
      onLeave={local.leave}
    >
      {visibility === "handoff" && game.phase !== "gameOver" ? (
        <HandoffModal playerName={activePlayer.name} previousTurnSummary={previousTurnSummary} onReady={local.ready} />
      ) : null}
    </GameplayScreen>
  );
}
