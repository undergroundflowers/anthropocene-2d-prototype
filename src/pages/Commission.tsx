import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { ARCHETYPES } from '../data/archetypes';
import { STYLISTS, stylistById, type Stylist } from '../data/stylists';
import { addCommission, useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

const OCCASIONS = [
  'a friend\'s wedding',
  'first day at a new job',
  'a date in a city you don\'t live in',
  'a gallery opening',
  'a long weekend',
  'a funeral',
  'a no-occasion tuesday',
];

const VIBES = [
  'lean quiet',
  'loud, but not costume',
  'whatever feels expensive',
  'comfortable, not lazy',
  'very seen',
  'very not-seen',
];

function matchScore(s: Stylist, blend: Record<string, number>) {
  let n = 0;
  for (const k of Object.keys(blend)) n += (s.affinity[k] ?? 0) * (blend[k] ?? 0);
  return n;
}

/**
 * Brief form → matched stylists → submit. Two-step flow on one page so we
 * never lose state. After submit, render a confirmation card showing the
 * commission queued, then offer "see what they make" which routes to looks
 * filtered to that stylist (placeholder for an inbox).
 */
export function Commission({ setRoute }: Props) {
  const profile = useProfile();
  const presetStylist = (window as any).__commissionStylist as string | undefined;

  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [budget, setBudget] = useState(800);
  const [vibe, setVibe] = useState(VIBES[0]);
  const [picked, setPicked] = useState<string | null>(presetStylist ?? null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const ranked = useMemo(() => {
    return [...STYLISTS]
      .map((s) => ({ s, score: matchScore(s, profile.blend) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [profile.blend]);

  const submit = () => {
    const stylistId = picked ?? ranked[0].s.id;
    const c = addCommission({ stylistId, occasion, budget, vibe });
    setConfirmed(c.id);
  };

  if (confirmed) {
    const stylist = stylistById(picked ?? ranked[0].s.id)!;
    return (
      <div className="page page-active commission-page">
        <GridBackdrop />
        <PageHeader route="commission" setRoute={setRoute} showSub={false} />
        <div className="commission-confirm">
          <div className="commission-confirm-eyebrow">brief sent · {confirmed}</div>
          <h1 className="commission-confirm-title">
            <em>{stylist.name}</em> has 24h to come back to you.
          </h1>
          <div className="commission-confirm-body">
            <div className="commission-confirm-row">
              <span>occasion</span><span>{occasion}</span>
            </div>
            <div className="commission-confirm-row">
              <span>budget</span><span>€{budget.toLocaleString()}</span>
            </div>
            <div className="commission-confirm-row">
              <span>vibe</span><span>{vibe}</span>
            </div>
            <div className="commission-confirm-row">
              <span>archetype lean</span>
              <span>{ARCHETYPES.find((a) => a.id === profile.primary)!.name.toLowerCase()}</span>
            </div>
          </div>
          <div className="commission-confirm-actions">
            <button className="cta-pill" onClick={() => {
              (window as any).__selectedStylist = stylist.id;
              setRoute('stylist');
            }}>
              see {stylist.name.split(' ')[0]}'s other fits →
            </button>
            <button className="cta-pill is-ghost" onClick={() => setRoute('wardrobe')}>
              back to wardrobe
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-active commission-page">
      <GridBackdrop />
      <PageHeader route="commission" setRoute={setRoute} showSub={false} />

      <div className="commission-wrap">
        <header className="commission-head">
          <div className="commission-eyebrow">commission · 24h turnaround</div>
          <h1 className="commission-title">
            tell a stylist <em>where you're going.</em>
          </h1>
          <p className="commission-sub">
            they'll come back with one fit, items shoppable in one cart. you can swap
            anything before you buy.
          </p>
        </header>

        <div className="commission-form">
          <div className="brief-field">
            <label className="brief-label">occasion</label>
            <div className="brief-chip-row">
              {OCCASIONS.map((o) => (
                <button
                  key={o}
                  className={'tier-chip' + (occasion === o ? ' is-active' : '')}
                  onClick={() => setOccasion(o)}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div className="brief-field">
            <label className="brief-label">budget · €{budget.toLocaleString()}</label>
            <input
              type="range"
              min={200} max={4000} step={50}
              value={budget}
              onChange={(e) => setBudget(parseInt(e.target.value))}
              className="brief-slider"
            />
            <div className="brief-slider-bounds">
              <span>€200</span><span>€4,000</span>
            </div>
          </div>

          <div className="brief-field">
            <label className="brief-label">vibe</label>
            <div className="brief-chip-row">
              {VIBES.map((v) => (
                <button
                  key={v}
                  className={'tier-chip' + (vibe === v ? ' is-active' : '')}
                  onClick={() => setVibe(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="brief-field">
            <label className="brief-label">matched stylists · pick one</label>
            <div className="brief-stylist-row">
              {ranked.map(({ s, score }) => {
                const initials = s.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
                const isPicked = picked === s.id;
                return (
                  <button
                    key={s.id}
                    className={'brief-stylist' + (isPicked ? ' is-active' : '')}
                    onClick={() => setPicked(s.id)}
                  >
                    <span className="brief-stylist-avatar">{initials}</span>
                    <span className="brief-stylist-info">
                      <span className="brief-stylist-name">{s.name}</span>
                      <span className="brief-stylist-tier">
                        {s.tier} · {(score * 100).toFixed(0)}% match
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button className="cta-pill is-large" onClick={submit}>
            send brief to {picked ? stylistById(picked)!.name.split(' ')[0] : ranked[0].s.name.split(' ')[0]} →
          </button>
        </div>
      </div>
    </div>
  );
}
