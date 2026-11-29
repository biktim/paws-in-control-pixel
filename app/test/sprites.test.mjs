import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { crewFor } = await import('../src/crew.js');
const S = await import('../src/pixel/sprites.js');

const DIRS = ['n', 'e', 's', 'w'];
const rgba = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const has = (px, hex) => {
  const [r, g, b] = rgba(hex);
  for (let i = 0; i < px.data.length; i += 4) if (px.data[i + 3] && px.data[i] === r && px.data[i + 1] === g && px.data[i + 2] === b) return true;
  return false;
};
const opaqueIn = (px, y0, y1) => {
  let n = 0;
  for (let y = y0; y <= y1; y++) for (let x = 0; x < px.w; x++) if (px.data[(y * px.w + x) * 4 + 3]) n++;
  return n;
};
const same = (a, b) => a.data.length === b.data.length && a.data.every((v, i) => v === b.data[i]);

test('constants match the design', () => {
  assert.deepEqual([S.SPRITE_W, S.SPRITE_H, S.ANIMAL_W, S.ANIMAL_H], [16, 24, 16, 12]);
});

test("person sprite is 16x24 and contains the look's skin and top colors", () => {
  const look = crewFor('proje');
  const px = S.spritePixels(look, 's', 0);
  assert.equal(px.w, 16);
  assert.equal(px.h, 24);
  assert.equal(px.data.length, 16 * 24 * 4);
  assert.ok(has(px, look.skin), 'skin');
  assert.ok(has(px, look.top), 'top');
});

test('direction and walk frame change pixels', () => {
  const look = crewFor('proje');
  assert.ok(!same(S.spritePixels(look, 's', 0), S.spritePixels(look, 'n', 0)));
  assert.ok(!same(S.spritePixels(look, 's', 0), S.spritePixels(look, 'e', 0)));
  assert.ok(!same(S.spritePixels(look, 's', 0), S.spritePixels(look, 's', 1)));
  assert.ok(!same(S.spritePixels(look, 's', 1), S.spritePixels(look, 's', 2)));
});

test('deterministic', () => {
  const look = crewFor('avukat');
  for (const d of DIRS) assert.ok(same(S.spritePixels(look, d, 1), S.spritePixels(look, d, 1)));
});

test('name does not affect pixels (generic look fields only)', () => {
  const look = crewFor('proje');
  assert.ok(same(S.spritePixels({ ...look, name: 'Alice' }, 's', 0), S.spritePixels({ ...look, name: 'Zed' }, 's', 0)));
});

test('hashed pool people, unknown outfit and empty look all draw a torso', () => {
  for (const look of [crewFor('backend-api'), { ...crewFor('proje'), outfit: 'xyz' }, {}]) {
    for (const d of DIRS) for (const f of [0, 1, 2]) {
      const px = S.spritePixels(look, d, f);
      assert.ok(opaqueIn(px, 10, 17) >= 1, `${d}/${f}`);
    }
  }
});

test('every known outfit draws without throwing', () => {
  for (const o of ['suit', 'blazer', 'vest', 'cardigan', 'dress', 'smock', 'jacket', 'polo', 'coat', 'shirtTie', 'tee', 'apron', 'turtleneck', 'hoodie', 'robe', 'labcoat', 'coach', 'hawaiian', 'patchwork', 'tweed']) {
    assert.ok(opaqueIn(S.spritePixels({ ...crewFor('proje'), outfit: o }, 's', 0), 10, 17) > 10, o);
  }
});

test('west is the mirror of east', () => {
  const look = crewFor('proje');
  const e = S.spritePixels(look, 'e', 0), w = S.spritePixels(look, 'w', 0);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) {
    for (let c = 0; c < 4; c++) assert.equal(w.data[(y * 16 + x) * 4 + c], e.data[(y * 16 + (15 - x)) * 4 + c]);
  }
});

test('animals have the stated size and at least one opaque pixel', () => {
  for (const kind of ['cat', 'dog']) for (const d of DIRS) for (const f of [0, 1]) {
    const px = S.animalPixels(kind, '#c58b4e', d, f);
    assert.equal(px.w, 16);
    assert.equal(px.h, 12);
    assert.ok(opaqueIn(px, 0, 11) >= 1, `${kind}/${d}/${f}`);
  }
});

test('frameFor: still is 0, walking cycles through 1 and 2', () => {
  assert.equal(S.frameFor(false, 123), 0);
  const seen = new Set();
  for (let t = 0; t <= 1000; t += 50) seen.add(S.frameFor(true, t));
  for (const v of seen) assert.ok([0, 1, 2].includes(v));
  assert.ok(seen.has(1) && seen.has(2));
});
