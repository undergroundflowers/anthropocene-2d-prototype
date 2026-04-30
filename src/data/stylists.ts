/**
 * Stylists are the curators in v2 — every Look has exactly one stylist.
 * `tier` separates featured / house / community / ai personas.
 * `affinity` is an archetype-id -> 0..1 weight describing what they style best.
 */
import { ARCHETYPES } from './archetypes';

export type StylistTier = 'featured' | 'house' | 'community' | 'ai';

export type Stylist = {
  id: string;
  name: string;
  handle: string;
  tier: StylistTier;
  bio: string;
  pronoun: string;
  city: string;
  affinity: Record<string, number>;
  followers: number;
  successRate: number; // 0..1, "fit success" = purchased / saved
};

const ids = ARCHETYPES.map((a) => a.id);
const aff = (entries: [string, number][]): Record<string, number> => {
  const o: Record<string, number> = {};
  ids.forEach((id) => (o[id] = 0));
  entries.forEach(([id, w]) => (o[id] = w));
  return o;
};

export const STYLISTS: Stylist[] = [
  {
    id: 'iris',
    name: 'Iris Halden',
    handle: '@iris.styles.cold',
    tier: 'ai',
    bio: 'Cold, architectural, monochrome. Treats clothes like load-bearing walls.',
    pronoun: 'she/her',
    city: 'persona',
    affinity: aff([['architect', 0.7], ['curator', 0.3]]),
    followers: 18420,
    successRate: 0.71,
  },
  {
    id: 'bram',
    name: 'Bram Soto',
    handle: '@bram.unbothered',
    tier: 'ai',
    bio: 'Soft. Unbothered. Worn-in. The friend who looks great in a t-shirt.',
    pronoun: 'he/him',
    city: 'persona',
    affinity: aff([['drifter', 0.6], ['writer', 0.4]]),
    followers: 11200,
    successRate: 0.64,
  },
  {
    id: 'mira',
    name: 'Mira Yates',
    handle: '@mirayates',
    tier: 'featured',
    bio: 'Stylist for two indie pop acts and one a24 lead. Obsessed with proportion.',
    pronoun: 'she/her',
    city: 'london',
    affinity: aff([['artist', 0.5], ['curator', 0.3], ['owner', 0.2]]),
    followers: 84300,
    successRate: 0.78,
  },
  {
    id: 'jun',
    name: 'Jun Park',
    handle: '@jun_park',
    tier: 'house',
    bio: 'Anthropocene house stylist. Composes around silhouette, then colour.',
    pronoun: 'they/them',
    city: 'seoul',
    affinity: aff([['architect', 0.4], ['drifter', 0.3], ['curator', 0.3]]),
    followers: 6230,
    successRate: 0.69,
  },
  {
    id: 'noor',
    name: 'Noor el-Rashid',
    handle: '@noor.curates',
    tier: 'house',
    bio: 'Slow capsule wardrobes for people who already own enough. Editor of nothing.',
    pronoun: 'she/her',
    city: 'paris',
    affinity: aff([['curator', 0.6], ['writer', 0.4]]),
    followers: 9810,
    successRate: 0.74,
  },
  {
    id: 'tashi',
    name: 'Tashi Lemma',
    handle: '@tashi.lemma',
    tier: 'community',
    bio: 'Stylist by night, archivist by day. Loves a saturated red and a beat-up shoe.',
    pronoun: 'he/him',
    city: 'addis',
    affinity: aff([['artist', 0.5], ['drifter', 0.5]]),
    followers: 2140,
    successRate: 0.58,
  },
  {
    id: 'ren',
    name: 'Ren Ito',
    handle: '@ren.show.show',
    tier: 'community',
    bio: 'Loud, decorative, performative. Dresses for the room before the body.',
    pronoun: 'they/them',
    city: 'osaka',
    affinity: aff([['salesman', 0.5], ['owner', 0.4], ['artist', 0.1]]),
    followers: 4670,
    successRate: 0.61,
  },
];

export function stylistById(id: string): Stylist | undefined {
  return STYLISTS.find((s) => s.id === id);
}
