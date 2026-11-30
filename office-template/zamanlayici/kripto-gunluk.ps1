# Paws in Control — günlük kripto özeti (Windows)
# Kripto agent'ı her sabah piyasayı inceler ve Arsiv\kripto\<tarih>.md dosyasına 2 sayfalık özet yazar.
# Görev Zamanlayıcı'ya eklemek için SETUP.tr.md'deki tek satırlık komutu kullan.
$ErrorActionPreference = "Stop"
$Ofis = Split-Path -Parent $PSScriptRoot
Set-Location $Ofis
$tarih = Get-Date -Format "yyyy-MM-dd"
New-Item -ItemType Directory -Force -Path "Arsiv\kripto" | Out-Null
$env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1"
$istem = "Bugün $tarih. Günlük kripto piyasa özetini hazırla ve Arsiv/kripto/$tarih.md dosyasına yaz. Önce hafızandaki izleme listesini ve strateji notlarını oku."
claude -p $istem --agent kripto --allowedTools "WebSearch,WebFetch,Read,Write,Edit,Grep,Glob" 2>&1 |
  Out-File -Encoding utf8 -FilePath "Arsiv\kripto\son-calisma.log"
