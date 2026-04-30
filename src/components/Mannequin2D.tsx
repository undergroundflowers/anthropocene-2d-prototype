import { useEffect, useMemo, useState } from 'react';

/**
 * 2D mannequin replacement for the v3 prototype.
 *
 * The reference design ships a single front-facing PNG per colour. To preserve
 * the "different angles" feel we cycle the same silhouette through:
 *   - normal
 *   - mirrored (horizontal flip — reads as a 3/4 / opposite hip)
 *   - subtle scale + rotation (reads as a turntable beat)
 *
 * The cycle is driven by `angle` (an integer 0..3) — callers can pass it
 * explicitly (e.g. from a turntable carousel) or leave it auto-rotating.
 */

const COLOR_NAMES: Record<string, string> = {
  // hex → mannequin filename slug
  '#e8e4dc': 'white',
  '#c5302c': 'red',
  '#3aa24a': 'green',
  '#e7c341': 'yellow',
  '#2a5aa8': 'blue',
  '#ec9db2': 'pink',
  '#d66a2c': 'orange',
  '#d7b06b': 'gold',
};

/** Map any hex roughly to one of the available mannequin PNGs by hue. */
function colorKeyFor(hex: string): string {
  if (COLOR_NAMES[hex.toLowerCase()]) return COLOR_NAMES[hex.toLowerCase()];
  // simple hue bucketing
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max - min < 28 && l > 200) return 'white';
  if (max - min < 28 && l < 80)  return 'blue';   // very dark → blue mannequin
  if (r > g && r > b) {
    if (g > 100 && b < 80) return 'orange';
    if (b > 120) return 'pink';
    if (r > 200 && g < 160) return 'red';
    return 'red';
  }
  if (g > r && g > b) return 'green';
  if (r > 180 && g > 140 && b < 120) return 'yellow';
  return 'blue';
}

type Props = {
  /** Hex colour — picks the closest mannequin PNG. */
  color: string;
  /** When true, slowly auto-rotates through angles (used on hero/cards). */
  autoRotate?: boolean;
  /** Force a specific angle (0..3). Overrides autoRotate. */
  angle?: number;
  /** Multiplier on the figure size — 1.0 fills the stage. */
  scale?: number;
  /** Optional subtle bg tint behind the silhouette. */
  tint?: string;
};

export function Mannequin2DStage({ color, autoRotate = false, angle, scale = 1, tint }: Props) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!autoRotate || angle !== undefined) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 4), 1800);
    return () => window.clearInterval(id);
  }, [autoRotate, angle]);

  const a = angle !== undefined ? angle % 4 : tick;
  const key = useMemo(() => colorKeyFor(color), [color]);
  const src = `${import.meta.env.BASE_URL}mannequins/mannequin-${key}.png`;

  // Each angle is a CSS-only transform on the same image — gives a turntable
  // illusion without needing extra renders.
  const transforms = [
    'scale(1) rotateY(0deg)',                      // 0 — front
    'scaleX(-1) rotateY(0deg)',                    // 1 — flipped (reads as opposite 3/4)
    'scale(0.96) rotateY(0deg) translateX(-2%)',   // 2 — slight in
    'scaleX(-1) scale(0.96) translateX(2%)',       // 3 — flipped + in
  ];

  return (
    <div
      className="m2d-stage"
      style={tint ? { background: tint } : undefined}
    >
      <img
        src={src}
        alt=""
        className="m2d-img"
        style={{
          transform: `${transforms[a]} scale(${scale})`,
        }}
        draggable={false}
      />
    </div>
  );
}

/** Compatibility wrapper so existing call sites that import `Mannequin3DStage`
 *  keep working without touching their props. */
export function Mannequin3DStage(props: {
  color: string;
  accent?: boolean;
  speed?: number;
  figureHeight?: number;
  anchorBottom?: boolean;
}) {
  return (
    <Mannequin2DStage
      color={props.color}
      autoRotate={!!props.accent}
      scale={1}
    />
  );
}
