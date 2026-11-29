#!/usr/bin/env node
// Claude Code her olayda bu betiği çağırır (stdin'de JSON). Olayı YALNIZCA bu bilgisayardaki
// ofis sunucusuna, erişim anahtarıyla gönderir. Asla hata ile çıkmaz ve ~1 saniyeden fazla
// beklemez, böylece Claude yavaşlamaz.
import fs from 'node:fs';
import path from 'node:path';
import { post, trim } from './common.mjs';
import { severityOf, legacyLevel, maxSev } from './severity.mjs';
import { ensureServer } from './ctl.mjs';
import { loadConfig } from './common.mjs';
import { vaultConfigured, appendSealedLine, gorusmeDir } from './kasa.mjs';

// Anayasa madde 16: kimin kiminle görüştüğü yalnızca kütüphaneye, mühürlü yazılır (kasa kuruluysa; değilse yalnızca
// bu bilgisayarda, sadece senin okuyabileceğin bir dosyaya). İçerik değil: tarih, katılanlar, yer ve kısa konu.
function recordMeeting(e) {
  const dir = process.env.CLAUDE_PROJECT_DIR || e.cwd || process.cwd();
  if (!fs.existsSync(path.join(dir, '.agent-office.json'))) return;
  const to = String(e.tool_input?.subagent_type || '').split(':').pop();
  if (!to) return;
  const from = String(e.agent_type || 'manager').split(':').pop();
  const config = loadConfig(dir);
  const who = (id) => (id === 'manager' ? config.managerName || 'Yönetici' : (config.team || []).find((t) => t.id === id)?.person || id);
  const room = (config.team || []).find((t) => t.id === to);
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const rec = {
    tarih: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    katilanlar: [who(from), who(to)], yer: room?.roomName || room?.name || to,
    konu: String(e.tool_input?.description || '').replace(/\s+/g, ' ').slice(0, 80),
  };
  const gdir = gorusmeDir(dir);
  const month = rec.tarih.slice(0, 7);
  if (vaultConfigured()) appendSealedLine(path.join(gdir, `${month}.kasa`), JSON.stringify(rec));
  else { fs.mkdirSync(gdir, { recursive: true, mode: 0o700 }); fs.appendFileSync(path.join(gdir, `${month}.log`), `${JSON.stringify(rec)}\n`, { mode: 0o600 }); }
}

const slimInput = (input) => {
  if (!input || typeof input !== 'object') return undefined;
  const out = {};
  for (const k of ['file_path', 'command', 'pattern', 'url', 'query', 'description', 'subagent_type', 'path']) {
    if (input[k] !== undefined) out[k] = trim(input[k], 200);
  }
  if (input.prompt) out.prompt = trim(input.prompt, 160);
  return out;
};

// Bash natijasida xato bormi (PostToolUse — buyruq ishladi, lekin stderr'da xato bo'lishi mumkin)
const bashTrouble = (resp) => {
  if (!resp || typeof resp !== 'object') return undefined;
  const err = typeof resp.stderr === 'string' ? resp.stderr.trim() : '';
  return err ? trim(err.split('\n').slice(-3).join(' | '), 200) : undefined;
};

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', async () => {
  try {
    const e = JSON.parse(raw);
    const hook = e.hook_event_name;
    // Bodrum (gizli oda): ofise hiçbir içerik gönderilmez; yalnızca başlatıcı betik ışığı yakar/söndürür
    if (process.env.AGENT_OFFICE_SECRET === '1') process.exit(0);
    // Terapist ile özel oturum: içerik yok, yalnızca "dinliyor" durumu
    if (process.env.AGENT_OFFICE_PRIVATE === '1') {
      if (hook === 'SessionStart' || hook === 'SessionEnd') await post({ hook: 'Private', agent: process.env.AGENT_OFFICE_PRIVATE_AGENT === 'psikanalist' ? 'psikanalist' : 'terapist', active: hook === 'SessionStart' });
      process.exit(0);
    }

    // Sunucu yalnızca ofis klasöründe (.agent-office.json olan yerde) kendiliğinden açılır
    if (hook === 'SessionStart' && process.env.AGENT_OFFICE_AUTOSTART !== '0') {
      const dir = process.env.CLAUDE_PROJECT_DIR || e.cwd || process.cwd();
      if (fs.existsSync(path.join(dir, '.agent-office.json'))) await ensureServer(dir, 1500);
    }

    if (hook === 'PreToolUse' && (e.tool_name === 'Task' || e.tool_name === 'Agent')) { try { recordMeeting(e); } catch {} }

    const ev = {
      hook,
      tool: e.tool_name,
      input: slimInput(e.tool_input),
      tool_use_id: e.tool_use_id,
      prompt: trim(e.prompt, 200),
      session_id: e.session_id,
      agent_id: e.agent_id,
      agent_type: e.agent_type,
      error: trim(e.error, 300),
      is_interrupt: e.is_interrupt,
      stderr: e.tool_name === 'Bash' ? bashTrouble(e.tool_response) : undefined,
      cwd: e.cwd,
      // a background sub-agent (Task/Agent tool) returns at once; it really ends later with SubagentStop
      async: hook === 'PostToolUse' && e.tool_response && typeof e.tool_response === 'object'
        && (e.tool_response.isAsync === true || e.tool_response.status === 'async_launched') ? true : undefined,
    };
    if (ev.stderr) {
      const s = severityOf(ev.stderr) ?? 'info';
      ev.stderr_severity = s;
      ev.stderr_level = legacyLevel(s);
    }
    if (hook === 'PostToolUseFailure') {
      // muvaffaqiyatsiz tool → o'rtacha; Bash buyrug'i non-zero exit → katta; xato matni yuqoriroq bo'lsa — o'sha
      const base = e.tool_name === 'Bash' && /^Exit code [1-9]/.test(String(e.error || '')) ? 'major' : 'moderate';
      const fromText = severityOf(String(e.error || '').split('\n').slice(1).join('\n')) ?? 'info';
      ev.severity = maxSev(base, fromText);
    }
    if (hook === 'StopFailure') ev.severity = 'major';
    await post(ev);
  } catch {} // ofis yopiq yoki kirish buzuq: Claude ishlayveradi
  process.exit(0);
});
