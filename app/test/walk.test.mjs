import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { stepWalkers, WALK_SPEED } = await import('../src/pixel/walk.js');
const { dirFromRot } = await import('../src/pixel/Renderer.js');

const mk = (path, extra = {}) => ({ agents: { a: { id: 'a', path, pathId: 1, after: null, deskId: 'a', ...extra } }, layout: { desks: { a: { seat: [5, 0], face: Math.PI } } } });

test('walker moves along the path, faces the way it walks, and arrives once', () => {
  const state = mk([[1, 0], [2, 0]]);
  const pos = { a: { x: 0, z: 0, rot: Math.PI } };
  const w = new Map();
  const arrived = [];
  const done = (id) => { arrived.push(id); state.agents[id] = { ...state.agents[id], path: [] }; }; // like store.arrived
  stepWalkers(w, state, pos, 100, done);
  assert.ok(pos.a.x > 0 && pos.a.x < 1);
  assert.equal(dirFromRot(pos.a.rot), 'e');
  for (let i = 0; i < 20; i++) stepWalkers(w, state, pos, 100, done);
  assert.deepEqual([pos.a.x, pos.a.z], [2, 0]);
  assert.deepEqual(arrived, ['a']);
});

test('moving south faces south, north faces north', () => {
  const pos = { a: { x: 0, z: 0, rot: 0 } };
  stepWalkers(new Map(), mk([[0, 3]]), pos, 100, () => {});
  assert.equal(dirFromRot(pos.a.rot), 's');
  stepWalkers(new Map(), mk([[0, -3]]), pos, 100, () => {});
  assert.equal(dirFromRot(pos.a.rot), 'n');
});

test('speed is WALK_SPEED cells per second and dt is clamped to 250 ms', () => {
  const pos = { a: { x: 0, z: 0, rot: 0 } };
  stepWalkers(new Map(), mk([[40, 0]]), pos, 10_000, () => {});
  assert.ok(Math.abs(pos.a.x - (WALK_SPEED * 250) / 1000) < 1e-9, pos.a.x);
});

test('a new pathId restarts from the first waypoint', () => {
  const state = mk([[1, 0], [2, 0]]);
  const pos = { a: { x: 0, z: 0, rot: 0 } };
  const w = new Map();
  stepWalkers(w, state, pos, 250, () => {});
  state.agents.a = { ...state.agents.a, path: [[pos.a.x, 5]], pathId: 2 };
  stepWalkers(w, state, pos, 100, () => {});
  assert.ok(pos.a.z > 0, 'now heading toward z=5');
});

test('arriving at the desk seat turns the agent to face the desk', () => {
  const state = mk([[5, 0]], { after: { face: 'desk', state: 'working' } });
  const pos = { a: { x: 4.9, z: 0, rot: 0 } };
  stepWalkers(new Map(), state, pos, 250, () => {});
  assert.equal(pos.a.rot, Math.PI);
});

test('agents without a path or without a position are ignored', () => {
  const state = { agents: { a: { path: [], pathId: 1 }, b: { path: [[1, 1]], pathId: 1 } }, layout: { desks: {} } };
  const pos = { a: { x: 0, z: 0, rot: 0 } };
  stepWalkers(new Map(), state, pos, 100, () => { throw new Error('should not arrive'); });
  assert.deepEqual(pos.a, { x: 0, z: 0, rot: 0 });
});
