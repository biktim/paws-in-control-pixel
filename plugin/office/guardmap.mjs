// 🛡 Güvenlik haritası sayaçları: bugünkü denetim kaydından ve döngü geçmişinden okunur (yalnızca okur).
import fs from 'node:fs';
import path from 'node:path';
import { auditFile } from './denetim.mjs';
import { RUN_DIR } from './net.mjs';
import { DEFAULT_LOOP } from './dongu.mjs';
import { publicStatus } from './posta.mjs';

const HOUR = 3_600_000;
const WEB = new Set(['WebSearch', 'WebFetch']);

// Saf: satırlar + döngü geçmişi → sayaçlar
export function countersFrom(lines, hist, loopCfg = {}, now = Date.now()) {
  const o = { ...DEFAULT_LOOP, ...loopCfg };
  const has = (l, s) => l.includes(s);
  let blocks = 0, traps = 0, injections = 0, loops = 0, cats = 0, allowed = 0;
  for (const raw of lines) {
    const l = String(raw);
    if (has(l, '⛔🪤')) { traps++; blocks++; }
    else if (has(l, '⛔🐈')) { cats++; blocks++; }
    else if (has(l, '⛔')) blocks++;
    else if (has(l, '🧪')) injections++;
    else if (has(l, '🔁')) loops++;
    else if (has(l, '✓')) allowed++;
  }
  const used = (Array.isArray(hist) ? hist : []).filter((h) => WEB.has(h.tool) && now - h.t < HOUR).length;
  return { blocks, traps, injections, loops, cats, allowed, search: { used, budget: o.searchBudgetPerHour }, loopEnabled: o.enabled !== false };
}

export function liveCounters(config, now = Date.now()) {
  let lines = [];
  try { lines = fs.readFileSync(auditFile(config, new Date(now)), 'utf8').split('\n').filter(Boolean); } catch {}
  let hist = [];
  try { hist = JSON.parse(fs.readFileSync(path.join(RUN_DIR, 'dongu.json'), 'utf8')); } catch {}
  return { ...countersFrom(lines, hist, config.guard?.loop ?? {}, now), mail: publicStatus(now) };
}
