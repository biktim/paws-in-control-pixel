import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice } = await import('../src/store.js');
const P = await import('../src/pixel/portal.js');
const T = await import('../src/pixel/tiles.js');
const { overviewView, roomView } = await import('../src/pixel/camera.js');
useOffice.getState().setTeam(JSON.parse(fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8')).team, { replace: true });
const L = useOffice.getState().layout;
const rec = (fn) => { const r = []; fn({ rect: (x, y, w, h, c) => r.push({ x, y, w, h, c }) }); return r; };

test('closed portal: dark frame and dim green core inside the portal box', () => {
  const v = roomView(L, 'arge', 1280, 900);
  const r = rec((s) => P.drawPortal(s, L, v, null));
  assert.ok(r.length >= 40, `${r.length} rects`);
  assert.ok(r.some((q) => q.c === '#2b3a33'), 'frame');
  assert.ok(r.some((q) => q.c === '#0d3b24'), 'dim core');
  assert.ok(!r.some((q) => q.c === '#39ff7a'), 'no bright swirl while closed');
  const box = P.portalBox(L, v);
  for (const q of r) assert.ok(q.x >= box.x - v.scale && q.x + q.w <= box.x + box.w + v.scale && q.y >= box.y - v.scale && q.y + q.h <= box.y + box.h + v.scale, 'stays near the portal');
});

test('open portal: bright swirl that moves over time', () => {
  const v = roomView(L, 'arge', 1280, 900);
  const a = rec((s) => P.drawPortal(s, L, v, 1000));
  const b = rec((s) => P.drawPortal(s, L, v, 1400));
  assert.ok(a.some((q) => q.c === '#39ff7a') && a.some((q) => q.c === '#b9ffd0'));
  assert.notDeepEqual(a, b, 'the swirl rotates');
  assert.deepEqual(a, rec((s) => P.drawPortal(s, L, v, 1000)), 'deterministic for the same time');
});

test('no portal layout draws nothing; static layer includes the closed portal', () => {
  const none = { ...L, portal: null };
  assert.deepEqual(rec((s) => P.drawPortal(s, none, overviewView(L, 1280, 900), null)), []);
  const v = overviewView(L, 1280, 900);
  const all = rec((s) => T.drawStatic(s, L, 'light', v));
  assert.ok(all.some((q) => q.c === '#2b3a33'), 'frame in the static layer');
  assert.ok(!all.some((q) => q.c === '#1f9d55'), 'the flat green block is gone');
});
