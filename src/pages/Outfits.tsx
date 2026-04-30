import { useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { ARCHETYPES } from '../data/archetypes';

type Props = { setRoute: (r: Route) => void };

const OUTFIT_STEPS = [
  { code: '00', label: 'unstyled',     price: '—' },
  { code: '01', label: 'base',         price: '€ 140' },
  { code: '02', label: '+ bottom',     price: '€ 620' },
  { code: '03', label: '+ shoe',       price: '€ 1,180' },
  { code: '04', label: '+ carry',      price: '€ 2,640' },
  { code: '05', label: '+ jewelry',    price: '€ 2,890' },
  { code: '06', label: 'the full fit', price: '€ 3,420' },
];

export function Outfits({ setRoute }: Props) {
  const archIdx =
    typeof (window as any).__selectedArchetype === 'number'
      ? (window as any).__selectedArchetype
      : 4;
  const arch = ARCHETYPES[archIdx] || ARCHETYPES[0];
  const [sel, setSel] = useState(3);

  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="outfits" setRoute={setRoute} showSub={false} />

      <div className="lattice-wrap">
        <div className="lattice-header">
          <div className="lattice-title">
            dressing <em>{arch.name.toLowerCase()}</em>.<br />
            one archetype, seven <em>passes</em>.
          </div>
          <div className="lattice-meta">
            <div>FILE / OUTFIT LATTICE</div>
            <div>ARCHETYPE · {String(archIdx + 1).padStart(2, '0')} / 07</div>
            <div>STYLIST · live</div>
            <div>PASS · {String(sel).padStart(2, '0')} / 06</div>
          </div>
        </div>

        <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
          {/* Y-axis arrow label */}
          <div className="lattice-y-axis">
            <div
              style={{
                flex: 1,
                width: 2,
                background: 'var(--ink)',
                position: 'relative',
                marginTop: 14,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -1,
                  left: -5,
                  width: 12,
                  height: 12,
                  borderTop: '2px solid var(--ink)',
                  borderLeft: '2px solid var(--ink)',
                  transform: 'rotate(45deg)',
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                left: -30,
                top: '50%',
                transform: 'translateY(-50%) rotate(-90deg)',
                fontFamily: 'var(--font-stencil)',
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: 'clamp(16px, 1.6vw, 22px)',
                letterSpacing: '0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              layering forward →
            </div>
          </div>

          <div className="lattice-grid">
            {OUTFIT_STEPS.map((step, i) => {
              const t = i / (OUTFIT_STEPS.length - 1);
              const tintA = t * 0.45;
              const isActive = sel === i;
              return (
                <div
                  key={i}
                  onClick={() => setSel(i)}
                  style={{
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'filter 320ms',
                    filter: isActive ? 'none' : `brightness(${1 - t * 0.04})`,
                    zIndex: isActive ? 20 : 10 + i,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: -28,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 9,
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: isActive ? 'var(--ink)' : 'rgba(0,0,0,0.45)',
                      background: isActive ? 'var(--accent)' : 'transparent',
                      padding: isActive ? '2px 8px' : '2px 0',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    pass · {step.code}
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '1 / 3',
                    }}
                  >
                    <Mannequin3DStage
                      color={arch.color}
                      accent={isActive}
                      speed={isActive ? 0.6 : 0.25}
                    />
                    {/* tint overlay: progressive styling */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: `linear-gradient(to bottom, rgba(0,0,0,${
                          tintA * 0.15
                        }) 0%, rgba(0,0,0,${tintA * 0.35}) 100%)`,
                        mixBlendMode: 'multiply',
                        pointerEvents: 'none',
                      }}
                    />
                    {i >= 1 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '24%',
                          right: '24%',
                          top: '24%',
                          height: '12%',
                          background: '#1a1a1a',
                          opacity: 0.38,
                          mixBlendMode: 'multiply',
                        }}
                      />
                    )}
                    {i >= 2 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '22%',
                          right: '22%',
                          top: '44%',
                          bottom: '14%',
                          background: '#3a3a3a',
                          opacity: 0.32,
                          mixBlendMode: 'multiply',
                        }}
                      />
                    )}
                    {i >= 3 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '30%',
                          right: '30%',
                          bottom: '3%',
                          height: '4%',
                          background: '#0a0a0a',
                          opacity: 0.75,
                        }}
                      />
                    )}
                    {i >= 4 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '70%',
                          top: '46%',
                          width: '16%',
                          height: '18%',
                          background: '#2a2a2a',
                          border: '1px solid rgba(0,0,0,0.4)',
                          opacity: 0.85,
                        }}
                      />
                    )}
                    {i >= 5 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: '44%',
                          top: '18%',
                          width: '12%',
                          height: '1.5%',
                          background: '#c9c9c9',
                          opacity: 0.9,
                        }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      marginTop: 14,
                      textAlign: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.08em',
                      color: isActive ? 'var(--ink)' : 'rgba(0,0,0,0.55)',
                    }}
                  >
                    <div
                      style={{
                        textTransform: 'uppercase',
                        letterSpacing: '0.18em',
                        fontSize: 9,
                        marginBottom: 3,
                      }}
                    >
                      {step.label}
                    </div>
                    <div style={{ fontSize: 10 }}>{step.price}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 'var(--page-pad-x)',
            right: 'var(--page-pad-x)',
            bottom: 'var(--page-pad-bottom)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 'var(--gap-md)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'rgba(0,0,0,0.55)',
              maxWidth: 440,
              lineHeight: 1.8,
            }}
          >
            each pass is a stylist's decision. click one to see the fit,
            or walk the full sequence — unstyled to finished.
          </div>
          <button
            onClick={() => setRoute('fit')}
            style={{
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
            }}
          >
            see pass {String(sel).padStart(2, '0')} full →
          </button>
        </div>
      </div>
    </div>
  );
}
