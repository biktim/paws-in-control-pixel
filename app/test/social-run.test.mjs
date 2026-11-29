import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { useOffice, positions } = await import('../src/store.js');
const R = await import('../src/social.js');
const team = JSON.parse(fs.readFileSync(new URL('./fixtures/team.json', import.meta.url), 'utf8')).team;
const S = () => useOffice.getState();
const lastOf = (id) => { const p = S().agents[id].path; return p[p.length - 1]; };
const seatOf = (id) => S().layout.desks[S().agents[id].deskId].seat;
const noSleep = async () => {};

function fresh() {
  S().setTeam(team, { replace: true });
  S().setMode('live');
}

test('coffee: the group walks to the lounge together, then returns to its desks', async () => {
  fresh();
  const snap = {};
  await R.runPlan({ kind: 'coffee', ids: ['moral', 'parti'], stayMs: 40000 }, {
    sleep: async (ms) => { if (ms >= 40000) for (const id of ['moral', 'parti']) snap[id] = { task: S().agents[id].task, end: lastOf(id) }; },
  });
  for (const id of ['moral', 'parti']) {
    assert.ok(snap[id].task, `${id} had a break label while away`);
    const spots = S().layout.lounge.spots.map(String);
    assert.ok(spots.includes(String(snap[id].end)), `${id} walked to a lounge spot`);
    assert.equal(S().agents[id].task, '', `${id} is back to no task`);
    assert.deepEqual(lastOf(id), seatOf(id), `${id} heads back to the desk`);
  }
});

test('meeting: 3 people take adjacent meeting seats and talk', async () => {
  fresh();
  const ids = ['proje', 'ik', 'terapist'];
  const snap = {};
  await R.runPlan({ kind: 'meeting', ids, stayMs: 60000 }, {
    sleep: async (ms) => { if (ms >= 60000) for (const id of ids) snap[id] = { end: lastOf(id), after: S().agents[id].after }; },
  });
  const seats = S().layout.meeting.seats.map(String);
  for (const id of ids) {
    assert.ok(seats.includes(String(snap[id].end)), `${id} in a meeting seat`);
    assert.equal(snap[id].after.state, 'talking');
    assert.deepEqual(lastOf(id), seatOf(id));
  }
});

test('a real task arriving during the break is never overridden', async () => {
  fresh();
  await R.runPlan({ kind: 'coffee', ids: ['moral', 'parti'], stayMs: 40000 }, {
    sleep: async (ms) => { if (ms >= 40000) S().patch('moral', { task: 'Deploy', state: 'working' }); },
  });
  assert.equal(S().agents.moral.task, 'Deploy');
  assert.equal(S().agents.moral.state, 'working');
  assert.equal(S().agents.parti.task, '');
});

test('portal trip: Rick and Morty vanish through the portal and come out together', async () => {
  fresh();
  const L = S().layout;
  const snap = {};
  await R.runPortalTrip({ sleep: async (ms) => { if (ms === 30000) { snap.open = !!S().portal; snap.hidden = ['arge', 'arge-yardimci'].map((id) => !!S().agents[id].hidden); } } });
  assert.equal(snap.open, true, 'portal is open while they are away');
  assert.deepEqual(snap.hidden, [true, true], 'both are gone through the portal');
  assert.equal(S().portal, null, 'portal closed again');
  for (const id of ['arge', 'arge-yardimci']) {
    assert.equal(!!S().agents[id].hidden, false, `${id} is back`);
    assert.deepEqual([positions[id].x, positions[id].z], L.portal.mouth, `${id} came out of the portal`);
    assert.deepEqual(lastOf(id), seatOf(id), `${id} walks back to the desk`);
  }
});

test('eligibleIds: only idle, undisturbed agents at their desks', () => {
  fresh();
  S().patch('moral', { state: 'working' });
  S().patch('parti', { task: 'busy' });
  const ids = R.eligibleIds(S());
  assert.ok(!ids.includes('moral') && !ids.includes('parti') && !ids.includes('manager'));
  assert.ok(ids.includes('proje'));
});
