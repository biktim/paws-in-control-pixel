---
description: Haftalık ekip toplantısını yap ve tutanağı arşive yaz
allowed-tools: Read, Glob, Grep, Write, Task, Agent
---
Haftalık ekip toplantısı zamanı. Bu işi `proje` agent'ına (Deniz) devret ve ondan şunu iste:

- Bu haftanın kayıtlarına bak: `Arsiv/DIZIN.md` (bu haftaki konuşma başlıkları), `Arsiv/kripto/` (bu haftaki özetler),
  `Arsiv/denetim/` (bu haftanın günlük kayıtlarından sadece sayılar: kaç izinli işlem, kaç engel, kaç onay), `Sekreter/dunden-kalanlar/`
  ve `Plan/`.
- Keyifli ama dürüst bir tutanak yaz: her ekip üyesi için 1–2 cümle (bu hafta ne yaptı ya da neden sessizdi), alınan kararlar,
  gelecek haftanın 3 önceliği, açık kalan işler ve "haftanın en komik anı".
- Tutanağı `Arsiv/toplantilar/<YYYY>-H<ISO hafta no>.md` olarak kaydet; ilk satır `# Haftalık toplantı — <tarih>`.
- Terapist ve Divan Odası görüşmeleri ve gizli oda hiçbir şekilde tutanağa girmez; `Arsiv/.kasa` klasörüne bakılmaz.

$ARGUMENTS

Bittiğinde kullanıcıya tek paragraflık bir özet ve dosyanın yolunu ver.
