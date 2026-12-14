import { useLanguage } from "../../app/language";
import { useNames } from "../../app/namesInLanguage";
import type { RoomSummary } from "@hudson-hustle/game-core";
import type { HudsonHustleReleasedConfigSummary } from "@hudson-hustle/game-data";
import { estimatedMinutes, SetupActions, SetupStepPanel } from "../setup";
import { Button } from "../ui/primitives/Button";
import { FormField } from "../ui/primitives/FormField";

interface InviteLandingProps {
  roomCode: string;
  /** The room as the server describes it; null until it answers, or when there is no such room. */
  room: RoomSummary | null;
  /** The request for the room is still out. */
  looking: boolean;
  releasedConfigs: HudsonHustleReleasedConfigSummary[];
  playerName: string;
  onChangePlayerName: (name: string) => void;
  onJoin: (seatId: string) => void;
  joining: boolean;
  /** Leaves the invitation for the form where a code is typed by hand. */
  onUseAnotherCode: () => void;
}

/**
 * What someone sees when they open an invite link: who asked them, to what, and one thing to do.
 * They have no context and did not come to fill in a form, so the seat is chosen for them.
 */
export function InviteLanding({
  roomCode,
  room,
  looking,
  releasedConfigs,
  playerName,
  onChangePlayerName,
  onJoin,
  joining,
  onUseAnotherCode
}: InviteLandingProps): JSX.Element {
  const { t } = useLanguage();
  const names = useNames();
  if (!room) {
    return (
      <SetupStepPanel
        eyebrow="Invitation"
        title={looking ? "Finding your table…" : "This table could not be found"}
        meta={looking ? t(`Room ${roomCode}`) : "The game may have ended, or the link may be incomplete."}
        actions={
          looking ? undefined : (
            <SetupActions>
              <Button onClick={onUseAnotherCode}>Enter a room code</Button>
            </SetupActions>
          )
        }
      >
        {null}
      </SetupStepPanel>
    );
  }

  const host = room.seats.find((seat) => seat.isHost)?.playerName;
  const openSeat = room.seats.find((seat) => seat.playerName === null);
  const config = releasedConfigs.find((candidate) => candidate.configId === room.configId);
  const facts = [
    t(`${room.playerCount} players`),
    config ? t(`about ${estimatedMinutes(config.routeCount)} min`) : null,
    room.turnTimeLimitSeconds > 0 ? t(`${room.turnTimeLimitSeconds}s a turn`) : null
  ].filter(Boolean);
  const started = room.status !== "lobby";

  return (
    <form
      className="setup-form"
      data-testid="invite-landing"
      onSubmit={(event) => {
        event.preventDefault();
        if (openSeat && !started) {
          onJoin(openSeat.seatId);
        }
      }}
    >
      <SetupStepPanel
        eyebrow="Invitation"
        title={host ? `${host} invited you to play` : "You are invited to play"}
        meta={`${names.mapName(room.configId, room.mapName)} · ${facts.join(" · ")}`}
        actions={
          <SetupActions>
            <Button onClick={onUseAnotherCode}>Enter a different code</Button>
            {openSeat && !started ? (
              <Button type="submit" variant="primary" loading={joining}>
                Join the table
              </Button>
            ) : null}
          </SetupActions>
        }
      >
        <div className="invite-landing">
          <p className="invite-landing__pitch">
            {t(
              "Hudson Hustle is a board game for two to four. Collect cards, claim routes on the map, and connect the cities on your tickets. Tips appear as you play, so you can learn it at the table."
            )}
          </p>
          {started ? (
            <p className="invite-landing__closed">{t(`This game has already started. Ask ${host ?? "the host"} for a link to the next one.`)}</p>
          ) : openSeat ? (
            <FormField label="Your name">
              <input
                value={playerName}
                maxLength={24}
                autoComplete="nickname"
                enterKeyHint="go"
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => onChangePlayerName(event.target.value)}
              />
            </FormField>
          ) : (
            <p className="invite-landing__closed">{t(`Every seat at this table is taken. Ask ${host ?? "the host"} to open one.`)}</p>
          )}
        </div>
      </SetupStepPanel>
    </form>
  );
}
