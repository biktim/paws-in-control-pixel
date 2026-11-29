// Arşiv yardımcıları: Claude Code konuşmalarını ve claude.ai dışa aktarımlarını okunur Markdown'a çevirir,
// arşiv dizinini (DIZIN.md) günceller. Her şey yerel diske yazılır, hiçbir yere gönderilmez.
import fs from 'node:fs';
import path from 'node:path';

export const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const slug = (s, n = 40) => String(s || '').toLocaleLowerCase('tr-TR')
  .replace(/[çc]/g, 'c').replace(/ğ/g, 'g').replace(/[ıi]/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n) || 'konusma';

export function ensureDir(d) { fs.mkdirSync(d, { recursive: true, mode: 0o700 }); return d; }

export function writePrivate(file, data) {
  ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data, { mode: 0o600 });
  fs.renameSync(tmp, file);
}

// <system-reminder> gibi iç etiketleri ve gürültüyü temizle
export function cleanText(t) {
  return String(t ?? '')
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<local-command-(stdout|stderr)>[\s\S]*?<\/local-command-\1>/g, '')
    .replace(/<command-(name|message|args)>([\s\S]*?)<\/command-\1>/g, (_, k, v) => (k === 'name' ? `\`${v.trim()}\` ` : v.trim()))
    .trim();
}

const toolLine = (b) => {
  const i = b.input || {};
  const what = i.file_path || i.path || i.command || i.url || i.query || i.pattern || i.description || i.subagent_type || '';
  const who = b.name === 'Task' || b.name === 'Agent' ? ` → ${i.subagent_type || 'agent'}` : '';
  return `> 🔧 \`${b.name}\`${who} ${String(what).replace(/\s+/g, ' ').slice(0, 140)}`;
};

// Claude Code JSONL kaydını okunur Markdown'a çevirir
export function transcriptToMarkdown(jsonl, meta = {}) {
  const out = [];
  let title = null;
  let first = null, last = null;
  for (const line of jsonl.split('\n')) {
    if (!line.trim()) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.isMeta || e.isSidechain) continue;
    const ts = e.timestamp ? new Date(e.timestamp) : null;
    if (ts && !Number.isNaN(+ts)) { first ??= ts; last = ts; }
    const msg = e.message;
    if (!msg || (e.type !== 'user' && e.type !== 'assistant')) continue;
    const blocks = typeof msg.content === 'string' ? [{ type: 'text', text: msg.content }] : Array.isArray(msg.content) ? msg.content : [];
    const texts = [];
    const tools = [];
    for (const b of blocks) {
      if (b.type === 'text') { const t = cleanText(b.text); if (t) texts.push(t); }
      else if (b.type === 'tool_use') tools.push(toolLine(b));
    }
    if (!texts.length && !tools.length) continue;
    const when = ts ? ` — ${hm(ts)}` : '';
    if (e.type === 'user') {
      if (!texts.length) continue; // araç sonuçları
      if (/^\s*<(task-notification|agent-message)\b/.test(texts[0])) continue;
      title ??= texts[0].replace(/\s+/g, ' ').slice(0, 90);
      out.push(`### 🧑 Sen${when}\n\n${texts.join('\n\n')}\n`);
    } else {
      if (texts.length) out.push(`### 🤖 Claude${when}\n\n${texts.join('\n\n')}\n`);
      if (tools.length) out.push(tools.join('\n') + '\n');
    }
  }
  const head = [
    `# ${title || 'Konuşma'}`,
    '',
    `- Kaynak: Claude Code${meta.project ? ` · proje: \`${meta.project}\`` : ''}`,
    first ? `- Tarih: ${ymd(first)} ${hm(first)}${last ? ` → ${hm(last)}` : ''}` : null,
    meta.session ? `- Oturum: \`${meta.session}\`` : null,
    '',
    '---',
    '',
  ].filter((x) => x !== null);
  return { markdown: head.join('\n') + out.join('\n'), title: title || 'Konuşma', first, last };
}

// claude.ai dışa aktarımındaki tek bir konuşmayı Markdown'a çevirir
export function claudeAiToMarkdown(conv) {
  const created = conv.created_at ? new Date(conv.created_at) : null;
  const msgs = conv.chat_messages || conv.messages || [];
  const out = [];
  for (const m of msgs) {
    const ts = m.created_at ? new Date(m.created_at) : null;
    let text = '';
    if (Array.isArray(m.content) && m.content.length) text = m.content.filter((b) => b.type === 'text' && b.text).map((b) => b.text).join('\n\n');
    if (!text) text = m.text || '';
    text = cleanText(text);
    const files = [...(m.attachments || []), ...(m.files || [])].map((f) => f.file_name || f.name).filter(Boolean);
    if (!text && !files.length) continue;
    const who = m.sender === 'human' || m.role === 'user' ? '🧑 Sen' : '🤖 Claude';
    out.push(`### ${who}${ts && !Number.isNaN(+ts) ? ` — ${ymd(ts)} ${hm(ts)}` : ''}\n\n${text}${files.length ? `\n\n📎 ${files.join(', ')}` : ''}\n`);
  }
  const title = conv.name || (out[0] || '').replace(/^###.*\n\n/, '').slice(0, 80) || 'Konuşma';
  const head = [`# ${title}`, '', `- Kaynak: claude.ai`, created ? `- Tarih: ${ymd(created)} ${hm(created)}` : null, conv.uuid ? `- Kimlik: \`${conv.uuid}\`` : null, '', '---', ''].filter((x) => x !== null);
  return { markdown: head.join('\n') + out.join('\n'), title, created, count: out.length };
}

// Dizin: index.json + okunur DIZIN.md
export function updateIndex(root, key, entry) {
  const idxFile = path.join(root, 'index.json');
  let idx = {};
  try { idx = JSON.parse(fs.readFileSync(idxFile, 'utf8')); } catch {}
  const isNew = !idx[key];
  idx[key] = { ...(idx[key] || {}), ...entry };
  writePrivate(idxFile, JSON.stringify(idx, null, 1));
  const rows = Object.values(idx).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const md = [
    '# 📜 Arşiv dizini',
    '',
    `Toplam ${rows.length} konuşma. Bu dosyayı kütüphaneci (arsivci) agent'ı ve arşiv betikleri günceller.`,
    '',
    '| Tarih | Kaynak | Başlık | Dosya |',
    '| --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.date || ''} | ${r.source || ''}${r.project ? ` · ${r.project}` : ''} | ${String(r.title || '').replace(/\|/g, '/').slice(0, 80)} | [${path.basename(r.md || '')}](${r.md || ''}) |`),
    '',
  ].join('\n');
  writePrivate(path.join(root, 'DIZIN.md'), md);
  return isNew;
}

export function archiveReadme(root) {
  const f = path.join(root, 'BENI-OKU.md');
  if (fs.existsSync(f)) return;
  writePrivate(f, [
    '# Arşiv',
    '',
    'Bu klasör yalnızca bu bilgisayarda durur. Hiçbir yere gönderilmez.',
    '',
    '- `claude-code/` — Claude Code konuşmaları (ham `.jsonl` + okunur `.md`), her oturum bittiğinde otomatik',
    '- `claude-ai/` — claude.ai\'dan dışa aktardığın sohbetler (`arsiv-ice-aktar` ile)',
    '- `kripto/` — kripto agent\'ının günlük özetleri',
    '- `guvenlik/kapi-kayitlari.jsonl` — kapı nöbetçisinin kayıtları',
    '- `DIZIN.md` — tüm konuşmaların listesi',
    '',
    'İpucu: diskinde şifreleme (Windows: BitLocker, macOS: FileVault) açık olsun.',
    '',
  ].join('\n'));
}
