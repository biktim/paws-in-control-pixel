// Sunucuyu bulma ve ona bağlanma.
// Sunucu her açılışta rastgele bir erişim anahtarı üretir ve bunu yalnızca senin kullanıcı
// hesabının okuyabildiği bir dosyaya yazar (~/.paws-in-control-pixel/run/server.json, izin 0600).
// Hook'lar ve komutlar anahtarı oradan okur; anahtarı bilmeyen hiçbir şey ofise bağlanamaz.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export const DEFAULT_PORT = Number(process.env.PAWS_PIXEL_PORT || 4797);
export const PORTS = [DEFAULT_PORT, ...Array.from({ length: 13 }, (_, i) => DEFAULT_PORT + 1 + i)];
export const HOSTS = ['127.0.0.1', 'localhost', '[::1]'];
export const HOME_DIR = process.env.PAWS_PIXEL_HOME || path.join(os.homedir(), '.paws-in-control-pixel');
export const RUN_DIR = path.join(HOME_DIR, 'run');
export const STATE_FILE = path.join(RUN_DIR, 'server.json');
export const LOG_FILE = path.join(RUN_DIR, 'server.log');
export const KEY_HEADER = 'x-office-key';

export function ensureRunDir() {
  fs.mkdirSync(RUN_DIR, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(HOME_DIR, 0o700); fs.chmodSync(RUN_DIR, 0o700); } catch {}
}

export const newKey = () => crypto.randomBytes(32).toString('hex');

export function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return null; }
}
export function writeState(state) {
  ensureRunDir();
  const tmp = `${STATE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  try { fs.chmodSync(tmp, 0o600); } catch {}
  fs.renameSync(tmp, STATE_FILE);
}
export function clearState(pid) {
  const s = readState();
  if (!s || !pid || s.pid === pid) { try { fs.unlinkSync(STATE_FILE); } catch {} }
}

const keyHeaders = () => {
  const k = readState()?.key;
  return k ? { [KEY_HEADER]: k } : {};
};

// Bu adreste gerçekten Paws in Control mi cevap veriyor? (anahtarla tam bilgi döner)
export async function probe(base, timeout = 400) {
  try {
    const r = await fetch(`${base}/health`, { headers: keyHeaders(), signal: AbortSignal.timeout(timeout) });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.name === 'paws-in-control-pixel' ? { ...j, base } : null;
  } catch {
    return null;
  }
}

async function first(bases, timeout) {
  if (!bases.length) return null;
  return new Promise((resolve) => {
    let left = bases.length;
    for (const b of bases) {
      probe(b, timeout).then((r) => {
        if (r) resolve(r);
        else if (--left === 0) resolve(null);
      });
    }
  });
}

// thorough=false: durum dosyası + varsayılan port (hook'lar için hızlı)
// thorough=true:  tüm adresler ve portlar (ctl, doctor için)
export async function findServer({ thorough = false, timeout = 400 } = {}) {
  const st = readState();
  const fromState = st?.urls ?? [];
  const quick = [...fromState, ...HOSTS.map((h) => `http://${h}:${DEFAULT_PORT}`)];
  const r = await first([...new Set(quick)], timeout);
  if (r || !thorough) return r;
  const all = PORTS.flatMap((p) => HOSTS.slice(0, 2).map((h) => `http://${h}:${p}`));
  return first([...new Set(all)].filter((b) => !quick.includes(b)), timeout);
}

export async function post(events, timeout = 500) {
  const srv = await findServer({ timeout: 300 });
  if (!srv || !srv.authed) return false;
  try {
    await fetch(`${srv.base}/event`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...keyHeaders() },
      body: JSON.stringify(events),
      signal: AbortSignal.timeout(timeout),
    });
    return true;
  } catch {
    return false;
  }
}

export async function getJSON(srv, p, timeout = 400) {
  const r = await fetch(`${srv.base}${p}`, { headers: keyHeaders(), signal: AbortSignal.timeout(timeout) });
  return r.json();
}

export async function postJSON(srv, p, body, timeout = 1500) {
  const r = await fetch(`${srv.base}${p}`, {
    method: 'POST', headers: { 'content-type': 'application/json', ...keyHeaders() }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout),
  });
  return r.json();
}

export const health = (opts) => findServer(opts);
