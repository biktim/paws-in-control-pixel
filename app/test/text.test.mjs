import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { labelFont, wrapBubble } = await import('../src/pixel/text.js');
const LANGS = ['tr', 'en', 'fr', 'es', 'de', 'zh', 'ru', 'pt'];
const GENERIC = /(sans-serif|monospace|serif)\s*$/;
const cols = (s) => Array.from(s).reduce((n, c) => n + (/[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹯＀-｠￠-￦]/.test(c) ? 2 : 1), 0);

test('labelFont: Mandarin uses a CJK stack, others start with Pixelify Sans', () => {
  const zh = labelFont('zh', 8);
  assert.ok(zh.includes('PingFang SC') && zh.includes('Microsoft YaHei'));
  assert.ok(zh.includes('"JetBrains Mono"'));
  assert.ok(!zh.startsWith('"Pixelify Sans"') && !/^\d+px "Pixelify Sans"/.test(zh));
  assert.ok(/"Pixelify Sans"/.test(labelFont('tr', 8)));
  assert.ok(/^8px "Pixelify Sans"/.test(labelFont('tr', 8)));
});

test('labelFont: all 8 languages end in a generic family', () => {
  for (const l of LANGS) assert.match(labelFont(l, 10), GENERIC, l);
  assert.match(labelFont('whatever', 10), GENERIC);
});

test('wrapBubble truncates with an ellipsis and respects maxCols', () => {
  const out = wrapBubble('a'.repeat(500), 24, 3);
  assert.equal(out.length, 3);
  for (const l of out) assert.ok(cols(l) <= 24, l);
  assert.ok(out[2].endsWith('…'));
});

test('wrapBubble counts CJK as two columns', () => {
  const out = wrapBubble('这是一个很长的中文气泡文字，用来测试换行是否会超过二十四列的限制。'.repeat(3), 24, 3);
  assert.ok(out.length >= 1 && out.length <= 3);
  for (const l of out) assert.ok(cols(l) <= 24, `${cols(l)} ${l}`);
});

test('wrapBubble: empty input gives no lines, short text one line, words wrap at spaces', () => {
  assert.deepEqual(wrapBubble('', 24, 3), []);
  assert.deepEqual(wrapBubble('   ', 24, 3), []);
  assert.deepEqual(wrapBubble('hello', 24, 3), ['hello']);
  assert.deepEqual(wrapBubble('hello brave new world', 11, 3), ['hello brave', 'new world']);
});

test('wrapBubble never splits a surrogate pair', () => {
  const out = wrapBubble('😀'.repeat(30), 10, 5);
  assert.ok(out.length > 0);
  for (const l of out) assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(l), l);
});

const { graphemes, fitText } = await import('../src/pixel/text.js');

test('graphemes keeps ZWJ family, flag and skin-tone emoji in one piece', () => {
  assert.equal(graphemes('a👨‍👩‍👧b').length, 3);
  assert.equal(graphemes('🇲🇹').length, 1);
  assert.equal(graphemes('👍🏽').length, 1);
});

test('wrapBubble never splits a ZWJ emoji across lines', () => {
  const fam = '👨‍👩‍👧';
  const lines = wrapBubble(`xx ${fam}${fam}${fam}${fam}${fam}${fam}${fam}${fam}`, 6, 5);
  for (const l of lines) assert.equal(l.replace(new RegExp(fam, 'gu'), '').replace(/[x…]|\s/g, ''), '', l);
});

test('fitText shortens long labels with an ellipsis and leaves short ones alone', () => {
  const ctx = { measureText: (s) => ({ width: Array.from(s).length * 4 }) };
  assert.equal(fitText(ctx, 'Ada', 40), 'Ada');
  const out = fitText(ctx, 'A very long character name indeed', 40);
  assert.ok(out.endsWith('…') && ctx.measureText(out).width <= 40, out);
});
