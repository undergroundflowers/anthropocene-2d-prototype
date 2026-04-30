export type Archetype = {
  id: string;
  name: string;
  colorKey: string;
  color: string;
};

/**
 * 7-archetype roster matching the design file.
 * `color` is the hex applied to the 3D mannequin's material.
 * The "white" writer is nudged off-pure-white so the glossy
 * material still reads against the paper background.
 */
export const ARCHETYPES: Archetype[] = [
  { id: 'writer',    name: 'The Writer',        colorKey: 'white',  color: '#e8e4dc' },
  { id: 'artist',    name: 'The Artist',        colorKey: 'red',    color: '#c5302c' },
  { id: 'drifter',   name: 'The Drifter',       colorKey: 'green',  color: '#3aa24a' },
  { id: 'salesman',  name: 'The Salesman',      colorKey: 'yellow', color: '#e7c341' },
  { id: 'curator',   name: 'The Curator',       colorKey: 'blue',   color: '#2a5aa8' },
  { id: 'owner',     name: 'The Gallery Owner', colorKey: 'pink',   color: '#ec9db2' },
  { id: 'architect', name: 'The Architect',     colorKey: 'orange', color: '#d66a2c' },
];

// Hero mannequin on the landing (a warm gold/cream)
export const HERO_COLOR = '#d7b06b';

// Fit page mannequin — the curator (blue) from the design
export const FIT_COLOR = '#2a5aa8';
