# Paws in Control — haftalık ekip toplantısı (Windows)
# Proje yöneticisi Deniz haftanın kayıtlarına bakar ve tutanağı Arsiv\toplantilar\<yıl>-H<hafta>.md dosyasına yazar.
# Toplantı saatini .agent-office.json → weeklyMeeting ile aynı yap (varsayılan: Cuma 16:00). Görev Zamanlayıcı için SETUP.tr.md'ye bak.
$ErrorActionPreference = "Stop"
$Ofis = Split-Path -Parent $PSScriptRoot
Set-Location $Ofis
$simdi = Get-Date
$tarih = $simdi.ToString("yyyy-MM-dd")
$cal = [System.Globalization.CultureInfo]::InvariantCulture.Calendar
$no = $cal.GetWeekOfYear($simdi, [System.Globalization.CalendarWeekRule]::FirstFourDayWeek, [DayOfWeek]::Monday)
$hafta = "{0}-H{1:D2}" -f $simdi.Year, $no
New-Item -ItemType Directory -Force -Path "Arsiv\toplantilar" | Out-Null
$env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1"
$istem = "Bugün $tarih, haftalık ekip toplantısı. Bu haftanın kayıtlarına bak: Arsiv/DIZIN.md, Arsiv/kripto, Arsiv/denetim (sadece sayılar), Sekreter/dunden-kalanlar ve Plan. Keyifli ama dürüst bir tutanak yaz: her ekip üyesi için 1-2 cümle, kararlar, gelecek haftanın 3 önceliği, açık işler, haftanın en komik anı. Tutanağı Arsiv/toplantilar/$hafta.md dosyasına yaz; ilk satır '# Haftalık toplantı — $tarih' olsun. Terapist ve Divan Odası görüşmeleri ve Arsiv/.kasa tutanağa girmez, bakılmaz."
claude -p $istem --agent proje --allowedTools "Read,Write,Grep,Glob" 2>&1 |
  Out-File -Encoding utf8 -FilePath "Arsiv\toplantilar\son-calisma.log"
