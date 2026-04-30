/**
 * Catalogue of real, scraped product data for the v3 prototype.
 *
 * The JSON is produced by `scripts/build_catalogue.py` from the master
 * scraper sqlite + image folder. Re-run the script to add/refresh products.
 *
 * We treat catalogue items as the *primary* product object — Looks reference
 * them by `slug`. Item-level fields like price/currency/scraped_at flow
 * through into the look-detail UI without translation.
 */
import raw from './catalogue.json';

export type ItemSlot = 'outerwear' | 'top' | 'bottom' | 'shoes' | 'bag' | 'accessory';

export type CatalogueItem = {
  brand: string;
  product_id: string;
  name: string;
  /** Original price in `currency`. Null when the source didn't expose it. */
  price: number | null;
  currency: string;
  mrp: number | null;
  colors: string[];
  sizes: string[];
  material: string;
  url: string;
  subcategory: string;
  category: string;
  description: string;
  /** Unix seconds — when the scraper last fetched this product. */
  scraped_at: number;
  slot: ItemSlot;
  /** Public-relative paths into /catalogue/<brand>/<slug>/img_NN.jpg. */
  images: string[];
  /** Stable id used by Looks to reference this product. */
  slug: string;
};

export const CATALOGUE: CatalogueItem[] = raw as CatalogueItem[];

export function itemBySlug(slug: string): CatalogueItem | undefined {
  return CATALOGUE.find((c) => c.slug === slug);
}

export function itemsBySlot(slot: ItemSlot): CatalogueItem[] {
  return CATALOGUE.filter((c) => c.slot === slot);
}

/** Approx EUR conversion for display only. Quick fixed rates. */
const FX_TO_EUR: Record<string, number> = {
  EUR: 1,
  GBP: 1.18,
  USD: 0.92,
  INR: 0.011,
  AUD: 0.61,
};

export function priceInEur(item: { price: number | null; currency: string }): number {
  if (!item.price) return 0;
  const rate = FX_TO_EUR[item.currency.toUpperCase()] ?? 1;
  return Math.round(item.price * rate);
}

export function formatPrice(item: { price: number | null; currency: string }): string {
  if (!item.price) return '—';
  const eur = priceInEur(item);
  return `€${eur.toLocaleString()}`;
}

/** Human-readable date for the catalogue scrape timestamp. */
export function scrapedDate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Heuristic swatch: pick the dominant non-white pixel from the first image
 *  is overkill — we use the colors[] field with a name → hex map fallback. */
const COLOR_NAME_HEX: Record<string, string> = {
  black: '#0e0e0d',
  white: '#efe6d4',
  blue: '#1c2540',
  navy: '#101a30',
  red: '#c5302c',
  pink: '#ec9db2',
  green: '#3aa24a',
  olive: '#6a7d54',
  yellow: '#e7c341',
  orange: '#d66a2c',
  brown: '#3b2620',
  beige: '#dbd3bd',
  cream: '#efe6d4',
  grey: '#7a7977',
  gray: '#7a7977',
  silver: '#c0c0c0',
  gold: '#c4a55c',
  ecru: '#dbd3bd',
};

export function swatchFor(item: CatalogueItem): string {
  const c = (item.colors[0] ?? '').toLowerCase();
  for (const k of Object.keys(COLOR_NAME_HEX)) if (c.includes(k)) return COLOR_NAME_HEX[k];
  return '#7a7977';
}
