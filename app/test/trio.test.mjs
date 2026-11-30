import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice } = await import('../src/store.js');
const { findPath } = await import('../src/pathfinding.js');
const { personName, crewFor } = await import('../src/crew.js');
const cfg = JSON.parse(fs.readFileSync(new URL('../../office-template/.agent-office.json', import.meta.url), 'utf8'));
const read = (rel) => fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');

test('House and Beane get their own rooms; no "Skill wanted" room is left', () => {
  useOffice.getState().setTeam(cfg.team, { replace: true });
  const L = useOffice.getState().layout;
  const house = L.rooms.find((r) => r.id === 'house');
  const beane = L.rooms.find((r) => r.id === 'beane');
  assert.equal(house?.kind, 'diagnostic');
  assert.equal(beane?.kind, 'moneyball');
  assert.deepEqual(house.cell, [5, 0]);
  assert.deepEqual(beane.cell, [0, 5]);
  assert.equal(L.rooms.filter((r) => r.kind === 'skill').length, 0);
});

test("Doctor Strange sits at a second desk inside John Wick's room and can reach his teammates", () => {
  const L = useOffice.getState().layout;
  const mgr = L.rooms.find((r) => r.id === 'manager');
  assert.ok(!L.rooms.some((r) => r.id === 'strange'), 'no room of his own');
  const d = L.desks.strange;
  assert.ok(d, 'strange desk exists');
  assert.notDeepEqual(d.desk, L.desks.manager.desk, 'not the same desk as John Wick');
  const [sx, sz] = d.seat;
  assert.ok(sx >= mgr.x[0] && sx <= mgr.x[1] && sz >= mgr.z[0] && sz <= mgr.z[1], 'seat is inside the manager room');
  for (const mate of ['manager', 'proje', 'arge']) {
    assert.ok(findPath(L, d.seat, L.desks[mate].seat).length > 0, `reachable: ${mate}`);
  }
});

test('every desk in the office is reachable from the entrance (33 desks)', () => {
  const L = useOffice.getState().layout;
  assert.equal(Object.keys(L.desks).length, 33);
  for (const [id, d] of Object.entries(L.desks)) {
    assert.ok(findPath(L, L.spawn[0], d.seat).length > 0, `reachable: ${id}`);
  }
});

test('without a guest role the manager room keeps a single desk', () => {
  useOffice.getState().setTeam(cfg.team.filter((t) => t.id !== 'strange'), { replace: true });
  const L = useOffice.getState().layout;
  assert.ok(!L.desks.strange && !L.desks.__manager2);
  useOffice.getState().setTeam(cfg.team, { replace: true });
});

test('the three are named by crew.js and wear no costume', () => {
  assert.equal(personName('house'), 'Dr. House');
  assert.equal(personName('strange'), 'Doctor Strange');
  assert.equal(personName('beane'), 'Billy Beane');
  for (const id of ['house', 'strange', 'beane']) {
    const look = crewFor(id);
    assert.ok(!look.hat && !look.cape, `${id}: no costume pieces`);
  }
});

test('the three agent files are read-only and offline, and listed in both CLAUDE.md files', () => {
  for (const id of ['house', 'strange', 'beane']) {
    const md = read(`office-template/.claude/agents/${id}.md`);
    const tools = /^tools:\s*(.+)$/m.exec(md)[1].split(',').map((s) => s.trim());
    assert.deepEqual(tools.sort(), ['Glob', 'Grep', 'Read'], id);
    assert.ok(md.includes('Ofis kuralları'), `${id}: carries the office rules`);
    assert.ok(read('office-template/CLAUDE.md').includes(`\`${id}\``), `${id} in TR CLAUDE.md`);
    assert.ok(read('docs/en/CLAUDE.md').includes(`\`${id}\``), `${id} in EN CLAUDE.md`);
  }
});

test('characters.json lists the trio with a weakness each, and no skill slot is empty', () => {
  const c = JSON.parse(read('characters.json'));
  const group = c.groups.find((g) => g.group.en === 'Insight & Decisions');
  assert.deepEqual(group.characters.map((x) => x.name.en), ['Dr. House', 'Doctor Strange', 'Billy Beane']);
  for (const x of group.characters) assert.ok(x.weakness.en && x.weakness.tr && x.pair);
  assert.equal(c.skill_slots.empty, 0);
});
