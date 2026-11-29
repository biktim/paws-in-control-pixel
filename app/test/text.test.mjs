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
