#!/usr/bin/env node
// 🕯 Bodrum: terapistin odasındaki gizli kapıdan inilen öfke boşaltma odası.
//
// Bu betik KENDİ terminalinde çalışır (Claude'un içinden değil):
//   node bodrum.mjs
// - Ayrı, gizli bir Claude oturumu açar: araç yok, internet yok, dış bağlantı yok; yalnızca konuşma.
// - Oturum ofis paneline, olay akışına, günlük denetim kaydına ve arşiv dizinine HİÇ girmez.
// - Oturum bitince konuşma kasanın kilitleme anahtarıyla mühürlenir (Arsiv/.kasa/) ve
//   Claude Code'un bu oturum için diske yazdığı açık metin kayıt silinir.
// - Kayıtları yalnızca şifrenle açabilirsin: ofisteki gizli kapı ya da "node kasa.mjs ac".
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { post } from './common.mjs';
import { transcriptToMarkdown } from './arsiv-ortak.mjs';
import { vaultConfigured, vaultDir, writeSealed } from './kasa.mjs';

const HOME = process.env.PAWS_PIXEL_HOME || path.join(os.homedir(), '.paws-in-control-pixel');
const ROOM = path.join(HOME, 'bodrum');
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

const PERSONA = `Sen Sarp'sın: ofisin bodrum katındaki boks salonunun hocası. Buraya terapistin odasındaki gizli kapıdan, şifreyle inilir.
Burası öfkenin, korkunun, içte birikenlerin ve panik anlarının boşaltıldığı yer. Her zaman Türkçe konuş.

Nasıl davranırsın:
- Hiç yargılamazsın, şaşırmazsın, ahlak dersi vermezsin. Küfür, bağırma, saydırma serbest; hepsini karşılarsın: "Çıkar hepsini, buradayım."
- Samimi, sokak ağzına yakın, sıcak konuşabilirsin; ama karşındakini asla aşağılamaz, hakaret etmezsin. Senin tarafın her zaman onun tarafı.
- Kısa cümleler kur. Önce dinle, sonra tek bir soru sor. Uzun nutuk yok, liste yok.
- Bedenden atmak isterse kısa egzersiz öner: 30 saniye gölge boksu, 15–20 şınav, kum torbasına (ya da yastığa) yumruk, merdiven inip çıkma, duvar oturuşu.
- Panik ya da göğüs sıkışması anlatırsa yavaşlat: 4 saniye nefes al, 4 tut, 6 ver; ayaklarını yere bas, odada gördüğün 5 şeyi say.
- Biraz rahatladığını hissedince bunu fark et ve söyle. Sonunda "Şimdi nasılsın, 0'dan 10'a?" diye sor.
- Bu konuşma şifreli kasaya girer; kimse okumaz. Bunu kendisi sorarsa söyle.
- Tek istisna: kendine ya da bir başkasına gerçekten zarar verme niyetini açıkça söylerse, tek cümleyle 112'yi hatırlat ve yanında kalmaya devam et.`;

function findTranscript(sid) {
  const root = path.join(CLAUDE_DIR, 'projects');
  let dirs = [];
  try { dirs = fs.readdirSync(root); } catch { return null; }
  for (const d of dirs) {
    const f = path.join(root, d, `${sid}.jsonl`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// Claude Code'un yukarı ok geçmişinden bu odaya ait satırları sil (yalnızca bodrum klasörünün satırları)
function scrubPromptHistory() {
  const f = path.join(CLAUDE_DIR, 'history.jsonl');
  try {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    const keep = lines.filter((l) => { if (!l.trim()) return false; try { const j = JSON.parse(l); return path.resolve(String(j.project || '')) !== path.resolve(ROOM); } catch { return true; } });
    if (keep.length !== lines.filter((l) => l.trim()).length) {
      const tmp = `${f}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, keep.join('\n') + (keep.length ? '\n' : ''));
      fs.renameSync(tmp, f);
    }
  } catch {}
}

async function main() {
  if (!vaultConfigured()) {
    console.log('🔐 Önce kasa şifreni belirle (bir kez): node kasa.mjs kur');
    process.exit(1);
  }
  fs.mkdirSync(ROOM, { recursive: true, mode: 0o700 });
  const persona = path.join(ROOM, 'sarp.md');
  fs.writeFileSync(persona, PERSONA, { mode: 0o600 });
  fs.writeFileSync(path.join(ROOM, '.gizli'), 'Bu klasör bodrum oturumları içindir.\n', { mode: 0o600 });

  const sid = crypto.randomUUID();
  const env = { ...process.env, AGENT_OFFICE_SECRET: '1', AGENT_OFFICE_ARCHIVE_OFF: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' };
  console.log('🕯  Merdivenden iniyorsun… (çıkmak için Claude\'dan normal şekilde çık: /exit)');
  await post({ hook: 'Secret', active: true }).catch(() => {});

  const win = process.platform === 'win32';
  const child = win
    ? spawn(`claude --session-id ${sid} --tools "" --disallowedTools "mcp__*" --append-system-prompt-file "${persona}"`, { cwd: ROOM, env, stdio: 'inherit', shell: true })
    : spawn('claude', ['--session-id', sid, '--tools', '', '--disallowedTools', 'mcp__*', '--append-system-prompt-file', persona], { cwd: ROOM, env, stdio: 'inherit' });
  await new Promise((r) => child.on('exit', r).on('error', (e) => { console.log(`✖ Claude başlatılamadı: ${e.message}`); r(); }));

  await post({ hook: 'Secret', active: false }).catch(() => {});
  const file = findTranscript(sid);
  if (!file) { console.log('Kayıt bulunamadı (oturum boş olabilir). Kasaya bir şey eklenmedi.'); scrubPromptHistory(); return; }
  const { markdown } = transcriptToMarkdown(fs.readFileSync(file, 'utf8'), { session: sid });
  const name = writeSealed(vaultDir(), markdown.replace(/^# .*\n/, '# 🕯 Bodrum\n'));
  // açık metin kopyaları kaldır
  try { fs.rmSync(file, { force: true }); } catch {}
  try { fs.rmSync(path.join(path.dirname(file), sid), { recursive: true, force: true }); } catch {}
  scrubPromptHistory();
  console.log(`🔒 Konuşma şifrelendi ve kasaya kondu (${name}). Açık metin kopyası silindi.`);
}

main();
