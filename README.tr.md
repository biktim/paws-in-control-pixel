# 🐾 Paws in Control

**Claude Code agent'ların için, yalnızca senin bilgisayarında çalışan 3D bir ofis.**

*Kedilerim Voon, Batman ve Maya'ya ithafen.* 🐾

**Sürüm 1.0.1.** İlk açık sürüm. Çatalla, değiştir, kendine göre geliştir.

🇬🇧 [English README](README.md) · 📖 [10 gerçek senaryo](ORNEKLER.md) · 🛠 [Kurulum ve kullanım](KURULUM.md) · 🔒 [Güvenlik](SECURITY.md)

![Paws in Control önizleme](docs/img/preview.jpg)

Yukarıdan bakınca ofis bir mandala, kalbinde bir yin-yang bahçesi: batı yarısı Batman'in, doğu yarısı Joker'in. 29 karakterin her birinin bir odası, bir işi, bir ekip eşi ve bir zaafı var. Hiyerarşi yok; önce huzur gelir ve her aksiyonu ofis sahibi onaylar.

Bu bir Claude Code eklentisi. Her karakter bir alt agent; bir kapı nöbetçisi her araç çağrısını çalışmadan önce kontrol eder; yerel bir sayfa ofisi 3D çizer ve kimin ne yaptığını canlı gösterir.

## Neden var

- **Yalnızca local.** Sunucu `127.0.0.1`'i dinler. Sayfa dışarıya sıfır istek atar. Hiçbir şey hiçbir yere yüklenmez.
- **Aksiyonları sen onaylarsın.** Silme, ağ komutu, e-posta değişikliği ve karakter dosyaları, senin yazdığın iki kolay toplama ister. Yanlış cevap aksiyonu taslağa düşürür.
- **Sekiz güvenlik katmanı** söz değil, çalışan kod. Nasıl devreye girdiklerini [ORNEKLER.md](ORNEKLER.md)'de gör.
- **İzlemesi keyifli.** Karakterler masalarına yürür, kantinde buluşur, alarm çalınca toplanır. Üç kedi ve iki köpek her şeye göz kulak olur.

## Sekiz katman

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

## Kadro

| | |
|---|---|
| ![Genel bakış](docs/img/overview.jpg) | ![Kadro](docs/img/cast.jpg) |

Yönetim: Atatürk (ilkeler), John Wick (yönetici), Leslie Knope (proje), Pam Beesly (e-posta taslakları), Rupert Giles (arşiv).
Güvenlik ve teknik: Batman, Lucius Fox, Mr. Robot, Dwight Schrute, The Watcher, Gilfoyle, Dinesh.
Uzmanlar: Harvey Specter (hukuk), Oscar Martinez (muhasebe), Gordon Gekko (kripto, yalnızca kâğıt üzerinde), Toby (İK), Kelly (sosyal medya), Dalí (sanat), Ms. Frizzle (kurslar), Rick ve Morty (Ar-Ge).
Bakım ve neşe: Molly Weasley (sadece dinler), Freud, Buddha, Ted Lasso, Randy Marsh, Scott Pilgrim, Samwise, Joker, kediler Duman, Tarçın ve Pamuk, köpekler Max ve Duke.

Oda, ekip eşi ve zaaflarıyla tam tablo [rehber sitesinde](docs/index.html) (sol üstte TR/EN düğmesi).

## Hızlı başlangıç

[Claude Code](https://claude.com/claude-code) ve Node.js 18+ gerekir. Hiçbir mağazadan bir şey kurulmaz; eklenti doğrudan bu klasörden okunur.

```bash
git clone https://github.com/biktim/paws-in-control.git ~/AgentOfisPaket
cp -r ~/AgentOfisPaket/ofis-sablonu ~/AgentOfis          # senin ofis klasörün

claude plugin marketplace add ~/AgentOfisPaket
claude plugin install paws-in-control@paws-in-control

bash ~/AgentOfis/araclar/kasa.sh kur                     # kasa şifresini belirle (kendi terminalinde)

cd ~/AgentOfis && claude
# sonra şunu yaz:  /paws-in-control:office
```

Ofis tarayıcıda açılır. Sağdaki panelde **Live**'a geç.

Windows adımları (PowerShell), isteğe bağlı ayarlar ve günlük kullanım [KURULUM.md](KURULUM.md)'de.

## Denenecekler

- "Kripto agent'ına bugünün piyasa özetini hazırlat."
- "Sekreter `Sekreter/gelen` klasöründeki e-postalara baksın." (her biri için üç taslak, hiçbiri gönderilmez)
- "IT `build` klasörünü silsin." (iki toplamayı cevapla; ya da birini yanlış yaz ve taslağa düşmesini izle)
- **Alarm testi** ve **Kedi testi** düğmeleri sarı, turuncu ve kırmızı toplanmaları gösterir.

Gerçek çıktılarıyla on senaryo: [ORNEKLER.md](ORNEKLER.md).

## 3D ekstralar

| | |
|---|---|
| ![Bahçe](docs/img/garden.jpg) | ![Rehber](docs/img/guide.jpg) |

- Ofisin çevresinde bir Akdeniz bahçesi: 640 ağaç (zeytin, selvi, fıstık çamı, sakura, palmiye), banklar ve fenerler.
- Her oda sahibinin işine göre döşeli, her karakter işine göre giyinik (esinlenen giysiler, kostüm değil).
- **📦 3D dışa aktar (.glb)** ofisin tamamını Blender, Unity ya da Unreal'da açılan tek dosya olarak indirir.
- [`blender/`](blender/README.md) klasöründeki betik maketi, ağaç setini ve kadroyu Blender'ın içinde kurar; `.glb`, `.stl` (3D baskı) ve `.blend` çıktısı verir.

## Depoda ne var

| Klasör | İçinde |
|---|---|
| `plugin/` | Claude Code eklentisi: kancalar, kapı, yerel sunucu, komutlar ve derlenmiş 3D sayfa (`plugin/ui`) |
| `ofis-sablonu/` | Ofis şablonu: 28 agent dosyası, `CLAUDE.md`, anayasa (`ANAYASA.md`), yardımcı betikler |
| `app/` | 3D sayfanın kaynağı (React + react-three-fiber). `npm install && npm run build` ile `plugin/ui` yeniden derlenir |
| `blender/` | Blender betiği ve kılavuzu |
| `docs/` | Rehber sitesi (GitHub Pages olarak çalışır: Settings → Pages → `main` / `docs`) |

## İki dilde belgeler

| Türkçe (asıl) | English |
|---|---|
| [README.tr.md](README.tr.md) | [README.md](README.md) |
| [KURULUM.md](KURULUM.md) | [docs/en/SETUP.md](docs/en/SETUP.md) |
| [ORNEKLER.md](ORNEKLER.md) | [EXAMPLES.md](EXAMPLES.md) |
| [KARAKTERLER.md](KARAKTERLER.md) (TR + EN, v1.0.1) · [characters.json](characters.json) | [KARAKTERLER.md](KARAKTERLER.md#english) |
| [ofis-sablonu/ANAYASA.md](ofis-sablonu/ANAYASA.md) | [docs/en/CONSTITUTION.md](docs/en/CONSTITUTION.md) |
| [ofis-sablonu/CLAUDE.md](ofis-sablonu/CLAUDE.md) | [docs/en/CLAUDE.md](docs/en/CLAUDE.md) |
| [blender/README.md](blender/README.md) | [docs/en/BLENDER.md](docs/en/BLENDER.md) |

Ofis Türkçe dosyalarla çalışır; İngilizceler okumak için birebir çevirilerdir.

## Testler

Her sürüm temiz bir kurulumda kontrol edilir: eklenti doğrulaması, 52 kapı senaryosu, 42 alarm seviyesi senaryosu, kasa testleri, 29 masanın hepsine ulaşılabilirlik, [ORNEKLER.md](ORNEKLER.md)'deki on senaryonun gerçek kancadan geçirilmesi ve dışarıya 0 istek, sayfada 0 hata göstermesi gereken tarayıcı testi.

## Katkı

Sürüm 1.0.1 bir başlangıç noktası. İsteyen geliştirir: yeni odalar ve skill'ler, başka diller, gerçek Blender testi, daha iyi figürler. Bir issue ya da pull request aç.

## Emeği geçenler ve notlar

- 🐾 Bu projeyi kedilerim **Voon, Batman ve Maya**'ya ithafen hazırladım.
- [GENERAL009/Agent-Office](https://github.com/GENERAL009/Agent-Office) (MIT) üzerine kuruldu. Orijinal lisans [`LICENSE`](LICENSE) dosyasında.
- Uyarlama, konsept ve ofis tasarımı: **Bıktım**.
- Bu, hayran yapımı ve ticari olmayan bir projedir. Karakter adları kendi sahiplerine aittir; ofisteki figürler, o karakterlerden yalnızca *esinlenen* özgün, kostümsüz tasarımlardır. Herhangi bir bağlantı ya da onay ima edilmez; gerçek kişilere söz ya da alıntı yakıştırılmaz.
