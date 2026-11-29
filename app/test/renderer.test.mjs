import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice, positions } = await import('../src/store.js');
const R = await import('../src/pixel/Renderer.js');
const { overviewView, cellToScreen } = await import('../src/pixel/camera.js');

test('dirFromRot: forward is (sin rot, cos rot); PI heads north', () => {
  assert.equal(R.dirFromRot(Math.PI), 'n');
  assert.equal(R.dirFromRot(0), 's');
  assert.equal(R.dirFromRot(Math.PI / 2), 'e');
  assert.equal(R.dirFromRot(-Math.PI / 2), 'w');
  assert.equal(R.dirFromRot(NaN), 's');
});

test('isBusy: alarms, walking agents and live bubbles', () => {
  const idle = { alarms: [], agents: { a: { path: [], bubbleUntil: 0 }, b: { path: [], bubbleUntil: 0 } } };
  assert.equal(R.isBusy(idle, 1000), false);
  assert.equal(R.isBusy({ ...idle, alarms: [{ id: 1 }] }, 1000), true);
  assert.equal(R.isBusy({ ...idle, agents: { a: { path: [[1, 1]], bubbleUntil: 0 } } }, 1000), true);
  assert.equal(R.isBusy({ ...idle, agents: { a: { path: [], bubbleUntil: 2000 } } }, 1000), true);
  assert.equal(R.isBusy({ ...idle, agents: { a: { path: [], bubbleUntil: 500 } } }, 1000), false);
});

// ---- smoke test with a recording fake 2D context ------------------------
function fakeCanvas() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (s) => ({ width: String(s).length * 4 }) : (...a) => { calls.push([k, ...a]); }),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const cv = { width: 0, height: 0, getContext: () => ctx, style: {} };
  return { cv, ctx, calls };
}

test('renderer draws a frame, resizes, zooms and answers hit tests (fake canvas)', () => {
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.document = { createElement: () => fakeCanvas().cv };
  const { cv, ctx, calls } = fakeCanvas();
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'light', getLang: () => 'en' });
  rr.resize(1280, 900, 1);
  assert.equal(cv.width, 1280);
  assert.equal(cv.height, 900);
  useOffice.getState().say('manager', 'Hello from the manager desk!', 5000);
  rr.draw(100);
  assert.ok(calls.some((c) => c[0] === 'drawImage'), 'static layer blitted');
  assert.equal(ctx.imageSmoothingEnabled, false);
  rr.zoomTo(useOffice.getState().layout.rooms.find((r) => r.id === 'manager').id);
  rr.draw(100);
  rr.zoomTo(null);
  rr.resize(1280, 900, 2);
  assert.equal(cv.width, 2560);
  rr.draw(100);
  // a click on the manager's sprite hits the manager (css px → device px via dpr)
  const L = useOffice.getState().layout;
  const p = positions.manager;
  const v = overviewView(L, 2560, 1800);
  const [sx, sy] = cellToScreen(v, p.x + 0.5, p.z + 0.5);
  assert.deepEqual(rr.hit(sx / 2, sy / 2), { agentId: 'manager' });
  assert.deepEqual(rr.hit(-10, -10), {});
  rr.destroy();
});

test('renderer survives an empty or tiny canvas', () => {
  globalThis.document = { createElement: () => fakeCanvas().cv };
  const { cv } = fakeCanvas();
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'dark', getLang: () => 'zh' });
  rr.draw(16);
  rr.resize(0, 0, 1);
  rr.draw(16);
  rr.resize(50, 50, 1);
  rr.draw(16);
  rr.destroy();
});

test('renderer rebuilds the static layer when the layout object changes but its key does not', () => {
  const made = [];
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.document = { createElement: () => { const f = fakeCanvas(); made.push(f); return f.cv; } };
  const { cv } = fakeCanvas();
  let state = useOffice.getState();
  const rr = R.createRenderer(cv, { getState: () => state, positions, getTheme: () => 'light', getLang: () => 'en' });
  rr.resize(1280, 900, 1);
  rr.draw(100);
  const total = () => made.reduce((n, f) => n + f.calls.length, 0);
  rr.draw(100);
  const before = total();
  state = { ...state, layout: { ...state.layout, rooms: state.layout.rooms.map((r) => ({ ...r, floor: 'stone' })) } };
  rr.draw(100);
  const staticCalls = made.find((f) => f.calls.some((c) => c[0] === 'fillRect'));
  assert.ok(total() - before > 200, 'static layer was repainted for the new layout object');
  assert.ok(staticCalls);
  rr.destroy();
});

test('hidden agents (through the portal) are not drawn or clickable; open portal adds a swirl and keeps the loop busy', () => {
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.document = { createElement: () => fakeCanvas().cv };
  const { cv, calls } = fakeCanvas();
  const st = useOffice.getState();
  st.setTeam(JSON.parse(fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8')).team, { replace: true });
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'light', getLang: () => 'en' });
  rr.resize(1280, 900, 1);
  rr.draw(100);
  const L = useOffice.getState().layout;
  const p = positions.manager;
  const v = overviewView(L, 1280, 900);
  const [sx, sy] = cellToScreen(v, p.x + 0.5, p.z + 0.5);
  assert.deepEqual(rr.hit(sx, sy), { agentId: 'manager' });
  st.patch('manager', { hidden: true });
  rr.draw(100);
  assert.equal(rr.hit(sx, sy).agentId, undefined, 'hidden manager cannot be clicked');
  st.patch('manager', { hidden: false });

  const before = (rr.draw(100), calls.length), a1 = calls.length;
  calls.length = 0; rr.draw(100); const plain = calls.length;
  st.setPortal({ until: Date.now() + 60000 });
  calls.length = 0; rr.draw(100); const withPortal = calls.length;
  assert.ok(withPortal > plain, `portal swirl draws extra shapes (${withPortal} vs ${plain})`);
  assert.equal(R.isBusy(useOffice.getState(), Date.now()), true, 'open portal keeps the loop at the busy rate');
  st.setPortal(null);
  assert.ok(before >= 0 && a1 >= 0);
  rr.destroy();
});

test('resize repaints in the same task so the cleared bitmap never flashes', () => {
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.document = { createElement: () => fakeCanvas().cv };
  const { cv, calls } = fakeCanvas();
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'light', getLang: () => 'en' });
  rr.resize(800, 600, 1);
  assert.ok(calls.some((c) => c[0] === 'drawImage'), 'resize painted without waiting for the loop');
  rr.destroy();
});

test('changing a look repaints the sprite (cache key includes the look)', () => {
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  const made = [];
  globalThis.document = { createElement: () => { const f = fakeCanvas(); made.push(f); return f.cv; } };
  const { cv } = fakeCanvas();
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'light', getLang: () => 'en' });
  const realNow = Date.now; Date.now = () => 1_000_000; // freeze time: same frame, same animal poses
  try {
  rr.resize(1280, 900, 1);
  rr.draw(0);
  rr.draw(0);
  const before = made.length;
  rr.draw(0);
  assert.equal(made.length, before, 'same look reuses the cached sprite');
  const st = useOffice.getState();
  const ag = st.agents.manager;
  const orig = ag.look;
  ag.look = { ...(orig ?? {}), top: '#123456', shirt: '#abcdef' };
  rr.draw(0);
  assert.ok(made.length > before, 'a new look builds a new sprite');
  ag.look = orig;
  } finally { Date.now = realNow; }
  rr.destroy();
});

test('agents outside the zoomed view get no bubble or hit box', () => {
  globalThis.ImageData = class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  globalThis.document = { createElement: () => fakeCanvas().cv };
  const { cv, calls } = fakeCanvas();
  const rr = R.createRenderer(cv, { getState: () => useOffice.getState(), positions, getTheme: () => 'light', getLang: () => 'en' });
  rr.resize(1280, 900, 1);
  const L = useOffice.getState().layout;
  const far = L.rooms.find((r) => r.id !== 'manager');
  useOffice.getState().say('manager', 'Hidden speech bubble', 5000);
  rr.zoomTo(far.id);
  calls.length = 0;
  rr.draw(0);
  assert.ok(!calls.some((c) => c[0] === 'fillText' && /Hidden speech/.test(c[1])), 'no bubble for an agent that is out of view');
  rr.destroy();
});
