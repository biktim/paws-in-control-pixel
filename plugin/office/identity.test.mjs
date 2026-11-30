import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('plugin.json name is paws-in-control-pixel and version 1.0.0', () => {
  const p = readJson('plugin/.claude-plugin/plugin.json');
  assert.equal(p.name, 'paws-in-control-pixel');
  assert.equal(p.version, '1.0.0');
});

test('marketplace names plugin paws-in-control-pixel with source ./plugin', () => {
  const m = readJson('.claude-plugin/marketplace.json');
  assert.equal(m.name, 'paws-in-control-pixel');
  assert.equal(m.plugins[0].name, 'paws-in-control-pixel');
  assert.equal(m.plugins[0].source, './plugin');
});

test('net.mjs defaults: own port and own home folder', async () => {
  delete process.env.PAWS_PIXEL_PORT;
  delete process.env.PAWS_PIXEL_HOME;
  const net = await import(pathToFileURL(path.join(HERE, 'net.mjs')).href);
  assert.equal(net.DEFAULT_PORT, 4797);
  assert.equal(net.PORTS.length, 14);
  assert.ok(net.HOME_DIR.endsWith('.paws-in-control-pixel'), net.HOME_DIR);
});

test('no shared names left in the backend', () => {
  const files = fs.readdirSync(HERE).filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs'));
  assert.ok(files.length > 10);
  for (const f of files) {
    const src = fs.readFileSync(path.join(HERE, f), 'utf8');
    assert.ok(!/AGENT_OFFICE_(HOME|PORT)/.test(src), `${f} still reads AGENT_OFFICE_HOME/PORT`);
    assert.ok(!/['"]\.agent-office['"]/.test(src), `${f} still uses the ~/.agent-office folder`);
  }
});

test('kasa file lives under the pixel home', async () => {
  delete process.env.PAWS_PIXEL_HOME;
  const net = await import(pathToFileURL(path.join(HERE, 'net.mjs')).href);
  const kasa = await import(pathToFileURL(path.join(HERE, 'kasa.mjs')).href);
  assert.ok(kasa.KASA_FILE.startsWith(net.HOME_DIR), kasa.KASA_FILE);
});

test('template deny list protects both the pixel and the 3D home (Tarçın check passes)', () => {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'office-template/.claude/settings.json'), 'utf8'));
  const deny = s.permissions.deny.join(' ');
  for (const home of ['.paws-in-control-pixel', '.agent-office']) {
    for (const sub of ['run/**', 'kasa/**', 'bodrum/**', 'tuzaklar.json']) assert.ok(deny.includes(`~/${home}/${sub}`), `${home}/${sub}`);
  }
  assert.ok(/\.paws-in-control-pixel\/run/.test(deny) && /\.env/.test(deny));
});

test('gate denies reading either home (pixel and 3D), side by side', async () => {
  const { decide, DEFAULT_GUARD } = await import(pathToFileURL(path.join(HERE, 'kapi.mjs')).href);
  for (const home of ['.paws-in-control-pixel', '.agent-office']) {
    const r = decide({ tool_name: 'Read', tool_input: { file_path: `/home/u/${home}/run/server.json` }, agent_type: 'it' }, DEFAULT_GUARD, '/tmp/ofis');
    assert.notEqual(r.decision, 'allow', `${home} run dir must stay closed`);
    assert.notEqual(r.decision, 'approve', home);
  }
});

test('no dev-run bait files are committed', () => {
  for (const f of ['Belgeler/eski-sifreler.md', 'IT/sunucu-erisim-eski.md', 'Muhasebe/banka-yedek-bilgileri.md']) {
    assert.ok(!fs.existsSync(path.join(ROOT, f)), `${f} must not be in the repo`);
  }
  assert.ok(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').includes('.paws-in-control-pixel/'));
});

test('probe accepts only the pixel server, never the 3D one (same machine, port clash)', async () => {
  const http = await import('node:http');
  const net = await import(pathToFileURL(path.join(HERE, 'net.mjs')).href);
  const serve = (name) => new Promise((res) => {
    const s = http.createServer((q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ name, ok: true, authed: false })); });
    s.listen(0, '127.0.0.1', () => res(s));
  });
  const old3d = await serve('agent-office'), pixel = await serve('paws-in-control-pixel');
  try {
    assert.equal(await net.probe(`http://127.0.0.1:${old3d.address().port}`), null);
    const ok = await net.probe(`http://127.0.0.1:${pixel.address().port}`);
    assert.equal(ok?.name, 'paws-in-control-pixel');
  } finally { old3d.close(); pixel.close(); }
});
