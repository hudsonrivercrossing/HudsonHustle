import { useLanguage } from "../../app/language";
import { useNames } from "../../app/namesInLanguage";
import { useMemo, useState } from "react";
import type { JSX } from "react";
import {
  BotDifficultyField,
  estimatedMinutes,
  mapChoices,
  MapThumbnail,
  SeatPlan,
  SetupActions,
  SetupBackButton,
  SetupSection,
  SetupShell,
  SetupStepPanel,
  SetupSummaryRow,
  TokenButton,
  type SeatRow
} from "../setup";
import { Button } from "../ui/primitives/Button";
import { FormField } from "../ui/primitives/FormField";
import { ModalShell } from "../ui/primitives/ModalShell";
import { SectionHeader } from "../ui/primitives/SectionHeader";
import { TimerPicker } from "../ui/primitives/TimerPicker";
import type { BotDifficulty } from "@hudson-hustle/game-core";
import { botName, type HudsonHustleReleasedConfigSummary } from "@hudson-hustle/game-data";
import { readLastLocalSetup, saveLastLocalSetup } from "../local";

interface LocalStartSetup {
  playerNames: string[];
  botSeatIds: string[];
  botDifficulty: BotDifficulty;
  configId: string;
  turnTimeLimitSeconds: number;
}

interface SetupScreenProps {
  onStart: (setup: LocalStartSetup) => void;
  canResume: boolean;
  onResume: () => void;
  onOpenGuide: () => void;
  onBack?: () => void;
  releasedConfigs: HudsonHustleReleasedConfigSummary[];
  initialConfigId: string;
}

export function SetupScreen({
  onStart,
  canResume,
  onResume,
  onOpenGuide,
  onBack,
  releasedConfigs,
  initialConfigId
}: SetupScreenProps): JSX.Element {
  const { t, say } = useLanguage();
  const shownNames = useNames();
  // Start from the last game's choices; a group that plays again should not retype them.
  const [lastSetup] = useState(() => readLastLocalSetup(releasedConfigs.map((config) => config.configId)));
  const [playerCount, setPlayerCount] = useState<number>(lastSetup?.playerCount ?? 2);
  const [names, setNames] = useState<string[]>(lastSetup?.names ?? [1, 2, 3, 4].map((seat) => say("player", { number: seat })));
  // Someone setting up their first table is most often alone, so it starts as one person against an easy bot.
  const [botSeatIds, setBotSeatIds] = useState<string[]>(lastSetup?.botSeatIds ?? ["seat-2"]);
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>(lastSetup?.botDifficulty ?? "easy");
  const [configId, setConfigId] = useState(lastSetup?.configId ?? initialConfigId);
  const [turnTimeLimitSeconds, setTurnTimeLimitSeconds] = useState(lastSetup?.turnTimeLimitSeconds ?? 0);

  const setupSeatIds = useMemo(() => Array.from({ length: playerCount }, (_, index) => `seat-${index + 1}`), [playerCount]);
  // Bots are named for the map and for how strong they are, in seat order.
  const botNames = useMemo(() => {
    const named: Record<string, string> = {};
    setupSeatIds.filter((seatId) => botSeatIds.includes(seatId)).forEach((seatId, order) => {
      named[seatId] = botName(configId, botDifficulty, order);
    });
    return named;
  }, [botDifficulty, botSeatIds, configId, setupSeatIds]);
  const activeNames = useMemo(
    () => names.slice(0, playerCount).map((name, index) => botNames[`seat-${index + 1}`] ?? name),
    [botNames, names, playerCount]
  );
  const selectedConfig = releasedConfigs.find((config) => config.configId === configId) ?? releasedConfigs[0];
  const plannedBotCount = botSeatIds.filter((seatId) => setupSeatIds.includes(seatId)).length;
  const plannedHumanCount = Math.max(1, playerCount - plannedBotCount);
  const setupHeroImageUrl = "/setup/landing-bg.webp";
  const localPreflight = (
    <div className="setup-preflight-card">
      <span className="setup-preflight-card__eyebrow">{t("Local table")}</span>
      <MapThumbnail configId={selectedConfig?.configId ?? configId} mapName={selectedConfig?.mapName ?? "Hudson Hustle"} version={selectedConfig?.version} />
      <div className="setup-summary-stack">
        <SetupSummaryRow label="Map" value={selectedConfig?.mapName ?? "Map"} />
        <SetupSummaryRow label="Seats" value={say("humans", { count: plannedHumanCount })} detail={say("bots", { count: plannedBotCount })} />
        <SetupSummaryRow label="Timer" value={turnTimeLimitSeconds === 0 ? "Untimed" : say("seconds", { seconds: turnTimeLimitSeconds })} />
        {canResume ? <SetupSummaryRow label="Saved game" value="Ready to resume" /> : null}
      </div>
    </div>
  );

  const [confirmingStart, setConfirmingStart] = useState(false);

  function start() {
    saveLastLocalSetup({
      playerCount: playerCount as 2 | 3 | 4,
      names: [names[0], names[1], names[2], names[3]],
      botSeatIds,
      botDifficulty,
      configId,
      turnTimeLimitSeconds
    });
    onStart({
      playerNames: activeNames.map((name, index) => name.trim() || say("player", { number: index + 1 })),
      botSeatIds: botSeatIds.filter((seatId) => setupSeatIds.includes(seatId)),
      botDifficulty,
      configId,
      turnTimeLimitSeconds
    });
  }

  return (
    <SetupShell
      eyebrow="Local table"
      title="Pass-and-play"
      lead="Choose the seats and pass the screen. Each hand stays hidden from the others."
      backgroundImageUrl={setupHeroImageUrl}
      backAction={onBack ? <SetupBackButton onClick={onBack}>Back</SetupBackButton> : undefined}
      preflight={localPreflight}
      className="setup-board-shell--local"
    >
      {/* A form, so Enter in a name field and the phone keyboard's return key start the game. */}
      <form
        className="setup-flow-grid setup-flow-grid--local"
        data-testid="local-setup-panel"
        onSubmit={(event) => {
          event.preventDefault();
          if (canResume) setConfirmingStart(true);
          else start();
        }}
      >
        <SetupStepPanel
          eyebrow="Table"
          title="Set the table"
          meta={say("seatsHumanBotMap", { humans: plannedHumanCount, bots: plannedBotCount, map: selectedConfig?.mapName ?? "Map" })}
          actions={
            <SetupActions>
              <Button onClick={onOpenGuide}>Guide</Button>
              {canResume ? <Button onClick={onResume}>Resume saved game</Button> : null}
              <Button type="submit" variant="primary">
                Start local game
              </Button>
            </SetupActions>
          }
        >
          <SetupSection title="Seats" meta="Seat 1 is you. Every other seat is a person at this screen or a bot.">
            <div className="setup-field-grid">
              <FormField label="Players">
                <select
                  value={playerCount}
                  onChange={(event) => {
                    const nextCount = Number(event.target.value);
                    setPlayerCount(nextCount);
                    setBotSeatIds((current) => current.filter((seatId) => Number(seatId.replace("seat-", "")) <= nextCount));
                  }}
                >
                  <option value={2}>{t("2 players")}</option>
                  <option value={3}>{t("3 players")}</option>
                  <option value={4}>{t("4 players")}</option>
                </select>
              </FormField>
            </div>

            <SeatPlan
              seats={setupSeatIds.map((seatId, index): SeatRow => {
                const isFirstSeat = seatId === "seat-1";
                const isBotSeat = botSeatIds.includes(seatId);
                return {
                  id: seatId,
                  title: isBotSeat ? shownNames.player(botNames[seatId]) : say("player", { number: index + 1 }),
                  meta: isBotSeat ? "Bot seat" : "Human seat",
                  isBot: isBotSeat,
                  testId: `local-seat-plan-${seatId}`,
                  rowClassName: "setup-local-seat-row",
                  input: !isBotSeat ? (
                    <input
                      className="setup-seat-name-input"
                      aria-label={say("playerNameField", { number: index + 1 })}
                      value={names[index]}
                      maxLength={24}
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      data-1p-ignore
                      data-lpignore="true"
                      enterKeyHint="done"
                      onChange={(event) =>
                        setNames((current) => {
                          const next = [...current];
                          next[index] = event.target.value;
                          return next;
                        })
                      }
                    />
                  ) : (
                    <span className="setup-seat-name-input setup-seat-name-input--bot" aria-label={`${shownNames.player(botNames[seatId])} seat`}>
                      {say("difficultyBot", { difficulty: botDifficulty })}
                    </span>
                  ),
                  action: isFirstSeat ? (
                    <TokenButton label="Human" tone="human" className="seat-plan__toggle seat-plan__toggle--fixed setup-seat-token" />
                  ) : (
                    // Both choices are on show, so the one that is lit is who sits here.
                    <div className="seat-plan__kind" role="group" aria-label={say("seatPlayedBy", { number: index + 1 })}>
                      <TokenButton
                        label="Human"
                        tone="human"
                        selected={!isBotSeat}
                        className="seat-plan__toggle"
                        testId={`local-seat-plan-human-${seatId}`}
                        onClick={() => setBotSeatIds((current) => current.filter((entry) => entry !== seatId))}
                      />
                      <TokenButton
                        label="Bot"
                        tone="bot"
                        selected={isBotSeat}
                        className="seat-plan__toggle"
                        testId={`local-seat-plan-toggle-${seatId}`}
                        onClick={() => setBotSeatIds((current) => (current.includes(seatId) ? current : [...current, seatId]))}
                      />
                    </div>
                  )
                };
              })}
            />
            {plannedBotCount > 0 ? <BotDifficultyField value={botDifficulty} onChange={setBotDifficulty} /> : null}
          </SetupSection>

          <SetupSection
            title="Board"
            meta={
              selectedConfig
                ? say("mapSize", { stations: selectedConfig.cityCount, routes: selectedConfig.routeCount, minutes: estimatedMinutes(selectedConfig.routeCount) })
                : undefined
            }
          >
            <FormField label="Map">
              <select value={configId} onChange={(event) => setConfigId(event.target.value)}>
                {mapChoices(releasedConfigs, say).map((choice) => (
                  <option key={choice.configId} value={choice.configId}>
                    {choice.label}
                  </option>
                ))}
              </select>
            </FormField>
          </SetupSection>

          <SetupSection title="Pace" meta="Time each player has for a turn. Untimed means no clock.">
            <FormField as="div" label="Timer" className="form-field--timer">
              <TimerPicker value={turnTimeLimitSeconds} onChange={setTurnTimeLimitSeconds} />
            </FormField>
          </SetupSection>
        </SetupStepPanel>
      </form>
      {confirmingStart ? (
        <ModalShell width="md" align="center" aria-label={t("Start a new game?")} onDismiss={() => setConfirmingStart(false)}>
          <SectionHeader eyebrow={t("Saved game")} title={t("Start a new game?")} variant="ceremony" />
          <p>{t("The game you saved will be replaced. This cannot be undone.")}</p>
          <div className="setup-actions">
            <Button data-autofocus onClick={() => setConfirmingStart(false)}>
              Keep the saved game
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setConfirmingStart(false);
                start();
              }}
            >
              Start a new game
            </Button>
          </div>
        </ModalShell>
      ) : null}
    </SetupShell>
  );
}
