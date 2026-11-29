#!/usr/bin/env node
// Kütüphaneci hook'u (Stop ve SessionEnd): bu oturumun konuşma kaydını yerel arşive kopyalar
// ve okunur bir Markdown sürümünü yazar. Hiçbir şey dışarı gönderilmez.
// Asla hata ile çıkmaz; Claude'u yavaşlatmamak için kısa sürer.
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig, archiveDir, post } from './common.mjs';
import { ensureDir, writePrivate, transcriptToMarkdown, updateIndex, archiveReadme, ymd, pad, slug } from './arsiv-ortak.mjs';

// Toplantı tutanakları ve kripto özetleri de dizine girer (şifreli kasa ve denetim kayıtları girmez)
function indexFolders(root) {
  for (const [folder, source] of [['toplantilar', 'Toplantı'], ['kripto', 'Kripto özeti']]) {
    const dir = path.join(root, folder);
    let files = [];
    try { files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')); } catch { continue; }
    for (const f of files) {
      try {
        const text = fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 3000);
        const title = (text.match(/^#\s+(.+)$/m)?.[1] || f.replace(/\.md$/, '')).slice(0, 90);
        const date = (f.match(/\d{4}-\d{2}-\d{2}/)?.[0]) || ymd(fs.statSync(path.join(dir, f)).mtime);
        updateIndex(root, `${folder}:${f}`, { date, source, title, md: `${folder}/${f}` });
      } catch {}
    }
  }
}

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', async () => {
  try {
    const e = JSON.parse(raw);
    const dir = process.env.CLAUDE_PROJECT_DIR || e.cwd || process.cwd();
    const config = loadConfig(dir);
    if (config.archive?.claudeCode === false || process.env.AGENT_OFFICE_ARCHIVE_OFF === '1'
      || process.env.AGENT_OFFICE_SECRET === '1' || process.env.AGENT_OFFICE_PRIVATE === '1') process.exit(0);
    const src = e.transcript_path;
    if (!src || !fs.existsSync(src)) process.exit(0);
    const root = ensureDir(archiveDir(config));
    archiveReadme(root);

    const jsonl = fs.readFileSync(src, 'utf8');
    const session = String(e.session_id || path.basename(src, '.jsonl'));
    const project = path.basename(dir);
    const { markdown, title, first } = transcriptToMarkdown(jsonl, { project, session });
    const d = first || new Date();
    const folder = path.join(root, 'claude-code', String(d.getFullYear()), pad(d.getMonth() + 1));
    const base = `${ymd(d)}_${slug(project, 24)}_${session.slice(0, 8)}`;
    writePrivate(path.join(folder, `${base}.jsonl`), jsonl);
    writePrivate(path.join(folder, `${base}.md`), markdown);

    // alt agent kayıtları (varsa) aynı klasörün altına
    const subDir = path.join(path.dirname(src), session, 'subagents');
    if (fs.existsSync(subDir)) {
      for (const f of fs.readdirSync(subDir)) {
        if (!f.endsWith('.jsonl')) continue;
        try { writePrivate(path.join(folder, `${base}_alt-agentlar`, f), fs.readFileSync(path.join(subDir, f))); } catch {}
      }
    }

    const rel = path.relative(root, path.join(folder, `${base}.md`)).split(path.sep).join('/');
    const isNew = updateIndex(root, `cc:${session}`, { date: `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`, source: 'Claude Code', project, title, md: rel });
    if (isNew || e.hook_event_name === 'SessionEnd') await post({ hook: 'Archive', name: title.slice(0, 50), file: rel });
    indexFolders(root);
  } catch {}
  process.exit(0);
});
