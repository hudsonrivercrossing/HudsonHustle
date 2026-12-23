import { useState } from "react";
import type { JSX } from "react";
import type { HudsonHustleReleasedConfigSummary } from "@hudson-hustle/game-data";
import { estimatedMinutes, MapThumbnail } from "../setup";
import { useMapWords } from "../ui/game";
import { Button } from "../ui/primitives/Button";
import { FormField } from "../ui/primitives/FormField";
import { ModalShell } from "../ui/primitives/ModalShell";
import { SectionHeader } from "../ui/primitives/SectionHeader";

interface ChangeMapDialogProps {
  maps: HudsonHustleReleasedConfigSummary[];
  /** The map of the game that has just ended. */
  currentConfigId: string;
  /** Seated players whose browsers are not connected right now. */
  offlineNames: string[];
  starting: boolean;
  onStart: (configId: string) => void;
  onCancel: () => void;
}

/** The host's choice of board for the room's next game. Everyone keeps their seat. */
export function ChangeMapDialog({ maps, currentConfigId, offlineNames, starting, onStart, onCancel }: ChangeMapDialogProps): JSX.Element {
  const words = useMapWords();
  // Opens on the map after the one just played, since the reason to be here is to play another.
  const [configId, setConfigId] = useState(() => {
    const current = maps.findIndex((map) => map.configId === currentConfigId);
    return maps[(current + 1) % maps.length]?.configId ?? currentConfigId;
  });
  const selected = maps.find((map) => map.configId === configId);

  return (
    <ModalShell width="md" align="center" cardClassName="change-map" aria-label={words.reword("Change map")} onDismiss={onCancel}>
      <SectionHeader eyebrow={words.reword("Next game")} title={words.reword("Change map")} variant="ceremony" />
      <div className="change-map__choice">
        {selected ? <MapThumbnail configId={selected.configId} mapName={selected.mapName} version={selected.version} /> : null}
        <div className="change-map__fields">
          <FormField label={words.reword("Map")}>
            <select data-testid="change-map-select" data-autofocus value={configId} onChange={(event) => setConfigId(event.target.value)}>
              {maps.map((map) => (
                <option key={map.configId} value={map.configId}>
                  {map.configId === currentConfigId ? `${map.mapName}${words.reword(" (just played)")}` : map.mapName}
                </option>
              ))}
            </select>
          </FormField>
          {selected ? (
            <p className="change-map__meta">
              {/* ~0.6 min per route + 20 min base from playtesting, as on the setup screen */}
              {words.say("mapFacts", { stops: selected.cityCount, routes: selected.routeCount, minutes: estimatedMinutes(selected.routeCount) })}
            </p>
          ) : null}
        </div>
      </div>
      <p>{words.reword("Everyone keeps their seat. The new game starts for the whole room as soon as you start it.")}</p>
      {offlineNames.length > 0 ? (
        <p className="change-map__offline" role="status">
          {words.say("notConnected", { names: offlineNames })}
        </p>
      ) : null}
      <div className="setup-actions">
        <Button onClick={onCancel}>{words.reword("Cancel")}</Button>
        <Button variant="primary" data-testid="change-map-start" disabled={starting || !selected} onClick={() => onStart(configId)}>
          {words.reword("Start on this map")}
        </Button>
      </div>
    </ModalShell>
  );
}
