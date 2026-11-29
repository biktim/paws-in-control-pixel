// Arayüz dili. Varsayılan Türkçe; panelden İngilizceye geçilebilir (TR | EN).
// Kaynak metinler İngilizce yazılı, tr('Session started') Türkçede sözlükten gelir.
// Seçim sırası: adresteki ?lang=, sonra kayıtlı seçim, sonra Türkçe.
const LS = 'agent-office-lang';
export const LANGS = ['tr', 'en'];

export const lang = (() => {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) return q;
    const saved = localStorage.getItem(LS);
    if (LANGS.includes(saved)) return saved;
  } catch { /* gizli pencere */ }
  return 'tr';
})();

export function setLang(l) {
  try { localStorage.setItem(LS, l); } catch {}
  const u = new URL(location.href);
  u.searchParams.delete('lang');
  location.replace(u.toString());
}

export const LOCALE = lang === 'tr' ? 'tr-TR' : 'en-US';

const TR = {
  // bağlantı
  'Not connected': 'Bağlı değil',
  'Connecting…': 'Bağlanıyor…',
  'Server connected': 'Sunucuya bağlı',
  'Replaying a recording': 'Kayıt oynatılıyor',
  'Server not found — run /paws-in-control-pixel:office or /paws-in-control-pixel:doctor in Claude': 'Sunucu bulunamadı — Claude’da /paws-in-control-pixel:office ya da /paws-in-control-pixel:doctor çalıştır',
  // agent durumları
  idle: 'boşta', walking: 'yürüyor', working: 'çalışıyor', talking: 'konuşuyor', thinking: 'düşünüyor',
  'ERROR!': 'HATA!', offline: 'devre dışı', panic: 'HATA!', down: 'devre dışı',
  // servis durumları
  running: 'çalışıyor', crashed: 'çöktü', unhealthy: 'sağlıksız', restarting: 'yeniden başlıyor', stopped: 'durduruldu', removed: 'kaldırıldı',
  // seviyeler
  Info: 'Bilgi', Minor: 'Küçük', Moderate: 'Orta', Major: 'Büyük', Critical: 'Kritik',
  minor: 'küçük', moderate: 'orta', major: 'büyük', critical: 'kritik',
  // güneş
  Auto: 'Oto', Day: 'Gündüz', Night: 'Gece', Light: 'Açık', Dark: 'Koyu', Theme: 'Tema', 'Paws in Control Pixel': 'Paws in Control Pixel', 'Sun height': 'Güneşin yüksekliği', Location: 'Konum',
  'Finding your location…': 'Konum hesaplanıyor…', Now: 'Şimdi', '{n} h': '{n} saat', 'Back to now': 'Şimdiye dön',
  approximate: 'saat diliminden tahmini', saved: 'kayıtlı', settings: 'ayar dosyası', calc: 'yerel hesap',
  'Location not set — estimated from time zone': 'Konum ayarlı değil — saat diliminden tahmin',
  // patron modu
  'Leave boss mode': 'Patron modundan çık', 'Boss mode': 'Patron modu', 'Your name': 'Adın', 'Boss name': 'Patron adı',
  '+ teammate (flutter)': '+ çalışan (ör. tasarimci)', Boss: 'Patron', you: 'sen', walk: 'yürü', run: 'koş', camera: 'kamera',
  monitor: 'monitör', Exit: 'Çıkış', 'Open the {label} monitor': '{label} monitörünü aç', 'state:': 'durum:', 'task:': 'görev:',
  'errors:': 'hatalar:', '$ no logs yet_': '$ henüz kayıt yok_', '$ no services watched_': '$ izlenen servis yok_',
  'Meeting screen': 'Toplantı ekranı', '{who}, help! {text}': '{who}, yardım et! {text}', 'Hi {who}! On it: {task}': 'Selam {who}! {task} üzerindeyim',
  work: 'iş', 'Hi {who}! 👋': 'Selam {who}! 👋', 'Cinema camera': 'Sinema kamerası',
  // panel
  'Paws in Control': 'Paws in Control', '{n} working · {m} total': '{n} çalışıyor · {m} kişi', 'No problems': 'Sorun yok',
  Unmute: 'Sesi aç', Mute: 'Sesi kapat', 'real hook events': 'gerçek hook olayları', Simulation: 'Simülasyon',
  'Test events': 'Deneme olayları', 'Error count (click to clear)': 'Hata sayısı (temizlemek için tıkla)',
  '{name} — recent activity': '{name} — son hareketler', Events: 'Olaylar', 'Nothing yet': 'Henüz bir şey yok',
  'No {level} or higher events': '{level} ve üstü olay yok', Services: 'Servisler',
  '{service} {reason} — in the lounge': '{service} {reason} — dinlenme odasında', Language: 'Dil',
  'Overview': 'Genel bakış', 'Only on this computer · locked with a key': 'Sadece bu bilgisayarda, kilitli',
  // hata ayarları
  Errors: 'Hatalar', 'Color key': 'Renk anahtarı', 'panic at: {x}': 'panik: {x}', 'Panic threshold': 'Panik eşiği',
  'red light, siren, lounge': 'kırmızı ışık, siren, dinlenme odası', 'Color mode': 'Renk modu', Sound: 'Ses',
  'alarm from this level': 'bu seviyeden alarm', 'Event feed': 'Olay akışı', 'hide below': 'altını gizle',
  Off: 'Kapalı', 'By status': 'Duruma göre', 'Red only': 'Sadece kırmızı', All: 'Hepsi', 'Minor+': 'Küçük+', 'Moderate+': 'Orta+', 'Major+': 'Büyük+',
  'Defaults: .agent-office.json': 'Varsayılanlar: .agent-office.json', 'Saved in this browser': 'Seçim bu tarayıcıda saklanır',
  'Reset to defaults': 'Varsayılana dön',
  'plain log, 2xx/3xx/404': 'normal kayıt, 2xx/3xx/404', 'warning, retry, timeout, 4xx': 'uyarı, tekrar deneme, zaman aşımı, 4xx',
  'ERROR line, failed tool, 5xx': 'ERROR satırı, başarısız araç, 5xx', 'FATAL, PANIC, OOM, DB auth, container crashed': 'FATAL, PANIC, OOM, DB kimlik, çöken servis',
  // odalar ve roller
  Lounge: 'Dinlenme', 'Meeting room': 'Toplantı odası', 'Green zone': 'Yeşil alan', ENTRANCE: 'GİRİŞ',
  Mobile: 'Mobil', Design: 'Tasarım', Docs: 'Belgeler', Security: 'Güvenlik', Team: 'Ekip', 'Main Claude': 'Ana Claude',
  Manager: 'Yönetici', Entrance: 'Giriş', 'Empty room': 'Boş oda', Archive: 'Arşiv', 'Guard post': 'Nöbet noktası', SECURITY: 'GÜVENLİK',
  // store / live
  'Starting work': 'İşe başlıyor', "Hi! I'm {name} 👋": 'Selam! Ben {name} 👋', 'Joined the team: {name}': 'Ekibe katıldı: {name}',
  'is unhealthy': 'sağlıksız', 'keeps crashing': 'sürekli çöküyor', 'went down': 'çöktü', '✅ {name} is back': '✅ {name} geri geldi',
  service: 'servis', action: 'işlem', 'Took a task: {task}': 'Görev aldı: {task}', '✓ Task done': '✓ Görev bitti', 'Done!': 'Tamam!',
  'Session started': 'Oturum başladı', 'Session closed 👋': 'Oturum kapandı 👋', 'Session closed': 'Oturum kapandı',
  'New request': 'Yeni istek', 'Request: {p}': 'İstek: {p}', Task: 'Görev', '→ handed to {agent}: {task}': '→ {agent} devraldı: {task}',
  '{tool} failed: {err}': '{tool} başarısız: {err}', 'Sub-agent ended with an error': 'Alt agent hatayla bitti',
  'Sub-agent stopped': 'Alt agent durdu', 'Answer ready ✓': 'Cevap hazır ✓', 'Answer ready': 'Cevap hazır',
  'Answer failed: {err}': 'Cevap başarısız: {err}', 'API error': 'API hatası',
  // yeni odalar ve pencereler
  Courtyard: 'Avlu', Lobby: 'Lobi', 'Skill wanted': 'Skill aranıyor', 'SKILL WANTED': 'SKILL ARANIYOR',
  'This room is waiting for a new talent': 'Bu oda yeni bir yetenek bekliyor', 'TO DO': 'YAPILACAK', DOING: 'YAPILIYOR', DONE: 'BİTTİ',
  'MARKET (sample data)': 'PİYASA (örnek veri)', "Today's lesson": 'Bugünün dersi', '1. Recap': '1. Tekrar', '2. Hands-on lab': '2. Uygulama',
  '3. Quiz': '3. Mini sınav', 'Course progress': 'Kurs ilerlemesi', 'Weekly meeting': 'Haftalık toplantı', 'End meeting': 'Toplantıyı bitir',
  'Meeting (trial)': 'Toplantı (deneme)', 'Cat patrol': 'Kedi devriyesi', 'Weekly team meeting started': 'Haftalık ekip toplantısı başladı',
  'Meeting notes go to the library': 'Toplantı notları kütüphaneye kaldırıldı', 'Watering the plants': 'Bitkileri suluyor', Listening: 'Dinliyor',
  'Pam — mail permission': 'Pam — posta izni', 'Mail': 'Posta', 'Email address': 'E-posta adresi', 'Allow': 'İzin ver', 'Withdraw': 'Geri çek', 'Active': 'Aktif', 'reads left': 'okuma hakkı kaldı',
  'One-time (a single read)': 'Tek seferlik (tek okuma)', 'That does not look like an email address.': 'Bu bir e-posta adresine benzemiyor.', 'Not allowed from here.': 'Buradan izin verilemez.',
  'Permission given. Now run /pam-posta in Claude Code.': 'İzin verildi. Şimdi Claude Code içinde /pam-posta çalıştır.', 'Permission withdrawn.': 'İzin geri çekildi.',
  'Pam may read this inbox, read-only, for 30 minutes. She only writes drafts; sending always needs your double approval. No password or token is stored.': 'Pam bu gelen kutusunu 30 dakika, yalnızca okuma amaçlı görebilir. Sadece taslak yazar; göndermek her zaman çift onayın ister. Şifre ya da token saklanmaz.',
  'searches': 'arama', 'loop warnings': 'döngü uyarısı', 'blocked today': 'bugün engellenen', 'injection flags': 'komut şüphesi', 'quiet': 'sessiz', 'closed': 'kapalı',
  "Leslie's loop & search budget": 'Leslie: döngü ve arama bütçesi', "Gilfoyle's source trust": 'Gilfoyle: kaynak güveni', "Holmes's verification": 'Holmes: doğrulama',
  'on call (John Wick or Leslie)': 'çağrılınca (John Wick ya da Leslie)', 'Second-generation honeypots': 'İkinci nesil tuzaklar', "Pam's mail consent": 'Pam: posta izni',
  'Waiting for your approval': 'Onayını bekliyor', 'Approval needed': 'Onay gerekiyor', 'wants to do this:': 'şunu yapmak istiyor:',
  'Approval {n}/2 — solve:': 'Onay {n}/2 — çöz:', Result: 'Sonuç', Confirm: 'Onayla', 'Keep as draft': 'Taslak kalsın', Reject: 'Reddet',
  'Approved twice — the action will run.': 'İki kez onaylandı, işlem yapılacak.', 'Rejected.': 'Reddedildi.',
  'Not done — saved as a draft for tomorrow morning.': 'Yapılmadı; taslak olarak kaydedildi, yarın sabah karşına çıkacak.',
  'The office could not be reached.': 'Ofise ulaşılamadı.', 'Good morning! Left over from yesterday': 'Günaydın! Dünden kalan işler',
  'Alarm': 'Alarm', 'Yellow': 'Sarı', 'Orange': 'Turuncu', 'Red': 'Kırmızı', 'Alarm resolved: {title}': 'Alarm çözüldü: {title}',
  'Security layers': 'Güvenlik katmanları', 'all good': 'hepsi yerinde', 'look': 'bak', 'example': 'örnek',
  'Gate (Dwight)': 'Kapı (Dwight)', 'on': 'açık', 'OFF': 'KAPALI', 'Internet': 'İnternet', 'nobody': 'kimse', 'Leak shield': 'Sızıntı kalkanı',
  "Lucius's chain": 'Lucius\'un zinciri', '{n} lines, intact': '{n} satır, sağlam', 'BROKEN (line {n})': 'KOPTU ({n}. satır)',
  'Mr. Robot': 'Mr. Robot', '{n} files · last: {f}': '{n} dosya · son: {f}', '{n} files watched': '{n} dosya izleniyor', 'Cats': 'Kediler',
  'Traps': 'Tuzaklar', '{n} set': '{n} kurulu', '{n} caught': '{n} yakalama', 'Meeting log': 'Görüşme kaydı', 'vault not set up': 'kasa kurulu değil',
  'sealed': 'mühürlü', '🪤 Caught you!': '🪤 Yakaladım!', 'On an adventure': 'Macerada',
  'Crisis room': 'Kriz odası', 'Canteen': 'Kantin', 'Entrance hall': 'Giriş holü', 'Balcony': 'Balkon', 'Yin-yang garden': 'Yin-yang bahçesi', 'Resolved': 'Çözüldü',
  'Export 3D (.glb)': '3D dışa aktar (.glb)', 'Preparing…': 'Hazırlanıyor…', 'Downloaded': 'İndirildi', 'Could not export': 'Dışa aktarılamadı',
  'Download the office as a .glb file that opens in Blender. Stays on this computer.': 'Ofisi Blender\'da açılan bir .glb dosyası olarak indir. Dosya yalnızca bu bilgisayara iner.',
  'Gathered': 'Toplananlar', 'Escalates in': 'Yükselmesine', 'Alarm test': 'Alarm testi', 'Cat test': 'Kedi testi',
  'Escalate now': 'Hemen yükselt', 'Top view': 'Tepeden', Mandala: 'Mandala', 'Could not save': 'Kaydedilemedi', 'Could not reach the office server': 'Ofis sunucusuna ulaşılamadı',
  'Zoom in': 'Yakınlaş', 'Ask the secretary in Claude: "show yesterday\'s drafts".': 'Claude\'da sekretere sor: "dünkü taslakları göster".', 'Got it': 'Tamam',
  'The basement': 'Bodrum', 'This door opens only with your password. The password never leaves this computer.': 'Bu kapı yalnızca senin şifrenle açılır. Şifre bu bilgisayardan hiçbir yere gitmez.',
  Password: 'Şifre', Open: 'Aç', Close: 'Kapat', Lock: 'Kilitle', 'Nothing here yet.': 'Burada henüz bir şey yok.', 'Wrong password.': 'Şifre yanlış.',
  'Too many attempts. Wait a few minutes.': 'Çok fazla deneme. Birkaç dakika bekle.',
  'The vault has no password yet. In your own terminal run: kasa kur': 'Kasanın henüz şifresi yok. Kendi terminalinde çalıştır: kasa kur',
  // kapı nöbetçisi ve kediler
  'Blocked: {actor} → {what}': 'Engellendi: {actor} → {what}', 'Asked you: {actor} → {what}': 'Sana soruldu: {actor} → {what}',
  'Meow! Trouble in {room}': 'Miyav! {room} odasında sorun var', 'Meow! Trouble at the door': 'Miyav! Kapıda bir şey oldu', 'All quiet in {room}': '{room} odası sakin', Cats: 'Kediler',
  'Archived: {name}': 'Arşivlendi: {name}',
  // simülasyon (genel)
  'Users migration': 'Kullanıcı taşıma', 'JWT check': 'JWT kontrolü', 'Orders endpoint': 'Sipariş uç noktası', 'Cache layer': 'Önbellek katmanı',
  'Login page': 'Giriş sayfası', 'Dashboard table': 'Panel tablosu', 'Form validation': 'Form doğrulama', 'Mobile menu': 'Mobil menü',
  'Nginx config': 'Nginx ayarı', 'Backup script': 'Yedek betiği', 'Login screen': 'Giriş ekranı', 'Push notifications': 'Anlık bildirimler',
  'Offline cache': 'Çevrimdışı önbellek', 'E2E tests': 'E2E testler', Regression: 'Regresyon', 'Login test': 'Giriş testi', 'Load test': 'Yük testi',
  'Model training': 'Model eğitimi', 'Data cleaning': 'Veri temizliği', Refactoring: 'Yeniden düzenleme', 'Code review': 'Kod incelemesi',
  'Writing docs': 'Belge yazımı', 'Working on {task}': '{task} üzerinde çalışıyorum', 'Task: {task}': 'Görev: {task}', '✓ {task} done': '✓ {task} bitti',
  'Activity': 'Hareketlilik', 'Calm': 'Sakin', 'Lively': 'Normal', 'Crowded': 'Kalabalık', 'Short meeting': 'Kısa toplantı', 'Portal trip': 'Portal gezisi',
  'Coffee break': 'Kahve molası', Meeting: 'Toplantı', 'When do we ship?': 'Ne zaman teslim ediyoruz?', 'Did we agree on the API schema?': 'Plan üzerinde anlaştık mı?',
  'Tests passed': 'Kontroller tamam', Planning: 'Planlama', 'Splitting up the work': 'İşleri paylaştırıyor', 'Talking to {name}': '{name} ile konuşuyor',
  '{name}, how is it going?': '{name}, durum ne?', '{task} — almost done': '{task} — neredeyse bitti', 'Starting now': 'Hemen başlıyorum',
  'Sync with {name}': '{name} ile eşgüdüm',
  // deneme olayları
  'Add a login page and an API': 'Yeni müşteri sözleşmesini incele ve günlük kripto özetini hazırla', 'Write the login API': 'Sözleşme incelemesi',
  'Login form': 'Günlük piyasa özeti',
};

export function tr(text, vars) {
  let s = lang === 'tr' ? (TR[text] ?? text) : text;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

export const STATE_LABEL = (state) => tr({ panic: 'ERROR!', down: 'offline' }[state] ?? state);
const SV = { up: 'running', down: 'crashed', unhealthy: 'unhealthy', restarting: 'restarting', stopped: 'stopped', removed: 'removed' };
export const SERVICE_LABEL = (state) => (SV[state] ? tr(SV[state]) : state);
