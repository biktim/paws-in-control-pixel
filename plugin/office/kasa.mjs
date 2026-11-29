#!/usr/bin/env node
// 🔐 Kasa: bodrumdaki konuşmaların şifreli kaydı.
//
// Nasıl çalışır?
//  - "kur" komutuyla bir şifre belirlersin (yalnızca KENDİ terminaline yazılır; Claude'a asla yazma).
//  - Bir anahtar çifti üretilir: kilitleme anahtarı açıkta durur, açma anahtarı senin şifrenle şifrelenir.
//  - Bodrum oturumu bitince kayıt kilitleme anahtarıyla mühürlenir (şifre gerekmez) ve
//    Arsiv/.kasa/ içine yazılır. Okumak için ŞİFRE gerekir: "ac" komutu ya da ofisteki gizli kapı.
//  - Şifreli kayıtlar arşiv dizinine, günlük denetim kaydına ve toplantı raporlarına girmez.
//
// Kullanım:
//   node kasa.mjs kur            şifre belirle (bir kez)
//   node kasa.mjs ac [adet]      son kayıtları terminalde aç (varsayılan 5)
//   node kasa.mjs durum          kasa kurulu mu, kaç kayıt var
//   node kasa.mjs gorusmeler [ay]  mühürlü görüşme kayıtlarını aç (kim kiminle görüştü; Anayasa madde 16)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadConfig, archiveDir } from './common.mjs';

const HOME = process.env.PAWS_PIXEL_HOME || path.join(os.homedir(), '.paws-in-control-pixel');
export const KASA_FILE = path.join(HOME, 'kasa', 'kasa.json');
const KDF = { N: 1 << 15, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };
const b64 = (b) => Buffer.from(b).toString('base64');
const unb64 = (s) => Buffer.from(String(s), 'base64');

export const vaultConfigured = () => fs.existsSync(KASA_FILE);

export function vaultDir(projectDir) {
  const ptr = (() => { try { return JSON.parse(fs.readFileSync(path.join(HOME, 'office.json'), 'utf8')); } catch { return null; } })();
  const dir = projectDir ? archiveDir(loadConfig(projectDir)) : ptr?.archiveDir || archiveDir(loadConfig(process.cwd()));
  return path.join(dir, '.kasa');
}

export function setupVault(password) {
  if (!password || password.length < 6) throw new Error('Şifre en az 6 karakter olmalı.');
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 3072, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 32, KDF);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(privateKey, 'utf8'), c.final()]);
  const data = { v: 1, publicKey, kdf: { salt: b64(salt), N: KDF.N, r: KDF.r, p: KDF.p }, iv: b64(iv), tag: b64(c.getAuthTag()), enc: b64(enc) };
  fs.mkdirSync(path.dirname(KASA_FILE), { recursive: true, mode: 0o700 });
  fs.writeFileSync(KASA_FILE, JSON.stringify(data, null, 1), { mode: 0o600 });
}

function readVault() { return JSON.parse(fs.readFileSync(KASA_FILE, 'utf8')); }

export function unlockPrivateKey(password) {
  const v = readVault();
  const key = crypto.scryptSync(String(password), unb64(v.kdf.salt), 32, { N: v.kdf.N, r: v.kdf.r, p: v.kdf.p, maxmem: KDF.maxmem });
  const d = crypto.createDecipheriv('aes-256-gcm', key, unb64(v.iv));
  d.setAuthTag(unb64(v.tag));
  return Buffer.concat([d.update(unb64(v.enc)), d.final()]).toString('utf8'); // yanlış şifrede hata fırlatır
}

export function sealText(text) {
  const v = readVault();
  const k = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  const ct = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  const ek = crypto.publicEncrypt({ key: v.publicKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, k);
  return JSON.stringify({ v: 1, ek: b64(ek), iv: b64(iv), tag: b64(c.getAuthTag()), ct: b64(ct) });
}

export function openSealed(privateKeyPem, sealed) {
  const s = typeof sealed === 'string' ? JSON.parse(sealed) : sealed;
  const k = crypto.privateDecrypt({ key: privateKeyPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, unb64(s.ek));
  const d = crypto.createDecipheriv('aes-256-gcm', k, unb64(s.iv));
  d.setAuthTag(unb64(s.tag));
  return Buffer.concat([d.update(unb64(s.ct)), d.final()]).toString('utf8');
}

export function writeSealed(dir, text, when = new Date()) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const pad = (n) => String(n).padStart(2, '0');
  const name = `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}_${pad(when.getHours())}${pad(when.getMinutes())}_${crypto.randomBytes(3).toString('hex')}.kasa`;
  fs.writeFileSync(path.join(dir, name), sealText(text), { mode: 0o600 });
  return name;
}

// Görüşme kayıtları: her satır ayrı mühürlenir (aylık dosya). Açmak için yine kasa şifresi gerekir.
export function gorusmeDir(projectDir) { return path.join(path.dirname(vaultDir(projectDir)), 'Kutuphane', '.gorusmeler'); }
export function appendSealedLine(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.appendFileSync(file, `${sealText(text)}\n`, { mode: 0o600 });
}
export function readSealedLines(password, file) {
  const pk = unlockPrivateKey(password);
  let lines = [];
  try { lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean); } catch {}
  return lines.map((l) => { try { return openSealed(pk, l); } catch { return '(bu satır açılamadı)'; } });
}

export function listSealed(dir) {
  try { return fs.readdirSync(dir).filter((f) => f.endsWith('.kasa')).sort().reverse(); } catch { return []; }
}

export function readAll(password, dir, limit = 30) {
  const pk = unlockPrivateKey(password);
  return listSealed(dir).slice(0, limit).map((name) => {
    const m = name.match(/^(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})/);
    let text;
    try { text = openSealed(pk, fs.readFileSync(path.join(dir, name), 'utf8')); } catch { text = '(bu kayıt açılamadı)'; }
    return { name, date: m ? `${m[1]} ${m[2]}:${m[3]}` : name, text };
  });
}

// ---------- terminalde gizli şifre girişi ----------
export function askHidden(question) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    let buf = '';
    const onData = (ch) => {
      const s = ch.toString('utf8');
      for (const c of s) {
        if (c === '\n' || c === '\r' || c === '\u0004') { stdin.setRawMode?.(false); stdin.pause(); stdin.off('data', onData); process.stdout.write('\n'); resolve(buf); return; }
        if (c === '\u0003') { process.stdout.write('\n'); process.exit(1); }
        if (c === '\u007f' || c === '\b') { if (buf.length) { buf = buf.slice(0, -1); process.stdout.write('\b \b'); } continue; }
        buf += c; process.stdout.write('•');
      }
    };
    stdin.setRawMode?.(true); stdin.resume(); stdin.on('data', onData);
  });
}

async function main() {
  const [cmd = 'durum', arg] = process.argv.slice(2);
  const dir = vaultDir(process.env.AGENT_OFFICE_PROJECT);
  if (cmd === 'kur') {
    if (vaultConfigured()) {
      console.log('Kasa zaten kurulu. Şifreyi değiştirmek eski kayıtları açılmaz yapar; yine de istiyorsan önce şu dosyayı yedekleyip sil:');
      console.log(`  ${KASA_FILE}`);
      process.exit(1);
    }
    console.log('🔐 Kasa şifresi belirle. Bu şifre yalnızca bu terminalde kalır; Claude\'a ya da başka bir yere yazma.');
    const a = await askHidden('Şifre: ');
    const b = await askHidden('Şifre (tekrar): ');
    if (a !== b) { console.log('✖ Şifreler aynı değil.'); process.exit(1); }
    try { setupVault(a); } catch (e) { console.log(`✖ ${e.message}`); process.exit(1); }
    console.log('✔ Kasa hazır. Şifreyi unutursan kayıtlar açılamaz — güvenli bir yere not al.');
  } else if (cmd === 'ac') {
    if (!vaultConfigured()) { console.log('Kasa kurulu değil: node kasa.mjs kur'); process.exit(1); }
    const pw = await askHidden('Kasa şifresi: ');
    let entries;
    try { entries = readAll(pw, dir, Number(arg) || 5); } catch { console.log('✖ Şifre yanlış.'); process.exit(1); }
    if (!entries.length) console.log('Kasada henüz kayıt yok.');
    for (const e of entries) console.log(`\n━━━━━━━━ ${e.date} ━━━━━━━━\n${e.text}`);
  } else if (cmd === 'gorusmeler') {
    const gdir = gorusmeDir(process.env.AGENT_OFFICE_PROJECT);
    let files = [];
    try { files = fs.readdirSync(gdir).filter((f) => /\.(kasa|log)$/.test(f)).sort(); } catch {}
    if (arg) files = files.filter((f) => f.startsWith(arg));
    if (!files.length) { console.log('Henüz görüşme kaydı yok.'); return; }
    const sealed = files.filter((f) => f.endsWith('.kasa'));
    let pw = null;
    if (sealed.length) { if (!vaultConfigured()) { console.log('Kasa kurulu değil.'); process.exit(1); } pw = await askHidden('Kasa şifresi: '); }
    console.log('\n| Tarih | Katılanlar | Yer | Konu |\n| --- | --- | --- | --- |');
    for (const f of files.slice(-3)) {
      let rows;
      try { rows = f.endsWith('.kasa') ? readSealedLines(pw, path.join(gdir, f)) : fs.readFileSync(path.join(gdir, f), 'utf8').split('\n').filter(Boolean); } catch { console.log('✖ Şifre yanlış.'); process.exit(1); }
      for (const r of rows) { try { const o = JSON.parse(r); console.log(`| ${o.tarih} | ${(o.katilanlar || []).join(' · ')} | ${o.yer || ''} | ${o.konu || ''} |`); } catch { console.log(`| ${r} | | | |`); } }
    }
  } else {
    console.log(vaultConfigured() ? `✔ Kasa kurulu · ${listSealed(dir).length} kayıt · ${dir}` : '✖ Kasa kurulu değil (node kasa.mjs kur)');
  }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'kasa.mjs') main();
