// 🔁 Leslie'nin döngü ve bütçe nöbeti (katman 9).
//   • Aynı araç + aynı girdi son 10 çağrıda 3 kez geçerse sarı uyarı, 5 kez geçerse ofis sahibinin iki kez onayı istenir.
//   • Aynı web araması/adresi 24 saat içinde ikinci kez istenirse reddedilir (önceki sonucu kullan; token harcama).
//   • Saatlik arama bütçesi: varsayılan 20 çağrı. %80'inde sarı uyarı, dolunca onay ister.
// Geçmiş ~/.paws-in-control-*/run/dongu.json içinde tutulur (karakterler bu klasörü okuyamaz). Hiçbir içerik saklanmaz,
// yalnızca girdinin kısa özeti (hash) saklanır.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { RUN_DIR } from './net.mjs';

export const DEFAULT_LOOP = { loopWarn: 3, loopBlock: 5, window: 10, searchBudgetPerHour: 20, dedupeSearchHours: 24, enabled: true };
const WEB = new Set(['WebSearch', 'WebFetch']);
const FILE = path.join(RUN_DIR, 'dongu.json');
const HOUR = 3_600_000;
const QUIET = new Set(['Read', 'Glob', 'Grep']); // okuma tekrarları normaldir: yalnızca 'block' eşiğinde sayılır

// Girdinin kısa özeti: boşluk/büyük harf farkı sayılmaz
export function keyOf(tool, input = {}) {
  const raw = tool === 'WebSearch' ? input.query : tool === 'WebFetch' ? input.url
    : input.command ?? input.file_path ?? input.path ?? input.pattern ?? JSON.stringify(input);
  const norm = String(raw ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  return `${tool}:${crypto.createHash('sha1').update(norm).digest('hex').slice(0, 12)}`;
}

// Saf karar: history = [{k, t, tool, s}] (eskiden yeniye), ev = {k, t, tool, s}
export function loopCheck(history, ev, opts = {}) {
  const o = { ...DEFAULT_LOOP, ...opts };
  if (o.enabled === false) return null;
  const last = history.filter((h) => h.s === ev.s).slice(-(o.window - 1));
  const same = last.filter((h) => h.k === ev.k).length + 1; // bu çağrı dahil
  if (WEB.has(ev.tool)) {
    const dup = history.some((h) => h.k === ev.k && ev.t - h.t < o.dedupeSearchHours * HOUR);
    if (dup) return { kind: 'dup', count: same, reason: `Aynı ${ev.tool === 'WebSearch' ? 'arama' : 'adres'} son ${o.dedupeSearchHours} saatte zaten yapıldı. Önceki sonucu kullan; yeni bir bilgi gerekiyorsa sorguyu değiştir (token ve bütçe harcama).` };
    const used = history.filter((h) => WEB.has(h.tool) && ev.t - h.t < HOUR).length + 1;
    if (used > o.searchBudgetPerHour) return { kind: 'budget', count: used, reason: `Saatlik internet bütçesi doldu (${o.searchBudgetPerHour} çağrı). Devam etmek için ofis sahibinin onayı gerekir.` };
    if (used >= Math.ceil(o.searchBudgetPerHour * 0.8)) return { kind: 'budget-warn', count: used, reason: `İnternet bütçesinin %80'i kullanıldı (${used}/${o.searchBudgetPerHour} bu saat).` };
  }
  if (same >= o.loopBlock) return { kind: 'block', count: same, reason: `Aynı işlem son ${o.window} çağrıda ${same}. kez denendi; döngüye girmiş olabilir. Devam etmek için ofis sahibinin onayı gerekir.` };
  if (same >= o.loopWarn && !QUIET.has(ev.tool)) return { kind: 'warn', count: same, reason: `Aynı işlem son ${o.window} çağrıda ${same}. kez denendi (döngü şüphesi).` };
  return null;
}

const readHist = () => { try { const h = JSON.parse(fs.readFileSync(FILE, 'utf8')); return Array.isArray(h) ? h : []; } catch { return []; } };
// Çağrıyı kaydeder ve kararı döndürür. Hata olursa sessizce null (kapıyı asla düşürmez).
export function recordAndCheck(e, opts = {}, now = Date.now()) {
  try {
    const tool = e.tool_name || '';
    if (!tool) return null;
    const ev = { k: keyOf(tool, e.tool_input || {}), t: now, tool, s: String(e.session_id || 'x').slice(0, 16) };
    let hist = readHist().filter((h) => now - h.t < 25 * HOUR);
    const res = loopCheck(hist, ev, opts);
    hist.push(ev);
    if (hist.length > 400) hist = hist.slice(-400);
    fs.mkdirSync(RUN_DIR, { recursive: true, mode: 0o700 });
    fs.writeFileSync(FILE, JSON.stringify(hist), { mode: 0o600 });
    return res;
  } catch { return null; }
}
