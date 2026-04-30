import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { ArchetypeBlendBar } from '../components/ArchetypeBlendBar';
import { STYLISTS, type Stylist } from '../data/stylists';
import { ARCHETYPES } from '../data/archetypes';
import { useProfile } from '../state/profile';
import { LOOKS, looksByStylist } from '../data/looks';

type Props = { setRoute: (r: Route) => void };

const TIERS: { id: Stylist['tier'] | 'all'; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'featured', label: 'featured' },
  { id: 'house', label: 'house' },
  { id: 'community', label: 'community' },
  { id: 'ai', label: 'ai personas' },
];

/**
 * Stylist directory. A stylist's "match" score against the user is the dot
 * product of their archetype affinity vector with the user's blend — i.e.
 * stylists who specialise in *your* dominant archetypes float to the top.
 */
function matchScore(stylist: Stylist, blend: Record<string, number>): number {
  let s = 0;
  for (const id of Object.keys(blend)) s += (stylist.affinity[id] ?? 0) * (blend[id] ?? 0);
  return s;
}

export function Stylists({ setRoute }: Props) {
  const profile = useProfile();
  const [tier, setTier] = useState<Stylist['tier'] | 'all'>('all');

  const ranked = useMemo(() => {
    return STYLISTS
      .filter((s) => tier === 'all' || s.tier === tier)
      .map((s) => ({ s, score: matchScore(s, profile.blend), looks: looksByStylist(s.id).length }))
      .sort((a, b) => b.score - a.score);
  }, [tier, profile.blend]);

  return (
    <div className="page page-active stylists-page">
      <GridBackdrop />
      <PageHeader route="stylists" setRoute={setRoute} showSub={false} />

      <div className="stylists-wrap">
        <header className="stylists-head">
          <div>
            <div className="stylists-eyebrow">02 · the curators</div>
            <h1 className="stylists-title">
              stylists, ranked for <em>your</em> blend.
            </h1>
            {profile.onboarded && (
              <div className="stylists-blend">
                <ArchetypeBlendBar blend={profile.blend} size="sm" showLabels />
              </div>
            )}
          </div>
          <div className="stylists-filters">
            {TIERS.map((t) => (
              <button
                key={t.id}
                className={'tier-chip' + (tier === t.id ? ' is-active' : '')}
                onClick={() => setTier(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </header>

        <div className="stylists-grid">
          {ranked.map(({ s, score, looks }) => {
            const topAff = Object.entries(s.affinity)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2)
              .map(([id]) => ARCHETYPES.find((a) => a.id === id)!);
            const initials = s.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
            return (
              <article
                key={s.id}
                className="stylist-card"
                onClick={() => {
                  (window as any).__selectedStylist = s.id;
                  setRoute('looks');
                }}
              >
                <header className="stylist-card-head">
                  <span className="stylist-card-avatar">{initials}</span>
                  <span className="stylist-card-tier" data-tier={s.tier}>{s.tier}</span>
                </header>
                <div className="stylist-card-name">{s.name}</div>
                <div className="stylist-card-handle">{s.handle} · {s.city}</div>
                <p className="stylist-card-bio">{s.bio}</p>
                <div className="stylist-card-affinity">
                  {topAff.map((a) => (
                    <span key={a.id} className="affinity-chip">
                      <span className="affinity-dot" style={{ background: a.color }} />
                      {a.name.replace('The ', '').toLowerCase()}
                    </span>
                  ))}
                </div>
                <footer className="stylist-card-foot">
                  <span>{looks} looks</span>
                  <span>{s.followers.toLocaleString()} fol.</span>
                  <span>{(s.successRate * 100).toFixed(0)}% fit rate</span>
                </footer>
                {profile.onboarded && (
                  <div
                    className="stylist-card-match"
                    title="match score against your blend"
                  >
                    <span>match</span>
                    <span className="stylist-card-match-bar">
                      <span
                        className="stylist-card-match-fill"
                        style={{ width: `${Math.min(100, score * 200)}%` }}
                      />
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="stylists-foot">
          <span>{LOOKS.length} looks across {STYLISTS.length} stylists</span>
          <button className="stylists-foot-cta" onClick={() => setRoute('discover')}>
            re-tune your blend →
          </button>
        </div>
      </div>
    </div>
  );
}
