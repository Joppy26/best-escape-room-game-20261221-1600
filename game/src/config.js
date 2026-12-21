// The Midnight Conservatory — tuning and layout constants.
// One room, one frame: a moonlit glasshouse, an iron door with three locks,
// a star chart in plain sight, and an inventory of found tools.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 62;
export const INVENTORY_Y = 636;
export const BEST_KEY = 'midnight-conservatory-best-seconds';

export const FLOWERS = [
  { id: 'orchid', name: 'ORCHID', petal: '#e879c6', centre: '#ffe066' },
  { id: 'fern', name: 'FERN', petal: '#37d67a', centre: '#d8ffd0' },
  { id: 'rose', name: 'ROSE', petal: '#ff5d73', centre: '#ffd166' },
  { id: 'lily', name: 'LILY', petal: '#f4f1ff', centre: '#ffb703' },
];

export const DIAL_COLOURS = [
  { id: 'teal', name: 'TEAL', hex: '#19c2b8' },
  { id: 'gold', name: 'GOLD', hex: '#ffc53d' },
  { id: 'violet', name: 'VIOLET', hex: '#9b5de5' },
  { id: 'rose', name: 'ROSE', hex: '#ef476f' },
  { id: 'leaf', name: 'LEAF', hex: '#57cc5e' },
  { id: 'sky', name: 'SKY', hex: '#4cc9f0' },
];

export const DIFFICULTIES = [
  {
    id: 'gentle',
    name: 'Gentle Night',
    blurb: 'Clear objectives, free hints, no time penalty.',
    hintCostSeconds: 0,
    vagueObjectives: false,
  },
  {
    id: 'midnight',
    name: 'Midnight',
    blurb: 'Vaguer objectives. Each hint adds 30 seconds.',
    hintCostSeconds: 30,
    vagueObjectives: true,
  },
];

export const ROOM_VARIANTS = [
  { id: 'conservatory', name: 'The Midnight Conservatory', skyTop: '#101b4d', skyBottom: '#2b4a7a' },
  { id: 'frost', name: 'The Frost Conservatory', skyTop: '#0d2b3e', skyBottom: '#3d6b8a' },
];

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function gradeForEscape(seconds, hintsUsed, difficultyId) {
  const par = difficultyId === 'midnight' ? 420 : 360;
  if (seconds <= par * 0.55 && hintsUsed === 0) return 'S';
  if (seconds <= par * 0.8) return 'A';
  if (seconds <= par * 1.25) return 'B';
  if (seconds <= par * 2) return 'C';
  return 'D';
}
