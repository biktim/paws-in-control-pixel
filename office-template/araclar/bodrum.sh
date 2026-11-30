#!/usr/bin/env bash
# Paws in Control — Gizli oda (bodrum): şifreyle açılır, konuşma şifreli kasaya mühürlenir.
# Bunu KENDİ terminalinde çalıştır; Claude'a çalıştırtma.
set -euo pipefail
EKLENTI="${AGENT_OFIS_EKLENTI:-$HOME/AgentOfisPaket/plugin}"
if [ ! -f "$EKLENTI/office/bodrum.mjs" ]; then
  echo "Eklenti klasörü bulunamadı: $EKLENTI"
  echo "Paketi başka bir yere açtıysan: export AGENT_OFIS_EKLENTI=/yol/AgentOfisPaket/plugin"
  exit 1
fi
exec node "$EKLENTI/office/bodrum.mjs" "$@"
