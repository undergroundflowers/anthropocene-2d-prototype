import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { CATALOGUE, formatPrice, scrapedDate, type ItemSlot } from '../data/catalogue';

type Props = { setRoute: (r: Route) => void };

const SLOTS: (ItemSlot | 'all')[] = ['all', 'outerwear', 'top', 'bottom', 'shoes', 'bag', 'accessory'];

/**
 * Catalogue browse page. Real, live, scraped product data — every tile
 * shows the actual product image, brand, EUR-converted price, scrape date,
 * and links out to the brand's own product page.
 *
 * The catalogue is populated by `scripts/build_catalogue.py` from the master
 * scraper sqlite — re-run to refresh.
 */
export function Catalogue({ setRoute }: Props) {
  const [slot, setSlot] = useState<ItemSlot | 'all'>('all');
  const [brand, setBrand] = useState<string | 'all'>('all');
  const [query, setQuery] = useState('');

  const brands = useMemo(() => {
    const set = new Set<string>();
    CATALOGUE.forEach((c) => set.add(c.brand));
    return ['all', ...Array.from(set).sort()];
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOGUE.filter((c) => {
      if (slot !== 'all' && c.slot !== slot) return false;
      if (brand !== 'all' && c.brand !== brand) return false;
      if (q && !(c.name.toLowerCase().includes(q) || c.brand.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [slot, brand, query]);

  const newest = CATALOGUE.reduce((a, c) => Math.max(a, c.scraped_at), 0);

  return (
    <div className="page page-active catalogue-page">
      <GridBackdrop />
      <PageHeader route="catalogue" setRoute={setRoute} showSub={false} />

      <div className="catalogue-wrap">
        <header className="catalogue-head">
          <div>
            <div className="catalogue-eyebrow">05 · the catalogue</div>
            <h1 className="catalogue-title">
              {CATALOGUE.length} real pieces, <em>across {brands.length - 1} brands.</em>
            </h1>
            <p className="catalogue-sub">
              scraped, normalised, EUR-converted. last refresh {scrapedDate(newest)}.
              every tile links to the brand's own page — anthropocene only curates the meta-shelf.
            </p>
          </div>
          <input
            className="catalogue-search"
            type="search"
            placeholder="search name or brand…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </header>

        <div className="catalogue-filters">
          <div className="catalogue-filter-row">
            {SLOTS.map((s) => (
              <button
                key={s}
                className={'tier-chip' + (slot === s ? ' is-active' : '')}
                onClick={() => setSlot(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="catalogue-filter-row">
            {brands.map((b) => (
              <button
                key={b}
                className={'tier-chip' + (brand === b ? ' is-active' : '')}
                onClick={() => setBrand(b)}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="catalogue-meta-bar">
          <span>{items.length} pieces shown</span>
          <span>·</span>
          <span>data: scraper/state.sqlite</span>
        </div>

        <div className="catalogue-grid">
          {items.map((c) => (
            <a
              key={c.slug}
              className="cat-tile"
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`open ${c.brand} →`}
            >
              <div className="cat-tile-img-wrap">
                {c.images[0] ? (
                  <img
                    src={`${import.meta.env.BASE_URL}${c.images[0]}`}
                    alt={c.name}
                    loading="lazy"
                    className="cat-tile-img"
                  />
                ) : (
                  <div className="cat-tile-img-empty">no image</div>
                )}
                <span className="cat-tile-slot">{c.slot}</span>
              </div>
              <div className="cat-tile-body">
                <div className="cat-tile-brand">{c.brand}</div>
                <div className="cat-tile-name">{c.name}</div>
                <div className="cat-tile-foot">
                  <span className="cat-tile-price">{formatPrice(c)}</span>
                  <span className="cat-tile-date">scraped {scrapedDate(c.scraped_at)}</span>
                </div>
              </div>
            </a>
          ))}
          {items.length === 0 && (
            <div className="catalogue-empty">no pieces match those filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}
