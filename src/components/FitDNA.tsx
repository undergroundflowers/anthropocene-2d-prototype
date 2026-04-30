type Props = {
  palette: [string, string, string];
  silhouette: string;
  texture: string;
};

/**
 * The look's "recipe": three swatches + silhouette glyph + texture word.
 * Compact (used inline on cards) — swap with a larger variant on detail pages.
 */
export function FitDNA({ palette, silhouette, texture }: Props) {
  return (
    <div className="fit-dna">
      <div className="fit-dna-swatches">
        {palette.map((c, i) => (
          <span key={i} className="fit-dna-swatch" style={{ background: c }} />
        ))}
      </div>
      <div className="fit-dna-meta">
        <span>{silhouette}</span>
        <span className="fit-dna-dot">·</span>
        <span>{texture}</span>
      </div>
    </div>
  );
}
