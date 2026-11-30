#!/usr/bin/env bash
# Paws in Control — haftalık ekip toplantısı (macOS / Linux)
# Proje yöneticisi Deniz haftanın kayıtlarına bakar ve tutanağı Arsiv/toplantilar/<yıl>-H<hafta>.md dosyasına yazar.
# Toplantı saatini .agent-office.json → weeklyMeeting ile aynı yap (varsayılan: Cuma 16:00). cron için SETUP.tr.md'ye bak.
set -euo pipefail
cd "$(dirname "$0")/.."
tarih="$(date +%Y-%m-%d)"
hafta="$(date +%G-H%V)"
mkdir -p Arsiv/toplantilar
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
istem="Bugün $tarih, haftalık ekip toplantısı. Bu haftanın kayıtlarına bak: Arsiv/DIZIN.md, Arsiv/kripto, Arsiv/denetim (sadece sayılar), Sekreter/dunden-kalanlar ve Plan. Keyifli ama dürüst bir tutanak yaz: her ekip üyesi için 1-2 cümle, kararlar, gelecek haftanın 3 önceliği, açık işler, haftanın en komik anı. Tutanağı Arsiv/toplantilar/$hafta.md dosyasına yaz; ilk satır '# Haftalık toplantı — $tarih' olsun. Terapist ve Divan Odası görüşmeleri ve Arsiv/.kasa tutanağa girmez, bakılmaz."
claude -p "$istem" --agent proje --allowedTools "Read,Write,Grep,Glob" > Arsiv/toplantilar/son-calisma.log 2>&1
