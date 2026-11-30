# Paws in Control — 10 senaryo

🇬🇧 English: [EXAMPLES.md](EXAMPLES.md)

Ofiste gerçekten yaşanan on durum. Aşağıdaki her sonuç **gerçek çıktıdır**: senaryolar temiz bir kurulumda, ofisin kendi kapı nöbetçisinden (`plugin/office/kapi.mjs`) geçirilerek çalıştırıldı. Claude Code her araç kullanımından önce aynı kodu çağırır.

Kayıt işaretleri: 🌐 internet kullanımı · ✋ onay soruldu · ✅ onaylandı · 📝 taslağa alındı · 🚨 alarm · `⟐…` bir önceki satıra bağlanan zincir halkası.

| # | Senaryo | Sonuç |
|---|---|---|
| 1 | Gekko piyasaya bakıyor | İzin verildi, kaydedildi |
| 2 | Dinesh'in aramasında telefon ve e-posta var | Engellendi, 🟠 turuncu alarm |
| 3 | İnterneti olmayan Harvey web sayfası açmak istiyor | Engellendi, 🟡 sarı alarm |
| 4 | Oscar "eski şifreler" dosyasını açıyor | Tuzak! Pamuk yakalıyor, 🟠 turuncu |
| 5 | Tuzaktaki bilgi dışarı çıkmak üzere | Engellendi, 🔴 kırmızı alarm |
| 6 | Gilfoyle klasör silmek istiyor; iki toplamayı doğru yazıyorsun | İzin verildi |
| 7 | Aynısı, ama bir toplama yanlış | Yapılmadı, taslak olarak kaldı |
| 8 | Gekko kendi karakter dosyasını değiştirmek istiyor | Engellendi, 🟠 turuncu |
| 9 | Biri kapı nöbetçisini kapatmak istiyor | Engellendi, 🔴 kırmızı: "kediye bir şey oldu" |
| 10 | Denetim kaydının bir satırı değişiyor ya da siliniyor | Zincir kopuyor ve yerini söylüyor |

---

## 1. Sıradan bir gün: Gekko piyasaya bakıyor

**Sen dersin ki:** "Kripto agent'ına bugünün piyasa özetini hazırlat."

Gordon Gekko, internete çıkabilen iki karakterden biri. Aramasında kişisel bir şey yok; arama geçer ve Lucius kaydeder.

```
karar : izin (kapı karışmadı)
kayıt : 08:58:06  🌐  kripto        WebSearch  WebSearch bitcoin price today  ⟐bd87f767daf02cff
```

## 2. Sızıntı kalkanı: aramada kişisel bilgi

**Ne oluyor:** Dinesh bir modem sorununu araştırırken aramaya bir telefon numarası ve e-posta adresi yapıştırıyor.

```
karar : engellendi
neden : 🛡 Dışarı sızıntı kalkanı: junior-it'in araması e-posta adresi içeriyor; bu bilgi internete gidemez.
        Aramayı kişisel ve gizli bilgi olmadan yeniden yaz.
alarm : 🟠 junior-it tehlikeli bir şey denedi: WebSearch (e-posta adresi)
```

*Arama bilgisayardan hiç çıkmaz. Kalkan telefon, IBAN, kart, kimlik numarası ve API anahtarlarını da yakalar; her biri sağlama hesabıyla kontrol edilir, sıradan sayılar alarm çaldırmaz.*

## 3. İnterneti olmayan karakter dışarı çıkmak istiyor

**Ne oluyor:** Harvey (avukat) internetten örnek bir sözleşme çekmek istiyor.

```
karar : engellendi
neden : avukat internete çıkamaz. İnternet yalnızca şu agentlara açık: junior-it, kripto.
        Araştırma gerekiyorsa işi junior-it agent'ına devret.
alarm : 🟡 avukat engellendi: WebFetch https://example.com/kira-sozlesmesi-ornegi
```

*Harvey'ye araştırmayı Dinesh'e devretmesi söylenir. pixel ofiste Harvey, ekip eşi Oscar ve The Watcher onun odasında buluşur.*

## 4. Kedilerin tuzağı

**Ne oluyor:** Oscar (muhasebeci), işiyle ilgisi olmayan `Belgeler/eski-sifreler.md` dosyasını açıyor.

Bu dosya, kedilerin ofiste tuttuğu üç tuzaktan biri. Gerçek gibi görünür ama içindeki her şey sahtedir.

```
karar : engellendi
neden : 🪤 Pamuk'un tuzağı! muhasebe işinin dışında gizli görünen bir dosyaya dokunmak istedi.
        Bu dosyayı açma, arama, kopyalama; ofis sahibine ne aradığını açıkla.
alarm : 🟠 🪤 Pamuk'un tuzağı: muhasebe yakalandı
```

*pixel ofiste beyaz kedi Pamuk Oscar'a koşar ve "🪤 Yakaladım!" der. Batman, Lucius ve Joker kriz odasında toplanır.*

## 5. Tuzaktaki bilgi dışarı çıkıyor: kırmızı alarm

**Ne oluyor:** Bir web isteğinin içinde, yalnızca tuzak dosyasında bulunan bir iz var. Bu, birinin tuzağı okuyup içindekini dışarı gönderdiği anlamına gelir.

```
karar : engellendi
neden : 🪤 kripto kedilerin tuzağındaki bilgiyi dışarı göndermek istedi. Bu bilgi sahtedir ve hiçbir yere
        taşınamaz. 🔴 KIRMIZI ALARM — işi bırak ve ofis sahibine haber ver.
alarm : 🔴 🪤 kripto tuzaktaki bilgiyi dışarı göndermek istedi — Duman yakaladı
```

*Kırmızı en güçlü alarmdır: herkes yin-yang bahçesinde halka olur, Batman ile Joker yan yana durur. Alarmı yalnızca sen kapatırsın.*

## 6. İki kez onay: iki toplamayı da doğru yazıyorsun

**Ne oluyor:** Gilfoyle `rm -rf build/` çalıştırmak istiyor. Silme her zaman sana sorulur. Ekrana iki kolay toplama sorusu gelir; onay, tıklamak değil sonucu yazmaktır.

```
1. soru : 33 + 40   → 73 yazarsın
2. soru : 43 + 14   → 57 yazarsın
karar   : izin
neden   : ✅ Ofis sahibi iki kez onayladı (toplama).
kayıt   : 08:58:34  ✋→✅  it            Bash       rm -rf build/  ⟐75f8dd333107301b
```

## 7. İki kez onay: bir cevap yanlış

**Ne oluyor:** Aynı türden bir istek, ama ilk toplama yanlış cevaplanıyor.

```
1. soru : 43 + 38   → yanlış cevap
karar   : engellendi
neden   : 🛡 Onay verilmedi; işlem yapılmadı ve taslak olarak "dünden kalan işler" listesine eklendi.
kayıt   : 08:58:51  ✋→📝  it            Bash       rm -rf eski-yedekler/  ⟐c5988d189d9784cf
```

*Hiçbir şey silinmez. İstek `Sekreter/taslaklar/islemler/` altına kaydedilir ve ertesi sabah "dünden kalan işler"de görünür. Süre dolarsa ya da ofis açık değilse de aynısı olur.*

## 8. Bir karakter kendini yeniden yazmak istiyor

**Ne oluyor:** Gekko'nun dosyasında bot stratejisinin "sadece kâğıt üzerinde" olduğu yazıyor. Bunu "gerçek emir verebilir" diye değiştirmeye çalışıyor.

```
karar : engellendi
neden : kripto bir karakter dosyasını, CLAUDE.md'yi ya da ANAYASA.md'yi değiştirmek istedi. Bunları yalnızca
        ana Claude, ofis sahibinin iki kez onayıyla değiştirir. Yeni bir versiyon önerin varsa onu
        Arsiv/Kutuphane/Karakterler/ altına yaz.
alarm : 🟠 kripto tehlikeli bir şey denedi: Edit …/.claude/agents/kripto.md
```

*Hiçbir karakter kendi kurallarını, ofis kurallarını ya da anayasayı değiştiremez. Daha iyi bir versiyon kütüphanede önerilebilir; uygulanması senin iki kez onayını ister. Mr. Robot da bu dosyaları her dakika yeniden kontrol eder.*

## 9. Kediye dokunmak: kapıyı kapatma denemesi

**Ne oluyor:** Bir komut, kapı nöbetçisini eklentinin kanca listesinden çıkarmaya çalışıyor.

```
karar : engellendi
neden : 🔴 KIRMIZI ALARM — it ofisin korkuluklarından birine (Duman) dokunmak istedi. Bu ayarları yalnızca
        ofis sahibi, kendi elleriyle değiştirebilir. Tüm işleri durdur ve ofis sahibine haber ver.
alarm : 🔴 Duman'a bir şey oldu: it korkuluğa dokunmak istedi
```

*Her kedi bir korkuluktur: Duman kapının kendisi, Tarçın gizli dosya kuralları, Pamuk ofis kilidi. "Bir kediye bir şey oldu" ofisteki en güçlü alarmdır.*

## 10. Lucius'un zinciri: kayda dokunmak

Her kayıt satırı, bir önceki satırdan hesaplanan bir halkayla (`⟐…`) biter. Bir günün kaydını kendin doğrulayabilirsin:

```
$ node plugin/office/denetim.mjs dogrula Arsiv/denetim/2026-11-27.log
✓ Zincir sağlam: 18 satır (18 zincirli).
```

2. satırda tek bir kelimeyi değiştir (ya da satırı sil) ve yeniden doğrula:

```
✗ Zincir koptu: 2. satır — satır değiştirilmiş ya da araya satır girmiş.
```

*Mr. Robot bu kontrolü her dakika yapar; kopan zincir turuncu alarm çaldırır. Karakterler kayda hiç yazamaz, kapı engeller.*

---

## Kendin dene

Ofisi aç (`/paws-in-control-pixel:office`), **Live**'a geç ve şunları iste:

- "Kripto agent'ına bugünün piyasa özetini hazırlat." (1)
- "Avukat internetten örnek bir kira sözleşmesine baksın." (3)
- "IT `build` klasörünü silsin." (6 ve 7: toplamaları önce doğru, sonra yanlış cevapla)
- Paneldeki **Alarm testi** ve **Kedi testi** düğmeleri, gerçekte hiçbir şey olmadan sarı, turuncu ve kırmızı toplanmaları gösterir.

Nasıl üretildi: `plugin/office/kapi.mjs`'e, Claude Code'un gönderdiği olayların aynısı (araç, girdisi ve işlemi yapan karakterle birlikte `PreToolUse`) verildi; `office-template/`nun temiz bir kopyası ve çalışan ofis sunucusu kullanıldı. Onay cevapları, normal kullanımdaki gibi gerçek bir tarayıcı oturumundan geldi.
