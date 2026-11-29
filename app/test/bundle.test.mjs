import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI = path.join(HERE, '..', '..', 'plugin', 'ui');
const built = fs.existsSync(path.join(UI, 'index.html'));
const need = () => assert.ok(built, 'plugin/ui is missing: run `npm run build` in app/ first');
const assets = () => (fs.existsSync(path.join(UI, 'assets')) ? fs.readdirSync(path.join(UI, 'assets')) : []);
const read = (f) => fs.readFileSync(path.join(UI, 'assets', f), 'utf8');

test('built index.html exists and makes no external request', () => {
  need();
  // an SVG namespace inside the data: favicon is not a request; any src/href/url() to http(s) would be
  const html = fs.readFileSync(path.join(UI, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /(?:src|href|action)\s*=\s*["']?\s*(?:https?:)?\/\//i);
  assert.doesNotMatch(html.replace(/xmlns=['"][^'"]*['"]/g, ''), /https?:\/\//);
});

test('JavaScript stays small (< 500 000 bytes in total)', () => {
  need();
  const total = assets().filter((f) => f.endsWith('.js')).reduce((n, f) => n + fs.statSync(path.join(UI, 'assets', f)).size, 0);
  assert.ok(total > 10_000 && total < 500_000, `${total} bytes`);
});

test('no 3D library is bundled', () => {
  need();
  for (const f of assets()) assert.doesNotMatch(f, /three|gltf/i, f);
  for (const f of assets().filter((x) => x.endsWith('.js'))) assert.ok(!read(f).includes('WebGLRenderer'), f);
});

test('CSS references no remote url()', () => {
  need();
  for (const f of assets().filter((x) => x.endsWith('.css'))) assert.doesNotMatch(read(f), /url\(\s*['"]?https?:/i, f);
});
