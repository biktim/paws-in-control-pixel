---
description: Paws in Control neden açılmıyor? (sunucu, port, adres)
allowed-tools: Bash(node:*)
---
Tam olarak şu komutu çalıştır:

```
node "${CLAUDE_PLUGIN_ROOT}/office/ctl.mjs" doctor
```

Sonucu birkaç sade Türkçe cümleyle açıkla: hangi adres çalışıyor, ne yanlış (✖ satırları) ve her biri için çözüm:

- sunucu çalışmıyor → `node "${CLAUDE_PLUGIN_ROOT}/office/ctl.mjs" start --open`
- 4777 portu dolu ya da Windows tarafından ayrılmış → bir şey yapmaya gerek yok, sunucu çıktıdaki bir sonraki boş portu kullanır
- oturum bulutta çalışıyor → `claude`'u kendi bilgisayarında çalıştır
- sunucu günlüğünde hata → ilgili satırı aktar

Sunucu çalışmıyorsa ve engel yoksa, yukarıdaki komutla başlatmayı teklif et. Anahtar dosyasını okuma.
