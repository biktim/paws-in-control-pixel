#!/usr/bin/env bash
# Paws in Control — Divan Odası (psikanalist) ile baş başa görüşme: arşive, raporlara ve denetim kaydına içerik girmez.
# Bunu KENDİ terminalinde çalıştır; Claude'a çalıştırtma.
set -euo pipefail
EKLENTI="${AGENT_OFIS_EKLENTI:-$HOME/AgentOfisPaket/plugin}"
if [ ! -f "$EKLENTI/office/terapi.mjs" ]; then
  echo "Eklenti klasörü bulunamadı: $EKLENTI"
  echo "Paketi başka bir yere açtıysan: export AGENT_OFIS_EKLENTI=/yol/AgentOfisPaket/plugin"
  exit 1
fi
exec node "$EKLENTI/office/terapi.mjs" "$(cd "$(dirname "$0")/.." && pwd)" --divan
