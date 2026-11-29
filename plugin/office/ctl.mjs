#!/usr/bin/env node
// Sunucu kontrolü:
//   node ctl.mjs start [proje] [--open]   sunucuyu açar (gerekirse), adresi yazar
//   node ctl.mjs stop                     durdurur
//   node ctl.mjs status                   durum
//   node ctl.mjs open                     ofisi tarayıcıda anahtarla açar
//   node ctl.mjs url                      anahtarlı adresi YALNIZCA senin terminaline yazar
//   node ctl.mjs doctor                   neden açılmadığını kontrol eder
// Not: erişim anahtarı Claude'un göreceği çıktılara hiç yazılmaz (start/status/doctor).
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { HERE } from './common.mjs';
import { findServer, readState, clearState, ensureRunDir, LOG_FILE, STATE_FILE, PORTS, DEFAULT_PORT } from './net.mjs';

export async function ensureServer(projectDir, waitMs = 4000) {
  const running = await findServer({ thorough: waitMs > 2000 });
  if (running) return { started: false, info: running };
  ensureRunDir();
  const out = fs.openSync(LOG_FILE, 'a', 0o600);
  const child = spawn(process.execPath, [path.join(HERE, 'server.mjs')], {
    cwd: projectDir,
    detached: true,
    windowsHide: true, // Windows'da konsol oynasi ochilmasin
    stdio: ['ignore', out, out],
    env: { ...process.env, AGENT_OFFICE_PROJECT: projectDir },
  });
  // spawn xatosi (masalan noto'g'ri papka) jarayonni yiqitmasin
  let spawnError = null;
  child.on('error', (e) => { spawnError = e; });
  child.unref();
  const until = Date.now() + waitMs;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 200));
    if (spawnError) return { started: false, info: null, error: spawnError };
    const info = await findServer();
    if (info) return { started: true, info };
  }
  return { started: true, info: await findServer({ thorough: true }) };
}

// Anahtarlı adres: tarayıcı bunu bir kez açar, sunucu anahtarı çereze çevirip adresten siler.
export function keyedUrl(info) {
  const st = readState();
  const base = info?.urls?.[0] ?? info?.base;
  return st?.key && base ? `${base}/?k=${st.key}` : null;
}

export function openBrowser(url) {
  const opts = { detached: true, stdio: 'ignore', windowsHide: true };
  try {
    if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '""', url], opts).unref();
    else if (process.platform === 'darwin') spawn('open', [url], opts).unref();
    else spawn('xdg-open', [url], opts).unref();
    return true;
  } catch { return false; }
}

const tail = (file, n = 15) => { try { return fs.readFileSync(file, 'utf8').trim().split('\n').slice(-n); } catch { return []; } };

// Port bo'shmi: free | in-use | reserved (EACCES) | <xato kodi>
function checkPort(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', (e) => resolve(e.code === 'EADDRINUSE' ? 'in-use' : e.code === 'EACCES' ? 'reserved' : e.code));
    s.listen(port, host, () => s.close(() => resolve('free')));
  });
}

async function doctor(projectDir) {
  const ok = (m) => console.log(`  ✔ ${m}`);
  const bad = (m) => console.log(`  ✖ ${m}`);
  const info = (m) => console.log(`    ${m}`);
  console.log('Paws in Control teşhis\n');

  const major = Number(process.versions.node.split('.')[0]);
  (major >= 18 ? ok : bad)(`Node.js ${process.versions.node}${major >= 18 ? '' : ' — 18 or newer is required'}`);
  console.log(`  • ${process.platform} · proje ${projectDir}`);
  if (process.env.CLAUDE_CODE_REMOTE === 'true') {
    bad('Bu Claude Code oturumu bulutta çalışıyor; ofis sunucusu da orada açılır ve bilgisayarındaki tarayıcı ona ulaşamaz. `claude` komutunu kendi bilgisayarında çalıştır.');
  }

  const st = readState();
  if (st) ok(`Durum dosyası: pid ${st.pid}, port ${st.port}, ${st.urls.join(' , ')} (anahtar gizli)`);
  else info(`${STATE_FILE} yok (sunucu hiç başlamadı ya da düzgün kapandı)`);

  const srv = await findServer({ thorough: true, timeout: 800 });
  if (srv) {
    ok(`Sunucu cevap veriyor: ${srv.base}`);
    for (const u of srv.urls ?? []) info(`şunu da dene: ${u}`);
    if (srv.tried?.length) info(`başlarken atlanan portlar: ${srv.tried.join(', ')}`);
  } else {
    bad('127.0.0.1 / localhost / [::1] üzerinde Paws in Control sunucusu cevap vermiyor, portlar ' + `${PORTS[0]}–${PORTS[PORTS.length - 1]}`);
    const p = await checkPort(DEFAULT_PORT);
    if (p === 'free') info(`${DEFAULT_PORT} portu boş — sunucu sadece çalışmıyor. Başlat: node "${path.join(HERE, 'ctl.mjs')}" start`);
    else if (p === 'in-use') info(`${DEFAULT_PORT} portunu başka bir program kullanıyor — sunucu başlarken sıradaki boş portu seçer`);
    else if (p === 'reserved') {
      info(`${DEFAULT_PORT} portu Windows tarafından ayrılmış (Hyper-V / WSL / Docker) — sunucu sıradaki boş portu seçer`);
      info('ayrılmış aralıklar: netsh interface ipv4 show excludedportrange protocol=tcp');
    } else info(`port ${DEFAULT_PORT}: ${p}`);
  }

  const log = tail(LOG_FILE);
  if (log.length) { console.log(`\n  ${LOG_FILE} son satırlar:`); for (const l of log) info(l); }

  await new Promise((r) => execFile('docker', ['version', '--format', '{{.Server.Version}}'], { timeout: 4000, windowsHide: true }, (err, out) => {
    if (err) info(`Docker: yok (${/ENOENT/.test(String(err.code)) ? 'kurulu değil' : 'servis çalışmıyor'}) — isteğe bağlı, ofis için gerekmez`);
    else ok(`Docker ${out.trim()}`);
    r();
  }));
  return srv;
}

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const [cmd = 'status', dir] = args.filter((a) => !a.startsWith('--'));
  const projectDir = path.resolve(dir || process.env.CLAUDE_PROJECT_DIR || process.cwd());

  if ((cmd === 'start' || cmd === 'doctor') && !(fs.existsSync(projectDir) && fs.statSync(projectDir).isDirectory())) {
    console.log(`Proje klasörü bulunamadı: ${projectDir}`);
    console.log('Ofis klasöründe bir terminal açıp komutu klasör belirtmeden çalıştır.');
    process.exit(1);
  }

  if (cmd === 'start') {
    const { started, info } = await ensureServer(projectDir);
    if (!info || !info.authed) {
      console.log('Paws in Control açılamadı. Teşhis:\n');
      await doctor(projectDir);
      process.exit(1);
    }
    console.log(`Paws in Control ${started ? 'açıldı' : 'zaten çalışıyor'}: ${info.urls?.[0] ?? info.base}  (yalnızca bu bilgisayar, anahtarla korunuyor)`);
    if (info.port && info.port !== DEFAULT_PORT) console.log(`${DEFAULT_PORT} portu kullanılamadı, ${info.port} kullanılıyor.`);
    console.log(`Proje: ${info.project}`);
    console.log(`Ayar dosyası: ${info.config ?? 'yok (.agent-office.json)'} · Docker: ${info.docker} · izlenen log: ${info.logs}`);
    if (flags.has('--open')) {
      const url = keyedUrl(info);
      if (url && openBrowser(url)) console.log('Tarayıcıda açıldı. Açılmadıysa kendi terminalinde: node ctl.mjs open');
    }
  } else if (cmd === 'open') {
    const info = await findServer({ thorough: true });
    if (!info || !info.authed) { console.log('Paws in Control çalışmıyor. Başlatmak için: node ctl.mjs start --open'); process.exit(1); }
    openBrowser(keyedUrl(info));
    console.log('Ofis tarayıcıda açıldı.');
  } else if (cmd === 'url') {
    const info = await findServer({ thorough: true });
    if (!info || !info.authed) { console.log('Paws in Control çalışmıyor.'); process.exit(1); }
    console.log(keyedUrl(info));
    console.log('Bu adresi kimseyle paylaşma; içinde ofisin anahtarı var.');
  } else if (cmd === 'stop') {
    const info = await findServer({ thorough: true });
    const pid = info?.pid ?? readState()?.pid;
    if (!pid) { console.log('Paws in Control çalışmıyor.'); clearState(); return; }
    try { process.kill(pid, 'SIGTERM'); console.log('Paws in Control durduruldu.'); }
    catch { console.log('Paws in Control süreci bulunamadı.'); }
    clearState(pid);
  } else if (cmd === 'doctor') {
    await doctor(projectDir);
  } else {
    const info = await findServer({ thorough: true });
    console.log(info?.authed ? `Çalışıyor: ${info.base} (proje ${info.project})` : 'Paws in Control çalışmıyor.');
  }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'ctl.mjs') main();
