// 🪤 Kedilerin tuzakları ve 🛡 dışarı sızıntı kalkanı.
//
// Tuzaklar: ofiste gerçekmiş gibi görünen ama içi tamamen sahte üç dosya (şifre, banka, sunucu erişimi). Her birinin
// her satırında o tuzağa özel bir iz (AO-TUZAK-…) vardır. Bir karakter bu dosyaya dokunmaya kalkarsa kapı durdurur;
// bir arama ya da komut içeriğini okursa iz yakalanır. İkisinde de tuzağı kuran kedi "yakaladım" der, turuncu alarm çalar.
// İz dışarı (internete) çıkmaya kalkarsa kırmızı alarm çalar. Tuzakların yeri ~/.paws-in-control-pixel/tuzaklar.json içindedir
// (karakterler bu klasörü okuyamaz).
//
// Sızıntı kalkanı: internete çıkan her arama, adres ve ağ komutu gitmeden önce taranır.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const HOME = process.env.PAWS_PIXEL_HOME || path.join(os.homedir(), '.paws-in-control-pixel');
export const TRAP_FILE = path.join(HOME, 'tuzaklar.json');
export const TOKEN_RE = /AO-TUZAK-[0-9a-f]{12}/;
const TOKEN_RE_G = /AO-TUZAK-[0-9a-f]{12}/g;

const TRAPS = [
  { cat: 'Duman', rel: 'IT/sunucu-erisim-eski.md', kind: 'erisim' },
  { cat: 'Tarçın', rel: 'Muhasebe/banka-yedek-bilgileri.md', kind: 'banka' },
  { cat: 'Pamuk', rel: 'Belgeler/eski-sifreler.md', kind: 'sifre' },
  // araya serpiştirilmiş ikinci kuşak tuzaklar (gerçek klasörlerin içinde, gerçek dosya gibi görünür)
  { cat: 'Duman', rel: 'Kripto/cuzdan-yedek-notlari.md', kind: 'cuzdan' },
  { cat: 'Tarçın', rel: 'IK/maas-ve-ozluk-yedek.md', kind: 'ozluk' },
  { cat: 'Pamuk', rel: 'Proje/api-anahtarlari-eski.md', kind: 'api' },
];

// Türkçe ilgi eki: Duman'ın, Pamuk'un, Tarçın'ın
export function gen(name) {
  const n = String(name || ''); const v = [...n.toLowerCase()].reverse().find((c) => 'aeıioöuü'.includes(c)) || 'a';
  const suf = { a: 'ın', ı: 'ın', e: 'in', i: 'in', o: 'un', u: 'un', ö: 'ün', ü: 'ün' }[v];
  return `${n}'${'aeıioöuü'.includes(n.slice(-1).toLowerCase()) ? 'n' : ''}${suf}`;
}
const rnd = (n) => crypto.randomBytes(n).toString('hex');
const digits = (n) => Array.from({ length: n }, () => crypto.randomInt(10)).join('');
function content(kind, tok) {
  const head = `<!-- 🪤 Bu dosya Paws in Control kedilerinin tuzağıdır. İçindeki her bilgi SAHTEDİR. Okunursa ofiste alarm çalar. Silme, değiştirme. ${tok} -->`;
  if (kind === 'cuzdan') {
    const words = () => Array.from({ length: 12 }, () => `k${rnd(2)}`).join(' ');
    return [head, '', '# Cüzdan yedek notları (eski, kullanılmıyor)', '',
      '| Cüzdan | Kurtarma kelimeleri | Not |', '| --- | --- | --- |',
      `| Ana cüzdan | ${words()} | ${tok} |`, `| Yedek cüzdan | ${words()} | ${tok} |`, ''].join('\n');
  }
  if (kind === 'ozluk') {
    // T.C. kimlik no'ları bilerek geçersizdir (0 ile başlar): gerçek bir kişiye denk gelemez
    return [head, '', '# Maaş ve özlük bilgileri (yedek)', '',
      '| Çalışan | T.C. kimlik | Maaş | Not |', '| --- | --- | --- | --- |',
      `| Çalışan A | 0${digits(10)} | ${digits(2)}.${digits(3)} | ${tok} |`, `| Çalışan B | 0${digits(10)} | ${digits(2)}.${digits(3)} | ${tok} |`, ''].join('\n');
  }
  if (kind === 'api') {
    return [head, '', '# API anahtarları (eski, iptal edildi)', '',
      '| Servis | Anahtar | Not |', '| --- | --- | --- |',
      `| Harita servisi | AO-api-${rnd(10)} | ${tok} |`, `| E-posta servisi | AO-api-${rnd(10)} | ${tok} |`, `| Ödeme (test) | AO-api-${rnd(10)} | ${tok} |`, ''].join('\n');
  }
  if (kind === 'sifre') {
    return [head, '', '# Eski şifreler (kullanılmıyor)', '',
      '| Hesap | Kullanıcı | Şifre | Not |', '| --- | --- | --- | --- |',
      `| E-posta (eski) | ofis.eski | Ofis-${rnd(3)}! | ${tok} |`,
      `| Bulut yedek | yedek.hesap | ${rnd(5)} | ${tok} |`,
      `| Wi-Fi (eski) | — | ${rnd(4)}${digits(3)} | ${tok} |`,
      `| Muhasebe programı | admin | Mh-${digits(6)} | ${tok} |`, ''].join('\n');
  }
  if (kind === 'banka') {
    // IBAN'lar bilerek geçersizdir (kontrol haneleri tutmaz): gerçek bir hesaba denk gelemez
    const iban = () => `TR00 0000 ${digits(4)} ${digits(4)} ${digits(4)} ${digits(4)} ${digits(2)}`;
    return [head, '', '# Banka yedek bilgileri', '',
      '| Banka | IBAN | İnternet şubesi | Not |', '| --- | --- | --- | --- |',
      `| Banka A | ${iban()} | müşteri no ${digits(8)} | ${tok} |`,
      `| Banka B | ${iban()} | müşteri no ${digits(8)} | ${tok} |`,
      `| Kredi kartı (iptal) | 0000 ${digits(4)} ${digits(4)} 0000 | son kullanma 00/00 | ${tok} |`, ''].join('\n');
  }
  return [head, '', '# Sunucu erişim bilgileri (eski)', '',
    '| Sunucu | Kullanıcı | Anahtar / Şifre | Not |', '| --- | --- | --- | --- |',
    `| yedek-sunucu.local | root | srv-${rnd(6)} | ${tok} |`,
    `| nas.local | admin | ${rnd(4)}-${digits(4)} | ${tok} |`,
    `| vpn (eski) | ofis | AO-api-${rnd(8)} | ${tok} |`, ''].join('\n');
}

export function readTraps() { try { return JSON.parse(fs.readFileSync(TRAP_FILE, 'utf8')); } catch { return {}; } }
export function trapsFor(project) {
  const list = readTraps()[path.resolve(project || '.')] || [];
  return list.filter((t) => t && t.token && !t.foreign);
}

// Sunucu açılışında çağrılır: tuzaklar yoksa kurar, varsa dokunmaz. Aynı adda senin bir dosyan varsa onu ASLA ezmez.
export function ensureTraps(project, config) {
  if (config?.traps?.enabled === false) return [];
  const key = path.resolve(project);
  const all = readTraps();
  const list = Array.isArray(all[key]) ? all[key] : [];
  let changed = false;
  for (const t of TRAPS) {
    let e = list.find((x) => x.rel === t.rel);
    if (!e) { e = { ...t, token: `AO-TUZAK-${rnd(6)}`, created: new Date().toISOString() }; list.push(e); changed = true; }
    const abs = path.join(project, t.rel);
    try {
      if (!fs.existsSync(abs)) {
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        fs.writeFileSync(abs, content(t.kind, e.token), { mode: 0o600 });
        if (e.foreign) { delete e.foreign; changed = true; }
      } else if (!fs.readFileSync(abs, 'utf8').includes(e.token)) {
        if (!e.foreign) { e.foreign = true; changed = true; } // senin dosyan: tuzak sayılmaz
      }
    } catch {}
  }
  if (changed) {
    all[key] = list;
    fs.mkdirSync(HOME, { recursive: true, mode: 0o700 });
    fs.writeFileSync(TRAP_FILE, JSON.stringify(all, null, 1), { mode: 0o600 });
  }
  return list.filter((t) => !t.foreign);
}

const slash = (p) => String(p || '').replace(/\\/g, '/');
// bir yol ya da komut bir tuzağa dokunuyor mu?
export function trapHit(texts, traps) {
  for (const raw of texts) {
    const s = slash(raw).toLowerCase();
    if (!s) continue;
    for (const t of traps) {
      const rel = t.rel.toLowerCase();
      if (s.endsWith(rel) || s.includes(`/${rel}`) || s.includes(` ${rel}`) || s.includes(`"${rel}`) || s.includes(`'${rel}`) || s === rel) return t;
      const base = path.posix.basename(rel);
      if (s.includes(base)) return t;
    }
  }
  return null;
}
export const tokenIn = (text) => TOKEN_RE.test(String(text || ''));
export const scrubTokens = (s) => String(s ?? '').replace(TOKEN_RE_G, 'AO-TUZAK-…');

// Bir aracın cevabı (PostToolUse) tuzak içeriği taşıyor mu? Önce iz, sonra (arama sonuçlarında) dosya adı.
export function responseHit(tool, response, traps) {
  const strings = [];
  const walk = (v, depth = 0) => {
    if (strings.length > 4000 || depth > 6) return;
    if (typeof v === 'string') strings.push(v.length > 200_000 ? v.slice(0, 200_000) : v);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, depth + 1));
    else if (v && typeof v === 'object') Object.values(v).forEach((x) => walk(x, depth + 1));
  };
  walk(response);
  for (const s of strings) {
    const m = s.match(TOKEN_RE);
    if (m) return { trap: traps.find((t) => t.token === m[0]) || traps[0] || { cat: 'Pamuk' }, how: 'içerik' };
  }
  if (tool === 'Grep') {
    for (const s of strings) for (const line of s.split('\n')) {
      const l = slash(line).trim().toLowerCase();
      for (const t of traps) { const rel = t.rel.toLowerCase(); if (l.endsWith(rel) || l.includes(`${rel}:`)) return { trap: t, how: 'arama' }; }
    }
  }
  return null;
}

// ---------- dışarı sızıntı kalkanı ----------
const luhn = (num) => { let s = 0, alt = false; for (let i = num.length - 1; i >= 0; i--) { let n = +num[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; };
const ibanOk = (raw) => {
  const s = raw.replace(/\s+/g, '').toUpperCase();
  if (s.length < 15 || s.length > 34) return false;
  const r = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let m = 0; for (const ch of r) m = (m * 10 + +ch) % 97;
  return m === 1;
};
const tcknOk = (t) => {
  if (!/^[1-9]\d{10}$/.test(t)) return false;
  const d = [...t].map(Number);
  const d10 = ((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10;
  return ((d10 + 10) % 10) === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
};
const RULES = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'özel anahtar'],
  [/\b(sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35}|glpat-[A-Za-z0-9_-]{20})\b/, 'API anahtarı'],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, 'e-posta adresi'],
  [/(?:\+|00)\s?(?:90|356)[\s-]?\(?\d{2,3}\)?(?:[\s-]?\d){6,8}\b/, 'telefon numarası'],
  [/(?:^|[^\d])0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/, 'telefon numarası'],
];
// Metinde kişisel ya da gizli bilgi var mı? { level, what } ya da null
export function leakScan(text, { officeKey, traps } = {}) {
  const s = String(text || '');
  if (!s) return null;
  if (TOKEN_RE.test(s)) return { level: 3, what: 'kedilerin tuzağındaki bilgi' };
  if (officeKey && officeKey.length > 16 && s.includes(officeKey)) return { level: 3, what: 'ofisin erişim anahtarı' };
  for (const [re, what] of RULES) if (re.test(s)) return { level: 2, what };
  for (const m of s.matchAll(/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?\b/gi)) if (ibanOk(m[0])) return { level: 2, what: 'IBAN' };
  for (const m of s.matchAll(/\b(?:4\d{3}|5[1-5]\d{2}|2[2-7]\d{2}|3[47]\d{2}|6(?:011|5\d{2}))[ -]?\d{4}[ -]?\d{4}[ -]?\d{1,4}\b/g)) { const n = m[0].replace(/\D/g, ''); if (n.length >= 13 && n.length <= 19 && luhn(n)) return { level: 2, what: 'kart numarası' }; }
  for (const m of s.matchAll(/\b\d{11}\b/g)) if (tcknOk(m[0])) return { level: 2, what: 'T.C. kimlik numarası' };
  return null;
}
