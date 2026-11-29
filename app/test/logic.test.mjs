import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'src');
const { useOffice, DEFAULT_TEAM, staffed } = await import('../src/store.js');
const { findPath } = await import('../src/pathfinding.js');
const L = useOffice.getState().layout;

test('layout keeps the original 140x140 logical grid', () => {
  assert.equal(L.W, 140);
  assert.equal(L.H, 140);
});

test('store has no sun state', () => {
  const s = useOffice.getState();
  for (const k of ['sky', 'sunInfo', 'timeOffsetH', 'setTimeOffset']) assert.ok(!(k in s), k);
});

test('theme mode still settable', () => {
  useOffice.getState().setThemeMode('dark');
  assert.equal(useOffice.getState().themeMode, 'dark');
});

test('manager walks from spawn to desk', () => {
  const p = findPath(L, L.spawn[0], L.desks.manager.seat);
  assert.ok(p && p.length > 0);
  const last = p[p.length - 1];
  assert.ok(L.isFree(last[0] ?? last.x, last[1] ?? last.z));
});

test('no 3D imports under src', () => {
  const bad = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(jsx?|mjs)$/.test(e.name) && /from ['"](three|@react-three|postprocessing)/.test(fs.readFileSync(p, 'utf8'))) bad.push(p);
    }
  };
  walk(SRC);
  assert.deepEqual(bad, []);
});

test('every staffed team member has an agent', () => {
  const keys = Object.keys(useOffice.getState().agents).sort();
  const want = ['manager', ...staffed(DEFAULT_TEAM).map((r) => r.id)].sort();
  assert.deepEqual(keys, want);
});
