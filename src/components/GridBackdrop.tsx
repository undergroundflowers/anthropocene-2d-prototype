type Props = {
  /** Distance in px between adjacent crosses (square grid). Lower = denser. */
  spacing?: number;
  /** Half-length of each cross arm in px. */
  size?: number;
};

/** A square grid of `+` crosses that tiles the whole viewport via SVG pattern — stays crisp at any size. */
export function GridBackdrop({ spacing = 70, size = 5 }: Props) {
  const half = spacing / 2;
  return (
    <div className="grid-bg">
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <defs>
          <pattern
            id="cross-pattern"
            x="0"
            y="0"
            width={spacing}
            height={spacing}
            patternUnits="userSpaceOnUse"
          >
            <line
              x1={half}
              y1={half - size}
              x2={half}
              y2={half + size}
              stroke="var(--grid-color)"
              strokeWidth="1"
            />
            <line
              x1={half - size}
              y1={half}
              x2={half + size}
              y2={half}
              stroke="var(--grid-color)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#cross-pattern)" />
      </svg>
    </div>
  );
}
