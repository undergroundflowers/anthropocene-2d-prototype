import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { FIT_COLOR } from '../data/archetypes';

type Props = { setRoute: (r: Route) => void };

function AttrRow({ label, val }: { label: string; val: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: 16,
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        letterSpacing: '0.08em',
        paddingBottom: 6,
        borderBottom: '1px dashed rgba(0,0,0,0.25)',
      }}
    >
      <span style={{ textTransform: 'uppercase', color: 'rgba(0,0,0,0.55)' }}>
        {label}
      </span>
      <span style={{ textAlign: 'right' }}>{val}</span>
    </div>
  );
}

export function Fit({ setRoute }: Props) {
  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="fit" setRoute={setRoute} showSub={false} />

      <div className="fit-layout">
        <div className="fit-stage">
          <div className="fit-stage-inner">
            <Mannequin3DStage color={FIT_COLOR} accent speed={0.45} />
          </div>
        </div>

        <div className="fit-card">
          <div className="fit-caption">the fit · 001</div>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(20px, 2vw, 26px)',
              lineHeight: 1.25,
            }}
          >
            the curator, on a weekday.
          </div>
          <div style={{ borderTop: '1px solid black', margin: '8px 0' }} />
          <AttrRow label="silhouette" val="tall, high-waist" />
          <AttrRow label="fabric"     val="wool, matte leather" />
          <AttrRow label="palette"    val="graphite · ink · pearl" />
          <AttrRow label="bag"        val="structured tote, 38cm" />
          <AttrRow label="carry"      val="forearm, left" />
          <button
            onClick={() => setRoute('archetypes')}
            style={{
              marginTop: 14,
              background: 'transparent',
              color: 'var(--ink)',
              border: '1.5px solid var(--ink)',
              padding: '12px 18px',
              borderRadius: 999,
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            try another archetype
          </button>
        </div>
      </div>
    </div>
  );
}
