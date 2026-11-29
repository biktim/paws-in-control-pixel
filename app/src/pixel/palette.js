// Warm pastel 16-bit palette. Pure data + tiny color math, no DOM, no React.
// The dark theme is the light one darkened and desaturated by a fixed factor (no second table).
import { KIND_COLOR } from '../layout.js';

const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = ([r, g, b]) => '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
const isHex = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);

const mixHex = (a, b, t) => { const A = parse(a), B = parse(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
// darken toward a night tone and pull the color toward its own gray
const nightly = (h) => {
  const [r, g, b] = parse(h);
  const gray = 0.3 * r + 0.59 * g + 0.11 * b;
  return mixHex(hex([r + (gray - r) * 0.35, g + (gray - g) * 0.35, b + (gray - b) * 0.35]), '#101522', 0.5);
};

export function resolveTheme(mode, prefersDark) {
  if (mode === 'dark' || mode === 'light') return mode;
  return prefersDark ? 'dark' : 'light';
}

const LIGHT = {
  bg: '#efe6d6', wall: '#8d7b68', wallShade: '#6e5e4e', text: '#2c2418',
  bubbleBg: '#fffaf0', bubbleText: '#2c2418', yin: '#2f3140', yang: '#f6efe0', label: '#3a2f22',
};
const DARK = {
  bg: '#14161f', wall: '#3a3f55', wallShade: '#272a3a', text: '#e8e2d4',
  bubbleBg: '#232636', bubbleText: '#f1ecdf', yin: '#0b0c12', yang: '#cfc8b8', label: '#d9d2c2',
};
export const paletteFor = (theme) => ({ ...(theme === 'dark' ? DARK : LIGHT) });

// floor name → [base, alt]; alt equals base for flat floors
const FLOORS = {
  parquet: ['#c9a06a', '#b98f58'], marble: ['#ece6dc', '#ddd5c8'], dark: ['#3a3d4a', '#343743'],
  'dark-blue': ['#2e3a55', '#28334c'], 'dark-green': ['#2a4637', '#243d30'], neon: ['#3b2f5e', '#4a3a78'],
  checker: ['#f0e6d2', '#c9b79a'], soil: ['#8a6a4a', '#7a5c3f'], terrazzo: ['#e2d6c4', '#d2c4ae'],
  confetti: ['#f3e1ee', '#e7cce0'], tatami: ['#cdd29a', '#bfc589'], concrete: ['#b4b0a8', '#a8a49c'],
  server: ['#4a5566', '#414b5b'], disco: ['#5a3d7a', '#7a4a92'], deck: ['#b98f5e', '#a97f50'],
  stone: ['#a9a395', '#9a9487'], grass: ['#8dbb7a', '#7fae6d'],
};
const NEUTRAL = ['#cfc7b8', '#c2baab'];

export function floorColors(floor, theme) {
  let pair;
  if (typeof floor === 'string' && floor.startsWith('carpet:') && isHex(floor.slice(7))) { const c = floor.slice(7); pair = [c, c]; }
  else pair = FLOORS[floor] ?? NEUTRAL;
  return theme === 'dark' ? [nightly(pair[0]), nightly(pair[1])] : [pair[0], pair[1]];
}

export function kindColor(kind, theme) {
  const c = KIND_COLOR[kind] ?? KIND_COLOR.generic;
  return theme === 'dark' ? mixHex(c, '#101522', 0.18) : c;
}

const chan = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const relLum = (h) => { const [r, g, b] = parse(h); return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b); };
export function contrast(fg, bg) {
  const a = relLum(fg), b = relLum(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Any base color → its theme variant (the dark theme darkens and desaturates it).
export const themed = (hexColor, theme) => (theme === 'dark' ? nightly(hexColor) : hexColor);
