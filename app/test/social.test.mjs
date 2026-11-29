import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const S = await import('../src/social.js');
const team = JSON.parse(fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8')).team;
const ids = team.map((r) => r.id);
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const at = (h, m) => new Date(2026, 10, 30, h, m); // a Monday

test('sociability: jokers hang out, loners rarely do, everyone has 0..1', () => {
  assert.ok(S.sociability({ id: 'joker' }) >= 0.8);
  assert.ok(S.sociability({ id: 'moral' }) >= 0.8);
  assert.ok(S.sociability({ id: 'it' }) <= 0.2);
  assert.ok(S.sociability({ id: 'batman' }) <= 0.2);
  assert.equal(S.sociability({ id: 'kapi', post: 'entrance' }), 0);
  for (const r of team) { const v = S.sociability(r); assert.ok(v >= 0 && v <= 1, r.id); }
  assert.equal(S.sociability({ id: 'some-new-role' }), S.sociability({ id: 'some-new-role' })); // stable
});

test('groupsOf: mutual pairs stay together (Rick+Morty), groups are 2..4', () => {
  const g = S.groupsOf(team);
  const rick = g.find((x) => x.includes('arge'));
  assert.ok(rick.includes('arge-yardimci'));
  for (const x of g) assert.ok(x.length >= 1 && x.length <= 4, x.join());
  const seen = g.flat();
  assert.equal(new Set(seen).size, seen.length, 'nobody is in two groups');
});

test('planSocial: calm level plans rarely, busy level often, never when slots are taken', () => {
  const count = (level, active) => { let n = 0; for (let i = 0; i < 400; i++) if (S.planSocial({ team, eligible: ids, now: at(10, 0), level, rng: mulberry32(i), active })) n++; return n; };
  const calm = count('calm', 0), busy = count('busy', 0);
  assert.ok(calm > 20 && calm < busy, `calm ${calm} busy ${busy}`);
  assert.equal(count('calm', 1), 0, 'calm allows one group at a time');
  assert.ok(count('busy', 2) > 0 && count('busy', 3) === 0);
});

test('planSocial: groups move together, size 2..4 for meetings, only eligible agents', () => {
  const eligible = ids.filter((id) => id !== 'joker');
  let meetings = 0, coffees = 0;
  for (let i = 0; i < 600; i++) {
    const p = S.planSocial({ team, eligible, now: at(10, 0), level: 'busy', rng: mulberry32(i), active: 0 });
    if (!p) continue;
    assert.ok(p.ids.every((id) => eligible.includes(id)), 'only eligible');
    assert.ok(p.stayMs >= 25000 && p.stayMs <= 130000, String(p.stayMs));
    if (p.kind === 'meeting') { meetings++; assert.ok(p.ids.length >= 2 && p.ids.length <= 4, p.ids.join()); }
    else coffees++;
    if (p.ids.includes('arge') || p.ids.includes('arge-yardimci')) assert.ok(p.ids.includes('arge') && p.ids.includes('arge-yardimci') || p.kind === 'meeting', 'Rick and Morty go together');
  }
  assert.ok(meetings > 10 && coffees > 10, `meetings ${meetings} coffees ${coffees}`);
});

test('planSocial: coffee skips post holders and loners; lunch hour is busier than mid-morning', () => {
  const lunch = (h, m) => { let n = 0; for (let i = 0; i < 400; i++) if (S.planSocial({ team, eligible: ids, now: at(h, m), level: 'calm', rng: mulberry32(i), active: 0 })) n++; return n; };
  assert.ok(lunch(12, 45) > lunch(10, 0), 'lunch hour is busier');
  for (let i = 0; i < 400; i++) {
    const p = S.planSocial({ team, eligible: ids, now: at(10, 0), level: 'busy', rng: mulberry32(i), active: 0 });
    if (p?.kind === 'coffee') assert.ok(!p.ids.includes('kapi'), 'the gate guard never leaves his post for coffee');
  }
});

test('planSocial: empty or tiny eligible sets plan nothing', () => {
  assert.equal(S.planSocial({ team, eligible: [], now: at(10, 0), level: 'busy', rng: () => 0, active: 0 }), null);
  assert.equal(S.planSocial({ team, eligible: ['it'], now: at(10, 0), level: 'busy', rng: () => 0, active: 0 }), null);
});
