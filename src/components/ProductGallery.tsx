import { useEffect, useState } from 'react';
import type { Item } from '../data/looks';

type Props = {
  /** The currently focused item — its multi-angle images are shown. */
  item: Item;
  /** When true, auto-advances frames every 2.4s. */
  autoplay?: boolean;
  /** ratio of width / height for the stage. Defaults to 3/4 portrait. */
  aspect?: number;
  /** Optional id used to stop auto-rotation when the item changes. */
  resetKey?: string;
};

/**
 * Multi-angle product gallery — shows img_01..img_NN for a single Item with
 * a thumbnail strip + previous/next nav. Replaces the "different angles" bit
 * of a 3D mannequin: each scraped product already has 3-5 photo angles.
 */
export function ProductGallery({ item, autoplay = false, aspect = 3 / 4, resetKey }: Props) {
  const [idx, setIdx] = useState(0);
  const total = item.images?.length ?? 0;

  // reset to first frame whenever the focused item changes
  useEffect(() => { setIdx(0); }, [resetKey, item.slug]);

  // auto-advance
  useEffect(() => {
    if (!autoplay || total <= 1) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % total), 2400);
    return () => window.clearInterval(id);
  }, [autoplay, total]);

  if (!total) {
    return (
      <div
        className="pgallery-empty"
        style={{ aspectRatio: aspect.toString(), background: item.swatch + '22', borderColor: item.swatch + '55' }}
      >
        <span className="pgallery-empty-label">no photo · {item.brand}</span>
      </div>
    );
  }

  const img = item.images![idx];
  const prev = () => setIdx((i) => (i - 1 + total) % total);
  const next = () => setIdx((i) => (i + 1) % total);

  return (
    <div className="pgallery">
      <div className="pgallery-stage" style={{ aspectRatio: aspect.toString() }}>
        <img
          key={img}
          src={`${import.meta.env.BASE_URL}${img}`}
          alt={item.name}
          className="pgallery-img"
        />
        {total > 1 && (
          <>
            <button className="pgallery-nav is-prev" onClick={prev} aria-label="previous angle">‹</button>
            <button className="pgallery-nav is-next" onClick={next} aria-label="next angle">›</button>
            <div className="pgallery-counter">{idx + 1} / {total}</div>
          </>
        )}
      </div>
      {total > 1 && (
        <div className="pgallery-thumbs">
          {item.images!.map((src, i) => (
            <button
              key={src}
              className={'pgallery-thumb' + (i === idx ? ' is-active' : '')}
              onClick={() => setIdx(i)}
              aria-label={`angle ${i + 1}`}
            >
              <img src={`${import.meta.env.BASE_URL}${src}`} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
