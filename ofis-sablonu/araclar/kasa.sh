#!/usr/bin/env bash
# Paws in Control — Şifreli kasa: 'kur' ilk şifreyi belirler, 'ac' son kayıtları açar, 'durum' bilgi verir.
# Bunu KENDİ terminalinde çalıştır; Claude'a çalıştırtma.
set -euo pipefail
EKLENTI="${AGENT_OFIS_EKLENTI:-$HOME/AgentOfisPaket/plugin}"
if [ ! -f "$EKLENTI/office/kasa.mjs" ]; then
  echo "Eklenti klasörü bulunamadı: $EKLENTI"
  echo "Paketi başka bir yere açtıysan: export AGENT_OFIS_EKLENTI=/yol/AgentOfisPaket/plugin"
  exit 1
fi
exec node "$EKLENTI/office/kasa.mjs" "$@"
