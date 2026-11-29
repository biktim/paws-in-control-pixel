// Office pets: three cats live in the Cat Corner (joker room), two dogs roam the whole office.
// Pure simulation (no DOM); randomness and time are injected so tests are deterministic.
import { findPath } from '../pathfinding.js';

const SPEED = 3, SCARED_SPEED = 6, MAX_DT = 250, SCARE_MS = 4000;
const CATS = [['duman', 'Duman', '#8d8d94'], ['tarcin', 'Tarçın', '#c58b4e'], ['pamuk', 'Pamuk', '#f2efe8']];
const DOGS = [['max', 'Max', '#c9974f'], ['duke', 'Duke', '#4a4038']];

const pick = (arr, rand) => arr[Math.floor(rand() * arr.length) % arr.length];
const cellOf = (a) => [Math.round(a.x), Math.round(a.z)];
const inBox = (r, [x, z]) => x >= r.x[0] && x <= r.x[1] && z >= r.z[0] && z <= r.z[1];

const cache = new WeakMap();
function freeCells(L, room) {
  let m = cache.get(L);
  if (!m) cache.set(L, (m = new Map()));
  if (!m.has(room.id)) {
    const out = [];
    for (let z = room.z[0]; z <= room.z[1]; z++) for (let x = room.x[0]; x <= room.x[1]; x++) if (L.isFree(x, z)) out.push([x, z]);
    m.set(room.id, out);
  }
  return m.get(room.id);
}
const walkable = (L) => L.rooms.filter((r) => r.kind !== 'corridor' && r.kind !== 'skill' && freeCells(L, r).length > 0);

// Cat Corner = the joker room; layouts without one fall back to the lobby, then to any walkable room.
function homeRoom(L, kind) {
  const rooms = walkable(L);
  const want = kind === 'cat' ? ['joker'] : ['manager'];
  return rooms.find((r) => want.includes(r.kind) || want.includes(r.id)) ?? (kind === 'cat' ? rooms.find((r) => r.id === 'lobby') : null) ?? rooms[0];
}

export function createAnimals(L, rand = Math.random) {
  const mk = ([id, name, coat], kind) => {
    const home = homeRoom(L, kind);
    const [x, z] = pick(freeCells(L, home), rand);
    return { id, kind, name, coat, x, z, dir: 's', path: [], pause: rand() * 2000, scared: 0, home: kind === 'cat' ? home : null };
  };
  return [...CATS.map((c) => mk(c, 'cat')), ...DOGS.map((d) => mk(d, 'dog'))];
}

// Köpekler lideri (John Wick) 1-3 hücre çevresinde takip eder.
function followTarget(a, L, leader, rand) {
  const lx = Math.round(leader.x), lz = Math.round(leader.z);
  const cells = [];
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
    const d = Math.max(Math.abs(dx), Math.abs(dz));
    if (d >= 1 && d <= 3 && L.isFree(lx + dx, lz + dz)) cells.push([lx + dx, lz + dz]);
  }
  for (let tries = 0; tries < 6 && cells.length; tries++) {
    const path = findPath(L, cellOf(a), pick(cells, rand));
    if (path.length) { a.path = path; return true; }
  }
  return false;
}

function chooseTarget(a, L, rand, leader) {
  if (a.kind === 'dog' && leader && followTarget(a, L, leader, rand)) return;
  for (let tries = 0; tries < 8; tries++) {
    let target;
    if (a.kind === 'cat') {
      const here = cellOf(a);
      target = pick(freeCells(L, a.home), rand);
      if (inBox(a.home, here) === false) { a.path = findPath(L, here, target); return; } // coming home: any route is fine
    } else target = pick(freeCells(L, pick(walkable(L), rand)), rand);
    const path = findPath(L, cellOf(a), target);
    if (a.kind === 'cat' && path.some((c) => !inBox(a.home, c))) continue; // stay in the room
    if (path.length) { a.path = path; return; }
  }
}

export function stepAnimals(animals, dtMs, L, rand = Math.random, leader = null) {
  const dt = Math.min(Math.max(dtMs, 0), MAX_DT);
  for (const a of animals) {
    a.scared = Math.max(0, a.scared - dt);
    if (!a.path.length) {
      a.pause -= dt;
      const far = a.kind === 'dog' && leader && Math.hypot(a.x - leader.x, a.z - leader.z) > 4;
      if (a.pause <= 0 || far) { chooseTarget(a, L, rand, leader); a.pause = a.kind === 'dog' && leader ? 600 + rand() * 1500 : 800 + rand() * 2500; }
      continue;
    }
    let left = ((a.scared > 0 ? SCARED_SPEED : SPEED) * dt) / 1000;
    while (left > 1e-9 && a.path.length) {
      const [tx, tz] = a.path[0];
      const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      if (d > 1e-9) a.dir = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : (dz > 0 ? 's' : 'n');
      if (d <= left) { a.x = tx; a.z = tz; a.path.shift(); left -= d; }
      else { a.x += (dx / d) * left; a.z += (dz / d) * left; left = 0; }
    }
  }
}

export function scatterAnimals(animals, L, rand = Math.random) {
  const rooms = walkable(L);
  for (const a of animals) {
    if (a.kind !== 'cat') continue;
    const from = cellOf(a);
    let best = null, bd = -1;
    for (let i = 0; i < 24; i++) {
      const c = pick(freeCells(L, pick(rooms, rand)), rand);
      const d = Math.hypot(c[0] - from[0], c[1] - from[1]);
      if (d > bd) { best = c; bd = d; }
    }
    const path = best ? findPath(L, from, best) : [];
    if (path.length) { a.path = path; a.scared = SCARE_MS; a.pause = 0; }
  }
}
