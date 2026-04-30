import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { LookCard } from '../components/LookCard';
import { ARCHETYPES } from '../data/archetypes';
import { STYLISTS, stylistById } from '../data/stylists';
import { looksByStylist } from '../data/looks';
import { useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

/**
 * One stylist's full profile. Bio, affinities, every look they've published,
 * and the button to commission them. Reached from a stylist card or from a
 * stylist credit on a look card.
 */
export function StylistDetail({ setRoute }: Props) {
  const profile = useProfile();
  const id = ((window as any).__selectedStylist as string | undefined) ?? STYLISTS[0].id;
  const s = stylistById(id) ?? STYLISTS[0];
  const looks = looksByStylist(s.id);
  const initials = s.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  const topAff = Object.entries(s.affinity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => ARCHETYPES.find((a) => a.id === id)!);

  // match score against profile blend (same formula as Stylists page)
  let match = 0;
  for (const aid of Object.keys(profile.blend)) match += (s.affinity[aid] ?? 0) * (profile.blend[aid] ?? 0);

  return (
    <div className="page page-active stylist-detail-page">
      <GridBackdrop />
      <PageHeader route="stylist" setRoute={setRoute} showSub={false} />

      <div className="stylist-detail-wrap">
        <button className="lookdetail-back" onClick={() => setRoute('stylists')}>
          ← back to stylists
        </button>

        <header className="stylist-detail-head">
          <div className="stylist-detail-hero">
            <span className="stylist-detail-avatar">{initials}</span>
            <div className="stylist-detail-meta">
              <div className="stylist-detail-tier" data-tier={s.tier}>{s.tier}</div>
              <h1 className="stylist-detail-name">{s.name}</h1>
              <div className="stylist-detail-handle">{s.handle} · {s.city} · {s.pronoun}</div>
              <p className="stylist-detail-bio">{s.bio}</p>
              <div className="stylist-detail-aff">
                {topAff.map((a) => (
                  <span key={a.id} className="affinity-chip">
                    <span className="affinity-dot" style={{ background: a.color }} />
                    {a.name.replace('The ', '').toLowerCase()}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="stylist-detail-aside">
            <div className="stylist-stat">
              <div className="stylist-stat-num">{looks.length}</div>
              <div className="stylist-stat-label">published fits</div>
            </div>
            <div className="stylist-stat">
              <div className="stylist-stat-num">{s.followers.toLocaleString()}</div>
              <div className="stylist-stat-label">followers</div>
            </div>
            <div className="stylist-stat">
              <div className="stylist-stat-num">{(s.successRate * 100).toFixed(0)}%</div>
              <div className="stylist-stat-label">fit-success</div>
            </div>
            {profile.onboarded && (
              <div className="stylist-stat">
                <div className="stylist-stat-num">{(match * 100).toFixed(0)}%</div>
                <div className="stylist-stat-label">match · you</div>
              </div>
            )}
            <button
              className="cta-pill is-block"
              onClick={() => {
                (window as any).__commissionStylist = s.id;
                setRoute('commission');
              }}
            >
              commission a fit →
            </button>
          </aside>
        </header>

        <section className="stylist-detail-section">
          <div className="stylist-detail-section-head">
            <span>their fits · {looks.length}</span>
          </div>
          <div className="looks-grid">
            {looks.map((look) => (
              <LookCard
                key={look.id}
                look={look}
                onOpen={() => {
                  (window as any).__selectedLook = look.id;
                  setRoute('look');
                }}
                onArchetypeClick={(aid) => {
                  (window as any).__selectedArchetypeFilter = aid;
                  setRoute('looks');
                }}
                onStylistClick={(sid) => {
                  (window as any).__selectedStylist = sid;
                  setRoute('stylist');
                }}
              />
            ))}
            {looks.length === 0 && (
              <div className="looks-empty">no published fits yet — commission their first.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
