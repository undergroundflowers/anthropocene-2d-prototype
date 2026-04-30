import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { ArchetypeBlendBar } from '../components/ArchetypeBlendBar';
import { ARCHETYPES } from '../data/archetypes';
import { setBlend, useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

type MoodCard = {
  label: string;
  copy: string;
  archetypeId: string;
  swatch: string;
};

/**
 * Pair-swipe mood-board onboarding.
 * Each round shows two mood cards (with different archetype affinities).
 * The user picks the one that feels more like them — that archetype gets +1.
 * After all rounds the tally is normalised into a blend and persisted.
 */
const ROUNDS: [MoodCard, MoodCard][] = [
  [
    { label: 'a quiet room with one good chair',  copy: 'restraint', archetypeId: 'curator',   swatch: '#1c2540' },
    { label: 'a red dress at the wrong party',     copy: 'arrival',   archetypeId: 'artist',    swatch: '#c5302c' },
  ],
  [
    { label: 'concrete, glass, dry winter light',  copy: 'structure', archetypeId: 'architect', swatch: '#3a3a38' },
    { label: 'olive jumper, broken-in trainers',   copy: 'ease',      archetypeId: 'drifter',   swatch: '#6a7d54' },
  ],
  [
    { label: 'one hotel, three notebooks, no plan',copy: 'interior',  archetypeId: 'writer',    swatch: '#dbd3bd' },
    { label: 'lacquered yellow at midnight',       copy: 'broadcast', archetypeId: 'salesman',  swatch: '#e7c341' },
  ],
  [
    { label: 'a private view, bare walls',         copy: 'edit',      archetypeId: 'curator',   swatch: '#1c2540' },
    { label: 'pink wool, kitten heels, champagne', copy: 'occasion',  archetypeId: 'owner',     swatch: '#ec9db2' },
  ],
  [
    { label: 'an oversized coat over nothing',     copy: 'silhouette',archetypeId: 'architect', swatch: '#0e0e0d' },
    { label: 'a worn-out band t-shirt',            copy: 'memory',    archetypeId: 'drifter',   swatch: '#bcb6a4' },
  ],
  [
    { label: 'a gallery with one painting',        copy: 'attention', archetypeId: 'owner',     swatch: '#ec9db2' },
    { label: 'a stage, the lights up',             copy: 'theatre',   archetypeId: 'salesman',  swatch: '#e7c341' },
  ],
  [
    { label: 'cream silk, bare ankle, brown boot', copy: 'warmth',    archetypeId: 'artist',    swatch: '#efe6d4' },
    { label: 'navy on navy, no logos',             copy: 'reduction', archetypeId: 'curator',   swatch: '#1c2540' },
  ],
  [
    { label: 'old paperbacks, terry cloth',        copy: 'soft',      archetypeId: 'writer',    swatch: '#dbd3bd' },
    { label: 'leather, gloss, the back of a car',  copy: 'gloss',     archetypeId: 'salesman',  swatch: '#0e0e0d' },
  ],
];

export function Discover({ setRoute }: Props) {
  const profile = useProfile();
  const [round, setRound] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>(() =>
    Object.fromEntries(ARCHETYPES.map((a) => [a.id, 0])),
  );
  const [done, setDone] = useState(false);

  const pair = ROUNDS[round];

  const pick = (card: MoodCard) => {
    const next = { ...tally, [card.archetypeId]: (tally[card.archetypeId] ?? 0) + 1 };
    setTally(next);
    if (round + 1 >= ROUNDS.length) {
      // smooth out: small floor for every archetype so blends never collapse to 1
      const floored: Record<string, number> = {};
      ARCHETYPES.forEach((a) => {
        floored[a.id] = (next[a.id] ?? 0) + 0.15;
      });
      setBlend(floored);
      setDone(true);
    } else {
      setRound(round + 1);
    }
  };

  const previewBlend = useMemo(() => {
    const total = Object.values(tally).reduce((a, b) => a + b, 0) || 1;
    const o: Record<string, number> = {};
    Object.keys(tally).forEach((k) => (o[k] = tally[k] / total));
    return o;
  }, [tally]);

  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="discover" setRoute={setRoute} showSub={false} />

      {!done ? (
        <div className="discover-wrap">
          <div className="discover-eyebrow">
            mood · {String(round + 1).padStart(2, '0')} / {String(ROUNDS.length).padStart(2, '0')}
            <span className="discover-eyebrow-sub">pick the one that feels more like you</span>
          </div>

          <div className="discover-pair">
            {pair.map((card) => (
              <button
                key={card.archetypeId + card.label}
                className="mood-card"
                onClick={() => pick(card)}
                style={{
                  background: `linear-gradient(180deg, ${card.swatch}22 0%, ${card.swatch}05 100%)`,
                  borderColor: card.swatch + '55',
                }}
              >
                <span className="mood-card-swatch" style={{ background: card.swatch }} />
                <span className="mood-card-label">{card.label}</span>
                <span className="mood-card-keyword">{card.copy}</span>
              </button>
            ))}
          </div>

          <div className="discover-progress">
            <div
              className="discover-progress-bar"
              style={{ width: `${((round) / ROUNDS.length) * 100}%` }}
            />
          </div>

          <div className="discover-blend-preview">
            <div className="discover-blend-label">blending —</div>
            <ArchetypeBlendBar blend={previewBlend} size="sm" showLabels={false} />
          </div>
        </div>
      ) : (
        <div className="discover-result">
          <div className="discover-result-eyebrow">your archetype blend</div>
          <h1 className="discover-result-title">
            you live in <em>{ARCHETYPES.find((a) => a.id === profile.primary)!.name.replace('The ', '').toLowerCase()}</em>
            <br />
            with notes of —
          </h1>
          <div className="discover-result-blend">
            <ArchetypeBlendBar blend={profile.blend} size="lg" showLabels />
          </div>
          <p className="discover-result-copy">
            this is your starting point, not your sentence. drift it any time —
            your stylists will follow.
          </p>
          <div className="discover-result-actions">
            <button
              className="cta-pill"
              onClick={() => setRoute('looks')}
            >
              see your fits →
            </button>
            <button
              className="cta-pill is-ghost"
              onClick={() => setRoute('stylists')}
            >
              meet your stylists
            </button>
            <button
              className="discover-redo"
              onClick={() => {
                setRound(0);
                setTally(Object.fromEntries(ARCHETYPES.map((a) => [a.id, 0])));
                setDone(false);
              }}
            >
              start over
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
