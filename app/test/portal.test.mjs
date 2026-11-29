import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice } = await import('../src/store.js');
const { findPath } = await import('../src/pathfinding.js');
const team = JSON.parse(fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8')).team;

test("Rick's garage has a green portal with a free mouth cell his desk can reach", () => {
  useOffice.getState().setTeam(team, { replace: true });
  const L = useOffice.getState().layout;
  assert.ok(L.portal, 'layout.portal exists');
  const garage = L.rooms.find((r) => r.id === 'arge');
  assert.equal(L.portal.roomId, 'arge');
  const inside = ([x, z]) => x >= garage.x[0] && x <= garage.x[1] && z >= garage.z[0] && z <= garage.z[1];
  assert.ok(L.portal.ring.every(inside), 'ring is inside Rick\'s room');
  assert.ok(inside(L.portal.mouth) && L.isFree(...L.portal.mouth), 'mouth is free');
  assert.ok(L.decor.some((d) => d.type === 'greenPortal'), 'green portal decor');
  const path = findPath(L, L.desks.arge.seat, L.portal.mouth);
  assert.ok(path.length > 0, 'reachable from Rick\'s desk');
});

test('layouts without Rick have no portal (no crash)', () => {
  useOffice.getState().setTeam(team.filter((r) => r.id !== 'arge'), { replace: true });
  assert.equal(useOffice.getState().layout.portal, null);
  useOffice.getState().setTeam(team, { replace: true });
});
