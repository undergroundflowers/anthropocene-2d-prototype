import { useMemo, useState } from 'react';
import { ArrowButton } from '../components/ArrowButton';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Ticker } from '../components/Ticker';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { ArchetypeBlendBar } from '../components/ArchetypeBlendBar';
import { LookCard } from '../components/LookCard';
import { ARCHETYPES, HERO_COLOR } from '../data/archetypes';
import { LOOKS, scoreLook } from '../data/looks';
import { useProfile, topArchetypes } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

const HERO_PALETTE = [HERO_COLOR, ...ARCHETYPES.map((a) => a.color)];

/**
 * Landing has two modes:
 *   - pre-onboarding: hero mannequin (cycles palette via arrows) + CTA → discover
 *   - post-onboarding: blend bar + "today's three fits" — one safe, one
 *     stretch, one wild — pulled from LOOKS by archetype-match score.
 *
 * The three-fits selection is deterministic per blend so the user sees the
 * same trio across reloads.
 */
export function Landing({ setRoute }: Props) {
  const profile = useProfile();
  const [heroIdx, setHeroIdx] = useState(0);
  const total = HERO_PALETTE.length;
  const prev = () => setHeroIdx((i) => (i - 1 + total) % total);
  const next = () => setHeroIdx((i) => (i + 1) % total);

  // safe = top match, stretch = mid, wild = lowest match (deliberately off-blend)
  const todays = useMemo(() => {
    if (!profile.onboarded) return [] as typeof LOOKS;
    const sorted = [...LOOKS].sort((a, b) => scoreLook(b, profile.blend) - scoreLook(a, profile.blend));
    const safe = sorted[0];
    const stretch = sorted[Math.floor(sorted.length / 2)];
    const wild = sorted[sorted.length - 1];
    return [safe, stretch, wild];
  }, [profile.blend, profile.onboarded]);

  const heroColor = profile.onboarded
    ? ARCHETYPES.find((a) => a.id === profile.primary)!.color
    : HERO_PALETTE[heroIdx];

  return (
    <div className="page page-active landing-page">
      <GridBackdrop />
      <PageHeader route="landing" setRoute={setRoute} showSub />

      {profile.onboarded ? (
        // -------- post-onboarding: blend + today's three fits --------
        <div className="landing-onboarded">
          <header className="landing-onboarded-head">
            <div>
              <div className="landing-blend-eyebrow">your blend · {topArchetypes(profile, 1)[0].arch.name.replace('The ', '').toLowerCase()}</div>
              <h1 className="landing-onboarded-title">
                three fits today —<br/>
                <em>safe, stretch, wild.</em>
              </h1>
              <div className="landing-blend-inline">
                <ArchetypeBlendBar blend={profile.blend} size="md" showLabels />
              </div>
            </div>
            <div className="landing-onboarded-actions">
              <button className="cta-pill" onClick={() => setRoute('looks')}>
                all fits →
              </button>
              <button className="cta-pill is-ghost" onClick={() => setRoute('discover')}>
                re-tune
              </button>
            </div>
          </header>

          <div className="landing-todays-grid">
            {todays.map((look, idx) => (
              <div key={look.id} className="landing-todays-cell">
                <div className="landing-todays-label">
                  {idx === 0 ? 'safe' : idx === 1 ? 'stretch' : 'wild'}
                </div>
                <LookCard
                  look={look}
                  onOpen={() => { (window as any).__selectedLook = look.id; setRoute('look'); }}
                  onArchetypeClick={(aid) => {
                    (window as any).__selectedArchetypeFilter = aid;
                    setRoute('looks');
                  }}
                  onStylistClick={(sid) => {
                    (window as any).__selectedStylist = sid;
                    setRoute('stylist');
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        // -------- pre-onboarding: hero mannequin + CTA --------
        <>
          <div className="landing-hero-stage">
            <Mannequin3DStage
              color={heroColor}
              accent
              speed={0.55}
              figureHeight={2.9}
            />
          </div>

          <div className="landing-tagline">
            a stylist between you and the sea of brands —<br />
            not a shelf, a <em>character.</em>
          </div>

          <div className="landing-copy">
            anthropocene replaces the catalogue with a stylist. you choose an
            archetype — the character you already dress as — and they curate the
            whole fit. one cart. many brands. no scrolling.
          </div>

          <div className="landing-cta">
            <button className="cta-pill is-large" onClick={() => setRoute('discover')}>
              find your archetype →
            </button>
            <div className="landing-cta-sub">90 seconds. no email. no algorithm.</div>
          </div>

          <div className="landing-arrows">
            <ArrowButton dir="left" onClick={prev} ariaLabel="previous look" />
            <ArrowButton dir="right" onClick={next} ariaLabel="next look" />
          </div>
        </>
      )}

      <div className="landing-meta">
        <span>MMXXVI</span>
        <span>·</span>
        <span>STYLIST-FIRST COMMERCE</span>
        <span>·</span>
        <span>PROTOTYPE 02</span>
      </div>

      <Ticker />
    </div>
  );
}
