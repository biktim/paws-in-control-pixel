import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { useOffice } = await import('../src/store.js');
const { KIND_COLOR } = await import('../src/layout.js');
const P = await import('../src/pixel/palette.js');
const HEX = /^#[0-9a-f]{6}$/i;
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };

test('resolveTheme: auto follows prefersDark, explicit modes ignore it', () => {
  assert.equal(P.resolveTheme('auto', true), 'dark');
  assert.equal(P.resolveTheme('auto', false), 'light');
  assert.equal(P.resolveTheme('light', true), 'light');
  assert.equal(P.resolveTheme('dark', false), 'dark');
});

test('every floor produced by buildLayout maps to two hex colors in both themes', () => {
  const floors = new Set(useOffice.getState().layout.rooms.map((r) => r.floor));
  assert.ok(floors.size > 5);
  for (const f of floors) for (const t of ['light', 'dark']) {
    const [a, b] = P.floorColors(f, t);
    assert.match(a, HEX, `${f}/${t}`);
    assert.match(b, HEX, `${f}/${t}`);
  }
});

test("unknown floor 'zzz' falls back without throwing", () => {
  const [a, b] = P.floorColors('zzz', 'light');
  assert.match(a, HEX);
  assert.match(b, HEX);
});

test('every KIND_COLOR key plus whatever resolves to #rrggbb in both themes', () => {
  for (const k of [...Object.keys(KIND_COLOR), 'whatever']) for (const t of ['light', 'dark']) assert.match(P.kindColor(k, t), HEX, `${k}/${t}`);
});

test('bubble text contrast >= 4.5 in both themes', () => {
  for (const t of ['light', 'dark']) {
    const p = P.paletteFor(t);
    assert.ok(P.contrast(p.bubbleText, p.bubbleBg) >= 4.5, t);
  }
});

test('dark bg is darker than light bg', () => {
  assert.ok(lum(P.paletteFor('dark').bg) < lum(P.paletteFor('light').bg));
});

test('paletteFor has every field as a hex color', () => {
  for (const t of ['light', 'dark']) for (const k of ['bg', 'wall', 'wallShade', 'text', 'bubbleBg', 'bubbleText', 'yin', 'yang', 'label']) assert.match(P.paletteFor(t)[k], HEX, `${t}.${k}`);
});
