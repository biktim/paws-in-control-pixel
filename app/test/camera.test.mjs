import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { useOffice } = await import('../src/store.js');
const C = await import('../src/pixel/camera.js');
const L = useOffice.getState().layout;

test('fitScale picks the largest integer scale and never NaN', () => {
  const g = { W: 140, H: 140 };
  assert.equal(C.fitScale(1280, 900, g), 6);
  assert.equal(C.fitScale(1920, 1080, g), 7);
  assert.equal(C.fitScale(3840, 2160, g), 15);
  assert.equal(C.fitScale(100, 100, g), 1);
  assert.equal(C.fitScale(0, 0, g), 1);
  assert.equal(C.fitScale(NaN, undefined, g), 1);
});

test('spriteScale grows with the map scale, minimum 1', () => {
  assert.equal(C.spriteScale(1), 1);
  assert.equal(C.spriteScale(6), 1);
  assert.equal(C.spriteScale(15), 2);
  assert.equal(C.spriteScale(40), 4);
});

test('overviewView keeps the whole map inside the view (scale >= 2) and is centered', () => {
  const v = C.overviewView(L, 1280, 900);
  assert.equal(v.scale, 6);
  assert.ok(v.ox >= 0 && v.oy >= 0);
  assert.ok(v.ox + L.W * v.scale <= 1280 && v.oy + L.H * v.scale <= 900);
  assert.equal(v.ox, Math.floor((1280 - L.W * v.scale) / 2));
  for (const k of ['scale', 'ox', 'oy']) assert.ok(Number.isInteger(v[k]));
});

test('roomView zooms in, fits the room, and unknown id falls back to overview', () => {
  const o = C.overviewView(L, 1280, 900);
  for (const r of L.rooms.filter((r) => r.kind !== 'corridor')) {
    const v = C.roomView(L, r.id, 1280, 900);
    assert.ok(v.scale >= o.scale, r.id);
    const [x0, y0] = C.cellToScreen(v, r.x[0], r.z[0]);
    const [x1, y1] = C.cellToScreen(v, r.x[1] + 1, r.z[1] + 1);
    assert.ok(x0 >= 0 && y0 >= 0 && x1 <= 1280 && y1 <= 900, r.id);
  }
  assert.deepEqual(C.roomView(L, 'nope', 1280, 900), o);
});

test('screenToCell inverts cellToScreen', () => {
  const v = C.overviewView(L, 1280, 900);
  const [px, py] = C.cellToScreen(v, 37, 12);
  const [x, z] = C.screenToCell(v, px, py);
  assert.ok(Math.abs(x - 37) < 1e-6 && Math.abs(z - 12) < 1e-6);
});

test('roomIdAt matches layout.roomAt at room centers and is null in the corridor / outside', () => {
  const v = C.overviewView(L, 1280, 900);
  for (const r of L.rooms.filter((r) => r.kind !== 'corridor')) {
    const c = [Math.floor((r.x[0] + r.x[1]) / 2), Math.floor((r.z[0] + r.z[1]) / 2)];
    const [px, py] = C.cellToScreen(v, c[0] + 0.5, c[1] + 0.5);
    assert.equal(C.roomIdAt(L, v, px, py), L.roomAt(c)?.id ?? null, r.id);
  }
  const [cx, cy] = C.cellToScreen(v, 1.5, 1.5);
  assert.equal(C.roomIdAt(L, v, cx, cy), null);
  assert.equal(C.roomIdAt(L, v, -50, -50), null);
});

test('roomView finds the archive room by kind (Archive button)', async () => {
  const { buildLayout } = await import('../src/layout.js');
  const { normTeam, DEFAULT_TEAM } = await import('../src/store.js');
  const L = buildLayout(normTeam([...DEFAULT_TEAM, { id: 'arsivci' }]), {});
  const arch = L.rooms.find((r) => r.kind === 'archive');
  assert.ok(arch);
  assert.deepEqual(C.roomView(L, 'archive', 1280, 900), C.roomView(L, arch.id, 1280, 900));
  assert.notDeepEqual(C.roomView(L, 'archive', 1280, 900), C.overviewView(L, 1280, 900));
});
