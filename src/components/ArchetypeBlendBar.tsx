import { ARCHETYPES } from '../data/archetypes';
import type { ArchetypeBlend } from '../state/profile';

type Props = {
  blend: ArchetypeBlend;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
};

/**
 * Horizontal stacked bar visualising the user's archetype blend.
 * Each archetype contributes a segment proportional to its weight.
 * Pure visual — interactivity (drag/dial) is layered on top by callers.
 */
export function ArchetypeBlendBar({ blend, size = 'md', showLabels = true }: Props) {
  const total = Object.values(blend).reduce((a, b) => a + b, 0) || 1;
  const segments = ARCHETYPES.map((a) => ({
    arch: a,
    pct: (blend[a.id] ?? 0) / total,
  })).filter((s) => s.pct > 0.001);

  const height = size === 'sm' ? 8 : size === 'lg' ? 18 : 12;

  return (
    <div className="ablend">
      <div className="ablend-track" style={{ height }}>
        {segments.map((s) => (
          <div
            key={s.arch.id}
            className="ablend-seg"
            title={`${s.arch.name} — ${(s.pct * 100).toFixed(0)}%`}
            style={{
              width: `${s.pct * 100}%`,
              background: s.arch.color,
            }}
          />
        ))}
      </div>
      {showLabels && (
        <div className="ablend-labels">
          {segments
            .slice()
            .sort((a, b) => b.pct - a.pct)
            .slice(0, 3)
            .map((s) => (
              <span key={s.arch.id} className="ablend-label">
                <span className="ablend-dot" style={{ background: s.arch.color }} />
                {s.arch.name.replace('The ', '').toLowerCase()} · {(s.pct * 100).toFixed(0)}%
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
