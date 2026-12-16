// Storybook Twins — shared layout, palettes and the difference pool.
// Panel-local coordinates: each twin panel is 496 x 568 storybook units.

export const VIEW_W = 1024;
export const VIEW_H = 640;
export const HUD_H = 56;
export const PANEL_W = 496;
export const PANEL_H = 568;
export const PANEL_Y = 64;
export const PANEL_X = [8, 520];
export const COVER_PANEL_Y = 132;
export const COVER_PANEL_H = 500;

export const OUTLINE = '#5b3a29';
export const INK = '#4a2c1a';
export const CREAM = '#fff7e8';

// Ten whole-object differences. x/y/r are the tap target in panel units;
// the renderer draws variant A on the left panel and variant B on the right
// for the seven ids a level picks, and variant A on both for the rest.
export const DIFFS = [
  { id: 'sunmoon',  x: 402, y: 90,  r: 58 },
  { id: 'rainbow',  x: 128, y: 168, r: 74 },
  { id: 'owleyes',  x: 298, y: 196, r: 56 },
  { id: 'roof',     x: 96,  y: 330, r: 66 },
  { id: 'butterfly',x: 252, y: 322, r: 52 },
  { id: 'fruit',    x: 432, y: 238, r: 62 },
  { id: 'scarf',    x: 140, y: 528, r: 58 },
  { id: 'bow',      x: 414, y: 316, r: 48 },
  { id: 'carrot',   x: 292, y: 508, r: 52 },
  { id: 'signpost', x: 238, y: 512, r: 46 },
];

// Three chapters of the same storybook clearing. Each repaints the light
// and picks a different seven of the ten differences.
export const LEVELS = [
  {
    name: 'Golden Morning',
    seconds: 90,
    diffs: ['sunmoon', 'owleyes', 'roof', 'butterfly', 'scarf', 'bow', 'carrot'],
    sky: ['#ffc98f', '#ffe3b3', '#fff3d6'],
    hillFar: '#b5dd9a',
    hillMid: '#8fce7a',
    hillNear: '#67ad5c',
    glow: 'rgba(255, 190, 90, 0.55)',
  },
  {
    name: 'Berry Dusk',
    seconds: 85,
    diffs: ['rainbow', 'owleyes', 'fruit', 'butterfly', 'scarf', 'signpost', 'carrot'],
    sky: ['#c98bb8', '#f2b8a0', '#ffe3c2'],
    hillFar: '#9ccb8e',
    hillMid: '#74b06e',
    hillNear: '#528a52',
    glow: 'rgba(255, 150, 130, 0.5)',
  },
  {
    name: 'Mint Dawn',
    seconds: 80,
    diffs: ['sunmoon', 'rainbow', 'roof', 'fruit', 'bow', 'signpost', 'owleyes'],
    sky: ['#9fd8c9', '#cdeeda', '#fff6da'],
    hillFar: '#b9e2a4',
    hillMid: '#8ed081',
    hillNear: '#5fae63',
    glow: 'rgba(255, 220, 140, 0.5)',
  },
];

export function diffById(id) {
  return DIFFS.find((d) => d.id === id);
}

// Deterministic speckle so every render of a panel is byte-stable.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
