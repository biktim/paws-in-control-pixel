---
description: Paws in Control'ü tarayıcıda aç (gerekirse yerel sunucuyu başlatır)
allowed-tools: Bash(node:*)
---
Paws in Control sunucusu çalışmıyorsa başlat ve ofisi kullanıcının tarayıcısında aç.

Tam olarak şu komutu çalıştır:

```
node "${CLAUDE_PLUGIN_ROOT}/office/ctl.mjs" start --open
```

Sunucu yalnızca bu bilgisayarda (127.0.0.1) çalışır ve ofis bir erişim anahtarıyla açılır. Anahtar bu
komutun çıktısında yer almaz; tarayıcı onu doğrudan alır.

- Başarılıysa: kullanıcıya bir iki kısa satırla ofisin açıldığını söyle ve paneli **Live**'a almasını hatırlat.
  Tarayıcı açılmadıysa kendi terminalinde `node "${CLAUDE_PLUGIN_ROOT}/office/ctl.mjs" open` yazmasını söyle.
- "açılamadı" ve bir teşhis yazdıysa: ✖ satırlarını sade Türkçeyle özetle ve her biri için çözümü yaz.

Başka hiçbir şey yapma. Erişim anahtarını (`ctl.mjs url` çıktısı ya da `server.json` içeriği) asla okuma ve yazdırma.
