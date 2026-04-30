/**
 * Lightweight client-side profile store.
 * Persists the user's archetype blend, saved looks, and remixes
 * to localStorage and notifies subscribers on change. No React context — keeps
 * the change footprint small and components can opt in via `useProfile`.
 */
import { useEffect, useState } from 'react';
import { ARCHETYPES } from '../data/archetypes';
import type { Item } from '../data/looks';

export type ArchetypeBlend = Record<string, number>; // archetype id -> weight 0..1

/** A user-authored remix of an existing look. Stored client-side only. */
export type Remix = {
  id: string;             // r-<timestamp>
  baseLookId: string;     // the original
  title: string;
  swappedItems: Record<string, Item>; // slot -> replacement item
  archetypeId: string;
  ts: number;
};

/** A pending or completed stylist commission. */
export type Commission = {
  id: string;
  stylistId: string;
  occasion: string;
  budget: number;
  vibe: string;          // free-text
  ts: number;
  status: 'pending' | 'delivered';
};

export type Profile = {
  blend: ArchetypeBlend;
  primary: string; // archetype id
  onboarded: boolean;
  drift: { ts: number; primary: string }[];
  savedLookIds: string[];          // looks the user saved
  remixes: Remix[];                // looks the user remixed
  commissions: Commission[];       // briefs the user sent
};

const KEY = 'anthropocene.profile.v2';

function defaultProfile(): Profile {
  const blend = Object.fromEntries(ARCHETYPES.map((a) => [a.id, 1 / ARCHETYPES.length]));
  return {
    blend,
    primary: ARCHETYPES[0].id,
    onboarded: false,
    drift: [],
    savedLookIds: [],
    remixes: [],
    commissions: [],
  };
}

let current: Profile = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaultProfile(), ...JSON.parse(raw) };
  } catch {}
  return defaultProfile();
})();

const listeners = new Set<(p: Profile) => void>();

export function getProfile(): Profile {
  return current;
}

export function setProfile(next: Profile) {
  current = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l(current));
}

export function setBlend(blend: ArchetypeBlend) {
  // normalise so total = 1
  const total = Object.values(blend).reduce((a, b) => a + b, 0) || 1;
  const norm: ArchetypeBlend = {};
  Object.keys(blend).forEach((k) => (norm[k] = blend[k] / total));
  const primary = Object.entries(norm).sort((a, b) => b[1] - a[1])[0][0];
  const drift =
    primary !== current.primary
      ? [...current.drift, { ts: Date.now(), primary }].slice(-12)
      : current.drift;
  setProfile({ ...current, blend: norm, primary, onboarded: true, drift });
}

export function toggleSavedLook(lookId: string) {
  const has = current.savedLookIds.includes(lookId);
  setProfile({
    ...current,
    savedLookIds: has
      ? current.savedLookIds.filter((id) => id !== lookId)
      : [...current.savedLookIds, lookId],
  });
}

export function isLookSaved(lookId: string): boolean {
  return current.savedLookIds.includes(lookId);
}

export function addRemix(r: Omit<Remix, 'id' | 'ts'>): Remix {
  const remix: Remix = { ...r, id: 'r-' + Date.now(), ts: Date.now() };
  setProfile({ ...current, remixes: [...current.remixes, remix] });
  return remix;
}

export function addCommission(c: Omit<Commission, 'id' | 'ts' | 'status'>): Commission {
  const commission: Commission = {
    ...c,
    id: 'c-' + Date.now(),
    ts: Date.now(),
    status: 'pending',
  };
  setProfile({ ...current, commissions: [...current.commissions, commission] });
  return commission;
}

export function resetProfile() {
  setProfile(defaultProfile());
}

export function useProfile(): Profile {
  const [p, setP] = useState(current);
  useEffect(() => {
    const l = (np: Profile) => setP(np);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return p;
}

/** Convenience: return the top N archetypes by weight. */
export function topArchetypes(p: Profile, n = 3) {
  return Object.entries(p.blend)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id, w]) => ({ id, w, arch: ARCHETYPES.find((a) => a.id === id)! }));
}
