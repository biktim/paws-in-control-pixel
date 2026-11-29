---
description: claude.ai'dan dışa aktarılan sohbetleri (zip) yerel arşive al
argument-hint: <indirilen zip dosyasının yolu>
allowed-tools: Bash(node:*)
---
Kullanıcı claude.ai sohbetlerini arşive almak istiyor. Dosya: $ARGUMENTS

Yol boşsa: claude.ai → Ayarlar → Gizlilik → "Verileri dışa aktar" ile gelen e-postadaki zip'i indirmesini
ve komutu `/paws-in-control-pixel:arsiv-ice-aktar <zip yolu>` şeklinde tekrar çalıştırmasını söyle; başka bir şey yapma.

Yol verildiyse tam olarak şunu çalıştır (proje klasöründe):

```
node "${CLAUDE_PLUGIN_ROOT}/office/arsiv-ice-aktar.mjs" "$ARGUMENTS" "$CLAUDE_PROJECT_DIR"
```

Çıktıyı kısaca aktar: kaç konuşma alındı, nereye yazıldı. Konuşmaların içeriğini okuma ve özetleme; kullanıcı
isterse bunu arsivci agent'ı yapar. İşlem bittikten sonra indirilen zip'i silmesini ya da güvenli bir yerde
tutmasını hatırlat (içinde tüm sohbetler var).
