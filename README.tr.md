# 🐾 Paws in Control Pixel

**Claude Code agent'ların için, yalnızca senin bilgisayarında çalışan 2D pixel-art bir ofis. 3D orijinalinden daha hafif.**

*Kedilerim Voon, Batman ve Maya'ya ithafen.* 🐾

**Sürüm 1.0.0.** [Paws in Control](https://github.com/biktim/paws-in-control)'ün pixel sürümü. Çatalla, değiştir, kendine göre geliştir.

🇬🇧 [English README](README.md) · 📖 [10 gerçek senaryo](EXAMPLES.tr.md) · 🛠 [Kurulum ve kullanım](SETUP.tr.md) · 🔒 [Güvenlik](SECURITY.md)

> **Aynı ofis, pixel olarak çizilmiş.** Kadro, on üç güvenlik katmanı ve ofis kuralları 3D orijinaliyle aynı. Tek fark çizim: tek bir canvas üzerinde 2D pixel-art; boştayken saniyede en çok 4, hareketliyken 12 kare çizilir, bu yüzden bilgisayarı çok daha az yorar.
>
> **Yan yana.** Kendi portu (`4797`), kendi klasörü (`~/.paws-in-control-pixel`) ve kendi değişkenleri (`PAWS_PIXEL_HOME`, `PAWS_PIXEL_PORT`) var; iki eklenti birlikte kurulabilir. Bir ofis klasöründe **aynı anda yalnızca biri** çalıştırılır.

Yukarıdan bakınca ofis bir mandala, kalbinde bir yin-yang bahçesi: batı yarısı Batman'in, doğu yarısı Joker'in. 33 karakterin her birinin bir odası, bir işi, bir ekip eşi ve bir zaafı var. Hiyerarşi yok; önce huzur gelir ve her aksiyonu ofis sahibi onaylar.

Bu bir Claude Code eklentisi. Her karakter bir alt agent; bir kapı nöbetçisi her araç çağrısını çalışmadan önce kontrol eder; yerel bir sayfa ofisi pixel-art olarak çizer ve kimin ne yaptığını canlı gösterir.

## Neden var

- **Yalnızca local.** Sunucu `127.0.0.1`'i dinler. Sayfa dışarıya sıfır istek atar. Hiçbir şey hiçbir yere yüklenmez.
- **Aksiyonları sen onaylarsın.** Silme, ağ komutu, e-posta değişikliği ve karakter dosyaları, senin yazdığın iki kolay toplama ister. Yanlış cevap aksiyonu taslağa düşürür.
- **On üç güvenlik katmanı** söz değil, çalışan kod. Nasıl devreye girdiklerini [EXAMPLES.tr.md](EXAMPLES.tr.md)'de gör.
- **İzlemesi keyifli.** Karakterler masalarına yürür, kantinde buluşur, alarm çalınca toplanır. Üç kedi ve iki köpek her şeye göz kulak olur.

## On üç katman

| # | Katman | Ne yapar |
|---|---|---|
| 1 | 🚪 Kapı (Dwight) | Her araç çağrısına bakar: internet yalnızca iki karaktere açık, gizli dosyalar kapalı, yıkıcı komutlar engelli |
| 2 | ✋ İki kez onay | Bir şey silinmeden, gönderilmeden ya da değişmeden önce sahibinin yazdığı iki toplama |
| 3 | 🛡 Sızıntı kalkanı | Dışarı giden aramalar e-posta, telefon, IBAN, kart, kimlik numarası ve anahtar için taranır |
| 4 | 🔗 Lucius'un zinciri | Zincirli denetim kaydı; bir satır değişir ya da silinirse zincir kopar |
| 5 | 🖥 Mr. Robot'un nöbeti | Karakter dosyalarının, kuralların ve ofis kodunun parmak izi her dakika karşılaştırılır |
| 6 | 🐈 Kedilerin korkulukları | Kapıya, gizli dosya kurallarına ya da ofis kilidine dokunmak kırmızı alarmdır |
| 7 | 🪤 Kedilerin tuzakları | İçi sahte üç yem dosya, bakmaması gereken yere bakanı yakalar |
| 8 | 🔒 Mühürlü görüşme kaydı | Kimin kiminle görüştüğü, sahibinin kasa anahtarıyla mühürlenir |
| 9 | 🔁 Leslie'nin döngü ve arama bütçesi | Aynı çağrıyı tekrarlamak ya da aynı aramayı 24 saatte iki kez yapmak uyarılır, sonra engellenir; saatlik arama bütçesi token tasarrufu sağlar |
| 10 | 🕵 Gilfoyle'un kaynak güveni | Çekilen sayfalar alan adına göre derecelenir; engelli alan adları reddedilir, ajana emir vermeye çalışan metin işaretlenir |
| 11 | 🔍 Holmes'un doğrulaması | Raporlar sana güvenilmeden önce salt-okunur müfettiş tarafından dosyalarla karşılaştırılır |
| 12 | 🍯 İkinci nesil tuzaklar | Sahte cüzdan, özgeçmiş ve API anahtarı yemleri; dokunmak alarmdır |
| 13 | ✉️ Pam'in posta izni | Pam postayı yalnızca adresi pencereye yazıp izin verdikten sonra okur: salt-okunur, 30 dakika, sınırlı okuma, sadece taslak |

## Kadro

Yönetim: Atatürk (ilkeler), John Wick (yönetici), Leslie Knope (proje), Pam Beesly (e-posta taslakları), Rupert Giles (arşiv).
Güvenlik ve teknik: Batman, Lucius Fox, Mr. Robot, Dwight Schrute, The Watcher, Gilfoyle, Dinesh, Sherlock Holmes (raporları doğrular).
Analiz ve karar: Dr. House (kök neden), Doctor Strange (ya-olursa simülasyonu, masası yönetici odasında), Billy Beane (seçenekler ve deneyler). Yalnızca rapor ve taslak yazarlar.
Uzmanlar: Harvey Specter (hukuk), Oscar Martinez (muhasebe), Gordon Gekko (kripto, yalnızca kâğıt üzerinde), Toby (İK), Kelly (sosyal medya), Dalí (sanat), Ms. Frizzle (kurslar), Rick ve Morty (Ar-Ge).
Bakım ve neşe: Molly Weasley (sadece dinler), Freud, Buddha, Ted Lasso, Randy Marsh, Scott Pilgrim, Samwise, Joker, kediler Duman, Tarçın ve Pamuk, köpekler Max ve Duke.

Oda, ekip eşi ve zaaflarıyla tam tablo [CHARACTERS.md](CHARACTERS.md)'de.

## Hızlı başlangıç

[Claude Code](https://claude.com/claude-code) ve Node.js 18+ gerekir. Hiçbir mağazadan bir şey kurulmaz; eklenti doğrudan bu klasörden okunur.

```bash
git clone https://github.com/biktim/paws-in-control-pixel.git ~/AgentOfisPaket
cp -r ~/AgentOfisPaket/office-template ~/AgentOfis          # senin ofis klasörün

claude plugin marketplace add ~/AgentOfisPaket
claude plugin install paws-in-control-pixel@paws-in-control-pixel

bash ~/AgentOfis/araclar/kasa.sh kur                     # kasa şifresini belirle (kendi terminalinde)

cd ~/AgentOfis && claude
# sonra şunu yaz:  /paws-in-control-pixel:office
```

Ofis tarayıcıda açılır (`127.0.0.1:4797`). Sağdaki panelde **Live**'a geç.

Windows adımları (PowerShell), isteğe bağlı ayarlar ve günlük kullanım [SETUP.tr.md](SETUP.tr.md)'de.

## Denenecekler

- "Kripto agent'ına bugünün piyasa özetini hazırlat."
- "Sekreter `Sekreter/gelen` klasöründeki e-postalara baksın." (her biri için üç taslak, hiçbiri gönderilmez)
- "IT `build` klasörünü silsin." (iki toplamayı cevapla; ya da birini yanlış yaz ve taslağa düşmesini izle)
- **Alarm testi** ve **Kedi testi** düğmeleri sarı, turuncu ve kırmızı toplanmaları gösterir.

Gerçek çıktılarıyla on senaryo: [EXAMPLES.tr.md](EXAMPLES.tr.md).

## Pixel sürümü notları

- Ofis hep tepeden görünür; bir odaya tıklayınca yakınlaşır, **🗺 Genel bakış** geri döndürür. Tema sisteme uyar (Otomatik) ya da Açık / Koyu seçersin.
- Her oda sahibinin işine göre renklidir, her karakter işine göre giyinmiş küçük bir pixel figürdür (esinlenen giysiler, kostüm değil). Eşyalar bu sürümde sade renkli bloklardır.
- 3D dışa aktarma, `blender/` klasörü, güneş ve gün/gece simülasyonu yoktur.
- Live modda herkes kendi masasında oturur. Ara sıra bir grup kahveye ya da kısa bir toplantıya gider (dostlar ve çiftler birlikte hareket eder, köpekler John Wick'i takip eder); Rick ile Morty de bazen Rick'in garajındaki yeşil portaldan girip çıkar. Paneldeki **Sakin / Normal / Kalabalık** düğmesi sıklığı ayarlar.
- İki eklentiden bir ofis klasöründe **aynı anda yalnızca biri** çalışır; diğeri sen durdurana kadar bekler.

## Depoda ne var

| Klasör | İçinde |
|---|---|
| `plugin/` | Claude Code eklentisi: kancalar, kapı, yerel sunucu, komutlar ve derlenmiş pixel sayfa (`plugin/ui`) |
| `office-template/` | Ofis şablonu: 29 agent dosyası, `CLAUDE.md`, anayasa (`ANAYASA.md`), yardımcı betikler |
| `app/` | Pixel sayfanın kaynağı (React + Canvas 2D). `npm install && npm run build` ile `plugin/ui` yeniden derlenir |
| `docs/` | İngilizce belgeler ve performans notları (`docs/PERF.md`) |

## İki dilde belgeler

| Türkçe (asıl) | English |
|---|---|
| [README.tr.md](README.tr.md) | [README.md](README.md) |
| [SETUP.tr.md](SETUP.tr.md) | [SETUP.md](SETUP.md) |
| [EXAMPLES.tr.md](EXAMPLES.tr.md) | [EXAMPLES.md](EXAMPLES.md) |
| [CHARACTERS.md](CHARACTERS.md) (TR + EN) · [characters.json](characters.json) | [CHARACTERS.md](CHARACTERS.md#english) |
| [office-template/ANAYASA.md](office-template/ANAYASA.md) | [docs/en/CONSTITUTION.md](docs/en/CONSTITUTION.md) |
| [office-template/CLAUDE.md](office-template/CLAUDE.md) | [docs/en/CLAUDE.md](docs/en/CLAUDE.md) |

Ofis Türkçe dosyalarla çalışır; İngilizceler okumak için birebir çevirilerdir.

## Testler

Her sürüm temiz bir kurulumda kontrol edilir: eklenti doğrulaması, 52 kapı senaryosu, 42 alarm seviyesi senaryosu, kasa testleri, 33 masanın hepsine ulaşılabilirlik, [EXAMPLES.tr.md](EXAMPLES.tr.md)'deki on senaryonun gerçek kancadan geçirilmesi ve dışarıya 0 istek, sayfada 0 hata göstermesi gereken pixel sayfada çalışan tarayıcı testi.

## Katkı

Sürüm 1.0.0 bir başlangıç noktası. İsteyen geliştirir: yeni odalar ve skill'ler, başka diller, daha iyi sprite'lar. Bir issue ya da pull request aç.

## Emeği geçenler ve notlar

- 🐾 Bu projeyi kedilerim **Voon, Batman ve Maya**'ya ithafen hazırladım.
- [Paws in Control](https://github.com/biktim/paws-in-control)'ün 2D pixel sürümü.
- [GENERAL009/Agent-Office](https://github.com/GENERAL009/Agent-Office) (MIT) üzerine kuruldu. Orijinal lisans [`LICENSE`](LICENSE) dosyasında.
- Uyarlama, konsept ve ofis tasarımı: **Bıktım**.
- Bu, hayran yapımı ve ticari olmayan bir projedir. Karakter adları kendi sahiplerine aittir; ofisteki figürler, o karakterlerden yalnızca *esinlenen* özgün, kostümsüz tasarımlardır. Herhangi bir bağlantı ya da onay ima edilmez; gerçek kişilere söz ya da alıntı yakıştırılmaz.
