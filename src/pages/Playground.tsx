import { useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { ARCHETYPES } from '../data/archetypes';

type Props = { setRoute: (r: Route) => void };

type Product = {
  id: string;
  name: string;
  price: string;
  hex: string;
  type: 'carry' | 'shoe' | 'bottom' | 'outer' | 'accent' | 'top';
};

const BRANDS = [
  { id: 'prada',    name: 'Prada',          sub: 'Milan · house · 04 catalog'      },
  { id: 'bottega',  name: 'Bottega Veneta', sub: 'Vicenza · leather · 12 catalog'  },
  { id: 'comme',    name: 'Comme des G.',   sub: 'Tokyo · black lab · 07 catalog'  },
  { id: 'margiela', name: 'Margiela',       sub: 'Paris · artisanal · 03 catalog'  },
  { id: 'lemaire',  name: 'Lemaire',        sub: 'Paris · quiet · 09 catalog'      },
  { id: 'toteme',   name: 'Totême',         sub: 'Stockholm · uniform · 11 catalog'},
  { id: 'phoebe',   name: 'Phoebe Philo',   sub: 'London · A3 · 02 catalog'        },
  { id: 'our',      name: 'Our Legacy',     sub: 'Stockholm · worn · 15 catalog'   },
];

const CATALOG: Record<string, Product[]> = {
  prada: [
    { id: 'p1', name: 're-nylon tote 38',    price: '€ 2,640', hex: '#0a0a0a', type: 'carry'  },
    { id: 'p2', name: 'wool gabardine pant', price: '€ 1,180', hex: '#2a2a2a', type: 'bottom' },
    { id: 'p3', name: 'cotton poplin shirt', price: '€ 780',   hex: '#f2eadd', type: 'top'    },
    { id: 'p4', name: 'leather derby',       price: '€ 960',   hex: '#1a1a1a', type: 'shoe'   },
  ],
  bottega: [
    { id: 'b1', name: 'cassette shoulder',   price: '€ 3,800', hex: '#6b4a2b', type: 'carry'  },
    { id: 'b2', name: 'intrecciato belt',    price: '€ 720',   hex: '#2a1f14', type: 'accent' },
    { id: 'b3', name: 'lido sandal',         price: '€ 1,100', hex: '#d0b58a', type: 'shoe'   },
  ],
  comme: [
    { id: 'c1', name: 'deconstructed blazer',price: '€ 1,340', hex: '#111',    type: 'outer'  },
    { id: 'c2', name: 'wide leg trouser',    price: '€ 620',   hex: '#1a1a1a', type: 'bottom' },
    { id: 'c3', name: 'silk scarf, long',    price: '€ 280',   hex: '#b00020', type: 'accent' },
  ],
  margiela: [
    { id: 'm1', name: 'tabi split-toe',      price: '€ 1,420', hex: '#0a0a0a', type: 'shoe'   },
    { id: 'm2', name: 'anonymous tee',       price: '€ 210',   hex: '#f5f5f5', type: 'top'    },
    { id: 'm3', name: 'five-ac micro bag',   price: '€ 1,690', hex: '#ffe437', type: 'carry'  },
  ],
  lemaire: [
    { id: 'l1', name: 'croissant shoulder',  price: '€ 1,050', hex: '#c9a27a', type: 'carry'  },
    { id: 'l2', name: 'egg pant',            price: '€ 540',   hex: '#2c2c2c', type: 'bottom' },
    { id: 'l3', name: 'boxy oxford',         price: '€ 360',   hex: '#ebe4d4', type: 'top'    },
  ],
  toteme: [
    { id: 't1', name: 'scarf-wool coat',     price: '€ 1,890', hex: '#6b5d49', type: 'outer'  },
    { id: 't2', name: 'flare denim',         price: '€ 360',   hex: '#3a4b66', type: 'bottom' },
  ],
  phoebe: [
    { id: 'ph1', name: 'cashmere poncho',    price: '€ 2,400', hex: '#cfc3ad', type: 'outer'  },
    { id: 'ph2', name: 'bias column skirt',  price: '€ 1,150', hex: '#1a1a1a', type: 'bottom' },
  ],
  our: [
    { id: 'o1', name: 'micro third jean',    price: '€ 340',   hex: '#5a6d84', type: 'bottom' },
    { id: 'o2', name: 'box tee',             price: '€ 140',   hex: '#fafafa', type: 'top'    },
  ],
};

const SWATCHES = [
  '#0a0a0a', '#3a3a3a', '#6b6b6b', '#d6d6d6', '#ffffff', '#f2eadd',
  '#6b4a2b', '#c9a27a', '#b00020', '#ffe437', '#3a4b66', '#2b4a3a',
];
const FABRICS = ['wool','cotton','silk','leather','denim','nylon','cashmere','linen','sequin','mesh'];
const SCENES  = ['weekday','gallery','airport','dinner','walk home','studio visit','after-party'];

type StackItem = Product & { uid: number };

export function Playground({ setRoute }: Props) {
  const archIdx =
    typeof (window as any).__selectedArchetype === 'number'
      ? (window as any).__selectedArchetype
      : 0;
  const arch = ARCHETYPES[archIdx] || ARCHETYPES[0];

  const [tab, setTab] = useState<'brands' | 'colors' | 'fabric'>('brands');
  const [brand, setBrand] = useState('prada');
  const [activeSwatch, setActiveSwatch] = useState('#1a1a1a');
  const [activeFabrics, setActiveFabrics] = useState<string[]>(['wool']);
  const [scene, setScene] = useState('weekday');
  const [sliders, setSliders] = useState({ shoulder: 50, hem: 60, volume: 35 });
  const [stack, setStack] = useState<StackItem[]>([]);

  const addToStack = (item: Product) =>
    setStack((s) => [...s, { ...item, uid: Date.now() + Math.random() }]);
  const removeFromStack = (uid: number) =>
    setStack((s) => s.filter((i) => i.uid !== uid));
  const toggleFabric = (f: string) =>
    setActiveFabrics((arr) =>
      arr.includes(f) ? arr.filter((x) => x !== f) : [...arr, f]
    );

  const products = CATALOG[brand] || [];

  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="playground" setRoute={setRoute} showSub={false} />

      <div className="wb-frame">
        {/* LEFT — sources */}
        <div className="wb-pane">
          <div className="wb-pane-header">
            <div className="wb-pane-title">sources</div>
            <div className="wb-pane-num">001 / catalog</div>
          </div>

          <div className="wb-tabs">
            {(['brands', 'colors', 'fabric'] as const).map((t) => (
              <button
                key={t}
                className="wb-tab"
                data-active={tab === t}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'brands' && (
            <div className="wb-scroll">
              <div className="wb-section">houses · {BRANDS.length}</div>
              {BRANDS.map((b) => (
                <div
                  key={b.id}
                  className="wb-brand"
                  data-active={brand === b.id}
                  onClick={() => setBrand(b.id)}
                >
                  <div className="wb-brand-name">{b.name}</div>
                  <div className="wb-brand-sub">{b.sub}</div>
                </div>
              ))}
              <div className="wb-section">pulls · {products.length}</div>
              {products.map((p) => (
                <div key={p.id} className="wb-product" onClick={() => addToStack(p)}>
                  <div className="wb-product-thumb">
                    <div
                      className="wb-product-thumb-swatch"
                      style={{ background: p.hex }}
                    />
                  </div>
                  <div className="wb-product-info">
                    <div className="wb-product-name">{p.name}</div>
                    <div className="wb-product-price">
                      {p.type} · {p.price}
                    </div>
                  </div>
                  <button className="wb-product-add" aria-label="add">+</button>
                </div>
              ))}
            </div>
          )}

          {tab === 'colors' && (
            <div className="wb-scroll">
              <div className="wb-section">palette</div>
              <div className="wb-swatch-row">
                {SWATCHES.map((c) => (
                  <div
                    key={c}
                    className="wb-swatch"
                    data-active={activeSwatch === c}
                    style={{ background: c }}
                    onClick={() => setActiveSwatch(c)}
                  />
                ))}
              </div>
              <div className="wb-section">custom</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="color"
                  value={activeSwatch}
                  onChange={(e) => setActiveSwatch(e.target.value)}
                  style={{
                    width: 40,
                    height: 40,
                    border: '1px solid rgba(0,0,0,0.3)',
                    background: 'none',
                    cursor: 'pointer',
                  }}
                />
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                  }}
                >
                  {activeSwatch.toUpperCase()}
                </div>
              </div>
              <div className="wb-section">harmony</div>
              {['monochrome', 'analogous', 'split complement', 'neutral + accent'].map((h) => (
                <div
                  key={h}
                  style={{
                    padding: '8px 4px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    borderBottom: '1px dashed rgba(0,0,0,0.1)',
                    cursor: 'pointer',
                  }}
                >
                  {h}
                </div>
              ))}
            </div>
          )}

          {tab === 'fabric' && (
            <div className="wb-scroll">
              <div className="wb-section">material</div>
              <div className="wb-chip-grid">
                {FABRICS.map((f) => (
                  <button
                    key={f}
                    className="wb-chip"
                    data-active={activeFabrics.includes(f)}
                    onClick={() => toggleFabric(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="wb-section">weight</div>
              <div className="wb-slider-row">
                <span className="wb-slider-label">gsm</span>
                <input
                  type="range"
                  min={80}
                  max={420}
                  defaultValue={260}
                  className="wb-slider"
                />
                <span className="wb-slider-val">260</span>
              </div>
              <div className="wb-section">finish</div>
              <div className="wb-chip-grid">
                {['matte', 'satin', 'raw', 'brushed', 'waxed', 'laminated'].map((x) => (
                  <button key={x} className="wb-chip">{x}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CENTER — mannequin stage */}
        <div className="wb-pane wb-stage">
          <div className="wb-pane-header" style={{ width: '100%' }}>
            <div className="wb-pane-title">
              the mannequin · {arch.name.toLowerCase()}
            </div>
            <div className="wb-pane-num">
              pass · {String(stack.length).padStart(2, '0')}
            </div>
          </div>

          <div className="wb-stylist-tag">stylist · mae · live</div>

          <div className="wb-stage-ruler">
            <span>240</span><span>180</span><span>120</span><span>60</span><span>0 cm</span>
          </div>

          <div className="wb-stage-mannequin">
            <div
              style={{
                position: 'relative',
                width: 'min(100%, clamp(200px, 28vw, 320px))',
                height: 'min(76vh, clamp(440px, 70vh, 760px))',
              }}
            >
              <Mannequin3DStage color={arch.color} accent speed={0.5} />
              {stack.map((item) => {
                if (item.type === 'carry') {
                  return (
                    <div
                      key={item.uid}
                      style={{
                        position: 'absolute',
                        left: '72%',
                        top: '50%',
                        width: '22%',
                        height: '22%',
                        background: item.hex,
                        border: '1px solid rgba(0,0,0,0.3)',
                        boxShadow: '0 6px 14px rgba(0,0,0,0.25)',
                      }}
                    />
                  );
                }
                if (item.type === 'shoe') {
                  return (
                    <div
                      key={item.uid}
                      style={{
                        position: 'absolute',
                        left: '28%',
                        right: '28%',
                        bottom: '1%',
                        height: '5%',
                        background: item.hex,
                      }}
                    />
                  );
                }
                if (item.type === 'bottom') {
                  return (
                    <div
                      key={item.uid}
                      style={{
                        position: 'absolute',
                        left: '20%',
                        right: '20%',
                        top: '48%',
                        bottom: '8%',
                        background: item.hex,
                        opacity: 0.9,
                      }}
                    />
                  );
                }
                if (item.type === 'outer') {
                  return (
                    <div
                      key={item.uid}
                      style={{
                        position: 'absolute',
                        left: '14%',
                        right: '14%',
                        top: '18%',
                        height: '42%',
                        background: item.hex,
                        opacity: 0.88,
                        boxShadow: 'inset 0 -30px 40px rgba(0,0,0,0.25)',
                      }}
                    />
                  );
                }
                if (item.type === 'accent') {
                  return (
                    <div
                      key={item.uid}
                      style={{
                        position: 'absolute',
                        left: '36%',
                        right: '36%',
                        top: '18%',
                        height: '3%',
                        background: item.hex,
                      }}
                    />
                  );
                }
                return (
                  <div
                    key={item.uid}
                    style={{
                      position: 'absolute',
                      left: '22%',
                      right: '22%',
                      top: '30%',
                      height: '20%',
                      background: item.hex,
                      opacity: 0.92,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="wb-stage-footer">
            <button
              className="wb-save-btn"
              data-secondary="true"
              onClick={() => setStack([])}
            >
              clear
            </button>
            <button className="wb-save-btn" onClick={() => setRoute('fit')}>
              save fit →
            </button>
          </div>
        </div>

        {/* RIGHT — hand / compose */}
        <div className="wb-pane">
          <div className="wb-pane-header">
            <div className="wb-pane-title">the hand</div>
            <div className="wb-pane-num">002 / compose</div>
          </div>

          <div className="wb-scroll">
            <div className="wb-section">silhouette</div>
            {(['shoulder', 'hem', 'volume'] as const).map((key) => (
              <div className="wb-slider-row" key={key}>
                <span className="wb-slider-label">{key}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliders[key]}
                  className="wb-slider"
                  onChange={(e) =>
                    setSliders((s) => ({ ...s, [key]: +e.target.value }))
                  }
                />
                <span className="wb-slider-val">{sliders[key]}</span>
              </div>
            ))}

            <div className="wb-section">layering stack — y axis</div>
            {stack.length === 0 ? (
              <div className="wb-stack-empty">empty · drag from catalog</div>
            ) : (
              <ul className="wb-stack">
                {stack.map((item, i) => (
                  <li key={item.uid} className="wb-stack-item">
                    <span className="wb-stack-num">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="wb-stack-swatch"
                      style={{ background: item.hex }}
                    />
                    <span className="wb-stack-label">{item.name}</span>
                    <button
                      className="wb-stack-remove"
                      onClick={() => removeFromStack(item.uid)}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="wb-section">scene</div>
            <div className="wb-chip-grid">
              {SCENES.map((s) => (
                <button
                  key={s}
                  className="wb-chip"
                  data-active={scene === s}
                  onClick={() => setScene(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="wb-section">notes · for the client</div>
            <textarea
              placeholder="say something a search bar can't parse…"
              style={{
                width: '100%',
                minHeight: 64,
                padding: 8,
                background: 'transparent',
                border: '1px solid rgba(0,0,0,0.2)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.06em',
                resize: 'vertical',
              }}
            />

            <div
              style={{
                marginTop: 14,
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(0,0,0,0.5)',
              }}
            >
              stylist · mae · +1&nbsp;&nbsp;·&nbsp;&nbsp;autosaved{' '}
              {new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
