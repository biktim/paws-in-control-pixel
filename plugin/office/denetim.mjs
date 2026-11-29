// 🔗 Lucius Fox'un zinciri: günlük denetim kaydı (Arsiv/denetim/<gün>.log).
// Her satırın sonunda "⟐<özet>" vardır; özet, bir önceki satırın özetiyle bu satırın metninden hesaplanır.
// Bir satır silinir, değiştirilir ya da araya satır eklenirse zincir kopar; Mr. Robot bunu her dakika kontrol eder.
// Not: dosyanın sonundan satır silinmesini zincir tek başına göstermez; onu sunucu, son görülen satır sayısını
// ve son özeti hatırlayarak yakalar (butunluk.mjs).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { archiveDir } from './common.mjs';

const pad = (n) => String(n).padStart(2, '0');
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const auditDir = (config) => path.join(archiveDir(config), 'denetim');
export const auditFile = (config, d = new Date()) => path.join(auditDir(config), `${dayOf(d)}.log`);

const SEP = '  ⟐';
const h16 = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
export const genesis = (day) => h16(`AO-DENETIM:${day}`);

function lastLineOf(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const n = Math.min(size, 16384);
    const buf = Buffer.alloc(n);
    fs.readSync(fd, buf, 0, n, size - n);
    const lines = buf.toString('utf8').split('\n').filter(Boolean);
    return lines.length ? lines[lines.length - 1] : null;
  } catch { return null; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch {} }
}
// bir satırın özeti: zincirli satırda ⟐ sonrası, eski (zincirsiz) satırda metnin kendi özeti
export function hashOf(line, day) {
  if (line == null) return genesis(day);
  const k = line.lastIndexOf(SEP);
  return k >= 0 ? line.slice(k + SEP.length).trim() : h16(line);
}

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function lock(file) {
  const l = `${file}.lock`;
  const t0 = Date.now();
  for (;;) {
    try { fs.closeSync(fs.openSync(l, 'wx', 0o600)); return () => { try { fs.unlinkSync(l); } catch {} }; } catch {}
    try { if (Date.now() - fs.statSync(l).mtimeMs > 4000) fs.unlinkSync(l); } catch {}
    if (Date.now() - t0 > 1500) return () => {};
    sleep(4);
  }
}

// Aynı anda birden çok hook yazabilir: kısa bir kilitle sıraya girer, zincir çatallanmaz.
export function appendAudit(config, text, d = new Date()) {
  try {
    fs.mkdirSync(auditDir(config), { recursive: true, mode: 0o700 });
    const file = auditFile(config, d);
    const unlock = lock(file);
    try {
      const body = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}  ${String(text).replace(/[\r\n]+/g, ' ')}`;
      const prev = hashOf(lastLineOf(file), dayOf(d));
      fs.appendFileSync(file, `${body}${SEP}${h16(`${prev}\n${body}`)}\n`, { mode: 0o600 });
    } finally { unlock(); }
  } catch {}
}

// Zinciri baştan sona doğrular. Zincirsiz eski satırlar yalnızca zincir başlamadan önce kabul edilir.
export function verifyAudit(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return { ok: true, lines: 0, chained: 0, missing: true }; }
  const day = path.basename(file, '.log');
  const lines = text.split('\n').filter(Boolean);
  let prev = null, chained = 0, started = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const k = line.lastIndexOf(SEP);
    if (k < 0) {
      if (started) return { ok: false, lines: lines.length, chained, bad: i + 1, why: 'zincirsiz satır eklenmiş' };
      prev = line;
      continue;
    }
    started = true;
    const body = line.slice(0, k);
    const h = line.slice(k + SEP.length).trim();
    if (h !== h16(`${hashOf(prev, day)}\n${body}`)) return { ok: false, lines: lines.length, chained, bad: i + 1, why: 'satır değiştirilmiş ya da araya satır girmiş' };
    chained++;
    prev = line;
  }
  return { ok: true, lines: lines.length, chained, last: lines.length ? hashOf(lines[lines.length - 1], day) : genesis(day) };
}

// node denetim.mjs dogrula [dosya]  → zinciri kendi terminalinde doğrula
if (process.argv[1] && path.basename(process.argv[1]) === 'denetim.mjs') {
  const f = process.argv[3] || process.argv[2];
  if (!f || f === 'dogrula') { console.log('Kullanım: node denetim.mjs dogrula <Arsiv/denetim/YYYY-AA-GG.log>'); process.exit(1); }
  const r = verifyAudit(f);
  console.log(r.ok ? `✓ Zincir sağlam: ${r.lines} satır (${r.chained} zincirli).` : `✗ Zincir koptu: ${r.bad}. satır — ${r.why}.`);
  process.exit(r.ok ? 0 : 2);
}
