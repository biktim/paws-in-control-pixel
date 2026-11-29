// Static layer: floors, garden yin-yang, decor and walls, drawn onto a minimal Surface.
// Pure: no DOM. The renderer draws this once into an offscreen canvas and reuses it until staticKey changes.
import { yinYang } from '../layout.js';
import { paletteFor, floorColors, themed } from './palette.js';
import { drawPortal } from './portal.js';

// decor type → base color (about 70 hand-picked; everything else uses FALLBACK)
const WOOD = '#9a6b3f', DARKWOOD = '#6b4a2e', METAL = '#8b93a1', LEAF = '#4d9e4a', FABRIC = '#b4746b', GLASS = '#9ccfd8', STONE = '#9a958a';
const DECOR = {
  sofa: FABRIC, chesterfield: '#7a3b36', armchairs: FABRIC, divan: '#8a5a44', beanBag: '#e07a5f', therapyCouch: '#c98f7a', lounger: '#d9b26f', bench: WOOD, waitingChairs: '#7a8aa0',
  bookshelf: DARKWOOD, tallShelf: DARKWOOD, lowShelf: WOOD, binderShelf: '#5b6a7d', ledgerShelf: '#5a4a3a', trophyShelf: '#b8892e', pottingShelf: '#a0784a', mailShelf: '#7a8aa0', sideboard: WOOD, magazineRack: '#a0784a',
  filingCabinets: METAL, lockers: '#6f8aa6', safe: '#4a4f5a', toolChest: '#b04a3a', workbench: '#8a6a4a', gadgetBench: '#6a7a8a', chemTable: '#7aa6a0', microscope: '#3a3f4b',
  roundTable: '#a98258', crisisTable: '#5a2a2a', readingTable: WOOD, teaTable: '#b99a6a', snackTable: '#d6b98c', standupTable: '#8a7a6a', studentDesk: '#c9a66b', islandCounter: '#cfc7b8', coffeeBar: '#6b4a2e', smoothieBar: '#e58aa0', receptionCounter: '#a98258',
  serverRack: '#2f3a4a', monitorWall: '#232b3a', miningRig: '#3a4a3a', ups: '#3a3f4b', radar: '#2f6a5a', vending: '#c0443a', miniFridge: '#d8dde3', waterCooler: '#8fc4e0',
  tree: LEAF, flowerBed: '#e58aa0', beetPlanter: '#7a5a3a', wheelbarrow: '#8a6a3a', wateringCan: '#6aa0b8', beeHive: '#e0b43a', alienPlant: '#7a4fa0', zenGarden: '#d8d0b8', lotusPond: '#6aa8c0', aquarium: GLASS,
  piano: '#1f1f26', djBooth: '#3b2f5e', speaker: '#2a2a32', recordPlayer: '#3a2f2a', guitarStand: '#a0602f', micStand: '#444a55', arcade: '#5a3f9a', pingPong: '#2f6a8a', miniGoal: '#f2f2f2', punchingBag: '#b03a3a', trainingDummy: '#a98258', jackBox: '#c04a8a', balloons: '#e0527a',
  globe: '#4a7aa8', telescope: '#6a6f7a', abacus: '#a0784a', scales: '#c9a23a', easel: '#c9b48a', paintBuckets: '#d65a4a', knittingBasket: '#c98a7a', catTree: '#b89a6a', catBowls: '#e58aa0', dogBowl: '#6a8ab0', dogBed: '#a07a5a',
  goldBars: '#d4a72c', coinHolo: '#e0c24a', piggyBank: '#e8a0b0', planetHolo: '#6a7aff', chainHolo: '#8aa0ff', integrityBoard: '#3a5a4a', standBoard: '#d8d4c8', suggestionBox: '#c0443a', skillSign: '#94a3b8',
  displayCase: GLASS, archiveBoxes: '#b99a6a', boxes: '#b99a6a', oilDrum: '#4a5a6a', cableReel: '#8a6a4a', clothesRack: '#8a8f9a', coatRack: '#6b4a2e', vanityMirror: '#cfd8e0', fireplace: '#8a4a3a', candleStand: '#d9c06a',
  fireExtinguisher: '#c0392b', flagStand: '#c0443a', bullStatue: '#8aa07a', gargoyle: '#6a6f7a', abstractSculpture: '#a07ac0', stairsNowhere: STONE, secretCloset: '#4a3a30', loneDoor: '#7a5a3a', portalRing: '#7c3aed', greenPortal: '#1f9d55', giantEye: '#e8e0d0', wobblyBooks: '#8a5a3a', cardHouse: '#e8e0d0', phoneTripod: '#3a3f4b', ringLight: '#f2f2f2', turnstile: '#6a7a8a', lectern: '#8a6a4a',
  rug: '#8a5a3a',
};
const FALLBACK = '#a08c70';
// types that are walls-mounted/overhead or drawn specially elsewhere
const SKIP = new Set(['greenPortal', '__block', 'yinYang', 'hedgeRing', 'castleTop', 'mandalaGate', 'entrance', 'archGate', 'chandelier', 'pendantLights', 'neonSign', 'menuBoard', 'clock', 'tallClock', 'pendulumClock']);

export const decorStyle = (type, theme) => ({ color: themed(DECOR[type] ?? FALLBACK, theme) });

export const staticKey = (L, theme, scale) => `${L.key}|${theme}|${scale}`;

// floor name → how its two colors alternate
const PATTERN = { checker: 'checker', confetti: 'checker', disco: 'checker', neon: 'checker', terrazzo: 'checker', parquet: 'stripe', tatami: 'stripe', deck: 'stripe' };
const floorName = (f) => (typeof f === 'string' ? f.split(':')[0] : '');

function drawFloor(s, room, theme, v) {
  const [a, b] = floorColors(room.floor, theme);
  const px = (x, z) => [v.ox + x * v.scale, v.oy + z * v.scale];
  const pat = PATTERN[floorName(room.floor)];
  if (!pat || a === b) {
    const [x, y] = px(room.x[0], room.z[0]);
    s.rect(x, y, (room.x[1] - room.x[0] + 1) * v.scale, (room.z[1] - room.z[0] + 1) * v.scale, a);
    return;
  }
  for (let z = room.z[0]; z <= room.z[1]; z++) for (let x = room.x[0]; x <= room.x[1]; x++) {
    const alt = pat === 'checker' ? (x + z) % 2 : x % 2;
    const [sx, sy] = px(x, z);
    s.rect(sx, sy, v.scale, v.scale, alt ? b : a);
  }
}

function drawYinYang(s, L, item, theme, v) {
  const p = paletteFor(theme);
  const [cx, cz] = item.at;
  const r = item.r ?? 11;
  for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    if (x < 0 || z < 0 || x >= L.W || z >= L.H) continue;
    if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) > r) continue;
    s.rect(v.ox + x * v.scale, v.oy + z * v.scale, v.scale, v.scale, yinYang(x + 0.5, z + 0.5, r, cx, cz) === 'dark' ? p.yin : p.yang);
  }
}

function drawHedge(s, item, theme, v) {
  const [cx, cz] = item.at;
  const color = themed('#3f7a3a', theme);
  for (let z = Math.floor(cz - item.r - 1); z <= Math.ceil(cz + item.r + 1); z++) for (let x = Math.floor(cx - item.r - 1); x <= Math.ceil(cx + item.r + 1); x++) {
    const d = Math.hypot(x - cx, z - cz);
    if (d >= item.r - 0.5 && d <= item.r + 0.5 && Math.abs(x - cx) > (item.gap ?? 2.6) && Math.abs(z - cz) > (item.gap ?? 2.6)) s.rect(v.ox + x * v.scale, v.oy + z * v.scale, v.scale, v.scale, color);
  }
}

function footprint(item) {
  if (item.cells && item.cells.length) return item.cells.map(([x, z]) => [x, z, 1, 1]);
  if (!item.at) return [];
  const w = item.w ?? 1, d = item.d ?? 1;
  return [[item.at[0] - w / 2, item.at[1] - d / 2, w, d]];
}

export function drawStatic(s, L, theme, v) {
  const p = paletteFor(theme);
  s.rect(v.ox, v.oy, L.W * v.scale, L.H * v.scale, p.bg);
  // floors: corridor first so rooms paint over it
  const rooms = [...L.rooms.filter((r) => r.kind === 'corridor'), ...L.rooms.filter((r) => r.kind !== 'corridor')];
  for (const r of rooms) drawFloor(s, r, theme, v);
  for (const d of L.decor) if (d.type === 'yinYang') drawYinYang(s, L, d, theme, v);
  for (const d of L.decor) if (d.type === 'hedgeRing') drawHedge(s, d, theme, v);
  const draw = (item, color) => {
    for (const [x, z, w, h] of footprint(item)) {
      const x0 = Math.round(v.ox + x * v.scale), y0 = Math.round(v.oy + z * v.scale);
      s.rect(x0, y0, Math.max(1, Math.round(v.ox + (x + w) * v.scale) - x0), Math.max(1, Math.round(v.oy + (z + h) * v.scale) - y0), color);
    }
  };
  for (const d of L.decor) if (d.type === 'rug') draw(d, themed(d.colors?.[0] ?? DECOR.rug, theme));
  for (const d of L.decor) if (d.type !== 'rug' && !SKIP.has(d.type)) draw(d, decorStyle(d.type, theme).color);
  drawPortal(s, L, v, null);
  for (const [x, z] of L.walls) {
    const sx = v.ox + x * v.scale, sy = v.oy + z * v.scale;
    s.rect(sx, sy, v.scale, v.scale, p.wall);
    if (v.scale >= 4) s.rect(sx, sy + v.scale - Math.max(1, Math.floor(v.scale / 4)), v.scale, Math.max(1, Math.floor(v.scale / 4)), p.wallShade);
  }
}
