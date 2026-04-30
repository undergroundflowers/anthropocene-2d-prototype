import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';

type Props = { setRoute: (r: Route) => void };

export function Manifesto({ setRoute }: Props) {
  return (
    <div className="page page-active">
      <GridBackdrop />
      <PageHeader route="manifesto" setRoute={setRoute} showSub={false} />

      <div className="manifesto-wrap">
        <div className="manifesto-title">
          a stylist <em>between</em>
          <br />
          you and the brand.
        </div>

        <div className="manifesto-body">
          <div className="manifesto-meta">
            <div>MANIFESTO</div>
            <div>0 0 1</div>
            <div>MMXXVI</div>
            <div>—</div>
            <div>PROTOTYPE 01</div>
            <div>THE BAG, FIRST</div>
          </div>

          <div className="manifesto-text">
            <p>
              the shelf is infinite and the shelf is lying.{' '}
              <strong>nine thousand bags</strong> arranged by recency, by
              sponsorship, by whichever algorithm blinked last — and somewhere
              inside it, hypothetically, is the one that was already yours.
            </p>
            <p>
              anthropocene proposes a different arrangement. a thin, deliberate
              layer of <strong>human stylists</strong> slipped between you and
              the brand. they read the shape you walk with. they remember the
              characters you gravitate toward. they answer questions the search
              bar cannot parse: <em>what do you want to look like, walking home?</em>
            </p>
            <p>
              we think the next era of shopping looks less like{' '}
              <strong>scroll</strong>, and more like <strong>fit</strong>. less
              warehouse, more atelier. the mannequin is the thesis. the
              archetype is the brief. the bag is the answer.
            </p>
            <p>
              this is a prototype. a first shape. it will be wrong in interesting
              ways.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 'clamp(40px, 8vh, 80px)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 'var(--gap-md)',
            flexWrap: 'wrap',
          }}
        >
          <button
            onClick={() => setRoute('archetypes')}
            style={{
              background: 'var(--ink)',
              color: 'var(--white)',
              border: 'none',
              padding: '16px 26px',
              borderRadius: 999,
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            meet the archetypes →
          </button>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(0,0,0,0.55)',
            }}
          >
            file / manifesto / 001 · signed by the studio
          </div>
        </div>
      </div>
    </div>
  );
}
