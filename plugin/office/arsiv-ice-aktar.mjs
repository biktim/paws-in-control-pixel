#!/usr/bin/env node
// claude.ai dışa aktarımını yerel arşive alır.
//   node arsiv-ice-aktar.mjs <indirilen .zip | açılmış klasör | conversations.json> [ofis klasörü]
// claude.ai → Ayarlar → Gizlilik → Verileri dışa aktar ile gelen zip'i doğrudan verebilirsin;
// zip, Node'un kendi zlib'i ile burada açılır (hiçbir şey indirilmez, hiçbir yere gönderilmez).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { loadConfig, archiveDir, post } from './common.mjs';
import { ensureDir, writePrivate, claudeAiToMarkdown, updateIndex, archiveReadme, ymd, hm, pad, slug } from './arsiv-ortak.mjs';

// --- küçük bir zip okuyucu (yalnızca okunur, stored + deflate) ---
function readZipEntry(buf, wanted) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Zip dosyası okunamadı (bozuk ya da zip değil).');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    if (wanted(name)) {
      const lNameLen = buf.readUInt16LE(local + 26), lExtraLen = buf.readUInt16LE(local + 28);
      const start = local + 30 + lNameLen + lExtraLen;
      const data = buf.subarray(start, start + csize);
      if (method === 0) return { name, data: Buffer.from(data) };
      if (method === 8) return { name, data: zlib.inflateRawSync(data) };
      throw new Error(`Desteklenmeyen sıkıştırma (${method}): ${name}`);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function loadConversations(input) {
  const st = fs.statSync(input);
  if (st.isDirectory()) {
    const f = path.join(input, 'conversations.json');
    if (!fs.existsSync(f)) throw new Error(`Klasörde conversations.json yok: ${input}`);
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  }
  if (/\.zip$/i.test(input)) {
    const e = readZipEntry(fs.readFileSync(input), (n) => /(^|\/)conversations\.json$/.test(n));
    if (!e) throw new Error('Zip içinde conversations.json bulunamadı.');
    return JSON.parse(e.data.toString('utf8'));
  }
  return JSON.parse(fs.readFileSync(input, 'utf8'));
}

const [, , input, officeDir] = process.argv;
if (!input || !fs.existsSync(input)) {
  console.log('Kullanım: node arsiv-ice-aktar.mjs <claude.ai dışa aktarım .zip | klasör | conversations.json> [ofis klasörü]');
  process.exit(1);
}
const config = loadConfig(officeDir || process.env.CLAUDE_PROJECT_DIR || process.cwd());
const root = ensureDir(archiveDir(config));
archiveReadme(root);
let convs;
try { convs = loadConversations(input); } catch (err) { console.log(`✖ ${err.message}`); process.exit(1); }
if (!Array.isArray(convs)) { console.log('✖ Beklenmeyen biçim: conversations.json bir liste olmalı.'); process.exit(1); }

let added = 0, updated = 0, empty = 0;
for (const c of convs) {
  const { markdown, title, created, count } = claudeAiToMarkdown(c);
  if (!count) { empty++; continue; }
  const d = created && !Number.isNaN(+created) ? created : new Date();
  const id = String(c.uuid || `${+d}`);
  const folder = path.join(root, 'claude-ai', String(d.getFullYear()), pad(d.getMonth() + 1));
  const file = path.join(folder, `${ymd(d)}_${slug(title, 40)}_${id.slice(0, 8)}.md`);
  writePrivate(file, markdown);
  const rel = path.relative(root, file).split(path.sep).join('/');
  const isNew = updateIndex(root, `ai:${id}`, { date: `${ymd(d)} ${hm(d)}`, source: 'claude.ai', title, md: rel });
  if (isNew) added++; else updated++;
}
console.log(`✔ claude.ai arşivi alındı: ${added} yeni, ${updated} güncellendi${empty ? `, ${empty} boş konuşma atlandı` : ''}.`);
console.log(`  Klasör: ${path.join(root, 'claude-ai')}`);
console.log(`  Dizin:  ${path.join(root, 'DIZIN.md')}`);
await post({ hook: 'Archive', name: `claude.ai: ${added} yeni konuşma`, file: 'claude-ai/' }).catch(() => {});
