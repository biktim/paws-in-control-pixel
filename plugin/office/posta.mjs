// ✉️ Pam'in posta izin kapısı (katman 13).
// Pam e-postaları okuyabilmek için ofis sahibinin tarayıcıdaki pencereden verdiği izne ihtiyaç duyar:
//   • İzin, sahibin yazdığı e-posta adresi için, yalnızca OKUMA içindir, 30 dakika geçerlidir ve sınırlı sayıda çağrıyı kapsar.
//   • Gönderme/silme/etiketleme yine iki kez onay ister; Pam yalnızca taslak yazar.
//   • İzin ~/.paws-in-control-*/run/posta-izin.json içinde durur (karakterler okuyamaz); şifre ya da token ASLA saklanmaz.
import fs from 'node:fs';
import path from 'node:path';
import { RUN_DIR } from './net.mjs';

const FILE = path.join(RUN_DIR, 'posta-izin.json');
export const MAIL_TOOL = /(gmail|mail|outlook|imap|exchange|inbox)/i;
export const EMAIL_RE = /^[^\s@<>"']{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;
export const DEFAULTS = { minutes: 30, maxCalls: 60 };

export function validAddress(a) { return EMAIL_RE.test(String(a || '').trim()); }

export function grant(address, { minutes = DEFAULTS.minutes, maxCalls = DEFAULTS.maxCalls } = {}, now = Date.now()) {
  const a = String(address || '').trim();
  if (!validAddress(a)) return null;
  const rec = { address: a, scope: 'read', grantedAt: now, expiresAt: now + minutes * 60_000, callsLeft: maxCalls };
  fs.mkdirSync(RUN_DIR, { recursive: true, mode: 0o700 });
  fs.writeFileSync(FILE, JSON.stringify(rec), { mode: 0o600 });
  return rec;
}
export function revoke() { try { fs.rmSync(FILE, { force: true }); } catch {} }
export function consent(now = Date.now()) {
  try {
    const r = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    if (!r || r.scope !== 'read' || r.expiresAt <= now || r.callsLeft <= 0) return null;
    return r;
  } catch { return null; }
}
// Bir okuma çağrısı harcandı
export function spend(now = Date.now()) {
  const r = consent(now);
  if (!r) return null;
  r.callsLeft -= 1;
  try { fs.writeFileSync(FILE, JSON.stringify(r), { mode: 0o600 }); } catch {}
  return r;
}
// Arayüzde gösterilecek özet (adres kısmen gizli)
export function publicStatus(now = Date.now()) {
  const r = consent(now);
  if (!r) return { active: false };
  const [u, d] = r.address.split('@');
  return { active: true, address: `${u.slice(0, 2)}…@${d}`, expiresAt: r.expiresAt, callsLeft: r.callsLeft };
}
