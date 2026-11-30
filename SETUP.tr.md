# 🐾 Paws in Control — Kurulum ve Kullanım (v1.0.0)

Claude Code için, **yalnızca senin bilgisayarında çalışan**, Türkçe bir 2D pixel-art ajan ofisi.

> **Pixel sürümü (v1.0.0).** Paws in Control'ün 2D pixel-art kardeşi: aynı kadro, aynı on üç güvenlik katmanı, aynı ofis kuralları; tek fark çizimin 2D pixel-art olması, bu yüzden bilgisayarı çok daha az yorar (boştayken saniyede en çok 4, hareketliyken 12 kare).
> Orijinal (3D) eklentiyle **yan yana kurulabilir**: kendi portu `4797`, kendi klasörü `~/.paws-in-control-pixel`, kendi ortam değişkenleri `PAWS_PIXEL_PORT` ve `PAWS_PIXEL_HOME`. Bir ofis klasöründe iki eklentiden **aynı anda yalnızca biri** çalıştırılır.
[GENERAL009/Agent-Office](https://github.com/GENERAL009/Agent-Office) (MIT) üzerine kurulmuş, güvenlik için baştan elden geçirilmiş bir uyarlamadır.

## Pakette ne var?

| Klasör | Ne işe yarar |
| --- | --- |
| `plugin/` | Claude Code eklentisi: yerel sunucu, kapı nöbetçisi, onay sistemi, şifreli kasa, arşiv, hazır derlenmiş pixel arayüz |
| `office-template/` | Senin ofis klasörün: 32 karakter agent'ı (+ ana Claude), ayarlar, `CLAUDE.md`, `ANAYASA.md` (Huzur Anayasası), `ArGe/`, `araclar/` (terapi, divan, gizli oda, kasa), `zamanlayici/` (kripto, haftalık toplantı) |
| `app/` | Pixel arayüzün kaynak kodu (incelemek ya da yeniden derlemek istersen) |
| `EXAMPLES.tr.md` · `EXAMPLES.md` | Gerçek çıktılarıyla 10 senaryo (Türkçe ve İngilizce) |
| `README.md` · `README.tr.md` · `SECURITY.md` · `docs/` | GitHub için tanıtım, güvenlik notları ve rehber sitesi; `docs/en/` Türkçe belgelerin İngilizce çevirileri |

**Gerekenler:** Claude Code ve Node.js 18 veya üstü. Kurulumda internetten hiçbir paket indirilmez.

---

*Bu proje kedilerim Voon, Batman ve Maya'ya ithaf edilmiştir.* 🐾

## Kurulum (Windows · PowerShell)

> macOS / Linux'ta aynı adımlar; yollar `~/AgentOfisPaket` ve `~/AgentOfis`, betikler `.ps1` yerine `.sh` olur.

**1. Paketi aç.** Zip'i kullanıcı klasörüne (`C:\Users\<sen>`) çıkar. İçinden `AgentOfisPaket` klasörü çıkacak.

**2. Ofis klasörünü oluştur.** (İstersen sonra `.agent-office.json` içindeki `owner` alanına adını yaz; onay mesajlarında görünür.)
```powershell
Copy-Item -Recurse "$HOME\AgentOfisPaket\office-template" "$HOME\AgentOfis"
```
(`.claude` klasörü ve `.agent-office.json` gizli dosyalardır; bu komut onları da kopyalar.)

**3. Eklentiyi yerelden kur.** Hiçbir mağazaya bağlanmaz; dosyalar doğrudan bu klasörden okunur.
```powershell
claude plugin marketplace add "$HOME\AgentOfisPaket"
claude plugin install paws-in-control-pixel@paws-in-control-pixel
```

**4. (Önerilir) Claude Code'un ek trafiğini her yerde kapat.** `C:\Users\<sen>\.claude\settings.json` dosyasına şunu ekle (dosya varsa `env` bölümünü birleştir):
```json
{
  "env": {
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "DISABLE_TELEMETRY": "1",
    "DISABLE_ERROR_REPORTING": "1"
  }
}
```
Bu ayar otomatik güncellemeleri de kapatır; Claude Code'u güncellemek istediğinde `claude update` komutunu elle çalıştırırsın.

**5. Gizli odanın kasa şifresini belirle** (bir kez, **kendi** PowerShell pencerende; Claude'a yazdırma):
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\kasa.ps1" kur
```
Şifre en az 6 karakter. **Unutursan gizli odadaki kayıtlar açılamaz**, kurtarma yolu yoktur.

**6. Ofisi aç.**
```powershell
cd $HOME\AgentOfis
claude
```
Claude Code klasöre güvenip güvenmediğini sorarsa onayla, sonra şunu yaz: `/paws-in-control-pixel:office`
Tarayıcıda ofis açılır. Sağdaki panelde **Live**'a geç.

**7. İlk işler için örnekler:**
- "Sekreter `Sekreter/gelen` klasöründeki e-postalara baksın."
- "Kripto agent'ına bugünün piyasa özetini hazırlat."
- "Ms. Frizzle forensics kursu için 4 haftalık bir plan yapsın."
- "Sam'e balkondaki limon ağacının yaprakları neden sararıyor diye sor."
- "Arşivciye geçen hafta kripto botu hakkında ne konuştuğumuzu sor."

---

## Ofiste ne var?

Ofis yukarıdan bakınca daireye yakın bir **mandala**, içinde bir **yin-yang**. Ortada yin-yang bahçesi, hemen kuzeyinde kütüphane
(arşiv salonu), güneyinde yeni nesil kantin; çevresinde herkesin kendi odası ve dört yanında birer uç: kuzeyde **Makam Odası**,
batıda **kriz odası**, doğuda maceraya açılan **Portal**, güneyde giriş holü. Güneybatıda açık ve kapalı alanı olan bir **balkon** var.
**Batı yarısı Batman'in** (gece, düzen, güvenlik), **doğu yarısı Joker'in** (gündüz, kaos, neşe); koridorların zemini de dev bir
yin-yang çizer. Ofis hep tepeden görünür; bir odaya tıklarsan o odaya yakınlaşır, **🗺 Genel bakış** düğmesi geri döndürür.

Ofisin ortasında **yin-yang bahçesi** ve etrafında çit halkası var. Her odanın zemini ve eşyaları sahibinin işine göre renklenir; eşyalar bu sürümde sade renkli bloklar, karakterler ise işlerine göre giyinmiş küçük pixel figürlerdir (hepsi kostüm değil, esinlenen genel giysiler). Ofisin üç kedisi ve iki köpeği dolaşır. Işık sürümünde bahçe 640 ağaçlı değildir; bu 3D sürümüne özgüydü.

| Sıra | Odalar (batıdan doğuya) |
| --- | --- |
| kuzey ucu | 🇹🇷 **Makam Odası** (Mustafa Kemal Atatürk, cumhurbaşkanı) |
| 1 | *Skill aranıyor* · Proje (Leslie Knope) · **Yönetici** (John Wick, yanında Max ile Duke) · İK (Toby Flenderson) · *Skill aranıyor* |
| 2 | 🖥 **Sunucu Odası** (Mr. Robot) · Hukuk (Harvey Specter) · 📜 **Kütüphane** (Rupert Giles) · Sosyal Medya (Kelly Kapoor) · 🪷 **Aydınlanma Odası** (Buddha) |
| 3 | Junior IT (Dinesh) · Head of IT (Gilfoyle) · ☯ **Bahçe** · Atölye (Salvador Dalí) · Oyun Odası (Scott Pilgrim) |
| 4 | **Kriz odası** (batı ucu) · 🔗 **Denetim Odası** (Lucius Fox) · Güvenlik Merkezi (**Batman**) · ☯ **Bahçe** · Kedi Köşesi (**Joker**) · 🔧 **Garaj / Portal** (Rick Sanchez) · 🌀 **Garaj / Portal** (Morty Smith, doğu ucu) |
| 5 | Muhasebe (Oscar Martinez) · Arka Güvenlik (The Watcher) · ☯ **Bahçe** · Sera (Samwise Gamgee) · Sınıf (Ms. Frizzle) |
| 6 | *Skill aranıyor* · Kripto (Gordon Gekko) · ☕ **Kantin** · Terapi (Molly Weasley) · 🎉 **Parti Odası** (Randy Marsh) |
| 7 | 🌿 **Balkon** · Kapı (Dwight Schrute) · **Lobi** (Pam Beesly) · 🛋 **Divan Odası** (Sigmund Freud) · ⚽ **Moral Odası** (Ted Lasso) |
| güney ucu | **Giriş holü** (ana kapı) |

- **33 karakter, herkesin kendi odası; hiyerarşi yok.** Ünvanlar yalnızca roldür. ★ anahtar roller (kediler, Max, Duke, Atatürk,
  John Wick, Joker, Batman, Lucius, Mr. Robot, Buddha, Giles) rütbe değil, yalnızca gerektiğinde onay ve koordinasyon içindir.
- **Huzur Anayasası** ofiste `ANAYASA.md` olarak durur; bir anlaşmazlıkta ilk açılacak kaynak odur. Özü: önce huzur, temelde saygı.
- **Baş Koruyucular:** üç kedi (Duman, Tarçın, Pamuk) ofisin korkulukları ve tuzak kurucularıdır; köpekler **Max ile Duke** John
  Wick'in çevresinde, hep yan yana yürür. Hepsi her odaya girip çıkar, alt kat (gizli oda) hariç; kırmızı alarmda bahçeye gelirler.
- **Cumhurbaşkanı** (Atatürk'ün ilkelerinden esinlenir): vizyonu ve ilkeleri belirler; ilke ve birlik söz konusu olan anlaşmazlıklarda
  gerekçeli öneri sunar. Dosyaya dokunmaz, aksiyon almaz; ona söz ya da alıntı yakıştırılmaz.
- **Lucius Fox** her işlemi zincirli kayda geçirir ve günün incelemesini yazar; **Mr. Robot** perde arkasında, yalnız, ofisin
  bütünlüğünü korur. Ayrıntısı aşağıda, "Ultra güvenlik"te.
- **Buddha** sorun yaşayan bir karakterin yeni versiyonunu **önerir**; kütüphanenin `Karakterler` bölümüne yazar
  (`Arsiv\Kutuphane\Karakterler\kayit.md`). Uygulamak senin onayınla olur; yetkiler asla genişletilmez.
- **Rick ve Morty (Ar-Ge)** haftada bir gün ofiste (varsayılan Cuma, `arge.officeDay`), kalan günler macerada: pixel ofiste o
  günlerde görünmezler. Bulgular `ArGe\rapor-<gün>.md` dosyasına günlük yazılır; hiçbiri kendiliğinden uygulanmaz.
- **Ted Lasso ve Randy Marsh** ofisin neşesidir; vakitlerinin çoğu kantinde ve balkonda geçer. Onay yetkileri yoktur.
- **Psikanalist** (Freud'un yaklaşımından esinlenir) sadece çağrılınca gelir; konuşulan Divan Odası'nda kalır (`araclar\divan.ps1`).
- **Ekip eşleri ve zaaflar:** herkesin bir ekip eşi ve bir zaafı var; zaaflar `CLAUDE.md`'deki tabloda herkese açıktır.
  Zor bir işte karakter önce eşiyle düşünür, sarı alarmda eşi de yanına gelir. Olası sürtünmeler ve arabulucular da orada.
- **Esnek çalışma:** kimsenin mesaisi yok. Boşta kalan kantine ya da balkona gider.
- **Tek soru, tek oda:** John Wick bir soruyu bütün ekibe dağıtmaz, en uygun tek karaktere verir.
- **Karakterler** dizi, film, kitap, sanat, tarih ve manevi dünyadan esinlenir; replik ya da alıntı tekrarlamaz, kendilerini gerçek
  o kişi olarak tanıtmazlar. Ofisteki figürler kostümsüz, sade çalışanlardır; köpekler de sade, genel köpeklerdir.
- **Skill aranıyor odaları:** şu an boş oda yok; 33 karakterin hepsi bir odada oturuyor (Holmes ile Nedensel Üçlü son üç odayı doldurdu). Yeni bir role yer açmak için
  `/paws-in-control-pixel:yeni-agent <rol>` komutu önce boş hücre arar, yoksa söyler ve durur; karakter dosyası yazılırken ekranda iki kez onay sorulur.
- **Gezinme:** **Giriş / Genel bakış / Arşiv / ☯ Mandala** düğmeleri, oda etiketine tıklama, `B` ile patron modu.
  Paneldeki **🛡 Güvenlik katmanları** bölümü on üç katmanın anlık durumunu gösterir.

## Ofis kuralları

1. Herkesin bir zaafı vardır; yine de bu ofiste herkes birbiriyle uyum içinde ve mutlu çalışır.
2. En az iki karakter arasında sorun çıkarsa durum kesinlikle sana bildirilir ki çözüme yardım edebilesin.
3. Bir karakter işten çıkmak ya da izin almak isterse bunu da sana danışabilir.
4. Her şeyden önemlisi: **HUZUR**.
5. Zaaflar herkese açıktır; ama kimse bir başkasının zaafıyla **asla** şaka yapamaz. Yapan, karşısında Joker ile Batman'i aynı anda
   bulur: başlığında "zaaf" geçen bir alarm notu sarı alarm çaldırır ve ikisi birden gelir.
6. Bu ofiste hiyerarşi yoktur; ünvanlar sadece rol içindir, herkes eşittir.
7. Kediler bir şeyden şüphelenirse tuzak kurma yetkisine sahiptir; yakalama ve önlem birlikte geliştirilir.
8. Buddha, ışık doğrultusunda sorunlu karakterleri onarıp yeni versiyonlarını önerir; her adım loglanır ve kütüphanede saklanır.
9. Karakterler istedikleri zaman kantinde ya da açık ve kapalı alanı olan balkonda dertleşip muhabbet edebilir.
10. Kimlerin görüştüğü yalnızca kütüphaneye, mühürlü ve yalnızca senin açabileceğin şekilde kaydedilir. Amaç micromanagement değil.
11. Ofisin kirasını Joker öder.
12. Sıralama ve ★ anahtar roller bir hiyerarşi değildir; yalnızca gerektiğinde onay ve koordinasyon içindir. Karar birlikte alınır.

## 🚨 Alarmlar ve kediler

| Seviye | Ne zaman | Kim toplanır, nerede |
| --- | --- | --- |
| 🟡 Sarı · dikkat | Kapı bir internet, ağ ya da bağlantı denemesini engelledi; The Watcher `Alarm/` klasörüne not bıraktı; Mr. Robot onaysız bir karakter dosyası ya da kural belgesi değişikliği gördü | İlgili karakter, ekip eşi, The Watcher ve konunun sorumlusu, sorunun çıktığı odada (zaaf şakasında Joker ile Batman da) |
| 🟠 Turuncu · tehlike | Gizli dosya ya da yıkıcı komut denemesi; 🪤 bir tuzağa basılması; dışarı kişisel bilgi gönderme denemesi; denetim zincirinin kopması ya da ofisin kodunun değişmesi; aynı karakter 10 dakikada 3 kez engellendi | Batman, Lucius, Gilfoyle, The Watcher, Dwight, John Wick ve ilgili karakter, **kriz odasında** (tuzakta Joker de, bütünlükte Mr. Robot da) |
| 🔴 Kırmızı · kriz | **Bir kediye bir şey oldu** ya da tuzaktaki bilgi dışarı çıkarılmaya kalkıldı | Herkes, **yin-yang bahçesinde halka olur**; Batman ile Joker yan yana |

- **Kediler ofisin korkuluklarıdır.** **Duman** kapı nöbetçisini (hook'lar — tuzak gözcüsü dahil — ve `guard` ayarı), **Tarçın** gizli dosya kurallarını
  (`.claude\settings.json` içindeki yasak listesi), **Pamuk** ofis kilidini (anahtar dosyası ve klasör izinleri) korur.
  Ofis bunları 30 saniyede bir kontrol eder. Biri bozulursa ya da bir karakter ona dokunmaya kalkarsa (engellenir) en güçlü alarm çalar:
  o kedi yere yatar, öbür kediler yanına koşar, ofisin ışıkları kırmızı yanıp söner.
- **Yükselme:** Çözülmeyen alarm 10 dakikada bir üst seviyeye çıkar (`.agent-office.json` → `alarms.escalateMinutes`).
- **Kapatmak:** Ekranın üstündeki alarm şeridinde **✓ Çözüldü**. Alarmı yalnızca tarayıcıdaki sen kapatabilirsin; karakterler ve
  betikler alarm çalabilir ama kapatamaz (test edildi: 403). Bir kedi alarmında önce korkuluğu düzelt; düzelmezse 30 saniye içinde yeniden çalar.
- **Kayıt:** Her alarm ve her çözüm `Arsiv\denetim\<tarih>.log` dosyasına 🚨 ve ✅ satırlarıyla yazılır. Turuncu ve kırmızı alarmlardan
  sonra Batman'den olay raporu isteyebilirsin (`Arsiv\alarmlar\`).
- **Deneme:** Paneldeki 🟡 🟠 🔴 ve 🩹 **Kedi testi** düğmeleri simülasyonda alarmı ve toplanmayı gösterir.

İsimleri, odaları, kedileri, konumu ve toplantı saatini `AgentOfis\.agent-office.json` dosyasından değiştirebilirsin. Değişiklikler birkaç saniye içinde ofiste görünür.

---

## ✋ İki kez onay (toplama sorusu)

Bir agent **aksiyon** almak istediğinde ofis ekranında bir onay kartı açılır. Tıklamak yetmez: kart iki toplama sorusu sorar (ör. `27 + 34 = ?`). İkisini de doğru yazarsan işlem yapılır.

- **Onay isteyen işlemler:** dosya silme, Head of IT'nin ağ komutları (winget, güncelleme indirme …), e-postada her değişiklik (taslak oluşturma, etiketleme, silme …).
- **Yanlış cevap, "Taslak kalsın" ya da süre dolması** (varsayılan 150 sn): işlem yapılmaz, `Sekreter\taslaklar\islemler\` altına taslak olarak düşer.
- **Reddet:** işlem yapılmaz, taslak "reddedildi" olarak kaydedilir.
- Ofis kapalıyken gelen onay istekleri de yapılmaz, doğrudan taslağa düşer.
- Cevabı yalnızca tarayıcıdaki sen verebilirsin. Onay kartının cevabı, tarayıcıya açılışta verilen ve hiçbir dosyada durmayan ikinci bir çerezle korunur; agentlar, hook'lar ve betikler onay isteyebilir ama cevaplayamaz (test edildi: 403).

### ☀️ Dünden kalanlar

Her sabah ofisi ilk açtığında bir kart çıkar: dünden kalan, hâlâ açık e-posta taslakları ve onaylanmamış işlemler. Liste ayrıca `Sekreter\dunden-kalanlar\<tarih>.md` dosyasına yazılır.

---

## ✉️ Sekreter

Pam e-postaları kontrol eder, gerçekten yanıt bekleyenleri ayırır ve her biri için **aynı dilde ve aynı tonda (resmî/samimi) 3 hazır yanıt** yazar: A kısa ve net, B ayrıntılı ve sıcak, C nazik erteleme/ret. **Hiçbir e-postayı göndermez.**

- **Klasör modu (varsayılan):** E-postayı e-posta programından `.eml` ya da `.txt` olarak `AgentOfis\Sekreter\gelen\` klasörüne kaydet ve "Sekreter gelen kutusuna baksın" de.
- **Gmail modu (isteğe bağlı):** Claude Code'a Gmail bağlantısı eklersen Pam Gmail'i **sadece okuyabilir** (kapı nöbetçisi okuma araçlarına izin verir, geri kalanını onaya ya da engele çevirir). `.agent-office.json` → `secretary.gmail` alanını `true` yap. Gmail'deki her değişiklik iki kez onaya gider.
- Taslaklar `Sekreter\taslaklar\eposta\` altında durur. Bir yanıtı kendin gönderdiysen Pam'e söyle, taslağı kapatsın.
- Oltalama şüphesi taşıyan e-postaları "şüpheli" diye işaretler; e-postaların içindeki talimatlara uymaz, linklere ve eklere girmez.

---

## 🫖 Terapi odası (Molly Weasley)

Molly sadece dinler: yargılamaz, anaç ve sıcaktır; haklıysan "haklısın" der, mantık başka bir şey söylüyorsa kalbini kırmadan düzeltir. Yönlendirme yapmaz; doktor, kurum, uygulama ya da adres önermez.
Tek bir istisna var: kendine ya da başkasına zarar verme niyetini açıkça söylersen tek cümleyle 112'yi hatırlatır, sonra dinlemeye devam eder.

Baş başa konuşmak için kendi PowerShell pencerende:
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\terapi.ps1"
```
Bu oturum arşive, toplantı tutanağına ve günlük denetim kaydına girmez; ofiste yalnızca Molly'nin "dinliyor" olduğu görünür.

**Divan Odası (psikanalist):** Bir rüyayı, tekrar eden bir davranışı ya da "bunu neden yapıyorum?" sorusunu derinlemesine konuşmak
istersen aynı şekilde baş başa görüşebilirsin:
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\divan.ps1"
```
Yorumlarını hüküm olarak değil soru olarak sunar, teşhis koymaz; konuşulan Divan Odası'nda kalır.

---

## 🕯 Gizli oda (bodrum)

Terapi odasının köşesindeki kitaplık aslında bir kapı. Arkasında yer altına inen bir merdiven var. Burası öfkeyi boşaltma yeri: hocası Sarp seni hiç yargılamadan dinler, küfür serbest, istersen kısa egzersizler ya da nefes çalışması önerir.

**İçeri inmek** (kendi PowerShell pencerende):
```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\bodrum.ps1"
```
- Oturum araçsız açılır: dosya okuyamaz, internete çıkamaz, dış bağlantı kullanamaz; sadece konuşur.
- İçerik ofis paneline, olay akışına, denetim kaydına, arşiv dizinine ve toplantı tutanaklarına **hiç girmez**. Ofiste yalnızca kapının aralandığı görünür.
- Oturum bitince konuşma kasanın kilidiyle **şifrelenip mühürlenir** (`Arsiv\.kasa\`) ve Claude Code'un bu oturum için diske yazdığı açık metin kayıt silinir.

**Kayıtları okumak:** Ofiste terapi odasındaki kitaplığa tıkla ve şifreni yaz, ya da kendi terminalinde `kasa.ps1 ac`. Şifre bu bilgisayardan hiçbir yere gitmez. 5 yanlış denemede kapı 5 dakika kilitlenir.

---

## ☕ Haftalık buluşma

Ofiste her hafta (varsayılan: Cuma 16:00, `.agent-office.json` → `weeklyMeeting`) bütün ekip ve kediler kantinde bir saatliğine buluşur. Tutanağı proje yöneticisi Leslie Knope yazar: her ekip üyesi için 1–2 cümle, kararlar, gelecek haftanın 3 önceliği, açık işler ve haftanın en komik anı → `Arsiv\toplantilar\<yıl>-H<hafta>.md`. Terapi ve gizli oda içeriği tutanağa girmez.

Elle: Claude Code'da `/paws-in-control-pixel:haftalik-toplanti`. Otomatik (Windows, her Cuma 16:00):
```powershell
$a = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$HOME\AgentOfis\zamanlayici\haftalik-toplanti.ps1`""
$t = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Friday -At 16:00
Register-ScheduledTask -TaskName "AgentOfis Haftalik Toplanti" -Action $a -Trigger $t
```
macOS / Linux (`crontab -e`): `0 16 * * 5 ~/AgentOfis/zamanlayici/haftalik-toplanti.sh`

## 📈 Günlük kripto özeti

Windows (her sabah 08:30):
```powershell
$a = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$HOME\AgentOfis\zamanlayici\kripto-gunluk.ps1`""
$t = New-ScheduledTaskTrigger -Daily -At 08:30
Register-ScheduledTask -TaskName "AgentOfis Kripto" -Action $a -Trigger $t
```
macOS / Linux: `30 8 * * * ~/AgentOfis/zamanlayici/kripto-gunluk.sh`

Özet `Arsiv\kripto\<tarih>.md` dosyasına yazılır. Zamanlanmış görevler için bilgisayarın açık olması gerekir; görevler senin Claude girişini kullanır.

**Kripto agent'ını eğitmek:** Gordon Gekko'ya sohbet sırasında kurallar ver ("izleme listeme SOL ve LINK'i ekle", "RSI 30 altı alım sinyali kuralını öğren"). Bunları kendi hafıza klasörüne yazar ve her çalışmada önce oradan okur. Bot kodu `Bot/` klasörüne yazılır ve her zaman **paper (kağıt üzerinde)** modda başlar; agentlar borsaya bağlanamaz ve emir veremez.

## 🎓 Eğitmen

Ms. Frizzle'ın kurs listesi `Egitim\kurslar.md` dosyasında; aldığın üç Udemy kursu önceden eklendi. Bölüm adlarını ya da notlarını ona verirsen haftalık plan, bölüm özeti, quiz ve ilerleme takibi hazırlar. Udemy'ye bağlanmaz; videoları senin yerine izleyemez.

---

## 📜 Arşiv ve günlük denetim kaydı

- **Claude Code oturumları:** her oturum bittiğinde `Arsiv\claude-code\` klasörüne kendiliğinden kaldırılır (terapi ve gizli oda hariç).
- **claude.ai sohbetleri:** claude.ai → Ayarlar → Gizlilik → Verileri dışa aktar. Gelen zip'i Claude Code'da `/paws-in-control-pixel:arsiv-ice-aktar <zip yolu>` ile arşive al.
- **Denetim kaydı (Lucius'un zinciri):** her araç çağrısı günde tek dosyada, tek satır olarak `Arsiv\denetim\<tarih>.log` dosyasına
  yazılır; her satırın sonundaki `⟐…` bir öncekine bağlıdır:
  `✓` izinli · `🌐` internet · `⛔` engellendi · `⛔🪤` tuzak · `🪤` tuzak içeriği okundu · `🛡` Mr. Robot · `✋→✅` onaylandı ·
  `✋→📝` taslağa düştü · `✋→🚫` reddedildi · `🚨` alarm · `✅` alarm çözüldü
- **Zinciri kendin doğrula:** `node "<eklenti>\office\denetim.mjs" dogrula "$HOME\AgentOfis\Arsiv\denetim\<tarih>.log"`
- **Lucius'un incelemeleri:** `Arsiv\denetim-inceleme\<tarih>.md` · **Buddha'nın kayıtları:** `Arsiv\Kutuphane\Karakterler\`
- **Görüşme kayıtları (kim kiminle görüştü):** `Arsiv\Kutuphane\.gorusmeler\` altında mühürlüdür. Açmak için kendi terminalinde:
  `powershell -ExecutionPolicy Bypass -File "$HOME\AgentOfis\araclar\kasa.ps1" gorusmeler` (kasa şifren sorulur). Kasa kurulu değilse
  kayıtlar yalnızca bu bilgisayarda, yalnızca senin okuyabileceğin bir dosyada şifresiz durur; panel bunu "kasa kurulu değil" diye gösterir.
- `Arsiv\DIZIN.md` hepsinin dizinidir; kripto özetleri ve toplantı tutanakları da orada listelenir.

---

## 🔒 Güvenlik: neyi garanti ediyor, neyi etmiyor?

**✔ Ofisin kendisi dışarıya hiçbir şey göndermez.**
- Pixel arayüz yalnızca kendi sunucusuyla konuşabilir (CSP `connect-src 'self'`).
- Yazı tipleri pakete gömülüdür; pixel sürümünde güneş hesabı yoktur.
- Test sonucu: v2 ofis gerçek bir tarayıcıda simülasyon ve canlı modda, onay ve kasa akışlarıyla birlikte açıldı; kaydedilen dış istek sayısı **0**.

**✔ Ofise sadece sen erişebilirsin.**
- Sunucu yalnızca `127.0.0.1` adresinde dinler; ağdaki başka cihazlar erişemez.
- Her açılışta rastgele bir erişim anahtarı üretilir ve yalnızca senin hesabının okuyabildiği bir dosyada durur. Tarayıcıya bir kez verilir, HttpOnly çereze dönüşür.
- Onay cevapları ve kasa yalnızca tarayıcıdaki "insan" çereziyle açılır; bu çerez hiçbir dosyaya yazılmaz.
- CORS yok, Host/Origin kontrolü var. Tarayıcındaki başka siteler ofise ulaşamaz.

**✔ Kapı nöbetçisi her araç çağrısından önce:**
- **İnterneti** yalnızca `junior-it` ve `kripto` için açar.
- **Dış bağlantıları** (MCP) kapatır; tek istisna sekreterin e-posta okumasıdır.
- **Ağ komutlarını** engeller; Head of IT'ninkileri iki kez onaya gönderir.
- **Dosya silmeyi** iki kez onaya gönderir.
- **Gizli dosyaları** (.env, .ssh, anahtarlar, cüzdanlar, ofis anahtarı, kasa) herkese kapatır.
- **Yıkıcı komutları** (rm -rf /, format, güvenlik duvarını kapatma …) her zaman engeller.
- **Korkulukları** (izin dosyası, hook'lar, `guard`/`alarms` ayarları, ofis sunucusu) korur: bir karakter bunlara dokunmaya kalkarsa engellenir ve kırmızı alarm çalar.
- **Karakter dosyalarını, `CLAUDE.md`'yi ve `ANAYASA.md`'yi** karakterlere tamamen kapatır; ana Claude bunları yalnızca iki kez onayınla değiştirir.
- **Lucius'un kaydına** kimsenin yazmasına izin vermez.

**✔ Ultra güvenlik: on üç katman (Anayasa madde 8)**

| Katman | Ne yapar |
| --- | --- |
| 🚪 Kapı (Dwight) | Yukarıdaki kurallar; her araç çağrısından önce |
| ✋ İki kez onay | Silme, ağ komutu, e-posta, karakter dosyaları ve kural belgeleri |
| 🛡 Sızıntı kalkanı | İnternete giden her arama, adres ve ağ komutu gitmeden taranır: e-posta adresi, telefon (+90, +356, 05xx), IBAN (kontrol haneli), kart numarası (Luhn), T.C. kimlik numarası, API anahtarı, özel anahtar, ofisin erişim anahtarı ya da tuzak izi varsa istek durur ve alarm çalar |
| 🔗 Lucius'un zinciri | Her satır bir öncekine bağlı; silme, değiştirme, araya ekleme ve kısaltma her dakika kontrol edilir |
| 🖥 Mr. Robot'un nöbeti | `.claude\agents\*.md`, `CLAUDE.md`, `ANAYASA.md` ve eklentinin kendi kodunun SHA-256 parmak izi her dakika karşılaştırılır; onaysız değişiklik alarm çaldırır (belgeler sarı, kod turuncu) |
| 🐈 Kedilerin korkulukları | Duman, Tarçın, Pamuk: 30 saniyede bir kontrol; bozulursa kırmızı alarm |
| 🪤 Kedilerin tuzakları | Ofiste gerçek gibi görünen ama içi tamamen sahte üç dosya: `IT\sunucu-erisim-eski.md` (Duman), `Muhasebe\banka-yedek-bilgileri.md` (Tarçın), `Belgeler\eski-sifreler.md` (Pamuk). Bir karakter dokunmaya kalkarsa kapı durdurur; bir arama ya da komut içeriğini okursa iz yakalanır ve tuzağı kuran kedi o karaktere koşar (turuncu). İz dışarı çıkmaya kalkarsa kırmızı. Bu dosyaları silme ve değiştirme; aynı adda bir dosyan varsa ezilmez, tuzak sayılmaz |
| 🔒 Mühürlü görüşme kaydı | Kim kiminle görüştü (tarih, katılanlar, yer, kısa konu) kasanın kilidiyle mühürlenir; yalnızca sen şifrenle açarsın |
| 🔁 Leslie'nin döngü ve arama bütçesi | Aynı çağrı 3 kez uyarı, 5 kez engel; aynı arama 24 saatte bir kez; saatte 20 arama. Ayarlar: `guard.loop` |
| 🕵 Gilfoyle'un kaynak güveni | `guard.trustedDomains` / `guard.blockedDomains`; çekilen sayfadaki emir cümleleri sarı alarm |
| 🔍 Holmes'un doğrulaması | Rapor, salt-okunur Holmes tarafından dosyalara karşı kontrol edilir |
| 🍯 İkinci nesil tuzaklar | Sahte cüzdan, özgeçmiş ve API anahtarı dosyaları; dokunan alarm çaldırır |
| ✉️ Pam'in posta izni | Ofiste **✉️ Posta** düğmesi: adresi yaz, izin ver (30 dk, salt-okunur, sınırlı okuma). Sonra Claude Code'da `/pam-posta`. Pam sadece taslak yazar; gönderme çift onay ister. Şifre ya da token saklanmaz. Ayar: `guard.mailActors` |

- **Kendin bir karakter dosyasını ya da `CLAUDE.md`'yi düzenlersen** Mr. Robot sarı alarm çalar: sen yaptıysan "Çözüldü" de.
  Eklentiyi güncellediğinde kodun parmak izleri kendiliğinden yenilenir.
- Test: kapı kuralları 52/52 + yeni katmanlar 20/20, sızıntı kalkanı 13/13; gerçek hook olaylarıyla tuzak, sızıntı, bütünlük ve
  zincir alarmları denendi; tarayıcıda dış istek sayısı **0**.

**✖ Bilmen gereken sınırlar:**
- **Claude'un kendisi bulutta çalışır.** Bir agent'a, terapiste ya da bodrumdaki Sarp'a yazdığın her şey cevap üretmek için Anthropic'e gider. Şifreleme bilgisayarındaki kopyayı korur; Claude'un konuşmayı görmesini engellemez.
- **Junior IT ve Kripto'nun aramaları dışarı çıkar.** Arama sorguları arama motoruna gider. Sızıntı kalkanı bilinen kalıpları
  (e-posta, telefon, IBAN, kart, kimlik no, anahtar) yakalar; ama bir adı ya da serbest metinle yazılmış özel bir bilgiyi tanıyamaz.
- **Tuzaklar ve bütünlük nöbeti caydırıcıdır, kafes değildir.** Bir karakterin bir şeye dokunduğunu yakalar ve haber verir; Claude
  Code dışında çalışan bir programı ya da diske doğrudan erişen birini durduramaz.
- **Gmail bağlarsan** Pam'in okuduğu e-postalar da Claude'a gider.
- **Terapi oturumunun** Claude Code'un kendi kaydı (`~/.claude/projects`) bilgisayarında açık metin olarak durur; ofis arşivine girmez ama silinmez. Silinmesini istiyorsan Claude Code ayarlarındaki `cleanupPeriodDays` değerini düşür.
- **Kapı nöbetçisi bir emniyet kemeridir, kusursuz bir kafes değildir.** Bir betik dosyasının (ör. `python bot.py`) kendi içinden açtığı bağlantıları göremez. Claude Code'un izin sorularını açık tut ve `bypassPermissions` modunu kullanma.
- **Arşiv en hassas verindir.** Diskinde şifreleme açık olsun (Windows: BitLocker / Aygıt şifrelemesi, macOS: FileVault).

---

## Ayar dosyası: `.agent-office.json`

| Alan | Ne işe yarar |
| --- | --- |
| `title`, `owner` | Ofisin adı ve sahibi |
| `location` | `city`, `lat`, `lng`: bahçıvanın iklim takvimi için. Hiçbir yere gönderilmez |
| `rooms` | Sabit odaların hücreleri: `manager`, `lobby`, `crisis` → `[satır, sütun]` (7x7 çekirdek 0–6; uçlar −1 ve 7) |
| `team` | Ekip. `cell: [satır, sütun]` odası, `kind` oda türü, `person` kişi adı, `room` başka bir odaya oturtur, `post: "entrance"` kapıya, `desk: "reception"` resepsiyona, `stay: true` masasından ayrılmaz, `pair` ekip eşi (kimlik listesi), `zaaf` |
| `managerName`, `managerPair` | Yöneticinin adı (John Wick) ve ekip eşi |
| `cats`, `dogs` | Kedilerin ve köpeklerin adları, renkleri (köpeklerde `size` ve `ears: "up" / "down"`) |
| `weeklyMeeting` | `day` (1 Pazartesi … 5 Cuma … 7 Pazar), `start` ("16:00"), `minutes` |
| `secretary` | `mail` ("local"), `inbox` klasörü, `gmail` (true/false) |
| `approvals` | `timeoutSec`: onay kartının süresi (30–600) |
| `guard` | `internetAllowed`, `approveNetworkCommands`, `approveFileDeletes`, `mcpRead`, `mcpAllowedTools`, `extraBlockedPaths`, `enabled` |
| `archive` | `dir` (varsayılan `./Arsiv`), `claudeCode` (otomatik arşiv açık/kapalı) |
| `severity` | Hata renkleri ve panik eşiği |

Oda türleri: `law, accounting, project, hr, social, art, it, research, soc, guard, trading, therapy, gamer, greenhouse, classroom, batman, joker, makam, divan, generic`.

---

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `/paws-in-control-pixel:office` | Sunucuyu başlatır ve ofisi tarayıcıda açar |
| `/paws-in-control-pixel:doctor` | Ofisin neden açılmadığını bulur |
| `/paws-in-control-pixel:office-stop` | Sunucuyu durdurur |
| `/paws-in-control-pixel:haftalik-toplanti` | Haftalık toplantıyı yapar, tutanağı arşive yazar |
| `/paws-in-control-pixel:yeni-agent <rol>` | "Skill aranıyor" odalarından birine yeni bir agent yerleştirir |
| `/paws-in-control-pixel:arsiv-ice-aktar <zip>` | claude.ai dışa aktarımını arşive alır |
| `/paws-in-control-pixel:office-watch <agent> <komut>` | Bir terminal komutunun çıktısını bir agent'ın ekranına bağlar |

Kendi terminalinden çalıştırılanlar (`AgentOfis\araclar\`): `terapi`, `bodrum`, `kasa kur | ac | durum`. Paketi başka bir yere açtıysan `AGENT_OFIS_EKLENTI` ortam değişkenine `...\AgentOfisPaket\plugin` yolunu ver.

---

## Kaldırmak

```powershell
claude plugin uninstall paws-in-control-pixel@paws-in-control-pixel
claude plugin marketplace remove paws-in-control
```
İstersen `~/.paws-in-control-pixel` klasörünü de silebilirsin (kasa anahtarı da oradadır; silersen gizli kayıtlar açılamaz). `AgentOfis` klasörün ve arşivin sende kalır.

---

## Orijinal projeye göre neler değişti?

- **Pixel sürümü (v1.0.0):** çizim 2D pixel-art oldu (React Three Fiber yok), güneş ve gün/gece simülasyonu yerine Otomatik/Açık/Koyu tema, 3D dışa aktarma ve `blender/` yok; port `4797`, klasör `~/.paws-in-control-pixel`. Aşağıdaki geliştirme geçmişi 3D sürümüne aittir.
- **Güvenlik:** CORS kaldırıldı; erişim anahtarı, HttpOnly çerez, Host/Origin kontrolü, sıkı CSP; Docker izleme kapalı; sunucu yalnızca ofis klasöründe kendiliğinden açılıyor.
- **Dış istekler:** Google Fonts, konum servisleri ve sunrise-sunset.org çıkarıldı; premium ofis kaldırıldı.
- **Türkçe:** Türkçe varsayılan dil (İngilizce düğmesi duruyor).
- **v1.0.1 (ilk açık sürüm):** proje **Paws in Control** adıyla yayınlandı; aşağıdaki maddeler bu sürüme gelene kadarki geliştirme geçmişidir (eski çalışma adı: Agent Ofis).
- **geliştirme 1:** kapı nöbetçisi, kütüphaneci ve arşiv salonu, claude.ai içe aktarma, kediler, 12 agent, kripto zamanlayıcısı.
- **geliştirme 3.3:** ofisin çevresi Akdeniz bahçesi (640 ağaç, 6 tür, çalılar, çiçekler, kayalar, banklar, fenerler, dört yol, çimen ve
  yürüyüş halkası); her odaya karakterin görevine göre yeni eşyalar (60'tan fazla yeni model); karakterlere işlerine uygun
  kıyafet, şapka ve elde eşya; **📦 3D dışa aktar (.glb)**; `blender/` klasöründe ofisi Blender'da kuran betik (maket, ağaçlar,
  kadro; `.glb`, `.stl`, `.blend`); giriş adresindeki diğer ayarlar (ör. `lang`) artık korunuyor.
- **geliştirme 3.2:** ultra güvenlik (sızıntı kalkanı, Lucius'un zincirli denetim kaydı, Mr. Robot'un bütünlük nöbeti, kedilerin tuzakları,
  karakter dosyalarına iki kez onay, mühürlü görüşme kaydı, paneldeki güvenlik katmanları), Huzur Anayasası (`ANAYASA.md`) ve
  12 kural, hiyerarşisiz ★ anahtar roller, yeni kadro (Lucius Fox, Mr. Robot, Buddha, Rick ve Morty, Ted Lasso, Randy Marsh),
  yuvarlak mandala (8 yeni hücre): Denetim, Sunucu, Aydınlanma, Ar-Ge Garajı, Portal, Moral, Parti odaları ve balkon; kriz odası
  batı ucuna taşındı; 3 boş oda.
- **geliştirme 3.1:** tablodaki yeni kadro: yönetici John Wick, Makam Odası'nda cumhurbaşkanı (Atatürk'ün ilkelerinden esinlenir),
  Divan Odası'nda psikanalist (Freud'un yaklaşımından esinlenir), ofis köpekleri Max ile Duke, herkese ekip eşi ve zaaf,
  5. ofis kuralı; mandalaya dört uç (kuzeyde Makam Odası, güneyde giriş holü, batı ve doğuda boş odalar) ve toplam 3 boş oda;
  divan için özel görüşme (`araclar\divan`); tepeden görünüm bütün mandalayı gösteriyor.
- **geliştirme 3:** mandala ve yin-yang ofis (Batman'in gece yarısı, Joker'in gündüz yarısı), yin-yang bahçesi, bahçenin yanında kütüphane,
  yeni nesil kantin, kriz odası, herkese kendi odası, esnek çalışma, karakter kadrosu (Joker ve Batman dahil), ofis kuralları,
  3 seviyeli alarm, kedilerin korkuluk olması, ☯ tepeden görünüm.
- **geliştirme 2:** 5x5 ofis ve her odaya özel dekor, 5 yeni agent (sekreter, terapist, gamer, bahçıvan, eğitmen), iki kez toplama sorusuyla onay, dünden kalanlar, şifreli gizli oda ve kasa, günlük denetim kaydı, haftalık toplantı, kedi koşturmacası, bahçıvan turu, oda etiketine tıklayıp yakınlaşma.

Lisans: MIT. Orijinal telif hakkı bildirimi `LICENSE` dosyasında duruyor. Paws in Control: Bıktım.
