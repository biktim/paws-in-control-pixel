#!/usr/bin/env node
// Paws in Control sunucusu — YALNIZCA bu bilgisayar, YALNIZCA sen.
//  - POST /event    hook'lardan ve izleyicilerden olay alır (erişim anahtarı ister)
//  - GET  /events   tarayıcıya canlı akış (SSE, erişim anahtarı ister)
//  - GET  /         3D ofis (ui/ klasörü). İlk açılışta ?k=<anahtar> ile gelinir; sunucu
//                   anahtarı HttpOnly çereze çevirip adresi temizler.
//  - GET  /health   anahtarsız yalnızca "buradayım" der; anahtarla tam durum verir
// Güvenlik:
//  - Sadece 127.0.0.1 / ::1 üzerinde dinler (ağdaki başka cihazlar erişemez)
//  - CORS başlığı YOK: başka web siteleri akışı okuyamaz
//  - Host ve Origin kontrolü: DNS rebinding ve başka sitelerden gönderilen istekler reddedilir
//  - CSP: tarayıcıdaki sayfa dışarıya tek bir istek bile atamaz (connect-src 'self')
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { UI_DIR, HERE, loadConfig, resolveAgent, makeClassifier, archiveDir, OFFICE_POINTER } from './common.mjs';
import { createAlarms } from './alarm.mjs';
import { createIntegrity } from './butunluk.mjs';
import { ensureTraps } from './tuzak.mjs';
import { verifyAudit, auditFile } from './denetim.mjs';
import { settingsFrom } from './severity.mjs';
import { PORTS, probe, writeState, clearState, newKey, KEY_HEADER } from './net.mjs';
import { startDocker } from './watch-docker.mjs';
import { startFiles } from './watch-files.mjs';
import { computeTeam, signature } from './team.mjs';
import { vaultConfigured, readAll } from './kasa.mjs';
import { liveCounters } from './guardmap.mjs';
import { grant as mailGrant, revoke as mailRevoke, publicStatus as mailStatus, validAddress as mailValid, DEFAULTS as MAIL_DEFAULTS } from './posta.mjs';

const project = process.env.AGENT_OFFICE_PROJECT || process.cwd();
const config = loadConfig(project);
let team = computeTeam(project, config);
const sev = makeClassifier(config);
const clients = new Set();
const services = new Map();
const recentLogs = [];
const KEY = newKey();
const keyBuf = Buffer.from(KEY);
// "insan" çerezi: yalnızca tarayıcıya verilir, hiçbir dosyaya yazılmaz.
// Onay cevapları ve gizli oda bu çerezi ister; hook'lar ve betikler (dosyadaki anahtarla) cevap veremez.
const HUMAN = newKey();
const humanBuf = Buffer.from(HUMAN);

const officeInfo = () => ({
  location: config.location ?? null,
  cats: Array.isArray(config.cats) ? config.cats.slice(0, 6) : null,
  title: typeof config.title === 'string' ? config.title.slice(0, 60) : null,
  owner: typeof config.owner === 'string' ? config.owner.slice(0, 40) : null,
  rooms: config.rooms ?? null,
  weeklyMeeting: config.weeklyMeeting ?? null,
  managerName: typeof config.managerName === 'string' ? config.managerName.slice(0, 40) : null,
  managerPair: Array.isArray(config.managerPair) ? config.managerPair.slice(0, 3) : null,
  dogs: Array.isArray(config.dogs) ? config.dogs.slice(0, 2) : null,
  arge: config.arge && typeof config.arge === 'object' ? { officeDay: Number(config.arge.officeDay) || 5 } : null,
  alarms: config.alarms ?? null,
});

function broadcast(ev) {
  if (ev.hook === 'Service') services.set(ev.id, ev);
  if (ev.hook === 'Log') { recentLogs.push(ev); if (recentLogs.length > 40) recentLogs.shift(); }
  const data = `data: ${JSON.stringify(ev)}\n\n`;
  for (const c of clients) c.write(data);
}

const alarmEngine = createAlarms({ config, project, broadcast, hooksFile: path.join(HERE, '..', 'hooks', 'hooks.json') });

// ---- ultra güvenlik: kedilerin tuzakları, kütüphanenin Karakterler bölümü, Mr. Robot'un nöbeti ----
let traps = [];
try { traps = ensureTraps(project, config); } catch {}
function ensureLibrary() {
  try {
    const dir = path.join(archiveDir(config), 'Kutuphane', 'Karakterler');
    fs.mkdirSync(dir, { recursive: true });
    const kayit = path.join(dir, 'kayit.md');
    if (!fs.existsSync(kayit)) fs.writeFileSync(kayit, [
      '# Kütüphane — Karakter Kayıtları', '',
      'Buddha bir karakterin yeni versiyonunu önerdiğinde buraya bir satır eklenir (Anayasa madde 13–14). Eski versiyonlar silinmez.', '',
      '| Tarih | Karakter | Yaşanan Sorun | Yapılan (Yeni Versiyon) | Versiyon | Loglayan |', '| --- | --- | --- | --- | --- | --- |', '',
    ].join('\n'));
    fs.mkdirSync(path.join(archiveDir(config), 'denetim-inceleme'), { recursive: true });
  } catch {}
}
ensureLibrary();
const integrity = createIntegrity({ project, pluginDir: path.join(HERE, '..'), config, raise: (b) => alarmEngine.raise(b) });
function securityStatus() {
  const cats = alarmEngine.catStatus ? alarmEngine.catStatus() : null;
  const chain = verifyAudit(auditFile(config));
  return {
    gate: config.guard?.enabled !== false,
    internet: (config.guard?.internetAllowed ?? ['junior-it', 'kripto']),
    leakShield: config.guard?.leakShield !== false,
    vault: vaultConfigured(),
    traps: traps.map((t) => ({ cat: t.cat, rel: t.rel })),
    integrity: integrity.status(),
    chain: { ok: chain.ok, lines: chain.lines, chained: chain.chained, bad: chain.bad ?? null },
    cats,
    guard: liveCounters(config), // katman 9–13 canlı sayaçları
  };
}
const status = { docker: 'off', logs: 0 };
let listening = { port: null, host: null, urls: [], tried: [] };
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.jpg': 'image/jpeg',
};
const SECURITY = {
  'content-security-policy': [
    "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
    "font-src 'self' data:", "connect-src 'self'", "worker-src 'self' blob:", "media-src 'self' data: blob:",
    "manifest-src 'self'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; '),
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-origin',
  'cross-origin-opener-policy': 'same-origin',
  'permissions-policy': 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), interest-cohort=()',
  'cache-control': 'no-store',
};

// ---------- Kimlik ve kaynak kontrolü ----------
const COOKIE = () => `office_key_${listening.port}`;
const safeEq = (v) => {
  if (typeof v !== 'string' || v.length !== KEY.length) return false;
  return crypto.timingSafeEqual(Buffer.from(v), keyBuf);
};
function cookieKey(req) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE()) return decodeURIComponent(v.join('='));
  }
  return null;
}
const authed = (req) => safeEq(req.headers[KEY_HEADER]) || safeEq(cookieKey(req));
function humanOk(req) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === `office_human_${listening.port}`) {
      const val = decodeURIComponent(v.join('='));
      return val.length === HUMAN.length && crypto.timingSafeEqual(Buffer.from(val), humanBuf);
    }
  }
  return false;
}
function readBody(req, max = 64_000) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > max) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
  });
}
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), 'application/json');

// ---------- Onaylar: iki toplama sorusu ----------
const approvals = new Map();
const TIMEOUT = () => Math.max(30, Math.min(600, Number(config.approvals?.timeoutSec ?? 150))) * 1000;
const rint = (a, b) => a + crypto.randomInt(b - a + 1);
const nowStr = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const draftsDir = () => path.join(project, 'Sekreter', 'taslaklar');
function writeActionDraft(a, why) {
  if (a.demo) return;
  try {
    const dir = path.join(draftsDir(), 'islemler');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${nowStr().slice(0, 10)}_${a.id}.md`);
    const durum = a.status === 'rejected' ? 'reddedildi' : 'acik';
    fs.writeFileSync(file, [
      '---', 'tur: islem', `durum: ${durum}`, `tarih: ${nowStr()}`, `baslik: "${String(a.actor).replace(/"/g, '')} → ${String(a.tool).replace(/"/g, '')}"`, '---', '',
      '# Bekleyen işlem', '', `- **Kim:** ${a.actor}`, `- **Araç:** \`${a.tool}\``, `- **Ne:** ${a.what}`, `- **Neden yapılmadı:** ${why}`, '',
      a.detail ? `\`\`\`json\n${String(a.detail).slice(0, 4000)}\n\`\`\`` : '', '',
      'Tekrar denemek için ilgili agent\'a işi yeniden ver; ofis yine iki kez onay soracak.', '',
    ].join('\n'));
  } catch {}
}
function finish(a, status, why) {
  if (a.status !== 'pending') return;
  a.status = status;
  if (status !== 'approved') writeActionDraft(a, why);
  broadcast({ hook: 'ApprovalDone', id: a.id, status });
}
setInterval(() => {
  const now = Date.now();
  for (const [id, a] of approvals) {
    if (a.status === 'pending' && now > a.expires) finish(a, 'draft', 'Süre doldu, onay verilmedi');
    if (now - a.created > 30 * 60_000) approvals.delete(id);
  }
}, 2000);

// ---------- Dünden kalan işler ----------
function frontmatter(text) {
  const m = text.match(/^---\s*\n([\s\S]*?)\n---/);
  const out = {};
  if (m) for (const line of m[1].split('\n')) { const kv = line.match(/^([\w-]+)\s*:\s*(.*)$/); if (kv) out[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim(); }
  return out;
}
function pendingItems() {
  const root = draftsDir();
  const items = [];
  const walk = (dir, depth) => {
    if (depth > 3) return;
    let ents = [];
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.name.endsWith('.md') && items.length < 300) {
        try {
          const fm = frontmatter(fs.readFileSync(p, 'utf8').slice(0, 2000));
          if ((fm.durum || '').toLowerCase() === 'acik') items.push({ file: path.relative(project, p).split(path.sep).join('/'), baslik: fm.baslik || e.name, tur: fm.tur || 'taslak', tarih: fm.tarih || '' });
        } catch {}
      }
    }
  };
  walk(root, 0);
  return items.sort((a, b) => String(b.tarih).localeCompare(String(a.tarih)));
}
// her gün ilk açılışta dünden kalanların listesini yaz
function compileLeftovers() {
  if (!config.isOffice) return;
  const today = nowStr().slice(0, 10);
  const dir = path.join(project, 'Sekreter', 'dunden-kalanlar');
  const file = path.join(dir, `${today}.md`);
  if (fs.existsSync(file)) return;
  const old = pendingItems().filter((it) => String(it.tarih).slice(0, 10) < today);
  if (!old.length) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, ['# ☀️ Dünden kalan işler', '', `${today} sabahı · ${old.length} iş`, '', ...old.map((it) => `- [ ] ${it.tarih} · ${it.baslik} → \`${it.file}\``), ''].join('\n'));
  } catch {}
}
setInterval(compileLeftovers, 10 * 60_000);

// ---------- Gizli oda (kasa) ----------
const vaultTries = { n: 0, until: 0 };
const allowedHosts = () => {
  const p = listening.port;
  return new Set([`127.0.0.1:${p}`, `localhost:${p}`, `[::1]:${p}`]);
};
// Host başlığı yalnızca yerel adres olabilir (DNS rebinding koruması)
const hostOk = (req) => allowedHosts().has(String(req.headers.host || '').toLowerCase());
// Origin varsa bizim adresimiz olmalı (başka sitelerden gelen istekler reddedilir)
const originOk = (req) => {
  const o = req.headers.origin;
  if (!o) return true;
  return [...allowedHosts()].some((h) => o === `http://${h}`);
};

function send(res, code, body, type = 'text/plain; charset=utf-8', extra = {}) {
  res.writeHead(code, { ...SECURITY, 'content-type': type, ...extra });
  res.end(body);
}

const LOCKED = `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Paws in Control — kilitli</title>
<body style="font:16px system-ui;background:#11141b;color:#eef1f6;display:grid;place-items:center;height:100vh;margin:0">
<div style="max-width:520px;line-height:1.6"><h1 style="font-size:22px">🔒 Paws in Control kilitli</h1>
<p>Bu ofis yalnızca sahibine açılır. Claude Code içinde <code>/paws-in-control-pixel:office</code> komutunu çalıştır
ya da terminalde <code>node ctl.mjs open</code> yaz; ofis anahtarla birlikte açılır.</p></div></body></html>`;

function serveStatic(req, res, url) {
  let file = path.normalize(path.join(UI_DIR, url === '/' ? 'index.html' : url));
  if (!file.startsWith(UI_DIR + path.sep) && file !== UI_DIR) { send(res, 403, 'forbidden'); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(UI_DIR, 'index.html');
  if (!fs.existsSync(file)) { send(res, 500, 'Arayüz derlenmemiş: cd app && npm install && npm run build'); return; }
  res.writeHead(200, { ...SECURITY, 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

function handler(req, res) {
  if (!hostOk(req)) { send(res, 421, 'Yalnızca yerel adres kabul edilir.'); return; }
  if (!originOk(req)) { send(res, 403, 'Başka bir siteden gelen istek reddedildi.'); return; }
  const u = new URL(req.url, 'http://local');
  let pathname;
  try { pathname = decodeURIComponent(u.pathname); } catch { send(res, 400, 'bad request'); return; }

  // anahtarsız tek uç: "burada bir Paws in Control var mı?"
  if (pathname === '/health' && !authed(req)) {
    send(res, 200, JSON.stringify({ name: 'paws-in-control-pixel', ok: true, authed: false }), 'application/json');
    return;
  }

  // ilk açılış: ?k=<anahtar> → HttpOnly çerez, adres temizlenir
  if (req.method === 'GET' && u.searchParams.has('k')) {
    if (safeEq(u.searchParams.get('k'))) {
      // anahtar adresten silinir; diğer ayarlar (lang, fx, lineup…) korunur — yalnız aynı sayfaya, göreli yol
      const rest = new URLSearchParams(u.searchParams); rest.delete('k');
      const qs = rest.toString();
      res.writeHead(303, {
        ...SECURITY,
        'set-cookie': [`${COOKIE()}=${encodeURIComponent(KEY)}; HttpOnly; SameSite=Strict; Path=/`, `office_human_${listening.port}=${encodeURIComponent(HUMAN)}; HttpOnly; SameSite=Strict; Path=/`],
        location: qs ? `/?${qs}` : '/',
      });
      res.end();
    } else send(res, 401, LOCKED, 'text/html; charset=utf-8');
    return;
  }

  if (!authed(req)) {
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) send(res, 401, LOCKED, 'text/html; charset=utf-8');
    else send(res, 401, 'unauthorized');
    return;
  }

  if (req.method === 'POST' && pathname === '/event') {
    if (!/^application\/json/.test(req.headers['content-type'] || '')) { send(res, 415, 'json only'); return; }
    let body = '';
    let tooBig = false;
    req.on('data', (c) => { body += c; if (body.length > 256_000) { tooBig = true; req.destroy(); } });
    req.on('end', () => {
      if (tooBig) return;
      try {
        const parsed = JSON.parse(body);
        const list = (Array.isArray(parsed) ? parsed : [parsed]).slice(0, 200);
        for (const ev of list) if (ev && typeof ev === 'object' && typeof ev.hook === 'string') broadcast(ev);
        if (process.env.AGENT_OFFICE_DEBUG) console.log(body);
      } catch {}
      res.writeHead(204, SECURITY).end();
    });
    return;
  }

  // --- onay isteği (hook'lar ya da tarayıcıdaki deneme) ---
  if (req.method === 'POST' && pathname === '/approval') {
    readBody(req).then((b) => {
      const id = crypto.randomBytes(4).toString('hex');
      const q = [[rint(11, 49), rint(11, 49)], [rint(11, 49), rint(11, 49)]];
      const a = {
        id, q, step: 0, status: 'pending', created: Date.now(), expires: Date.now() + TIMEOUT(),
        actor: String(b.actor || 'manager').slice(0, 40), tool: String(b.tool || '').slice(0, 120), what: String(b.what || '').slice(0, 300),
        detail: b.detail ? String(b.detail).slice(0, 4000) : '', demo: !!b.demo,
      };
      approvals.set(id, a);
      broadcast({ hook: 'Approval', id, actor: a.actor, tool: a.tool, what: a.what, question: `${q[0][0]} + ${q[0][1]}`, expires: a.expires });
      json(res, 200, { id, expires: a.expires });
    });
    return;
  }
  // --- alarmlar ---
  if (req.method === 'POST' && pathname === '/alarm') {
    readBody(req).then((b) => { const a = alarmEngine.raise(b || {}); json(res, 200, { id: a.id, level: a.level }); });
    return;
  }
  if (req.method === 'GET' && pathname === '/alarms') { json(res, 200, { items: alarmEngine.list() }); return; }
  // --- güvenlik katmanları: durum (tarayıcı) ve onaylı değişiklik bildirimi (yalnızca kapı, anahtarla) ---
  if (req.method === 'GET' && pathname === '/security') { json(res, 200, securityStatus()); return; }
  if (req.method === 'POST' && pathname === '/integrity/expect') {
    readBody(req).then((b) => {
      const p = b && typeof b.path === 'string' ? path.resolve(project, b.path) : null;
      if (p && (p.startsWith(path.resolve(project)))) integrity.expect(p);
      json(res, 200, { ok: !!p });
    });
    return;
  }
  const alm = pathname.match(/^\/alarm\/([a-f0-9]{8})\/resolve$/);
  if (req.method === 'POST' && alm) {
    if (!humanOk(req)) { json(res, 403, { ok: false, error: 'forbidden' }); return; } // yalnızca tarayıcıdaki sen kapatabilir
    json(res, 200, { ok: alarmEngine.resolve(alm[1]) });
    return;
  }
  // sayfa geç açıldıysa bekleyen onayları göster
  if (req.method === 'GET' && pathname === '/approvals') {
    const now = Date.now();
    const list = [...approvals.values()].filter((a) => a.status === 'pending' && a.expires > now)
      .map((a) => ({ id: a.id, actor: a.actor, tool: a.tool, what: a.what, step: a.step, question: `${a.q[a.step][0]} + ${a.q[a.step][1]}`, expires: a.expires }));
    json(res, 200, { items: list });
    return;
  }
  const am = pathname.match(/^\/approval\/([a-f0-9]{8})(\/answer)?$/);
  if (am) {
    const a = approvals.get(am[1]);
    if (!a) { json(res, 404, { status: 'unknown' }); return; }
    if (!am[2] && req.method === 'GET') { json(res, 200, { status: a.status }); return; }
    if (am[2] && req.method === 'POST') {
      if (!humanOk(req)) { json(res, 403, { status: 'forbidden' }); return; } // yalnızca tarayıcıdaki sen
      readBody(req).then((b) => {
        if (a.status !== 'pending') { json(res, 200, { status: a.status }); return; }
        if (b.action === 'reject') { finish(a, 'rejected', 'Reddedildi'); json(res, 200, { status: 'rejected' }); return; }
        if (b.action === 'draft') { finish(a, 'draft', 'Taslak olarak bırakıldı'); json(res, 200, { status: 'draft' }); return; }
        const [x, y] = a.q[a.step];
        if (String(b.answer ?? '').trim() !== String(x + y)) { finish(a, 'draft', 'Toplama sorusu yanlış cevaplandı'); json(res, 200, { status: 'draft', reason: 'wrong' }); return; }
        if (a.step === 0) { a.step = 1; json(res, 200, { status: 'next', question: `${a.q[1][0]} + ${a.q[1][1]}` }); return; }
        finish(a, 'approved'); json(res, 200, { status: 'approved' });
      });
      return;
    }
  }

  if (pathname === '/pending') { json(res, 200, { items: pendingItems(), today: nowStr().slice(0, 10) }); return; }

  // ✉️ Pam posta izni (katman 13) — yalnızca tarayıcıdaki sen verebilirsin; şifre/token yok, ağ isteği yok
  if (req.method === 'GET' && pathname === '/mail/status') { json(res, 200, mailStatus()); return; }
  if (req.method === 'POST' && pathname === '/mail/consent') {
    if (!humanOk(req)) { json(res, 403, { ok: false, error: 'forbidden' }); return; }
    readBody(req).then((b) => {
      if (b.allow === false) { mailRevoke(); json(res, 200, { ok: true, ...mailStatus() }); return; }
      if (!mailValid(b.address)) { json(res, 200, { ok: false, error: 'bad-address' }); return; }
      const minutes = Math.min(Math.max(Number(b.minutes) || MAIL_DEFAULTS.minutes, 1), 120);
      const maxCalls = b.once ? 1 : MAIL_DEFAULTS.maxCalls;
      mailGrant(b.address, { minutes, maxCalls });
      json(res, 200, { ok: true, ...mailStatus() });
    });
    return;
  }
  if (req.method === 'POST' && pathname === '/mail/revoke') {
    if (!humanOk(req)) { json(res, 403, { ok: false, error: 'forbidden' }); return; }
    mailRevoke(); json(res, 200, { ok: true, active: false });
    return;
  }

  if (pathname === '/vault/status') { json(res, 200, { configured: vaultConfigured() }); return; }
  if (req.method === 'POST' && pathname === '/vault/open') {
    if (!humanOk(req)) { json(res, 403, { ok: false, error: 'forbidden' }); return; }
    readBody(req).then((b) => {
      if (Date.now() < vaultTries.until) { json(res, 200, { ok: false, error: 'locked' }); return; }
      if (!vaultConfigured()) { json(res, 200, { ok: false, error: 'not-configured' }); return; }
      try {
        const entries = readAll(String(b.password || ''), path.join(archiveDir(config), '.kasa'), 30);
        vaultTries.n = 0;
        json(res, 200, { ok: true, entries });
      } catch {
        vaultTries.n++;
        if (vaultTries.n >= 5) { vaultTries.until = Date.now() + 5 * 60_000; vaultTries.n = 0; }
        json(res, 200, { ok: false, error: 'wrong' });
      }
    });
    return;
  }

  if (pathname === '/events') {
    res.writeHead(200, { ...SECURITY, 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify({ hook: 'Snapshot', services: [...services.values()], logs: recentLogs, project: path.basename(project), team, severity: settingsFrom(config), office: officeInfo() })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (pathname === '/team') {
    send(res, 200, JSON.stringify({ team, project: path.basename(project), severity: settingsFrom(config), office: officeInfo() }), 'application/json');
    return;
  }

  if (pathname === '/health') {
    send(res, 200, JSON.stringify({
      name: 'paws-in-control-pixel', ok: true, authed: true, pid: process.pid, project, clients: clients.size, docker: status.docker,
      logs: status.logs, config: config.file, services: services.size, port: listening.port, urls: listening.urls, tried: listening.tried,
    }), 'application/json');
    return;
  }

  if (req.method === 'GET') { serveStatic(req, res, pathname); return; }
  send(res, 404, 'not found');
}

// ---------- Port ve adres seçimi ----------
// Yalnızca 127.0.0.1 / ::1 (bu bilgisayar). Port doluysa (EADDRINUSE) ya da Windows ayırmışsa (EACCES)
// sonraki porta geçilir.
function tryListen(port, host) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler);
    srv.headersTimeout = 10_000;
    srv.requestTimeout = 0; // SSE bağlantıları uzun yaşar
    const onErr = (e) => resolve({ ok: false, code: e.code, message: e.message });
    srv.once('error', onErr);
    srv.listen(port, host, () => { srv.off('error', onErr); resolve({ ok: true, srv, port: srv.address().port }); });
  });
}

async function listen() {
  const tried = [];
  for (const port of [...PORTS, 0]) {
    for (const host of ['127.0.0.1', '::1']) {
      const r = await tryListen(port, host);
      if (r.ok) return { ...r, host, tried };
      tried.push(`${host}:${port} ${r.code}`);
      if (r.code === 'EADDRINUSE') {
        const other = await probe(`http://${host.includes(':') ? `[${host}]` : host}:${port}`);
        if (other) return { already: other, tried };
        break;
      }
      if (r.code === 'EACCES') break;
    }
  }
  return { failed: true, tried };
}

const result = await listen();
if (result.already) {
  console.log(`Paws in Control zaten çalışıyor: ${result.already.base}. Çıkılıyor.`);
  process.exit(0);
}
if (result.failed) {
  console.error(`Paws in Control hiçbir portta dinleyemedi:\n  ${result.tried.join('\n  ')}`);
  process.exit(1);
}
const { port, host } = result;
const hostUrl = host.includes(':') ? `[${host}]` : host;
listening = { port, host, tried: result.tried, urls: [`http://${hostUrl}:${port}`, `http://localhost:${port}`] };
if (host === '127.0.0.1') {
  const v6 = await tryListen(port, '::1');
  if (v6.ok) listening.urls.push(`http://[::1]:${port}`);
}
writeState({ pid: process.pid, port, host, urls: listening.urls, project, key: KEY, startedAt: new Date().toISOString() });
// diğer projelerdeki oturumlar da arşivi bulabilsin diye ofisin yerini hatırla
if (config.isOffice) {
  try { fs.writeFileSync(OFFICE_POINTER, JSON.stringify({ officeDir: project, archiveDir: archiveDir(config) }, null, 2), { mode: 0o600 }); } catch {}
  compileLeftovers();
}
if (result.tried.length) console.log(`Atlanan: ${result.tried.join(', ')}`);
console.log(`Paws in Control: ${listening.urls[0]}  proje: ${project}  (yalnızca bu bilgisayar)`);
{
  const resolve = (name) => resolveAgent(name, config, team);
  if (config.docker === true) startDocker(config, broadcast, status, resolve, sev);
  startFiles(config, project, broadcast, status, resolve, sev);
}

setInterval(() => { for (const c of clients) c.write(': ping\n\n'); }, 15_000);

// .agent-office.json ya da .claude/agents değişirse ekip yeniden okunur ve ofise gönderilir
let sig = signature(project);
setInterval(() => {
  const now = signature(project);
  if (now === sig) return;
  sig = now;
  for (const k of Object.keys(config)) delete config[k];
  Object.assign(config, loadConfig(project));
  sev.reload(config);
  broadcast({ hook: 'Settings', severity: settingsFrom(config), office: officeInfo() });
  const next = computeTeam(project, config);
  if (JSON.stringify(next) !== JSON.stringify(team)) {
    team = next;
    broadcast({ hook: 'Team', team });
    console.log(`Ekip değişti: ${team.map((r) => r.id).join(', ')}`);
  }
}, 2000);
const bye = () => { clearState(process.pid); process.exit(0); };
process.on('SIGTERM', bye);
process.on('SIGINT', bye);
