import { useMemo } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { ArchetypeBlendBar } from '../components/ArchetypeBlendBar';
import { LookCard } from '../components/LookCard';
import { ARCHETYPES } from '../data/archetypes';
import { LOOKS, lookById } from '../data/looks';
import { stylistById } from '../data/stylists';
import { useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

/**
 * Wardrobe — every long-running thing the user has touched:
 *   - saved looks (the killer retention feature)
 *   - remixes they authored
 *   - commissions they sent
 *   - drift trail of blend changes
 *   - "owned" items seeded from their top archetype (placeholder for a real
 *     scan / purchase-history integration)
 *   - capsule generator stub
 */
export function Wardrobe({ setRoute }: Props) {
  const profile = useProfile();

  const owned = useMemo(() => {
    const top = Object.entries(profile.blend).sort((a, b) => b[1] - a[1]).slice(0, 2);
    const items = top.flatMap(([archId]) => {
      const look = LOOKS.find((l) => l.archetypeId === archId);
      if (!look) return [];
      return [...look.items].sort((a, b) => a.price - b.price).slice(0, 2);
    });
    return items;
  }, [profile.blend]);

  const savedLooks = profile.savedLookIds
    .map((id) => lookById(id))
    .filter((l): l is NonNullable<typeof l> => !!l);

  const driftPath = profile.drift.length;

  return (
    <div className="page page-active wardrobe-page">
      <GridBackdrop />
      <PageHeader route="wardrobe" setRoute={setRoute} showSub={false} />

      <div className="wardrobe-wrap">
        <header className="wardrobe-head">
          <div>
            <div className="wardrobe-eyebrow">04 · your closet</div>
            <h1 className="wardrobe-title">
              everything you've gathered —<br />
              and the pieces that finish it.
            </h1>
          </div>
          {profile.onboarded && (
            <div className="wardrobe-blend">
              <ArchetypeBlendBar blend={profile.blend} size="sm" />
            </div>
          )}
        </header>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>saved fits · {savedLooks.length}</span>
            <button className="wardrobe-add" onClick={() => setRoute('looks')}>+ browse fits</button>
          </div>
          {savedLooks.length === 0 ? (
            <div className="shelf-empty">
              no fits saved yet — tap the ☆ on any look in the feed.
            </div>
          ) : (
            <div className="wardrobe-saved-grid">
              {savedLooks.map((look) => (
                <LookCard
                  key={look.id}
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
              ))}
            </div>
          )}
        </section>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>remixes you authored · {profile.remixes.length}</span>
            <button className="wardrobe-add" onClick={() => setRoute('looks')}>+ remix a fit</button>
          </div>
          {profile.remixes.length === 0 ? (
            <div className="shelf-empty">
              fork any fit from a stylist — change the items, re-cast the archetype.
            </div>
          ) : (
            <ul className="wardrobe-shelf">
              {profile.remixes.slice().reverse().map((r) => {
                const base = lookById(r.baseLookId);
                const baseStylist = base ? stylistById(base.stylistId) : null;
                const arch = ARCHETYPES.find((a) => a.id === r.archetypeId)!;
                return (
                  <li key={r.id} className="shelf-item">
                    <span className="shelf-swatch" style={{ background: arch.color }} />
                    <div>
                      <div className="shelf-name">{r.title}</div>
                      <div className="shelf-brand">
                        from <em>{base?.title ?? '—'}</em> by {baseStylist?.name ?? '—'}
                      </div>
                    </div>
                    <span className="shelf-slot">{Object.keys(r.swappedItems).length} swap{Object.keys(r.swappedItems).length === 1 ? '' : 's'}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>commissions · {profile.commissions.length}</span>
            <button className="wardrobe-add" onClick={() => setRoute('commission')}>+ new brief</button>
          </div>
          {profile.commissions.length === 0 ? (
            <div className="shelf-empty">
              ask a stylist for a fit. 24h turnaround, one cart, swap freely.
            </div>
          ) : (
            <ul className="commission-list">
              {profile.commissions.slice().reverse().map((c) => {
                const stylist = stylistById(c.stylistId);
                const date = new Date(c.ts).toLocaleString();
                return (
                  <li key={c.id} className="commission-row">
                    <div>
                      <div className="commission-row-head">
                        <strong>{stylist?.name ?? '—'}</strong>
                        <span className="commission-row-status" data-status={c.status}>{c.status}</span>
                      </div>
                      <div className="commission-row-meta">
                        {c.occasion} · {c.vibe} · €{c.budget.toLocaleString()}
                      </div>
                      <div className="commission-row-date">{date}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>owned · {owned.length} pieces (auto-seeded)</span>
            <button className="wardrobe-add">+ scan a piece</button>
          </div>
          <ul className="wardrobe-shelf">
            {owned.map((it, idx) => (
              <li key={idx} className="shelf-item">
                <span className="shelf-swatch" style={{ background: it.swatch }} />
                <div>
                  <div className="shelf-name">{it.name}</div>
                  <div className="shelf-brand">{it.brand}</div>
                </div>
                <span className="shelf-slot">{it.slot}</span>
              </li>
            ))}
            {owned.length === 0 && (
              <li className="shelf-empty">finish discover to seed your wardrobe.</li>
            )}
          </ul>
        </section>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>drift · last {driftPath || 0} blend changes</span>
          </div>
          {driftPath === 0 ? (
            <div className="drift-empty">your archetype hasn't moved yet. check back after a few sessions.</div>
          ) : (
            <ol className="drift-list">
              {profile.drift.slice().reverse().map((d, i) => {
                const arch = ARCHETYPES.find((a) => a.id === d.primary)!;
                const date = new Date(d.ts);
                return (
                  <li key={i} className="drift-row">
                    <span className="drift-dot" style={{ background: arch.color }} />
                    <span className="drift-name">{arch.name.replace('The ', '').toLowerCase()}</span>
                    <span className="drift-date">{date.toLocaleDateString()}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="wardrobe-section">
          <div className="wardrobe-section-head">
            <span>capsule generator</span>
          </div>
          <p className="wardrobe-cap-copy">
            “build me 10 outfits from the {owned.length} pieces above plus 4 new pieces, leaning&nbsp;
            <em>{ARCHETYPES.find((a) => a.id === profile.primary)!.name.replace('The ', '').toLowerCase()}</em>.”
          </p>
          <button className="cta-pill" onClick={() => setRoute('commission')}>
            send to a stylist →
          </button>
        </section>
      </div>
    </div>
  );
}
