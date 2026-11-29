import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { useOffice, DEFAULT_TEAM, normTeam } = await import('../src/store.js');
const { buildLayout } = await import('../src/layout.js');
const A = await import('../src/pixel/animals.js');

const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const L = buildLayout(normTeam([...DEFAULT_TEAM, { id: 'joker' }]), {});
const cell = (a) => [Math.round(a.x), Math.round(a.z)];
const inside = (r, [x, z]) => x >= r.x[0] && x <= r.x[1] && z >= r.z[0] && z <= r.z[1];

test('5 animals: 3 cats and 2 dogs, all on free cells', () => {
  const an = A.createAnimals(L, mulberry32(1));
  assert.equal(an.length, 5);
  assert.deepEqual(an.filter((a) => a.kind === 'cat').map((a) => a.name).sort(), ['Duman', 'Pamuk', 'Tarçın']);
  assert.deepEqual(an.filter((a) => a.kind === 'dog').map((a) => a.name).sort(), ['Duke', 'Max']);
  for (const a of an) assert.ok(L.isFree(...cell(a)), a.name);
});

test('cats start in the joker room and dogs in the manager room', () => {
  const an = A.createAnimals(L, mulberry32(2));
  const cat = L.rooms.find((r) => r.kind === 'joker'), mgr = L.rooms.find((r) => r.id === 'manager');
  for (const a of an) assert.ok(inside(a.kind === 'cat' ? cat : mgr, cell(a)), a.name);
});

test('after 1000 steps of 100 ms all stay on free cells; cats stay in their room; dogs visit >= 2 rooms', () => {
  const rand = mulberry32(3);
  const an = A.createAnimals(L, rand);
  const cat = L.rooms.find((r) => r.kind === 'joker');
  const seen = new Map(an.map((a) => [a.id, new Set()]));
  for (let i = 0; i < 1000; i++) {
    A.stepAnimals(an, 100, L, rand);
    for (const a of an) {
      assert.ok(L.isFree(...cell(a)), `${a.name} step ${i}`);
      if (a.kind === 'cat') assert.ok(inside(cat, cell(a)), `${a.name} left its room at step ${i}`);
      seen.get(a.id).add(L.roomAt(cell(a))?.id);
    }
  }
  for (const a of an.filter((x) => x.kind === 'dog')) assert.ok(seen.get(a.id).size >= 2, `${a.name} saw ${[...seen.get(a.id)]}`);
});

test('scatterAnimals sends every cat running; they return home afterwards', () => {
  const rand = mulberry32(4);
  const an = A.createAnimals(L, rand);
  A.scatterAnimals(an, L, rand);
  for (const c of an.filter((a) => a.kind === 'cat')) { assert.ok(c.scared > 0); assert.ok(c.path.length > 0); }
  for (let i = 0; i < 400; i++) A.stepAnimals(an, 100, L, rand);
  const cat = L.rooms.find((r) => r.kind === 'joker');
  for (let i = 0; i < 1200; i++) A.stepAnimals(an, 100, L, rand);
  for (const c of an.filter((a) => a.kind === 'cat')) assert.ok(c.scared === 0 && inside(cat, cell(c)), c.name);
});

test('a 10 000 ms step moves an animal at most 3 cells', () => {
  const rand = mulberry32(5);
  const an = A.createAnimals(L, rand);
  for (let i = 0; i < 50; i++) A.stepAnimals(an, 100, L, rand);
  for (const a of an) {
    const [x, z] = [a.x, a.z];
    A.stepAnimals([a], 10_000, L, rand);
    assert.ok(Math.hypot(a.x - x, a.z - z) <= 3, a.name);
  }
});

test('without a joker room the cats still get a home (default layout)', () => {
  const D = useOffice.getState().layout;
  const an = A.createAnimals(D, mulberry32(6));
  assert.equal(an.length, 5);
  for (const a of an) assert.ok(D.isFree(...cell(a)), a.name);
});

test('dogs follow their leader (John Wick) when one is given, cats ignore him', () => {
  const an = A.createAnimals(L, mulberry32(7));
  const leader = { x: L.desks.manager.seat[0], z: L.desks.manager.seat[1] };
  const rand = mulberry32(8);
  const dist = (a) => Math.hypot(a.x - leader.x, a.z - leader.z);
  for (let t = 0; t < 900; t++) A.stepAnimals(an, 100, L, rand, leader); // 90 s
  for (const d of an.filter((a) => a.kind === 'dog')) assert.ok(dist(d) <= 5, `${d.name} is ${dist(d).toFixed(1)} cells away`);
  // the leader walks to the meeting room: the dogs come along
  const seat = L.meeting.seats[0];
  leader.x = seat[0]; leader.z = seat[1];
  for (let t = 0; t < 1200; t++) A.stepAnimals(an, 100, L, rand, leader);
  for (const d of an.filter((a) => a.kind === 'dog')) assert.ok(dist(d) <= 5, `${d.name} follows to the meeting: ${dist(d).toFixed(1)}`);
  assert.ok(an.filter((a) => a.kind === 'cat').every((c) => inside(c.home, cell(c))), 'cats stay home');
});

test('without a leader dogs still roam like before', () => {
  const an = A.createAnimals(L, mulberry32(3));
  const start = an.filter((a) => a.kind === 'dog').map((d) => [d.x, d.z]);
  const rand = mulberry32(4);
  for (let t = 0; t < 300; t++) A.stepAnimals(an, 100, L, rand);
  const moved = an.filter((a) => a.kind === 'dog').some((d, i) => Math.hypot(d.x - start[i][0], d.z - start[i][1]) > 3);
  assert.ok(moved);
});
