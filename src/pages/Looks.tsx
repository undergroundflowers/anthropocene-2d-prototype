import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { LookCard } from '../components/LookCard';
import { LOOKS, scoreLook } from '../data/looks';
import { ARCHETYPES } from '../data/archetypes';
import { stylistById } from '../data/stylists';
import { useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

type Filter = { kind: 'all' } | { kind: 'archetype'; id: string } | { kind: 'stylist'; id: string };

/**
 * The fits feed — every Look across every stylist, ranked by archetype match
 * to the user. Filter chips swap between "all", a specific archetype, or a
 * specific stylist. Cross-linked from LookCard archetype/stylist clicks via
 * window.__selectedStylist / window.__selectedArchetypeFilter.
 */
export function Looks({ setRoute }: Props) {
  const profile = useProfile();
  const initialStylist = (window as any).__selectedStylist as string | undefined;
  const initialArchetype = (window as any).__selectedArchetypeFilter as string | undefined;

  const [filter, setFilter] = useState<Filter>(() => {
    if (initialArchetype) {
      (window as any).__selectedArchetypeFilter = undefined;
      return { kind: 'archetype', id: initialArchetype };
    }
    if (initialStylist) {
      // keep selectedStylist around in case the user navigates further
      return { kind: 'stylist', id: initialStylist };
    }
    return { kind: 'all' };
  });

  const ranked = useMemo(() => {
    let pool = LOOKS;
    if (filter.kind === 'archetype') pool = pool.filter((l) => l.archetypeId === filter.id);
    if (filter.kind === 'stylist') pool = pool.filter((l) => l.stylistId === filter.id);
    return [...pool].sort((a, b) => scoreLook(b, profile.blend) - scoreLook(a, profile.blend));
  }, [filter, profile.blend]);

  const heading =
    filter.kind === 'all'      ? 'today\'s fits, for your blend'
  : filter.kind === 'archetype'? `${ARCHETYPES.find((a) => a.id === filter.id)!.name.toLowerCase()} — every look`
  :                              `looks by ${stylistById(filter.id)?.name ?? '—'}`;

  return (
    <div className="page page-active looks-page">
      <GridBackdrop />
      <PageHeader route="looks" setRoute={setRoute} showSub={false} />

      <div className="looks-wrap">
        <header className="looks-head">
          <div>
            <div className="looks-eyebrow">03 · the fits</div>
            <h1 className="looks-title">{heading}</h1>
            {filter.kind === 'stylist' && (
              <button
                className="looks-stylist-link"
                onClick={() => {
                  (window as any).__selectedStylist = filter.id;
                  setRoute('stylist');
                }}
              >
                see {stylistById(filter.id)?.name.split(' ')[0]}'s full profile →
              </button>
            )}
          </div>
          <button className="looks-redo" onClick={() => setRoute('discover')}>
            change your blend →
          </button>
        </header>

        <div className="looks-filters">
          <button
            className={'tier-chip' + (filter.kind === 'all' ? ' is-active' : '')}
            onClick={() => setFilter({ kind: 'all' })}
          >
            all
          </button>
          {ARCHETYPES.map((a) => (
            <button
              key={a.id}
              className={'tier-chip' + (filter.kind === 'archetype' && filter.id === a.id ? ' is-active' : '')}
              onClick={() => setFilter({ kind: 'archetype', id: a.id })}
              style={{
                borderColor:
                  filter.kind === 'archetype' && filter.id === a.id ? a.color : undefined,
              }}
            >
              <span className="affinity-dot" style={{ background: a.color }} />
              {a.name.replace('The ', '').toLowerCase()}
            </button>
          ))}
        </div>

        <div className="looks-grid">
          {ranked.map((look) => (
            <LookCard
              key={look.id}
              look={look}
              variant="feed"
              onOpen={() => {
                (window as any).__selectedLook = look.id;
                setRoute('look');
              }}
              onArchetypeClick={(aid) => setFilter({ kind: 'archetype', id: aid })}
              onStylistClick={(sid) => {
                (window as any).__selectedStylist = sid;
                setRoute('stylist');
              }}
            />
          ))}
          {ranked.length === 0 && (
            <div className="looks-empty">no fits in this slice yet — try another filter.</div>
          )}
        </div>
      </div>
    </div>
  );
}
