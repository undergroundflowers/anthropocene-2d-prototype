/**
 * Looks (a.k.a. "fits") — v3.
 *
 * Items are no longer fictional: each Look references real catalogue products
 * by `slug`. The hydrated `Item` carries the original brand/name/price plus
 * the multi-angle product images and the live store URL — so "shop the fit"
 * actually links to the brand site, and the look detail can render a product
 * gallery instead of a recoloured swatch.
 *
 * Helpers `lookTotal`, `looksByStylist`, `looksByArchetype`, `lookById` and
 * `scoreLook` are unchanged in signature so the rest of the app still works.
 */
import {
  CATALOGUE,
  itemBySlug,
  priceInEur,
  swatchFor,
  type CatalogueItem,
  type ItemSlot,
} from './catalogue';

export type { ItemSlot };

export type Item = {
  slot: ItemSlot;
  name: string;
  brand: string;
  /** Display price in EUR (already converted from the source currency). */
  price: number;
  /** Hex used for the swatch chip + Fit DNA palette. */
  swatch: string;
  // v3 additions
  slug?: string;
  url?: string;
  currency?: string;
  scrapedAt?: number;
  images?: string[];
};

export type SwapAlt = {
  forSlot: ItemSlot;
  item: Item;
  delta: number;
};

export type Look = {
  id: string;
  title: string;
  archetypeId: string;
  stylistId: string;
  why: string;
  palette: [string, string, string];
  silhouette: 'column' | 'A-line' | 'oversized' | 'fitted' | 'layered';
  texture: 'matte' | 'glossy' | 'soft' | 'crisp' | 'mixed';
  items: Item[];
  swaps: SwapAlt[];
  saves: number;
};

// ---- catalogue → Item -----------------------------------------------------

function itemFromCatalogue(slug: string, slotOverride?: ItemSlot): Item {
  const c = itemBySlug(slug);
  if (!c) {
    // soft-fail so a typo in a slug doesn't break the entire build
    return {
      slot: slotOverride ?? 'top',
      name: `[missing: ${slug}]`,
      brand: '—',
      price: 0,
      swatch: '#999',
    };
  }
  return {
    slot: (slotOverride ?? c.slot) as ItemSlot,
    name: c.name,
    brand: c.brand,
    price: priceInEur(c),
    swatch: swatchFor(c),
    slug: c.slug,
    url: c.url,
    currency: c.currency,
    scrapedAt: c.scraped_at,
    images: c.images,
  };
}

// ---- look definitions -----------------------------------------------------

type LookDef = Omit<Look, 'items' | 'swaps'> & {
  itemSlugs: { slug: string; slot?: ItemSlot }[];
  swapSlugs?: { forSlot: ItemSlot; slug: string; deltaEur?: number }[];
};

const LOOK_DEFS: LookDef[] = [
  {
    id: 'l-mira-01',
    title: 'After the Show',
    archetypeId: 'artist',
    stylistId: 'mira',
    why: 'Pink poplin against a patchworked jean is the warmest contrast in the room. The boot anchors the look — keep everything else loose.',
    palette: ['#ec9db2', '#dbd3bd', '#3b2620'],
    silhouette: 'oversized',
    texture: 'mixed',
    saves: 2310,
    itemSlugs: [
      { slug: 'aries/ar40166-05-176752', slot: 'top' },
      { slug: 'jaded/jwl5616_w24', slot: 'bottom' },
      { slug: 'eytys/f348001-35', slot: 'shoes' },
      { slug: 'aries/ar10026-04-165664', slot: 'bag' },
      { slug: 'aries/ar90105-05-174298', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'top', slug: 'aries/ar40166-05-173491' },
      { forSlot: 'shoes', slug: 'eytys/f348003-35' },
    ],
  },
  {
    id: 'l-bram-01',
    title: 'Tuesday Off',
    archetypeId: 'drifter',
    stylistId: 'bram',
    why: 'Worn-in everything. White tee, denim shorts, soft loafer. The cap is what makes it not laundry day.',
    palette: ['#dbd3bd', '#7a7977', '#0e0e0d'],
    silhouette: 'fitted',
    texture: 'soft',
    saves: 1980,
    itemSlugs: [
      { slug: 'ksubi/77218', slot: 'top' },
      { slug: 'ksubi/26936', slot: 'bottom' },
      { slug: 'eytys/f464001-35', slot: 'shoes' },
      { slug: 'gcds/c1uwvn431t260_999x-un', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'top', slug: 'ksubi/78020' },
    ],
  },
  {
    id: 'l-noor-01',
    title: 'A Quiet Edit',
    archetypeId: 'curator',
    stylistId: 'noor',
    why: 'Beige poplin, raw black denim, dress shoes. One leather family, no logos. The whole point of curatorial dressing.',
    palette: ['#dbd3bd', '#0e0e0d', '#3b2620'],
    silhouette: 'column',
    texture: 'crisp',
    saves: 3240,
    itemSlugs: [
      { slug: 'aries/ar40120-05-176746', slot: 'top' },
      { slug: 'ksubi/103672', slot: 'bottom' },
      { slug: 'eytys/f157001-35', slot: 'shoes' },
      { slug: 'ksubi/25341', slot: 'bag' },
    ],
    swapSlugs: [
      { forSlot: 'shoes', slug: 'eytys/f464004-35' },
    ],
  },
  {
    id: 'l-iris-01',
    title: 'Concrete Sunday',
    archetypeId: 'architect',
    stylistId: 'iris',
    why: 'A column from neck to ankle. Three near-identical blacks, one severe boot. The body becomes the silhouette.',
    palette: ['#0e0e0d', '#3a3a38', '#7a7977'],
    silhouette: 'column',
    texture: 'matte',
    saves: 1840,
    itemSlugs: [
      { slug: 'ksubi/78020', slot: 'top' },
      { slug: 'ksubi/108318', slot: 'bottom' },
      { slug: 'eytys/f463001-39', slot: 'shoes' },
      { slug: 'aries/ar10046-04-164597', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'bottom', slug: 'ksubi/108330' },
    ],
  },
  {
    id: 'l-mira-02',
    title: 'Gallery Opening',
    archetypeId: 'owner',
    stylistId: 'mira',
    why: 'Pink corset, satin skirt, gold-toed décolleté. The bag should be the most expensive thing in the room and the least visible.',
    palette: ['#ec9db2', '#1c1916', '#bea58c'],
    silhouette: 'A-line',
    texture: 'glossy',
    saves: 2070,
    itemSlugs: [
      { slug: 'jaded/jwt5979_xs', slot: 'top' },
      { slug: 'gcds/c1wbqm322g090_100x-38', slot: 'bottom' },
      { slug: 'gcds/b2cw4802121_99-36', slot: 'shoes' },
      { slug: 'gcds/c1wbqr265m265_999b-un', slot: 'bag' },
      { slug: 'aries/ar90270-04-165683', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'shoes', slug: 'gcds/a1ow4805aa7_99-36' },
    ],
  },
  {
    id: 'l-noor-02',
    title: 'Notes from a Hotel',
    archetypeId: 'writer',
    stylistId: 'noor',
    why: 'Beige on beige is the most underused colour story. Hold it together with one warm leather and a card-holder you never explain.',
    palette: ['#dbd3bd', '#bea58c', '#3b2620'],
    silhouette: 'fitted',
    texture: 'soft',
    saves: 1410,
    itemSlugs: [
      { slug: 'aries/ar40166-05-173491', slot: 'top' },
      { slug: 'diesel_india/a213540cebl02', slot: 'bottom' },
      { slug: 'eytys/f464004-35', slot: 'shoes' },
      { slug: 'aries/ar10086-04-165670', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'accessory', slug: 'aries/ar10016-04-165660' },
    ],
  },
  {
    id: 'l-ren-01',
    title: 'House Lights Up',
    archetypeId: 'salesman',
    stylistId: 'ren',
    why: 'A letterman is a flare. Make sure the texture under it is doing the loud part — leather, gloss, something the room can see.',
    palette: ['#0e0e0d', '#3b2620', '#a07020'],
    silhouette: 'fitted',
    texture: 'glossy',
    saves: 1820,
    itemSlugs: [
      { slug: 'ksubi/83210', slot: 'outerwear' },
      { slug: 'ksubi/42021', slot: 'top' },
      { slug: 'ksubi/108330', slot: 'bottom' },
      { slug: 'eytys/f462001-35', slot: 'shoes' },
    ],
    swapSlugs: [],
  },
  {
    id: 'l-jun-01',
    title: 'Drift Lines',
    archetypeId: 'drifter',
    stylistId: 'jun',
    why: 'Two soft volumes — fleur-de-lis tank over wide jean — held together by one severe boot. The contradiction is the point.',
    palette: ['#0e0e0d', '#7a7977', '#dbd3bd'],
    silhouette: 'oversized',
    texture: 'mixed',
    saves: 760,
    itemSlugs: [
      { slug: 'jaded/jwt5634_xs-s', slot: 'top' },
      { slug: 'ksubi/74671', slot: 'bottom' },
      { slug: 'eytys/f348003-35', slot: 'shoes' },
      { slug: 'gcds/c1uwvn431t260_999x-un', slot: 'accessory' },
    ],
    swapSlugs: [
      { forSlot: 'shoes', slug: 'eytys/f463005-39' },
    ],
  },
  {
    id: 'l-tashi-01',
    title: 'Patchwork Saturday',
    archetypeId: 'artist',
    stylistId: 'tashi',
    why: 'Patchwork on patchwork only works if everything else surrenders. Beat-up shoe. Bag with personality. Don\'t over-explain.',
    palette: ['#c5302c', '#dbd3bd', '#3b2620'],
    silhouette: 'layered',
    texture: 'mixed',
    saves: 1140,
    itemSlugs: [
      { slug: 'aries/ar40120-05-173542', slot: 'top' },
      { slug: 'jaded/jmsh6624_w25', slot: 'bottom' },
      { slug: 'eytys/f348001-35', slot: 'shoes' },
      { slug: 'gcds/c1wbqr265m265_999b-un', slot: 'bag' },
    ],
    swapSlugs: [],
  },
  {
    id: 'l-bram-02',
    title: 'Soft Errands',
    archetypeId: 'writer',
    stylistId: 'bram',
    why: 'When in doubt, oat against oat. The macrame on the tee is the only sentence — keep the rest mute.',
    palette: ['#dbd3bd', '#1c2540', '#0e0e0d'],
    silhouette: 'oversized',
    texture: 'soft',
    saves: 540,
    itemSlugs: [
      { slug: 'jaded/jwt5803_4', slot: 'top' },
      { slug: 'jaded/jmje6605_w25', slot: 'bottom' },
      { slug: 'eytys/f462002-35', slot: 'shoes' },
      { slug: 'gcds/z0ueqq314j120_100a-i', slot: 'accessory' },
    ],
    swapSlugs: [],
  },
  {
    id: 'l-iris-02',
    title: 'Storm Glass',
    archetypeId: 'curator',
    stylistId: 'iris',
    why: 'Black tank, raw selvedge, dress shoes. The whole look should look like weather.',
    palette: ['#0e0e0d', '#3a3a38', '#9aa0a8'],
    silhouette: 'column',
    texture: 'crisp',
    saves: 1320,
    itemSlugs: [
      { slug: 'ksubi/77982', slot: 'top' },
      { slug: 'ksubi/103672', slot: 'bottom' },
      { slug: 'eytys/f157001-35', slot: 'shoes' },
      { slug: 'aries/ar10046-04-164597', slot: 'accessory' },
    ],
    swapSlugs: [],
  },
];

export const LOOKS: Look[] = LOOK_DEFS.map((d) => {
  const items = d.itemSlugs.map((s) => itemFromCatalogue(s.slug, s.slot));
  const swaps: SwapAlt[] = (d.swapSlugs ?? []).map((s) => {
    const replacement = itemFromCatalogue(s.slug, s.forSlot);
    const original = items.find((it) => it.slot === s.forSlot);
    const delta = s.deltaEur ?? (replacement.price - (original?.price ?? 0));
    return { forSlot: s.forSlot, item: replacement, delta };
  });
  return { ...d, items, swaps };
});

export function looksByStylist(stylistId: string): Look[] {
  return LOOKS.filter((l) => l.stylistId === stylistId);
}
export function looksByArchetype(archetypeId: string): Look[] {
  return LOOKS.filter((l) => l.archetypeId === archetypeId);
}
export function lookById(id: string): Look | undefined {
  return LOOKS.find((l) => l.id === id);
}
export function lookTotal(l: Look): number {
  return l.items.reduce((s, it) => s + it.price, 0);
}
export function scoreLook(l: Look, blend: Record<string, number>): number {
  return blend[l.archetypeId] ?? 0;
}

// Re-export catalogue helpers used by other modules.
export { CATALOGUE, type CatalogueItem };
