#!/usr/bin/env bash
# Paws in Control — günlük kripto özeti (macOS / Linux)
# Kripto agent'ı her sabah piyasayı inceler ve Arsiv/kripto/<tarih>.md dosyasına 2 sayfalık özet yazar.
# cron'a eklemek için SETUP.tr.md'ye bak.
set -euo pipefail
cd "$(dirname "$0")/.."
tarih="$(date +%Y-%m-%d)"
mkdir -p Arsiv/kripto
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
istem="Bugün $tarih. Günlük kripto piyasa özetini hazırla ve Arsiv/kripto/$tarih.md dosyasına yaz. Önce hafızandaki izleme listesini ve strateji notlarını oku."
claude -p "$istem" --agent kripto --allowedTools "WebSearch,WebFetch,Read,Write,Edit,Grep,Glob" > Arsiv/kripto/son-calisma.log 2>&1
