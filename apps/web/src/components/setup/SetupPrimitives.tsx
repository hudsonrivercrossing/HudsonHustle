import type { ReactNode, JSX } from "react";
import { useLanguage } from "../../app/language";
import type { SiteSay } from "../../app/siteMessages";
import { LanguageSwitch } from "../shared/LanguageSwitch";
import { Button } from "../ui/primitives/Button";

interface SetupShellProps {
  eyebrow: string;
  title: string;
  lead: string;
  backgroundImageUrl: string;
  modeSwitch?: ReactNode;
  backAction?: ReactNode;
  identitySlot?: ReactNode;
  preflight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SetupShell({
  eyebrow,
  title,
  lead,
  backgroundImageUrl,
  modeSwitch,
  backAction,
  identitySlot,
  preflight,
  children,
  className
}: SetupShellProps): JSX.Element {
  const { t } = useLanguage();
  return (
    <main
      tabIndex={-1}
      data-focus-fallback
      className={["setup-board-shell", className].filter(Boolean).join(" ")}
      style={{
        ["--setup-gateway-image" as string]: `url("${backgroundImageUrl}")`
      }}
    >
      <section className="setup-board">
        <aside className="setup-guide">
          <div className="setup-guide__copy">
            <p className="setup-guide__eyebrow">{t(eyebrow)}</p>
            <h1>{t(title)}</h1>
            <p>{t(lead)}</p>
          </div>
          {/* On every screen before the table, in the same place, so it can be found again. */}
          <LanguageSwitch className="setup-guide__language" />
          {identitySlot ? <div className="setup-guide__identity">{identitySlot}</div> : null}
        </aside>

        <section className="setup-counter">
          {modeSwitch || backAction ? (
            <header className="setup-counter__header">
              {modeSwitch ? <div className="setup-counter__modes">{modeSwitch}</div> : <span />}
              {backAction ? <div className="setup-counter__back">{backAction}</div> : null}
            </header>
          ) : null}
          <div className="setup-counter__body">{children}</div>
        </section>

        {preflight ? <aside className="setup-preflight">{preflight}</aside> : null}
      </section>
    </main>
  );
}

/** One labelled group of fields inside a setup panel: seats, board, pace. */
export function SetupSection({ title, meta, children }: { title: string; meta?: string; children: ReactNode }): JSX.Element {
  const { t } = useLanguage();
  return (
    <section className="setup-section">
      <header className="setup-section__header">
        <h3>{t(title)}</h3>
        {meta ? <p>{t(meta)}</p> : null}
      </header>
      {children}
    </section>
  );
}

interface SetupStepPanelProps {
  eyebrow: string;
  title: string;
  meta?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function SetupStepPanel({ eyebrow, title, meta, children, actions, className }: SetupStepPanelProps): JSX.Element {
  return (
    <StationPlate eyebrow={eyebrow} title={title} meta={meta} actions={actions} className={className}>
      {children}
    </StationPlate>
  );
}

interface StationPlateProps {
  eyebrow: string;
  title: string;
  meta?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  variant?: "setup" | "lobby";
}

export function StationPlate({ eyebrow, title, meta, children, actions, className, variant = "setup" }: StationPlateProps): JSX.Element {
  const { t } = useLanguage();
  return (
    <section className={["station-plate", `station-plate--${variant}`, "setup-step-panel", className].filter(Boolean).join(" ")}>
      <header className="setup-step-panel__header">
        <span>{t(eyebrow)}</span>
        <div>
          <h2>{t(title)}</h2>
          {meta ? <p>{t(meta)}</p> : null}
        </div>
      </header>
      <div className="setup-step-panel__body">{children}</div>
      {actions ? <footer className="setup-step-panel__actions">{actions}</footer> : null}
    </section>
  );
}

interface DepartureBoardTileProps {
  kicker: string;
  code: string;
  copy: string;
  status: string;
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel: string;
  testId?: string;
  className?: string;
}

export function DepartureBoardTile({
  kicker,
  code,
  copy,
  status,
  disabled = false,
  onClick,
  ariaLabel,
  testId,
  className
}: DepartureBoardTileProps): JSX.Element {
  const { t } = useLanguage();
  const cells = Array.from(code.padEnd(6, " ").slice(0, 6));
  return (
    <button
      type="button"
      className={["departure-board-tile", "setup-entry-artifact", className].filter(Boolean).join(" ")}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      aria-label={t(ariaLabel)}
    >
      <span className="departure-board-tile__kicker setup-entry-artifact__kicker">{t(kicker)}</span>
      <span className="departure-board-tile__code setup-entry-artifact__split" aria-hidden="true">
        {cells.map((cell, index) => (
          <span key={`${cell}-${index}`}>{cell === "_" || cell === " " ? "\u00A0" : cell}</span>
        ))}
      </span>
      <span className="departure-board-tile__copy setup-entry-artifact__copy">{t(copy)}</span>
      <em>{t(status)}</em>
    </button>
  );
}

interface ModeSwitchProps<T extends string> {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label?: string;
}

export function ModeSwitch<T extends string>({ options, value, onChange, label = "Host or join" }: ModeSwitchProps<T>): JSX.Element {
  const { t } = useLanguage();
  return (
    <div className="setup-mode-selector" role="group" aria-label={t(label)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? "setup-mode-selector__button setup-mode-selector__button--active" : "setup-mode-selector__button"}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {t(option.label)}
        </button>
      ))}
    </div>
  );
}

interface SetupSummaryRowProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}

export function SetupSummaryRow({ label, value, detail }: SetupSummaryRowProps): JSX.Element {
  const { t } = useLanguage();
  const say = (part: ReactNode): ReactNode => (typeof part === "string" ? t(part) : part);
  return (
    <div className="setup-summary-row">
      <span>{t(label)}</span>
      <strong>{say(value)}</strong>
      {detail ? <em>{say(detail)}</em> : null}
    </div>
  );
}

interface SetupTicketSlipProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: "neutral" | "disabled" | "active";
  className?: string;
  ariaLabel?: string;
}

export function SetupTicketSlip({ label, value, detail, tone = "neutral", className, ariaLabel }: SetupTicketSlipProps): JSX.Element {
  const { t } = useLanguage();
  return (
    <div
      className={["ticket-slip", `ticket-slip--${tone}`, "setup-room-code-plate", className].filter(Boolean).join(" ")}
      aria-label={ariaLabel ? t(ariaLabel) : undefined}
    >
      <span>{t(label)}</span>
      <strong>{value}</strong>
      {detail ? <em>{detail}</em> : null}
    </div>
  );
}

interface TokenButtonProps {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  tone?: "human" | "bot" | "open" | "host";
  onClick?: () => void;
  testId?: string;
  className?: string;
}

export function TokenButton({
  label,
  selected = false,
  disabled = false,
  tone = "open",
  onClick,
  testId,
  className
}: TokenButtonProps): JSX.Element {
  const classes = [
    "token-button",
    `token-button--${tone}`,
    selected ? "token-button--selected chip-button--selected" : "",
    "chip-button",
    className
  ].filter(Boolean).join(" ");
  const { t } = useLanguage();

  if (!onClick) {
    return <span className={classes}>{t(label)}</span>;
  }

  return (
    <button type="button" className={classes} disabled={disabled} aria-pressed={selected} data-testid={testId} onClick={onClick}>
      {t(label)}
    </button>
  );
}

interface MapThumbnailProps {
  configId: string;
  mapName: string;
  version?: string;
}

/** The picture and short name the map picker shows for each board. */
const mapThumbnails = {
  hudson: {
    shortLabel: "NYC / NJ",
    water: "M122 0 C104 36 109 72 96 104 C84 132 58 150 45 180 L0 180 L0 0 Z",
    routes: ["M42 132 C93 102 132 83 177 92 C220 101 248 74 286 41", "M70 39 C113 54 132 92 163 116 C199 144 233 134 279 128", "M109 158 C125 118 145 84 171 53 C194 26 238 25 279 54"]
  },
  berlin: {
    shortLabel: "Berlin",
    water: "M0 94 C62 74 112 126 173 103 C218 86 244 75 320 94 L320 180 L0 180 Z",
    routes: ["M38 128 C86 82 133 70 185 92 C225 108 248 83 286 48", "M54 48 C92 73 109 112 158 124 C204 136 235 122 286 137", "M89 151 C119 116 125 71 158 43 C188 18 226 28 265 63"]
  },
  henan: {
    shortLabel: "河南",
    water: "M0 60 C48 70 96 58 150 62 C204 66 238 58 270 40 C290 28 304 14 320 6 L320 30 C300 44 284 58 262 68 C226 82 190 80 150 78 C100 76 52 86 0 78 Z",
    routes: ["M42 132 C93 112 132 96 177 92 C220 88 250 104 279 128", "M158 43 C166 62 172 78 177 92 C182 118 186 140 190 160", "M89 151 C120 128 150 108 177 92 C204 76 240 60 286 41"]
  },
  china: {
    shortLabel: "中国",
    water: "M320 58 C296 76 282 104 262 128 C240 152 206 164 168 180 L320 180 Z",
    routes: ["M42 132 C84 118 130 104 177 92 C214 82 250 62 286 41", "M158 43 C168 60 174 76 177 92 C196 110 240 120 279 128", "M42 132 C60 146 74 150 89 151 C124 140 152 116 177 92"]
  },
  japan: {
    shortLabel: "日本",
    water: "M0 0 L320 0 L320 180 L0 180 Z M22 150 C34 118 70 104 104 112 C138 120 150 96 186 104 C214 110 232 132 262 122 C284 114 288 86 268 64 C256 50 262 28 286 18 L306 26 C292 40 296 56 306 72 C322 100 306 140 268 150 C232 160 210 138 182 134 C152 130 140 152 108 146 C82 142 60 152 44 170 Z",
    routes: ["M42 132 C60 150 74 156 89 151 C124 140 150 112 177 92", "M177 92 C214 110 250 122 279 128 C292 100 290 66 286 41", "M89 151 C110 120 132 60 158 43 C200 30 250 32 286 41"]
  },
  xiyou: {
    shortLabel: "西游记",
    water: "M0 162 C70 152 150 168 232 158 C272 152 294 112 298 0 L320 0 L320 180 L0 180 Z",
    routes: ["M42 132 C84 120 130 100 177 92 C214 86 250 104 279 128", "M42 132 C70 96 116 62 158 43 C200 30 250 32 286 41", "M89 151 C120 140 150 116 177 92 C174 76 168 60 158 43"]
  },
  sanguo: {
    shortLabel: "三国",
    // The Yangtze, left as a band across the lower half.
    water: "M0 128 C48 136 92 108 138 122 C186 136 232 112 320 96 L320 110 C236 126 188 150 138 136 C94 124 50 150 0 142 Z",
    routes: ["M42 60 C92 44 140 52 177 60 C214 68 250 52 286 41", "M58 150 C82 120 96 96 104 70 C140 96 160 126 177 140", "M177 60 C182 92 180 118 177 140 C214 150 250 140 286 128"]
  },
  westernRegions: {
    shortLabel: "西域",
    // Not water here: the basin of sand the three roads go round.
    water: "M92 74 C128 54 196 56 232 80 C196 106 128 104 92 74 Z",
    routes: ["M286 124 C250 72 200 38 150 34 C110 32 74 46 42 72", "M286 124 C244 98 222 62 180 58 C140 54 100 62 42 72", "M286 124 C240 136 180 132 140 116 C100 100 70 86 42 72"]
  },
  eurasiaRing: {
    shortLabel: "丝路",
    water: "M0 112 C60 96 110 128 170 120 C220 114 262 128 320 108 L320 180 L0 180 Z",
    routes: ["M42 96 C84 40 150 30 200 44 C240 54 268 70 286 92", "M42 96 C90 150 150 160 200 150 C244 142 270 122 286 92", "M110 60 C130 90 150 120 176 152"]
  },
  eightyDays: {
    shortLabel: "80 Days",
    water: "M0 118 C40 104 70 150 112 132 C150 116 170 150 198 138 L206 0 L246 0 L258 180 L0 180 Z",
    routes: ["M42 132 C60 150 74 156 89 151 C124 140 150 112 177 92 C214 70 250 96 279 128", "M158 43 C166 62 172 78 177 92", "M158 43 C196 14 250 16 286 41 C292 72 288 104 279 128"]
  }
} as const;

/**
 * Which picture each map has, by config id. Every map a player can pick must be listed here: a test
 * fails for a released map that is not, because the only thing to show for an unknown id is New York.
 */
export const mapThumbnailKindByConfigId: Record<string, keyof typeof mapThumbnails> = {
  "v0.3-atlantic-hoboken": "hudson",
  "v0.4-flushing-newark-airport": "hudson",
  "v0.5-river-crossings": "hudson",
  berlin: "berlin",
  henan: "henan",
  china: "china",
  japan: "japan",
  xiyou: "xiyou",
  sanguo: "sanguo",
  "eighty-days": "eightyDays",
  "western-regions": "westernRegions",
  "eurasia-ring": "eurasiaRing"
};

export function MapThumbnail({ configId, mapName, version }: MapThumbnailProps): JSX.Element {
  // A room can be on a map this build of the page does not have; New York stands in for it.
  const kind = mapThumbnailKindByConfigId[configId] ?? "hudson";
  const { shortLabel, water, routes } = mapThumbnails[kind];
  return (
    <div className={`map-thumbnail map-thumbnail--${kind === "eightyDays" ? "eighty-days" : kind === "westernRegions" ? "western-regions" : kind === "eurasiaRing" ? "eurasia-ring" : kind}`} role="img" aria-label={mapName}>
      <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
        <path className="map-thumbnail__water" d={water} />
        <path className="map-thumbnail__route map-thumbnail__route--a" d={routes[0]} />
        <path className="map-thumbnail__route map-thumbnail__route--b" d={routes[1]} />
        <path className="map-thumbnail__route map-thumbnail__route--c" d={routes[2]} />
        <g className="map-thumbnail__nodes">
          <circle cx="42" cy="132" r="7" />
          <circle cx="89" cy="151" r="6" />
          <circle cx="158" cy="43" r="6" />
          <circle cx="177" cy="92" r="7" />
          <circle cx="286" cy="41" r="6" />
          <circle cx="279" cy="128" r="7" />
        </g>
      </svg>
      <div className="map-thumbnail__plate">
        <span>{version ?? "Map"}</span>
        <strong>{shortLabel}</strong>
      </div>
    </div>
  );
}

export function SetupActions({ children }: { children: ReactNode }): JSX.Element {
  return <div className="setup-actions setup-actions--station">{children}</div>;
}

export function SetupBackButton({ onClick, children = "Back" }: { onClick: () => void; children?: ReactNode }): JSX.Element {
  return (
    <Button className="setup-back-button" onClick={onClick}>
      {children}
    </Button>
  );
}

/** Roughly how long a game on a map takes: about 0.6 minutes a route on top of 20, from playtesting. */
export function estimatedMinutes(routeCount: number): number {
  return Math.round(routeCount * 0.6 + 20);
}

interface MapChoice {
  configId: string;
  mapName: string;
  cityCount: number;
  routeCount: number;
}

/**
 * The maps as a picker should list them: smallest first, each with its size and length, and the
 * smallest marked as the one to learn on. A name alone tells a new player nothing about which to pick.
 * `say` words each label in the reader's language.
 */
export function mapChoices<T extends MapChoice>(maps: ReadonlyArray<T>, say: SiteSay): Array<{ configId: string; label: string }> {
  const bySize = [...maps].sort((left, right) => left.routeCount - right.routeCount || left.mapName.localeCompare(right.mapName));
  return bySize.map((map, index) => ({
    configId: map.configId,
    label: say("mapChoice", { map: map.mapName, stops: map.cityCount, minutes: estimatedMinutes(map.routeCount), goodFirst: index === 0 && bySize.length > 1 })
  }));
}
