import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { useOffice } = await import('../src/store.js');
const T = await import('../src/pixel/tiles.js');
const { paletteFor, floorColors } = await import('../src/pixel/palette.js');
const { overviewView } = await import('../src/pixel/camera.js');
const L = useOffice.getState().layout;

const record = (Lx, theme = 'light', w = 1280, h = 900) => {
  const rects = [];
  const view = overviewView(Lx, w, h);
  T.drawStatic({ rect: (x, y, ww, hh, color) => rects.push({ x, y, w: ww, h: hh, color }) }, Lx, theme, view);
  return { rects, view };
};

test('every wall cell is drawn at its screen position in the wall color', () => {
  const { rects, view } = record(L);
  const wall = paletteFor('light').wall;
  const at = new Set(rects.filter((r) => r.color === wall).map((r) => `${r.x},${r.y}`));
  assert.ok(L.walls.length > 100);
  for (const [x, z] of L.walls) assert.ok(at.has(`${view.ox + x * view.scale},${view.oy + z * view.scale}`), `${x},${z}`);
});

test('garden draws both yin and yang colors', () => {
  const { rects } = record(L);
  const p = paletteFor('light');
  assert.ok(rects.some((r) => r.color === p.yin));
  assert.ok(rects.some((r) => r.color === p.yang));
});

test("unknown decor type 'zzz' draws with the fallback color and does not throw", () => {
  const fake = { W: 140, H: 140, key: 'k', rooms: [], walls: [], decor: [{ type: 'zzz', at: [20, 20], cells: [] }] };
  const { rects } = record(fake);
  assert.ok(rects.some((r) => r.color === T.decorStyle('zzz', 'light').color));
  assert.match(T.decorStyle('zzz', 'dark').color, /^#[0-9a-f]{6}$/i);
});

test('known decor types have their own colors', () => {
  const types = new Set(L.decor.map((d) => d.type));
  assert.ok(types.size > 30);
  for (const t of ['sofa', 'bookshelf', 'tree', 'serverRack']) assert.notEqual(T.decorStyle(t, 'light').color, T.decorStyle('zzz', 'light').color, t);
});

test('decor with cells and with w×d footprints both draw', () => {
  const fake = { W: 140, H: 140, key: 'k', rooms: [], walls: [], decor: [
    { type: 'sofa', cells: [[10, 10], [11, 10]] },
    { type: 'rug', at: [30, 30], w: 4, d: 3, colors: ['#112233'], cells: [] },
  ] };
  const { rects, view } = record(fake);
  const sofa = T.decorStyle('sofa', 'light').color;
  assert.equal(rects.filter((r) => r.color === sofa).length, 2);
  const rug = rects.find((r) => r.color === '#112233' || r.w === 4 * view.scale);
  assert.ok(rug);
});

test('staticKey differs when theme, scale or L.key differs', () => {
  const k = T.staticKey(L, 'light', 6);
  assert.notEqual(k, T.staticKey(L, 'dark', 6));
  assert.notEqual(k, T.staticKey(L, 'light', 7));
  assert.notEqual(k, T.staticKey({ ...L, key: L.key + 'x' }, 'light', 6));
  assert.ok(k.includes(L.key));
});

test('the manager room floor is drawn before any wall', () => {
  const { rects } = record(L);
  const mgr = L.rooms.find((r) => r.id === 'manager');
  const color = floorColors(mgr.floor, 'light')[0];
  const wall = paletteFor('light').wall;
  assert.ok(rects.findIndex((r) => r.color === color) >= 0);
  assert.ok(rects.findIndex((r) => r.color === color) < rects.findIndex((r) => r.color === wall));
});
