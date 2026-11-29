// Pixel sürümü belgeleri: adlar, yan yana kuralı ve eski ad kalıntıları.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function mdFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(root, p).split(path.sep).join('/');
    if (e.isDirectory()) {
      if (['node_modules', '.git', '.superpowers'].includes(e.name) || rel === 'docs/superpowers') continue;
      mdFiles(p, out);
    } else if (e.name.endsWith('.md')) out.push(rel);
  }
  return out;
}

test('README names the pixel plugin', () => {
  assert.ok(read('README.md').includes('paws-in-control-pixel'));
  assert.ok(read('README.tr.md').includes('paws-in-control-pixel'));
});

test('side-by-side rule is stated in both READMEs', () => {
  assert.ok(read('README.md').includes('one at a time'));
  assert.ok(read('README.tr.md').includes('aynı anda yalnızca biri'));
});

test('no stale 3D-edition names in any markdown file', () => {
  // docs/PERF.md quotes the 3D build's port on purpose (comparison table).
  const skip = new Set(['docs/PERF.md']);
  const bad = [];
  for (const f of mdFiles(root)) {
    if (skip.has(f)) continue;
    const t = read(f);
    for (const needle of ['AGENT_OFFICE_HOME', 'AGENT_OFFICE_PORT', '~/.agent-office/', '4777']) {
      if (t.includes(needle)) bad.push(`${f}: ${needle}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('the cats dedication (Voon) is kept', () => {
  assert.ok(read('README.md').includes('Voon'));
  assert.ok(read('README.tr.md').includes('Voon'));
});

test('slash commands use the pixel plugin name', () => {
  const bad = [];
  for (const f of [...mdFiles(root), 'app/src/App.jsx', 'app/src/i18n.js', 'plugin/office/server.mjs']) {
    if (!fs.existsSync(path.join(root, f))) continue;
    if (/\/paws-in-control:[a-z]/.test(read(f))) bad.push(f);
  }
  assert.deepEqual(bad, []);
});
