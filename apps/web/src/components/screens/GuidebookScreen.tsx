import { useMemo } from "react";
import type { JSX } from "react";
import { ROUTE_POINTS, type MapConfig } from "@hudson-hustle/game-core";
import { hudsonHustleMap } from "@hudson-hustle/game-data";
import { useLanguage } from "../../app/language";
import { LanguageSwitch } from "../shared/LanguageSwitch";
import { Button } from "../ui/primitives/Button";
import { guideContent, usualNames, type GuideNumbers } from "./guidebook/guideContent";

interface GuidebookScreenProps {
  onBack: () => void;
  onReplayTour?: () => void;
  /** The map being played, when the guide is opened from a game: its numbers and its own words are shown. */
  map?: MapConfig;
}

function numbersFor(map: MapConfig): GuideNumbers {
  return {
    trains: map.settings.trainsPerPlayer,
    stations: map.settings.stationsPerPlayer,
    stationValue: map.settings.stationValue,
    longestBonus: map.settings.longestRouteBonus,
    routePoints: Object.entries(ROUTE_POINTS)
      .map(([length, points]) => ({ length: Number(length), points }))
      .sort((left, right) => left.length - right.length)
  };
}

/** The words a map uses for its pieces, each beside the usual word, for the maps that have their own. */
function glossaryFor(map: MapConfig | undefined, usual: (typeof usualNames)["en"]): Array<[string, string]> {
  if (!map) {
    return [];
  }
  const pairs: Array<[string | undefined, string]> = [
    [map.vocabulary?.train, usual.train],
    [map.vocabulary?.locomotive, usual.locomotive],
    [map.vocabulary?.ticket, usual.ticket],
    [map.vocabulary?.station, usual.station],
    [map.typeLabelOverrides?.tunnel, usual.tunnel],
    [map.typeLabelOverrides?.ferry, usual.ferry]
  ];
  return pairs.filter((pair): pair is [string, string] => Boolean(pair[0]) && pair[0]!.toLowerCase() !== pair[1].toLowerCase());
}

/**
 * The rulebook: one page to read through or look a rule up in. It is written in the usual words;
 * a map that renames its pieces gets a short list pairing its words with them.
 */
export function GuidebookScreen({ onBack, onReplayTour, map }: GuidebookScreenProps): JSX.Element {
  const { language } = useLanguage();
  const content = useMemo(() => guideContent(language, numbersFor(map ?? hudsonHustleMap)), [language, map]);
  const glossary = glossaryFor(map, usualNames[language]);

  return (
    <main
      className="guidebook-shell"
      style={{
        ["--setup-gateway-image" as string]: `url("/setup/landing-bg.webp")`
      }}
      data-testid="guidebook-screen"
    >
      <div className="guidebook-page-action">
        <LanguageSwitch />
        {onReplayTour ? <Button onClick={onReplayTour}>{content.showTips}</Button> : null}
        <Button variant="primary" onClick={onBack}>
          {content.back}
        </Button>
      </div>

      <article className="guidebook-card guidebook-copy">
        <header className="guidebook-head">
          <h1>{content.title}</h1>
          <p className="guidebook-intro">{content.intro}</p>
        </header>

        <nav className="guidebook-contents" aria-label={content.contents}>
          {content.sections.map((section) => (
            <a key={section.id} href={`#guide-${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>

        {glossary.length > 0 ? (
          <section className="guidebook-glossary" aria-labelledby="guide-glossary-title">
            <h2 id="guide-glossary-title">{content.glossaryTitle}</h2>
            <p>{content.glossaryLead}</p>
            <dl>
              {glossary.map(([mapWord, usualWord]) => (
                <div key={usualWord}>
                  <dt>{mapWord}</dt>
                  <dd>{usualWord}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {content.sections.map((section) => (
          <section key={section.id} id={`guide-${section.id}`} className="guidebook-section" aria-labelledby={`guide-${section.id}-title`}>
            <h2 id={`guide-${section.id}-title`}>{section.title}</h2>
            <p className="guidebook-rule">{section.lead}</p>
            <ul>
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {section.table ? (
              <table className="guidebook-table">
                <caption>{section.table.caption}</caption>
                <thead>
                  <tr>
                    <th scope="col">{section.table.columns[0]}</th>
                    <th scope="col">{section.table.columns[1]}</th>
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map(([first, second]) => (
                    <tr key={first}>
                      <td>{first}</td>
                      <td>{second}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </section>
        ))}
      </article>
    </main>
  );
}
