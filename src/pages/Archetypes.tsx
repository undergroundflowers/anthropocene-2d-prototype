import { useCallback, useEffect, useState } from 'react';
import { ArrowButton } from '../components/ArrowButton';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { ARCHETYPES } from '../data/archetypes';

type Props = { setRoute: (r: Route) => void };

const HALF = 2; // visible slots on each side of center

export function Archetypes({ setRoute }: Props) {
  const [idx, setIdx] = useState(0);
  const total = ARCHETYPES.length;

  const prev = useCallback(() => setIdx((i) => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setIdx((i) => (i + 1) % total), [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') setRoute('landing');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, setRoute]);

  const active = ARCHETYPES[idx];

  /**
   * For each archetype, compute the shortest signed distance from the
   * currently-centered idx (wrap-around in both directions). Every archetype
   * is rendered with a stable key and translated horizontally — so when `idx`
   * changes, the same mannequin slides into its new slot instead of a new
   * mannequin popping into the old slot.
   */
  const slots = ARCHETYPES.map((arch, archIdx) => {
    let d = archIdx - idx;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return { arch, archIdx, d };
  });

  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="archetypes" setRoute={setRoute} showSub={false} />

      <div className="archetypes-rail">
        {slots.map(({ arch, archIdx, d }) => {
          const absD = Math.abs(d);
          const visible = absD <= HALF;
          const t = Math.min(absD, HALF) / HALF;
          const isActive = d === 0;
          const opacity = visible ? 1 - t * 0.7 : 0;
          const figureHeight = 2.5 - t * 1.0;
          return (
            <div
              key={arch.id}
              className="archetype-slot"
              data-active={isActive}
              onClick={() => setIdx(archIdx)}
              style={{
                cursor: 'pointer',
                transform: `translate3d(calc(var(--carousel-step) * ${d}), 0, 0)`,
                opacity,
                pointerEvents: visible ? 'auto' : 'none',
                zIndex: 10 - absD,
              }}
            >
              <Mannequin3DStage
                color={arch.color}
                accent={isActive}
                speed={isActive ? 0.6 : 0.25}
                figureHeight={figureHeight}
                anchorBottom
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(150px, 19vh, 200px)',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: 'rgba(0,0,0,0.55)',
          zIndex: 4,
        }}
      >
        archetype · {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>

      <div className="carousel-nav">
        <ArrowButton dir="left" onClick={prev} ariaLabel="previous archetype" />
        <div className="carousel-idx">{active.name.toLowerCase()}</div>
        <ArrowButton dir="right" onClick={next} ariaLabel="next archetype" />
      </div>

      <button
        onClick={() => {
          (window as any).__selectedArchetype = idx;
          setRoute('outfits');
        }}
        style={{
          position: 'absolute',
          bottom: 'var(--page-pad-bottom)',
          right: 'var(--page-pad-x)',
          background: 'var(--ink)',
          color: 'var(--white)',
          border: 'none',
          padding: '14px 22px',
          borderRadius: 999,
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          zIndex: 4,
        }}
      >
        fit this archetype →
      </button>
    </div>
  );
}
