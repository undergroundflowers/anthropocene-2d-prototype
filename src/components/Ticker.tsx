const PHRASES = [
  'anthropocene',
  'prototype 01',
  'a new layer between you and the brand',
  'stylist-first commerce',
  'the shape you already are',
  'MMXXVI',
];

export function Ticker() {
  const items = [...PHRASES, ...PHRASES];
  return (
    <div className="ticker">
      <div className="ticker-track">
        {items.map((p, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>
            <span>{p}</span>
            <span className="ticker-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
