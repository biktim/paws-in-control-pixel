// 🚨 Ofisin alarm motoru (sunucunun içinde çalışır).
//   1 🟡 Sarı    — Dikkat: kapı bir internet/ağ/MCP denemesini engelledi, bir agent Alarm/ klasörüne not bıraktı.
//   2 🟠 Turuncu — Tehlike: gizli dosya ya da yıkıcı komut denemesi, bir tuzağa basılması (🪤), dışarı kişisel bilgi
//                 gönderme denemesi, denetim zincirinin kopması; aynı agent 10 dakikada 3 kez engellendi.
//   3 🔴 Kırmızı — Kriz: bir kediye bir şey oldu. Kediler ofisin korkuluklarıdır:
//        Duman  → kapı nöbetçisi (hook ve guard ayarı)
//        Tarçın → gizli dosya kuralları (.claude/settings.json içindeki deny listesi)
//        Pamuk  → ofis kilidi (anahtar dosyası ve klasör izinleri)
//      Biri bozulursa ya da bir agent onu değiştirmeye kalkarsa en güçlü alarm çalar.
// Çözülmeyen alarm kendiliğinden üst seviyeye çıkar (varsayılan 10 + 10 dakika). Alarmı yalnızca tarayıcıdaki
// sen "Çözüldü" diyerek kapatabilirsin. Her şey günlük denetim kaydına tek satırla yazılır.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { archiveDir } from './common.mjs';
import { appendAudit } from './denetim.mjs';
import { RUN_DIR, STATE_FILE } from './net.mjs';

const pad = (n) => String(n).padStart(2, '0');
const NAMES = { 1: 'SARI', 2: 'TURUNCU', 3: 'KIRMIZI' };
export const CAT_GUARDS = { Duman: 'kapı nöbetçisi', 'Tarçın': 'gizli dosya kuralları', Pamuk: 'ofis kilidi' };

export function createAlarms({ config, project, broadcast, hooksFile }) {
  const alarms = new Map();
  const minutes = Array.isArray(config.alarms?.escalateMinutes) ? config.alarms.escalateMinutes : [10, 10];
  const after = (level) => Math.max(1, Number(minutes[level - 1] ?? 10)) * 60_000;
  const recent = new Map(); // actor → [zaman damgaları] (tekrarlayan engeller)

  function log(line) { appendAudit(config, line); }
  const pub = (a) => ({ hook: 'Alarm', id: a.id, level: a.level, title: a.title, detail: a.detail, actor: a.actor, source: a.source, cat: a.cat, trap: a.trap, at: a.at, escalateAt: a.escalateAt });

  function raise(b) {
    const level = Math.max(1, Math.min(3, Number(b.level) || 1));
    const key = b.key ? String(b.key).slice(0, 80) : null;
    const now = Date.now();
    // tekrarlayan engel: aynı agent 10 dakikada 3 kez engellenirse en az turuncu
    let repeats = 0;
    const actorId = b.actor ? String(b.actor).slice(0, 40) : null;
    if (b.deny && actorId) {
      const list = (recent.get(actorId) || []).filter((t) => now - t < 10 * 60_000);
      list.push(now); recent.set(actorId, list); repeats = list.length;
    }
    // aynı anahtarla açık bir alarm varsa: tekrarı say, gerekiyorsa seviyesini yükselt
    const same = key && [...alarms.values()].find((a) => a.key === key);
    if (same) {
      same.count += 1;
      if (level > same.level) setLevel(same, level, 'daha ciddi bir olay');
      else if (repeats >= 3 && same.level < 2) setLevel(same, 2, `${actorId} 10 dakikada ${repeats} kez engellendi`);
      return same;
    }
    const a = {
      id: crypto.randomBytes(4).toString('hex'), level, key, count: 1, at: now,
      title: String(b.title || 'Alarm').slice(0, 160), detail: String(b.detail || '').slice(0, 300),
      actor: b.actor ? String(b.actor).slice(0, 40) : null, source: String(b.source || 'kapı').slice(0, 40), cat: b.cat ? String(b.cat).slice(0, 20) : null,
      trap: b.trap ? String(b.trap).slice(0, 20) : null,
    };
    a.escalateAt = a.level < 3 ? now + after(a.level) : null;
    alarms.set(a.id, a);
    log(`🚨${a.level} ${NAMES[a.level]}  ${a.actor ?? '-'}  ${a.title}`);
    broadcast(pub(a));
    if (repeats >= 3 && a.level < 2) setLevel(a, 2, `${actorId} 10 dakikada ${repeats} kez engellendi`);
    return a;
  }
  function setLevel(a, level, why) {
    a.level = Math.min(3, level);
    a.escalateAt = a.level < 3 ? Date.now() + after(a.level) : null;
    log(`🚨${a.level} ${NAMES[a.level]}  ${a.actor ?? '-'}  ${a.title} (yükseldi: ${why})`);
    broadcast(pub(a));
  }
  function resolve(id, by = 'ofis sahibi') {
    const a = alarms.get(id);
    if (!a) return false;
    alarms.delete(id);
    log(`✅  alarm çözüldü (${by}): ${a.title}`);
    broadcast({ hook: 'AlarmDone', id });
    return true;
  }
  // çözülmeyen alarm yükselir
  setInterval(() => {
    const now = Date.now();
    for (const a of alarms.values()) if (a.escalateAt && now >= a.escalateAt && a.level < 3) setLevel(a, a.level + 1, `${Math.round(after(a.level) / 60000)} dakikadır çözülmedi`);
  }, 15_000).unref?.();

  // ---- kedilerin sağlık kontrolü (korkuluklar) ----
  const catName = (want) => (config.cats || []).map((c) => c.name).find((n) => n === want) || want;
  const checks = [
    ['Duman', () => {
      if (config.guard?.enabled === false) return 'kapı nöbetçisi ayarda kapatılmış (guard.enabled: false)';
      try {
        const h = JSON.parse(fs.readFileSync(hooksFile, 'utf8')).hooks || {};
        const has = (ev) => JSON.stringify(h[ev] || []).includes('kapi.mjs');
        if (!has('PreToolUse')) return 'kapı nöbetçisi hook listesinden çıkarılmış';
        if (!has('PostToolUse')) return 'tuzak gözcüsü (PostToolUse) hook listesinden çıkarılmış';
      } catch { return 'hook dosyası okunamıyor'; }
      return null;
    }],
    ['Tarçın', () => {
      const f = path.join(project, '.claude', 'settings.json');
      let s; try { s = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return 'ofisin .claude/settings.json dosyası yok ya da bozuk'; }
      const deny = (s.permissions?.deny || []).join(' ');
      if (!/\.paws-in-control-pixel\/run/.test(deny) || !/\.env/.test(deny)) return 'gizli dosya kuralları (deny listesi) eksik';
      if (/tuzaklar\.json/.test(JSON.stringify(s.permissions?.allow || []))) return 'tuzak listesi okumaya açılmış';
      return null;
    }],
    ['Pamuk', () => {
      if (process.platform === 'win32') return null;
      try {
        if ((fs.statSync(RUN_DIR).mode & 0o077) !== 0) return 'anahtar klasörünün izinleri gevşemiş';
        if ((fs.statSync(STATE_FILE).mode & 0o077) !== 0) return 'anahtar dosyasının izinleri gevşemiş';
      } catch { /* sunucu henüz yazmadıysa sorun değil */ }
      return null;
    }],
  ];
  function checkCats() {
    for (const [cat, fn] of checks) {
      let why = null;
      try { why = fn(); } catch (e) { why = String(e.message || e); }
      const key = `cat:${cat}`;
      const open = [...alarms.values()].find((a) => a.key === key);
      if (why && !open) raise({ level: 3, key, cat: catName(cat), title: `${catName(cat)}'a bir şey oldu: ${why}`, source: 'kedi', detail: CAT_GUARDS[cat] });
    }
  }
  function catStatus() {
    return checks.map(([cat, fn]) => { let why = null; try { why = fn(); } catch (e) { why = String(e.message || e); } return { cat: catName(cat), guards: CAT_GUARDS[cat], ok: !why, why }; });
  }
  setTimeout(checkCats, 5000).unref?.();
  setInterval(checkCats, 30_000).unref?.();

  // ---- agentların bıraktığı alarm notları: <ofis>/Alarm/*.md (en fazla turuncu) ----
  const inbox = path.join(project, 'Alarm');
  function scanInbox() {
    let files = [];
    try { files = fs.readdirSync(inbox).filter((f) => f.endsWith('.md') && !/^readme\.md$/i.test(f)); } catch { return; }
    for (const f of files.slice(0, 20)) {
      const p = path.join(inbox, f);
      try {
        const text = fs.readFileSync(p, 'utf8').slice(0, 4000);
        const fm = Object.fromEntries((text.match(/^---\n([\s\S]*?)\n---/)?.[1] || '').split('\n').map((l) => l.split(/:\s*/)).filter((x) => x.length >= 2).map(([k, ...v]) => [k.trim(), v.join(':').trim().replace(/^"|"$/g, '')]));
        raise({ level: Math.min(2, Number(fm.seviye) || 1), title: fm.baslik || f.replace(/\.md$/, ''), actor: fm.kim || null, source: 'not', detail: text.replace(/^---[\s\S]*?---\n?/, '').trim().slice(0, 300) });
        fs.mkdirSync(path.join(inbox, 'islenen'), { recursive: true });
        fs.renameSync(p, path.join(inbox, 'islenen', f));
      } catch {}
    }
  }
  setInterval(scanInbox, 15_000).unref?.();

  return { alarms, raise, resolve, list: () => [...alarms.values()].map((a) => pub(a)), checkCats, catStatus };
}
