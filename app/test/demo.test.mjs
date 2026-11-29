import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice } = await import('../src/store.js');
const { loadDemoTeam } = await import('../src/demo.js');
const body = fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8');

test('loadDemoTeam fills the office with the whole cast from a static team file', async () => {
  const ok = await loadDemoTeam(async (url) => { assert.equal(url, './demo-team.json'); return { ok: true, json: async () => JSON.parse(body) }; });
  assert.equal(ok, true);
  assert.ok(useOffice.getState().team.length >= 28, `team has ${useOffice.getState().team.length}`);
  assert.ok(Object.keys(useOffice.getState().agents).length >= 29);
});

test('loadDemoTeam is silent when there is no demo file', async () => {
  assert.equal(await loadDemoTeam(async () => ({ ok: false, status: 404 })), false);
  assert.equal(await loadDemoTeam(async () => { throw new Error('offline'); }), false);
});
