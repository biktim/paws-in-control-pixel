# Paws in Control — Divan Odası (psikanalist) ile baş başa görüşme: arşive, raporlara ve denetim kaydına içerik girmez.
# Bunu KENDİ PowerShell pencerende çalıştır; Claude'a çalıştırtma.
$ErrorActionPreference = "Stop"
$Eklenti = if ($env:AGENT_OFIS_EKLENTI) { $env:AGENT_OFIS_EKLENTI } else { Join-Path $HOME "AgentOfisPaket\plugin" }
$Betik = Join-Path $Eklenti "office\terapi.mjs"
if (-not (Test-Path $Betik)) {
  Write-Host "Eklenti klasörü bulunamadı: $Eklenti"
  Write-Host 'Paketi başka bir yere açtıysan: $env:AGENT_OFIS_EKLENTI = "C:\yol\AgentOfisPaket\plugin"'
  exit 1
}
& node $Betik (Split-Path -Parent $PSScriptRoot) --divan
