import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice } = await import('../src/store.js');
const { findPath } = await import('../src/pathfinding.js');
const { personName } = await import('../src/crew.js');
const cfg = JSON.parse(fs.readFileSync(new URL('../../office-template/.agent-office.json', import.meta.url), 'utf8'));

test('Sherlock Holmes has his own Investigation Room and a reachable desk', () => {
  useOffice.getState().setTeam(cfg.team, { replace: true });
  const L = useOffice.getState().layout;
  const room = L.rooms.find((r) => r.id === 'holmes');
  assert.ok(room, 'holmes room exists');
  assert.equal(room.kind, 'detective');
  assert.ok(L.desks.holmes, 'holmes desk exists');
  const mate = L.desks['junior-it'];
  assert.ok(findPath(L, L.desks.holmes.seat, mate.seat).length > 0, 'reachable from Dinesh');
});

test('Holmes is named by crew.js and has no costume pieces (hat, pipe)', async () => {
  const { crewFor } = await import('../src/crew.js');
  assert.equal(personName('holmes'), 'Sherlock Holmes');
  const look = crewFor('holmes');
  assert.equal(look.outfit, 'coat');
  assert.ok(!look.hat && !look.pipe, 'no recognisable costume');
});

test('Holmes agent file is read-only and offline', () => {
  const md = fs.readFileSync(new URL('../../office-template/.claude/agents/holmes.md', import.meta.url), 'utf8');
  const tools = /^tools:\s*(.+)$/m.exec(md)[1].split(',').map((s) => s.trim());
  assert.deepEqual(tools.sort(), ['Glob', 'Grep', 'Read']);
  assert.ok(!/WebSearch|WebFetch|Bash|Write|Edit/.test(tools.join(',')));
});

test('characters.json lists Holmes; every skill slot is now filled', () => {
  const c = JSON.parse(fs.readFileSync(new URL('../../characters.json', import.meta.url), 'utf8'));
  const all = c.groups.flatMap((g) => g.characters);
  assert.ok(all.some((x) => x.name.en === 'Sherlock Holmes' && x.pair === 'Dinesh'));
  assert.equal(c.skill_slots.empty, 0);
});
