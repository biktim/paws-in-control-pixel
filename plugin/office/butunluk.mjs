// 🛡 Mr. Robot'un nöbeti (huzur muhafızı): bütünlük ve denetim zinciri.
//  - Karakter dosyalarının (.claude/agents/*.md), CLAUDE.md'nin, ANAYASA.md'nin ve ofisin kendi kodunun (office/*.mjs,
//    hooks.json, commands/*.md) SHA-256 parmak izi her dakika karşılaştırılır. Onaysız bir değişiklik alarm çaldırır:
//    belgeler için sarı, ofisin kodu için turuncu. Kapının iki kez onayıyla yapılan değişiklik "beklenen" sayılır.
//  - Lucius'un günlük denetim kaydının zinciri doğrulanır; zincir koparsa ya da kayıt kısalırsa turuncu alarm çalar.
// Taban (parmak izleri) ~/.paws-in-control-pixel/run/butunluk.json içinde durur; karakterler bu klasörü okuyamaz.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { HOME_DIR } from './net.mjs';
import { auditFile, dayOf, verifyAudit, appendAudit } from './denetim.mjs';

const STATE = path.join(HOME_DIR, 'run', 'butunluk.json');
const sha = (f) => { try { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); } catch { return null; } };
const list = (dir, re) => { try { return fs.readdirSync(dir).filter((f) => re.test(f)).map((f) => path.join(dir, f)); } catch { return []; } };

export function createIntegrity({ project, pluginDir, config, raise }) {
  const expected = new Map(); // mutlak yol → zaman aşımı
  let state = (() => { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { return null; } })();
  const status = { files: 0, changes: [], chain: { ok: true, lines: 0 }, lastCheck: null, since: Date.now() };

  const watched = () => [
    ...list(path.join(project, '.claude', 'agents'), /\.md$/).map((abs) => ({ abs, level: 1, label: 'karakter dosyası' })),
    ...['CLAUDE.md', 'ANAYASA.md'].map((f) => ({ abs: path.join(project, f), level: 1, label: f === 'CLAUDE.md' ? 'ofis kuralları (CLAUDE.md)' : 'Huzur Anayasası' })),
    ...list(path.join(pluginDir, 'office'), /\.mjs$/).map((abs) => ({ abs, level: 2, label: 'ofisin kodu', plugin: true })),
    { abs: path.join(pluginDir, 'hooks', 'hooks.json'), level: 2, label: 'ofisin kodu (hook listesi)', plugin: true },
    ...list(path.join(pluginDir, 'commands'), /\.md$/).map((abs) => ({ abs, level: 2, label: 'ofis komutu', plugin: true })),
  ];
  const rel = (abs) => { const r = path.relative(project, abs); return r.startsWith('..') ? path.relative(path.dirname(pluginDir), abs) : r; };
  const save = () => { try { fs.mkdirSync(path.dirname(STATE), { recursive: true, mode: 0o700 }); fs.writeFileSync(STATE, JSON.stringify(state), { mode: 0o600 }); } catch {} };
  const log = (line) => appendAudit(config, `🛡  huzur-muhaf.  ${line}`);

  function snapshot() {
    const files = {};
    for (const w of watched()) { const h = sha(w.abs); if (h) files[w.abs] = h; }
    return files;
  }
  function baseline(note) {
    const prevAudit = state?.audit || {};
    state = { project: path.resolve(project), pluginDir: path.resolve(pluginDir), files: snapshot(), audit: prevAudit, at: new Date().toISOString() };
    save();
    if (note) log(note);
  }

  function checkFiles() {
    const now = snapshot();
    const before = state.files || {};
    const meta = new Map(watched().map((w) => [w.abs, w]));
    const changes = [];
    for (const abs of new Set([...Object.keys(before), ...Object.keys(now)])) {
      if (before[abs] === now[abs]) continue;
      const how = !before[abs] ? 'eklendi' : !now[abs] ? 'silindi' : 'değişti';
      const w = meta.get(abs) || { level: abs.startsWith(pluginDir) ? 2 : 1, label: abs.startsWith(pluginDir) ? 'ofisin kodu' : 'karakter dosyası' };
      changes.push({ abs, how, ...w });
    }
    if (!changes.length) return;
    state.files = now;
    save();
    for (const c of changes) {
      const r = rel(c.abs);
      const exp = expected.get(c.abs);
      if (exp && exp > Date.now()) { expected.delete(c.abs); log(`✓ beklenen değişiklik (iki kez onaylı): ${r} ${c.how}`); continue; }
      log(`⚠ onaysız değişiklik: ${r} ${c.how}`);
      status.changes.unshift({ file: r, how: c.how, at: Date.now() });
      status.changes.length = Math.min(status.changes.length, 10);
      raise({
        level: c.level, key: `integrity:${r}`, actor: 'huzur-muhafizi', source: 'Mr. Robot',
        title: `Mr. Robot: ${c.label} ${c.how} — ${r}`,
        detail: c.level >= 2 ? 'Ofisin kendi kodu kapının onayı olmadan değişti. Sen güncellemediysen eklentiyi yeniden kur.'
          : 'Kapının iki kez onayı olmadan değişti. Sen değiştirdiysen "Çözüldü" de; değiştirmediysen Mr. Robot ve Lucius\'a sor.',
      });
    }
  }

  function checkChain() {
    const d = new Date();
    const day = dayOf(d);
    const file = auditFile(config, d);
    const r = verifyAudit(file);
    status.chain = { ok: r.ok, lines: r.lines, chained: r.chained, day };
    const seen = state.audit?.[day];
    let problem = null;
    if (!r.ok) problem = `denetim zinciri ${r.bad}. satırda koptu (${r.why})`;
    else if (seen && r.missing) problem = 'bugünün denetim kaydı silinmiş';
    else if (seen && r.lines < seen.lines) problem = `denetim kaydı kısaldı (${seen.lines} → ${r.lines} satır)`;
    if (problem) {
      status.chain.ok = false;
      raise({ level: 2, key: `chain:${day}`, actor: 'huzur-muhafizi', source: 'Mr. Robot', title: `Mr. Robot: ${problem}`, detail: `Arsiv/denetim/${day}.log — Lucius'tan inceleme iste.` });
      if (r.ok && !r.missing) { state.audit = { [day]: { lines: r.lines, last: r.last } }; save(); } // yeni durumu taban al, tekrar tekrar çalmasın
      return;
    }
    if (!r.missing) { state.audit = { [day]: { lines: r.lines, last: r.last } }; save(); }
  }

  function check() {
    try {
      if (!state || state.project !== path.resolve(project)) baseline('taban parmak izleri alındı');
      else if (state.pluginDir !== path.resolve(pluginDir)) {
        // eklenti güncellendi (yeni sürüm klasörü): kod parmak izleri yeniden alınır, belgeler karşılaştırılmaya devam eder
        const keep = Object.fromEntries(Object.entries(state.files || {}).filter(([k]) => !k.startsWith(state.pluginDir)));
        state.pluginDir = path.resolve(pluginDir);
        state.files = { ...keep, ...Object.fromEntries(Object.entries(snapshot()).filter(([k]) => k.startsWith(pluginDir))) };
        save();
        log('eklenti yeni bir sürümden çalışıyor; kodun parmak izleri yenilendi');
      }
      checkFiles();
      checkChain();
      status.files = Object.keys(state.files || {}).length;
      status.lastCheck = Date.now();
    } catch {}
  }

  check();
  const timer = setInterval(check, 60_000);
  timer.unref?.();
  return {
    check,
    expect(abs) { if (abs) expected.set(path.resolve(abs), Date.now() + 10 * 60_000); },
    status: () => ({ ...status }),
  };
}
