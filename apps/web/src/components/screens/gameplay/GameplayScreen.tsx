import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { JSX } from "react";
import {
  getAffordableRouteColors,
  getAffordableStationColors,
  canTakeMarketCard,
  getTicketProgress,
  minimumTicketsToKeep,
  stationCost as ruleStationCost,
  type GameAction,
  type GameState,
  type MapConfig,
  type TicketDef,
  type TrainCardColor
} from "@hudson-hustle/game-core";
import type { getHudsonHustleVisualsByConfigId } from "@hudson-hustle/game-data";
import {
  BoardMap,
  ClaimQuoteCard,
  EndgameGrid,
  FloatingBuildPanel,
  GameOverLayer,
  LOCOMOTIVE_COLOR,
  NotificationPipe,
  RouteBuildPanel,
  ScoreGuide,
  StationBuildPanel,
  TableHand,
  MapWordsProvider,
  mapFaceProps,
  TableSeats,
  TableSupply,
  TableTickets,
  TicketChoice,
  TunnelRevealMoment,
  TurnAnnouncement,
  TurnIndicator,
  buildEndgameLedgers,
  describeMargin,
  describeWinner,
  tableWords,
  shuffleAvatars,
  type GameplayNotification,
  type TableLine,
  type TableMessage
} from "../../ui/game";
import { CoachHint } from "../../shared/CoachHint";
import { completedMoments, pickCoachMoment, resetTips } from "../../shared/coachHints";
import { Button } from "../../ui/primitives/Button";
import { ModalShell } from "../../ui/primitives/ModalShell";
import { SectionHeader } from "../../ui/primitives/SectionHeader";
import { GuidebookScreen, ReplayScreen } from "../lazyScreens";
import { useLanguage } from "../../../app/language";
import { LanguageSwitch } from "../../shared/LanguageSwitch";
import { canDrawCards, describeRouteCost, describeTunnelRisk, getRouteUnavailableReason } from "./routeAvailability";
import { useCardFlight } from "./useCardFlight";
import { useDrawnCardHighlight } from "./useDrawnCardHighlight";
import { useFullScreen, useScreenAwake } from "./useImmersive";
import { buzzFor, foldsTableMenu, NARROW_DESK, useBoardFollow, useMediaMatch, usePanHint, usePhoneTable } from "./phoneTable";
import { useClaimQuote } from "./claimQuote";
import { useTunnelReveal } from "./useTunnelReveal";

/** The pause between one line of the final count and the next. */
const ENDGAME_STEP_MS = 320;

type PaymentPreview = { color: TrainCardColor; totalCost: number; minimumLocomotives?: number };

export interface GameplayScreenProps {
  config: MapConfig;
  visuals: ReturnType<typeof getHudsonHustleVisualsByConfigId>;
  /** The whole game in local play; one seat's view of it online. */
  game: GameState;
  /** Whose hand and tickets are on screen. */
  viewerPlayerId: string;
  /** The viewer is the active player and may act now. */
  canAct: boolean;
  /** Pass-and-play only: cover hand and tickets while the laptop changes hands. */
  privateInfoHidden?: boolean;
  /** Hide the ticket chooser, e.g. while a bot holds the pending tickets. */
  ticketChoiceSuppressed?: boolean;
  avatarSeed: string;
  /** Whose turn it is, worded for whoever is looking at this screen. */
  turnLabel: TableLine;
  /** The turn clock, already worded, or null when untimed. */
  timerLabel: TableMessage | null;
  /** What sits above the market: room chat online, the turn guide in pass-and-play. */
  sidePanel: ReactNode;
  notifications: GameplayNotification[];
  /** Online only: shown for as long as the room connection is down. */
  connectionNotice?: string | null;
  onAction: (action: GameAction) => void;
  copy: {
    initialTicketsTitle: TableLine;
    drawnTicketsTitle: TableLine;
    leaveLabel: string;
    leaveBody: string;
  };
  /** Left out for a seat that may not deal the next game: online, anyone but the host. */
  onPlayAgain?: () => void;
  /** Online, for the host: offer another map for the next game. */
  onChangeMap?: () => void;
  onLeave: () => void;
  /** Sweep a banner across the table when the turn reaches this screen. Off where a handoff screen already says so. */
  announceTurn?: boolean;
  /** Mode-specific layers drawn above the board, such as the pass-and-play handoff. */
  children?: ReactNode;
}

export function GameplayScreen({
  config,
  visuals,
  game,
  viewerPlayerId,
  canAct,
  privateInfoHidden = false,
  ticketChoiceSuppressed = false,
  avatarSeed,
  turnLabel,
  timerLabel,
  sidePanel,
  notifications,
  connectionNotice = null,
  onAction,
  copy,
  onPlayAgain,
  onChangeMap,
  onLeave,
  announceTurn = true,
  children
}: GameplayScreenProps): JSX.Element {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [buildAnchor, setBuildAnchor] = useState<{ x: number; y: number } | null>(null);
  // Where the selected route lies on screen, so its panel can open beside it and not over it.
  const [buildAvoid, setBuildAvoid] = useState<{ left: number; top: number; right: number; bottom: number } | null>(null);
  const [selectedTicketIds, setSelectedTicketIds] = useState<string[]>([]);
  const [focusedTicket, setFocusedTicket] = useState<TicketDef | null>(null);
  const [pinnedTicket, setPinnedTicket] = useState<TicketDef | null>(null);
  const [paymentPreview, setPaymentPreview] = useState<PaymentPreview | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [tipsResetToken, setTipsResetToken] = useState(0);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const fullScreen = useFullScreen();
  const [wholeMap, setWholeMap] = useState(false);
  const phoneTable = usePhoneTable();
  const narrowDesk = useMediaMatch(NARROW_DESK);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const panHint = usePanHint(boardRef);
  useBoardFollow(boardRef, game.events);
  const act = useCallback(
    (action: GameAction) => {
      buzzFor(action);
      onAction(action);
    },
    [onAction]
  );
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);
  const [showHomeScreenHelp, setShowHomeScreenHelp] = useState(false);
  useScreenAwake(game.phase !== "gameOver");
  const [replayOpen, setReplayOpen] = useState(false);
  /** Phones show one tray at a time under the map. Wider screens show both and ignore this. */
  const [tray, setTray] = useState<"cards" | "tickets">("cards");
  const lastPendingTicketKeyRef = useRef("");

  const viewer = game.players.find((player) => player.id === viewerPlayerId) ?? game.players[game.activePlayerIndex];
  const activePlayer = game.players[game.activePlayerIndex];
  const pendingTickets = viewer.pendingTickets;
  const pendingTicketKey = pendingTickets.map((ticket) => ticket.id).join("|");
  const minimumKeep = minimumTicketsToKeep(game.phase);

  function clearSelection() {
    setSelectedRouteId(null);
    setSelectedCityId(null);
    setPaymentPreview(null);
    setBuildAnchor(null);
  }

  // A different person is now looking at the screen (pass-and-play): drop what the last one had open.
  useEffect(() => {
    clearSelection();
    setFocusedTicket(null);
    setPinnedTicket(null);
  }, [viewerPlayerId]);

  // Once the route on show is claimed, or the city on show gets its station, the panel has done its
  // job. Anything else that happens on the board leaves it open: a rival's move elsewhere must not
  // close what this player is reading. A route that was already claimed when opened stays open too.
  const openBuildRef = useRef<string | null>(null);
  useEffect(() => {
    const selection = selectedRouteId ? `route:${selectedRouteId}` : selectedCityId ? `city:${selectedCityId}` : null;
    const taken = selectedRouteId
      ? game.routeClaims.some((claim) => claim.routeId === selectedRouteId)
      : game.stations.some((station) => station.cityId === selectedCityId);
    if (selection !== null && taken && openBuildRef.current === selection) {
      openBuildRef.current = null;
      clearSelection();
      return;
    }
    openBuildRef.current = selection !== null && !taken ? selection : null;
  }, [game.routeClaims, game.stations, selectedRouteId, selectedCityId]);

  // A payment preview belongs to the turn it was opened in.
  useEffect(() => {
    setPaymentPreview(null);
  }, [game.activePlayerIndex, game.turn.stage]);

  // Preselect the minimum number of tickets each time a new set is offered.
  useEffect(() => {
    if (pendingTicketKey === "") {
      lastPendingTicketKeyRef.current = "";
      setSelectedTicketIds([]);
      return;
    }
    if (lastPendingTicketKeyRef.current === pendingTicketKey) {
      return;
    }
    lastPendingTicketKeyRef.current = pendingTicketKey;
    setSelectedTicketIds(pendingTickets.slice(0, minimumKeep).map((ticket) => ticket.id));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [minimumKeep, pendingTicketKey]);

  const drawnFace = useDrawnCardHighlight(viewer.id, viewer.hand);
  const { markSource } = useCardFlight(drawnFace, (face) => (face === "locomotive" ? LOCOMOTIVE_COLOR : visuals.palettes.cards[face]));
  const tunnel = useTunnelReveal(game, config);
  const claimQuote = useClaimQuote(game, config, visuals.palettes.players);
  // A tunnel claim is drawn on the board, and scored, only once its cards have turned over.
  const heldRouteKey = tunnel.held.map((held) => held.routeId).join("|");
  const heldPointsOf = (playerId: string) => tunnel.held.filter((held) => held.playerId === playerId).reduce((sum, held) => sum + held.points, 0);

  const playerIdsKey = game.players.map((player) => player.id).join("|");
  const seats = useMemo(() => {
    const avatars = shuffleAvatars(avatarSeed, game.players.length);
    return game.players.map((player, index) => ({
      id: player.id,
      name: player.name,
      color: player.color,
      trainsLeft: player.trainsLeft,
      stationsLeft: player.stationsLeft,
      ticketCount: player.tickets.length,
      score: player.score - heldPointsOf(player.id),
      avatarName: avatars[index] ?? null
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [avatarSeed, game.players, game.routeClaims, playerIdsKey, heldRouteKey]);

  const ticketProgress = useMemo(
    () => getTicketProgress(game, config, viewer.id).sort((left, right) => Number(left.completed) - Number(right.completed)),
    [config, game, viewer.id]
  );

  const currentRoute = selectedRouteId ? config.routes.find((route) => route.id === selectedRouteId) ?? null : null;
  const currentCity = selectedCityId ? config.cities.find((city) => city.id === selectedCityId) ?? null : null;

  // A route or a city can be looked at whenever the table is in view: while tickets are chosen, on the
  // other players' turns, while the screen is passed and after the game. Only the main phase, with the
  // hand in view, offers the cards to pay with.
  const canPay = canAct && game.phase === "main" && !privateInfoHidden;
  const routeOptions = useMemo(
    () => (canPay && currentRoute ? getAffordableRouteColors(game, config, currentRoute.id) : []),
    [canPay, config, currentRoute, game]
  );
  const stationOptions = useMemo(
    () => (canPay && currentCity ? getAffordableStationColors(game, config) : []),
    [canPay, config, currentCity, game]
  );
  // The table is read in the language the player chose, whatever language the map was drawn in.
  const { language } = useLanguage();
  // A map's own phrases are written in the map's language; a reader of the other one gets the usual ones.
  const mapInReaderLanguage = Boolean(config.lang?.toLowerCase().startsWith("zh")) === (language === "zh");
  const words = useMemo(
    () => tableWords(config, language),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
    [config.vocabulary, config.lang, config.typeLabelOverrides, language]
  );
  const routeUnavailable = currentRoute
    ? privateInfoHidden && game.phase === "main"
      ? "Pass the screen to the next player first."
      : getRouteUnavailableReason({ game, config, routeId: currentRoute.id, canAct })
    : null;
  const routeUnavailableReason = routeUnavailable ? words.show(routeUnavailable) : null;
  const stationLocked: TableLine | null =
    game.phase === "gameOver"
      ? "The game is over."
      : game.phase !== "main"
        ? "Choose your tickets before building a station."
        : privateInfoHidden
          ? "Pass the screen to the next player first."
          : null;

  const canTakeTurnAction = canAct && game.phase === "main" && game.turn.stage === "idle";
  const currentRouteClaim = currentRoute ? game.routeClaims.find((claim) => claim.routeId === currentRoute.id) : null;
  const currentRouteOwner = currentRouteClaim ? game.players.find((player) => player.id === currentRouteClaim.playerId) : null;
  const currentCityOccupied = currentCity ? game.stations.some((station) => station.cityId === currentCity.id) : false;
  const stationCost = ruleStationCost(config.settings.stationsPerPlayer, viewer.stationsLeft);
  const currentCityHasRivalRoute = currentCity
    ? game.routeClaims.some((claim) => {
        const route = claim.playerId === viewer.id ? undefined : config.routes.find((candidate) => candidate.id === claim.routeId);
        return route !== undefined && (route.from === currentCity.id || route.to === currentCity.id);
      })
    : false;
  const highlightedTicket = focusedTicket ?? pinnedTicket;
  const highlightedCityIds = useMemo(() => (highlightedTicket ? [highlightedTicket.from, highlightedTicket.to] : []), [highlightedTicket]);

  // The board is handed values that only change when the game does, so the once-a-second timer
  // tick re-renders this screen without redrawing the map.
  const boardGame = useMemo(
    () => ({
      players: game.players.map((player) => ({ id: player.id, name: player.name, color: player.color })),
      activePlayerIndex: game.activePlayerIndex,
      routeClaims: heldRouteKey ? game.routeClaims.filter((claim) => !tunnel.held.some((held) => held.routeId === claim.routeId)) : game.routeClaims,
      stations: game.stations
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
    [game.players, game.activePlayerIndex, game.routeClaims, game.stations, heldRouteKey]
  );
  const scoreKey = game.players.map((player) => `${player.id}:${player.score}`).join("|");
  const boardScores = useMemo(
    () =>
      game.players.map((player) => ({
        playerId: player.id,
        score: player.score - heldPointsOf(player.id)
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
    [scoreKey, heldRouteKey]
  );
  const selectRoute = useCallback((routeId: string, position?: { x: number; y: number }) => {
    setSelectedRouteId(routeId);
    setSelectedCityId(null);
    setPaymentPreview(null);
    setBuildAnchor(position ?? null);
    const drawn = document.querySelector(`[data-route-id="${CSS.escape(routeId)}"]`)?.getBoundingClientRect();
    setBuildAvoid(drawn ? { left: drawn.left, top: drawn.top, right: drawn.right, bottom: drawn.bottom } : null);
  }, []);
  const selectCity = useCallback((cityId: string, position?: { x: number; y: number }) => {
    setSelectedCityId(cityId);
    setSelectedRouteId(null);
    setPaymentPreview(null);
    setBuildAnchor(position ?? null);
    setBuildAvoid(null);
  }, []);
  const cardPalette = visuals.palettes.cards;
  const playerPalette = visuals.palettes.players;
  const isInitialTickets = game.phase === "initialTickets";
  const choosingTickets = pendingTickets.length > 0 && !privateInfoHidden && !ticketChoiceSuppressed;
  // While tickets are being chosen, a phone shows the ticket tray whichever tab was open.
  const shownTray = choosingTickets ? "tickets" : tray;
  const endgameLedgers = game.phase === "gameOver" ? buildEndgameLedgers(game.players, config) : [];
  // Every player's lines are read out in step; totals wait for the longest list to finish.
  const endgameTotalBeat = Math.max(0, ...endgameLedgers.map((ledger) => 3 + ledger.completed.length + ledger.failed.length));

  // What just happened is written in the bar and stays there until the next thing happens. Only
  // something the player must not miss (a refused move, the clock) pops up over the table.
  const latestNews = notifications.filter((notification) => notification.tone !== "warning").at(-1)?.message ?? null;
  const [lastMove, setLastMove] = useState<TableLine | null>(null);
  if (latestNews && latestNews !== lastMove && !tunnel.playing) {
    setLastMove(latestNews);
  }

  // The final scoreboard covers the table. What is under it must not take focus or be read out.
  // React 18 passes `inert` through only as a string attribute.
  // The scoreboard can be set aside to look at the finished map, and brought back.
  const [scoresAside, setScoresAside] = useState(false);
  // Once set aside, the sheet comes back with the count finished: it has been read.
  const [scoresRead, setScoresRead] = useState(false);
  if ((scoresAside || scoresRead) && game.phase !== "gameOver") {
    setScoresAside(false);
    setScoresRead(false);
  }
  const scoresUp = game.phase === "gameOver" && !scoresAside;
  const behindSheet: object = scoresUp ? { inert: "" } : {};

  // These two take over the whole screen. They come after every hook above, so the hooks run in the
  // same order whichever screen is showing.
  if (guideOpen) {
    return (
      <MapWordsProvider value={words}>
        <GuidebookScreen
          map={config}
          onBack={() => setGuideOpen(false)}
          onReplayTour={() => {
            resetTips();
            setTipsResetToken((current) => current + 1);
            setGuideOpen(false);
          }}
        />
      </MapWordsProvider>
    );
  }

  if (replayOpen) {
    return (
      <MapWordsProvider value={words}>
        <ReplayScreen game={game} config={config} visuals={visuals} onClose={() => setReplayOpen(false)} />
      </MapWordsProvider>
    );
  }

  return (
    <MapWordsProvider value={words}>
    <div className="app-shell app-shell--gameplay-hud tabletop" {...mapFaceProps(config)} lang={config.namesTranslated ? undefined : config.lang} data-names={config.namesTranslated ? "translated" : undefined} data-config-theme={visuals.theme} data-tray={shownTray} data-map={wholeMap || (phoneTable && choosingTickets) ? "whole" : "close"}>
      <header className="tabletop__top" {...behindSheet}>
        <h1 className="visually-hidden">{words.say("gameTable", { map: config.name })}</h1>
        <div className="tabletop__seats" data-tour-target="roster">
          <TableSeats
            seats={seats}
            activePlayerId={activePlayer?.id ?? null}
            viewerPlayerId={viewer.id}
            playerPalette={playerPalette}
            finalRound={game.finalRoundRemaining !== null && game.phase === "main"}
          />
        </div>
        <p className="tabletop__news" title={lastMove ? words.show(lastMove) : undefined} aria-live="polite">
          {lastMove ? words.show(lastMove) : null}
        </p>
        <TurnIndicator label={words.show(turnLabel)} timerLabel={timerLabel ? words.show(timerLabel) : null} data-tour-target="turn" />
        <div className="tabletop__menu" ref={menuRef} data-open={menuOpen} data-fold={foldsTableMenu({ phone: phoneTable, narrowDesk, seatCount: seats.length })}>
          {fullScreen.mode === "none" ? null : (
            <Button
              className="tabletop__menu-button tabletop__menu-button--icon"
              aria-label={words.reword(fullScreen.active ? "Leave full screen" : "Full screen")}
              aria-pressed={fullScreen.mode === "button" ? fullScreen.active : undefined}
              onClick={fullScreen.mode === "button" ? fullScreen.toggle : () => setShowHomeScreenHelp(true)}
            >
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {fullScreen.active ? <path d="M7 3v4H3M13 3v4h4M7 17v-4H3M13 17v-4h4" /> : <path d="M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4" />}
              </svg>
            </Button>
          )}
          <Button className="tabletop__menu-button tabletop__menu-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {words.reword("Menu")}
          </Button>
          <div className="tabletop__menu-items">
          <Button
            className="tabletop__menu-button"
            onClick={() => {
              setMenuOpen(false);
              setGuideOpen(true);
            }}
          >
            {words.reword("Guide")}
          </Button>
          <ScoreGuide className="score-guide--subtle tabletop__menu-item" label={words.reword("Score")} />
          <LanguageSwitch className="tabletop__menu-item tabletop__language" />
          <Button
            className="tabletop__menu-button tabletop__menu-button--leave"
            onClick={() => {
              setMenuOpen(false);
              setShowLeaveConfirm(true);
            }}
          >
            {words.reword(copy.leaveLabel)}
          </Button>
          </div>
        </div>
      </header>

      {connectionNotice ? (
        <p className="tabletop__connection" role="alert">
          {words.reword(connectionNotice)}
        </p>
      ) : null}

      <main className="tabletop__table" tabIndex={-1} data-focus-fallback {...behindSheet}>
        <aside className="tabletop__left" data-tour-target="tickets">
          {choosingTickets ? (
            <TicketChoice
              title={words.show(isInitialTickets ? copy.initialTicketsTitle : copy.drawnTicketsTitle)}
              tickets={pendingTickets}
              config={config}
              minimumKeep={minimumKeep}
              selectedIds={selectedTicketIds}
              focusedTicketId={focusedTicket?.id ?? null}
              onFocusTicket={setFocusedTicket}
              onToggle={(ticketId) =>
                setSelectedTicketIds((current) => (current.includes(ticketId) ? current.filter((id) => id !== ticketId) : [...current, ticketId]))
              }
              onConfirm={() =>
                act({ type: isInitialTickets ? "select_initial_tickets" : "keep_drawn_tickets", keptTicketIds: selectedTicketIds })
              }
            />
          ) : null}
          {privateInfoHidden ? null : (
            <TableTickets
              ticketProgress={ticketProgress}
              config={config}
              focusedTicketId={focusedTicket?.id ?? null}
              pinnedTicketId={pinnedTicket?.id ?? null}
              onFocusTicket={setFocusedTicket}
              onTogglePinnedTicket={(ticket) => setPinnedTicket((current) => (current?.id === ticket.id ? null : ticket))}
              onDrawTickets={() => act({ type: "draw_tickets" })}
              drawTicketsDisabled={!canTakeTurnAction}
            />
          )}
        </aside>

        <div className={`tabletop__board ${canAct && game.phase === "main" ? "tabletop__board--my-turn" : ""}`} data-tour-target="board" ref={boardRef}>
          <BoardMap
            config={config}
            backdrop={visuals.backdrop}
            backdropMode={visuals.backdropMode}
            boardLabelMode={visuals.boardLabelMode}
            cardPalette={cardPalette}
            playerPalette={playerPalette}
            viewerPlayerId={viewer.id}
            game={boardGame}
            scores={boardScores}
            selectedRouteId={selectedRouteId}
            selectedCityId={selectedCityId}
            highlightedCityIds={highlightedCityIds}
            onSelectRoute={selectRoute}
            onSelectCity={selectCity}
          />
        </div>

        <div className="tabletop__map-tools">
          {panHint && !wholeMap ? <p className="tabletop__pan-hint">{words.reword("Drag the map to look around")}</p> : null}
          <button type="button" className="tabletop__map-toggle" aria-pressed={wholeMap} onClick={() => setWholeMap((whole) => !whole)}>
            {words.reword(wholeMap ? "Zoom in" : "Whole map")}
          </button>
        </div>

        <aside className="tabletop__right" data-tour-target="market">
          <TableSupply
            market={game.market}
            deckCount={game.trainDeck.length}
            cardPalette={cardPalette}
            disabled={!canDrawCards(game, canAct)}
            isMarketCardDisabled={(card) => !canTakeMarketCard(game.turn, card)}
            onDrawFromMarket={(marketIndex) => {
              markSource(document.querySelectorAll('[data-draw-source="market"]')[marketIndex] ?? null);
              act({ type: "draw_card", source: "market", marketIndex });
            }}
            onDrawFromDeck={() => {
              markSource(document.querySelector('[data-draw-source="deck"] .train-card'));
              act({ type: "draw_card", source: "deck" });
            }}
          />
          <div className="tabletop__side">{sidePanel}</div>
        </aside>

        <div className="tabletop__hand" data-tour-target="hand">
          {privateInfoHidden ? null : <TableHand hand={viewer.hand} cardPalette={cardPalette} paymentPreview={paymentPreview} highlightedFace={drawnFace} />}
        </div>
      </main>

      <nav className="tabletop__tabs" aria-label={words.reword("Show")} {...behindSheet}>
        <button type="button" aria-pressed={shownTray === "cards"} onClick={() => setTray("cards")}>{words.reword("Cards")}</button>
        <button type="button" aria-pressed={shownTray === "tickets"} onClick={() => setTray("tickets")}>
          {words.reword("Tickets")} ({ticketProgress.filter((entry) => entry.completed).length}/{ticketProgress.length})
        </button>
      </nav>

      <TurnAnnouncement
        active={announceTurn && canAct && game.phase === "main" && !privateInfoHidden}
        turnKey={`${game.activePlayerIndex}:${game.events.filter((event) => event.type === "turn_started").at(-1)?.seq ?? 0}`}
        color={playerPalette[viewer.color]}
      />
      {tunnel.reveal ? (
        <TunnelRevealMoment
          key={tunnel.reveal.key}
          reveal={tunnel.reveal}
          typeLabel={mapInReaderLanguage ? config.typeLabelOverrides?.tunnel : undefined}
          phrases={mapInReaderLanguage ? config.vocabulary?.tunnelMoment : undefined}
          cardPalette={cardPalette}
          onSettle={tunnel.settle}
          onDone={tunnel.dismiss}
        />
      ) : null}
      {/* After the tunnel has turned its cards over, not on top of it. */}
      {claimQuote.view && !tunnel.reveal ? <ClaimQuoteCard view={claimQuote.view} onDone={claimQuote.dismiss} /> : null}

      {/* On a phone a route's panel is a sheet along the bottom, where this button sits; closing the panel brings it back. */}
      {game.phase === "gameOver" && scoresAside && !(phoneTable && (currentRoute || currentCity)) ? (
        <div className="game-over-return">
          <Button variant="primary" onClick={() => setScoresAside(false)}>
            {words.reword("Back to the scores")}
          </Button>
        </div>
      ) : null}

      {scoresUp ? (
        <GameOverLayer
          title={words.show(describeWinner(endgameLedgers))}
          subtitle={words.show(describeMargin(endgameLedgers) ?? "")}
          headlineDelayMs={(endgameTotalBeat + 1) * ENDGAME_STEP_MS}
          settled={scoresRead}
          actions={
            <>
              {onPlayAgain ? <Button variant="primary" onClick={onPlayAgain}>{words.reword("Play again")}</Button> : null}
              {onChangeMap ? <Button data-testid="change-map-open" onClick={onChangeMap}>{words.reword("Change map")}</Button> : null}
              <Button onClick={() => setReplayOpen(true)}>{words.reword("Replay")}</Button>
              <Button
                onClick={() => {
                  setScoresAside(true);
                  setScoresRead(true);
                }}
              >{words.reword("Look at the map")}</Button>
              <Button onClick={() => setShowLeaveConfirm(true)}>{words.reword(copy.leaveLabel)}</Button>
            </>
          }
        >
          <EndgameGrid ledgers={endgameLedgers} playerPalette={playerPalette} revealStepMs={ENDGAME_STEP_MS} totalBeat={endgameTotalBeat} />
        </GameOverLayer>
      ) : null}

      {children}

      {showHomeScreenHelp ? (
        <ModalShell width="md" align="center" aria-label={words.reword("Play without the browser bars")} onDismiss={() => setShowHomeScreenHelp(false)}>
          <SectionHeader eyebrow={words.reword("Full screen")} title={words.reword("Play without the browser bars")} variant="ceremony" />
          <p>{words.reword("This browser cannot hide its own bars, but an app on your home screen can.")}</p>
          <ol className="home-screen-steps">
            <li>{words.reword("Tap the Share button in the browser’s toolbar.")}</li>
            <li>{words.reword("Choose “Add to Home Screen”.")}</li>
            <li>{words.reword("Open Hudson Hustle from the new icon and start or rejoin there. A local game saved in the browser does not carry over.")}</li>
          </ol>
          <div className="setup-actions">
            <Button variant="primary" data-autofocus onClick={() => setShowHomeScreenHelp(false)}>{words.reword("Got it")}</Button>
          </div>
        </ModalShell>
      ) : null}

      {showLeaveConfirm ? (
        <ModalShell width="md" align="center" cardClassName="leave-confirm-card" aria-label={words.reword("Leave this game?")} onDismiss={() => setShowLeaveConfirm(false)}>
          <SectionHeader eyebrow={words.reword("Leave game")} title={words.reword("Leave this game?")} variant="ceremony" />
          <p>{words.reword(copy.leaveBody)}</p>
          <div className="setup-actions">
            <Button data-autofocus onClick={() => setShowLeaveConfirm(false)}>{words.reword("Cancel")}</Button>
            <Button
              variant="primary"
              className="leave-button"
              onClick={() => {
                setShowLeaveConfirm(false);
                onLeave();
              }}
            >
              {words.reword("Leave")}
            </Button>
          </div>
        </ModalShell>
      ) : null}

      {/* Outside the board: on a phone the board scrolls, and Safari loses taps on a fixed panel inside a scroller. */}
      {(currentRoute || currentCity) && !scoresUp ? (
        <FloatingBuildPanel anchor={buildAnchor} avoid={buildAvoid} sheet={phoneTable} onClose={clearSelection}>
          {currentRoute ? (
            <RouteBuildPanel
              route={currentRoute}
              config={config}
              options={routeOptions}
              unavailableReason={routeUnavailableReason}
              cardPalette={cardPalette}
              disabled={!canTakeTurnAction}
              claimedByName={currentRouteOwner?.name ?? null}
              costSummary={words.show(describeRouteCost(currentRoute))}
              foldStory={phoneTable}
              riskNotes={canPay ? describeTunnelRisk(currentRoute, viewer.hand, routeOptions).map((note) => words.show(note)) : []}
              onClaim={(color) => act({ type: "claim_route", routeId: currentRoute.id, color })}
              onPaymentPreviewEnter={setPaymentPreview}
              onPaymentPreviewLeave={() => setPaymentPreview(null)}
            />
          ) : currentCity ? (
            <StationBuildPanel
              key={currentCity.id}
              city={currentCity}
              recordLabel={mapInReaderLanguage ? config.vocabulary?.placeRecord : undefined}
              rivalRouteHere={currentCityHasRivalRoute}
              stationValue={config.settings.stationValue}
              config={config}
              options={stationOptions}
              cityOccupied={currentCityOccupied}
              stationCost={stationCost}
              cardPalette={cardPalette}
              disabled={!canTakeTurnAction}
              turnStage={game.turn.stage}
              lockedReason={stationLocked ? words.show(stationLocked) : null}
              foldStory={phoneTable}
              onBuild={(color) => act({ type: "build_station", cityId: currentCity.id, color })}
              onPaymentPreviewEnter={setPaymentPreview}
              onPaymentPreviewLeave={() => setPaymentPreview(null)}
            />
          ) : null}
        </FloatingBuildPanel>
      ) : null}

      <NotificationPipe notifications={notifications} />

      <CoachHint
        resetToken={tipsResetToken}
        completed={completedMoments(game.events, viewer.id)}
        moment={
          // On a phone the ticket tip would lie over the strip of map the tickets light up, and the
          // chooser under it already says the same thing.
          showLeaveConfirm || replayOpen || (phoneTable && choosingTickets)
            ? null
            : pickCoachMoment({
                phase: game.phase,
                canAct,
                privateInfoHidden,
                choosingTickets,
                turnStage: game.turn.stage,
                routeSelected: Boolean(currentRoute),
                citySelected: Boolean(currentCity),
                finalRound: game.finalRoundRemaining !== null,
                hasClaimedRoute: game.routeClaims.some((claim) => claim.playerId === viewer.id)
              })
        }
      />
    </div>
    </MapWordsProvider>
  );
}
