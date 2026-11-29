// Simulyatsiya rejimi: orqasida Claude yo'q. Jamoadagi har bir rol o'z xonasida ishlaydi,
// vaqti-vaqti bilan xato va konteyner yiqilishi bo'ladi.
import { useOffice } from './store.js';
import { severityOf } from './severity.js';
import { tr } from './i18n.js';
import { waterRound } from './routines.js';

const S = () => useOffice.getState();
const L = () => S().layout;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const WORK = {
  backend: {
    tasks: ['Login API', 'Users migration', 'JWT check', 'Orders endpoint', 'Cache layer'],
    acts: ['Read src/server/routes.ts', 'Edit src/server/auth.ts', 'Bash npm test -- auth', 'Grep "userId"', 'Write migrations/004_users.sql'],
    errors: ['TypeError: Cannot read properties of undefined (reading \'id\')', 'ECONNREFUSED 127.0.0.1:5432', 'Test failed: auth.spec.ts (3 failing)'],
  },
  frontend: {
    tasks: ['Login page', 'Dashboard table', 'Dark mode', 'Form validation', 'Mobile menu'],
    acts: ['Read src/pages/Login.tsx', 'Edit src/components/Table.tsx', 'Bash npm run lint', 'Write src/hooks/useAuth.ts'],
    errors: ['Module not found: Can\'t resolve \'./Button\'', 'Hydration failed: server/client mismatch', 'ESLint: 4 errors'],
  },
  devops: {
    tasks: ['Docker image', 'CI pipeline', 'Nginx config', 'Monitoring', 'Backup script'],
    acts: ['Edit Dockerfile', 'Write .github/workflows/ci.yml', 'Bash docker build .', 'Edit deploy/nginx.conf'],
    errors: ['docker build failed: exit code 2', 'nginx: [emerg] unknown directive', 'CI job "test" failed'],
  },
  mobile: {
    tasks: ['Login screen', 'Push notifications', 'Offline cache', 'Riverpod state', 'Android build'],
    acts: ['Edit lib/screens/login_screen.dart', 'Bash flutter test', 'Read pubspec.yaml', 'Bash flutter analyze', 'Write lib/providers/auth_provider.dart'],
    errors: ['RenderFlex overflowed by 42 pixels', 'Gradle task assembleDebug failed', 'Null check operator used on a null value'],
  },
  qa: {
    tasks: ['E2E tests', 'Regression', 'Login test', 'Load test'],
    acts: ['Bash npx playwright test', 'Write tests/e2e/login.spec.ts', 'Read reports/junit.xml'],
    errors: ['3 tests failed in login.spec.ts', 'Timeout 30000ms exceeded'],
  },
  data: {
    tasks: ['Model training', 'Data cleaning', 'Feature engineering', 'Eval'],
    acts: ['Bash python train.py', 'Edit notebooks/eda.ipynb', 'Read data/schema.json'],
    errors: ['CUDA out of memory', 'KeyError: \'label\''],
  },
  generic: {
    tasks: ['Task', 'Refactoring', 'Code review', 'Writing docs'],
    acts: ['Read README.md', 'Edit src/index.ts', 'Bash npm test', 'Grep "TODO"'],
    errors: ['Command failed with exit code 1'],
  },
};
// Paws in Control ekibine özel simülasyon işleri (gerçek işler canlı modda Claude'dan gelir)
const ROLE_WORK = {
  avukat: {
    tasks: ['Kira sözleşmesi incelemesi', 'Gizlilik politikası taslağı', 'GDPR uyum kontrolü', 'Hizmet sözleşmesi maddeleri', 'İhtarname taslağı'],
    acts: ['Read Belgeler/sozlesme.docx', 'Grep "fesih"', 'Write Taslaklar/gizlilik-politikasi.md', 'Edit Taslaklar/hizmet-sozlesmesi.md'],
    errors: ['WARNING: madde 7.2 ile 9.1 çelişiyor', 'ERROR: imza sayfası eksik'],
  },
  'sosyal-medya': {
    tasks: ['Haftalık içerik takvimi', 'Instagram gönderi metinleri', 'LinkedIn makale taslağı', 'Hashtag araştırması'],
    acts: ['Write Icerik/takvim-hafta-48.md', 'Edit Icerik/gonderiler.md', 'Read Icerik/marka-sesi.md'],
    errors: ['WARNING: gönderi 2.200 karakter sınırını aşıyor'],
  },
  sanatci: {
    tasks: ['Logo eskizleri (SVG)', 'Kapak görseli için prompt', 'Lo-fi melodi (MIDI)', 'Renk paleti'],
    acts: ['Write Sanat/logo-v3.svg', 'Bash python melodi.py', 'Write Sanat/palet.md', 'Edit Sanat/prompts.md'],
    errors: ['WARNING: SVG görünüm kutusu eksik'],
  },
  proje: {
    tasks: ['Haftalık plan', 'Görev dağılımı', 'Yol haritası güncellemesi', 'Risk listesi'],
    acts: ['Write Plan/hafta-48.md', 'Edit Plan/yol-haritasi.md', 'Read Plan/gorevler.md'],
    errors: ['WARNING: 3 görevin teslim tarihi geçti'],
  },
  muhasebe: {
    tasks: ['Aylık gider raporu', 'Fatura eşleştirme', 'Bütçe tablosu', 'Abonelik kontrolü'],
    acts: ['Read Muhasebe/giderler-kasim.csv', 'Write Muhasebe/rapor-kasim.md', 'Grep "abonelik"'],
    errors: ['WARNING: 2 fatura eşleşmedi', 'ERROR: CSV satır 42 okunamadı'],
  },
  ik: {
    tasks: ['CV değerlendirmesi', 'Mülakat soruları', 'İş ilanı metni', 'Aday karşılaştırma tablosu'],
    acts: ['Read Adaylar/cv-01.pdf', 'Write Adaylar/mulakat-sorulari.md', 'Edit Adaylar/karsilastirma.md'],
    errors: ['WARNING: adayın onayı olmadan araştırma yapılmaz'],
  },
  it: {
    tasks: ['Güvenlik duvarı ayarları', 'Yedekleme kontrolü', 'Disk şifreleme durumu', 'Güncelleme listesi'],
    acts: ['Bash Get-BitLockerVolume', 'Read Sistem/yedek-gunlugu.txt', 'Bash netsh advfirewall show allprofiles'],
    errors: ['WARNING: son yedek 9 gün önce', 'ERROR: Windows Update hizmeti yanıt vermiyor'],
  },
  'junior-it': {
    tasks: ['VPN karşılaştırması araştırması', 'Router güvenlik ayarları araştırması', 'Parola yöneticisi araştırması'],
    acts: ['WebSearch "best open source password manager 2026"', 'WebFetch docs.microsoft.com', 'Write Arastirma/vpn-karsilastirma.md'],
    errors: ['WARNING: kaynak sayfa zaman aşımına uğradı'],
  },
  guvenlik: {
    tasks: ['Kapı kayıtlarını inceleme', 'Ayar dosyası denetimi', 'Şüpheli dosya kontrolü', 'Haftalık güvenlik raporu'],
    acts: ['Read Arsiv/guvenlik/kapi-kayitlari.jsonl', 'Grep "deny"', 'Read .claude/settings.json'],
    errors: ['WARNING: aynı agent 3 kez internete çıkmayı denedi'],
  },
  kripto: {
    tasks: ['Günlük piyasa özeti', 'BTC/ETH hacim analizi', 'Spot bot stratejisi notları', 'Kağıt üzerinde işlem (paper) değerlendirmesi'],
    acts: ['WebSearch "crypto market today"', 'WebFetch coingecko.com', 'Write Arsiv/kripto/gunluk-ozet.md', 'Edit hafiza/strateji-notlari.md'],
    errors: ['WARNING: fiyat kaynağı yanıt vermedi, ikinci kaynak deneniyor', 'ERROR: veri eksik: ETH hacmi'],
  },
  arsivci: {
    tasks: ['Yeni konuşmaları dizinleme', 'claude.ai dışa aktarımını içe alma', 'Konu etiketleri', 'Arşiv araması'],
    acts: ['Read Arsiv/claude-code/2026/11/', 'Write Arsiv/DIZIN.md', 'Grep "kripto"'],
    errors: ['WARNING: 1 dosya okunamadı (bozuk satır)'],
  },
  terapist: {
    tasks: ['Dinliyor', 'Çay demliyor', 'Sessizce eşlik ediyor'],
    acts: ['🫖 Çay koydu', '💛 Dinliyor', '🤍 "Anlıyorum canım"'],
    errors: [],
  },
  gamer: {
    tasks: ['FPS optimizasyonu', 'Steam kütüphanesi düzeni', 'Mod kurulum rehberi', 'Oyun önerileri'],
    acts: ['Read oyun-ayarlari.ini', 'Write Oyun/ayar-onerileri.md', 'Bash nvidia-smi', 'Edit Oyun/backlog.md'],
    errors: ['WARNING: sürücü sürümü eski görünüyor'],
  },
  bahcivan: {
    tasks: ['Sulama takvimi', 'Saksı toprağı karışımı', 'Budama planı', 'Zararlı böcek kontrolü'],
    acts: ['Write Bahce/sulama-takvimi.md', 'Edit Bahce/bitki-defteri.md', 'Read Bahce/notlar.md'],
    errors: ['WARNING: fesleğen fazla su almış olabilir'],
  },
  egitmen: {
    tasks: ['Haftalık çalışma planı', 'Mini sınav hazırlığı', 'Python lab', 'Ders notu özeti'],
    acts: ['Write Egitim/plan-hafta-48.md', 'Edit Egitim/kurslar.md', 'Write Egitim/sinav-03.md'],
    errors: ['WARNING: bu hafta 2 ders geride'],
  },
  sekreter: {
    tasks: ['Gelen kutusu taraması', 'Yanıt taslakları (3 ton)', 'Dünden kalanlar listesi'],
    acts: ['Read Sekreter/gelen/', 'Write Sekreter/taslaklar/yanit.md', 'Grep "acil"'],
    errors: ['WARNING: 1 e-posta yanıt bekliyor (3 gündür)'],
  },
  batman: {
    tasks: ['Güvenlik turu', 'Kapı ve arka güvenlik raporlarını birleştirme', 'Kedi korkuluklarını kontrol', 'Kriz planı'],
    acts: ['Read Arsiv/denetim/', '🐈 Duman: kapı nöbetçisi yerinde', '🐈 Tarçın: gizli dosya kuralları yerinde', '🐈 Pamuk: ofis kilidi sağlam'],
    errors: ['WARNING: aynı agent 10 dakikada 2 kez engellendi'],
  },
  joker: {
    tasks: ['Kediler için yeni oyun', 'Herkese yardım turu', 'Kantinde sürpriz', 'Kaosu düzene sokma'],
    acts: ['🐈 Kedilere mama', '🃏 Kahkaha molası', 'Write Notlar/fikirler.md', '🎈 Balonları şişirdi'],
    errors: ['WARNING: fikir sayısı çok fazla, sıraya koyuluyor'],
  },
  denetim: {
    tasks: ['Günlük denetim incelemesi', 'İnternet işlemleri kontrolü', 'Zincir doğrulama', 'Tuzak satırlarına bakış'],
    acts: ['Read Arsiv/denetim/bugun.log', 'Grep "🌐"', 'Grep "⛔"', 'Write Arsiv/denetim-inceleme/bugun.md', '🔗 Zincir sağlam'],
    errors: ['WARNING: 🌐 tanımadığım bir adres — işaretlendi'],
  },
  'huzur-muhafizi': {
    tasks: ['Bütünlük nöbeti', 'Parmak izi karşılaştırma', 'Zincir kontrolü'],
    acts: ['🛡 61 dosya: değişiklik yok', '🔗 denetim zinciri sağlam', 'Read .claude/agents/', '…'],
    errors: [],
  },
  yenileyici: {
    tasks: ['Bir karakterin yeni versiyonu', 'Karakterler bölümü kaydı', 'Sessiz düşünme'],
    acts: ['Read .claude/agents/gamer.md', 'Write Arsiv/Kutuphane/Karakterler/gamer/v2.md', 'Edit Arsiv/Kutuphane/Karakterler/kayit.md', '🪷 nefes'],
    errors: [],
  },
  arge: {
    tasks: ['Ofis için yeni fikir', 'Darboğaz avı', 'Günlük Ar-Ge raporu'],
    acts: ['Read CLAUDE.md', 'Grep "TODO"', 'Write ArGe/rapor-bugun.md', '🌀 portal açık'],
    errors: ['WARNING: bu fikir riskli — sadece kâğıt üzerinde'],
  },
  'arge-yardimci': {
    tasks: ['Günlük raporu toparlama', 'Haftalık Ar-Ge özeti'],
    acts: ['Read ArGe/rapor-bugun.md', 'Edit ArGe/rapor-bugun.md', 'Write ArGe/haftalik.md'],
    errors: [],
  },
  moral: {
    tasks: ['Takdir notu', 'Zor günün toparlanma mesajı', 'Çay ve bisküvi'],
    acts: ['Write Notlar/moral/tesekkurler.md', '☕ çay demlendi', '🙂 kapı açık'],
    errors: [],
  },
  parti: {
    tasks: ['Cuma kutlaması fikri', 'Balkon buluşması', 'Eğlenceli duyuru'],
    acts: ['Write Notlar/parti/fikirler.md', '🎉 disko topu döndü', '🐕 Max ve Duke ile oyun'],
    errors: [],
  },
  cumhurbaskani: {
    tasks: ['Haftanın ilkesi', 'İki görüş arasında karar', 'Ofis kurallarını gözden geçirme', 'Vizyon notu'],
    acts: ['Read CLAUDE.md', 'Read Plan/haftalik.md', 'Grep "karar"', '📜 Gerekçeli karar önerisi hazır'],
    errors: [],
  },
  psikanalist: {
    tasks: ['Divan Odası — kapı kapalı', 'Okuma saati', 'Sessiz düşünme'],
    acts: ['📚 Okuyor', '🛋 Divanı düzeltti', '🕰 Bekliyor'],
    errors: [],
  },
  kapi: {
    tasks: ['Nöbet', 'Kapı kontrolü'],
    acts: ['Kontrol: WebFetch → izinli mi?', 'Kontrol: Bash komutu', 'Kontrol: .env okuma isteği'],
    errors: [],
  },
};
const workFor = (a) => ROLE_WORK[a.id] ?? WORK[a.kind] ?? (a.kind === 'design' || a.kind === 'docs' ? WORK.frontend : a.kind === 'security' ? WORK.devops : WORK.generic);
const isStaffed = (r) => r.kind !== 'empty' && r.kind !== 'skill';

let token = 0;

export function startSim() {
  const my = ++token;
  const alive = () => my === token && S().mode === 'sim';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const busy = (id) => S().agents[id]?.down || S().isPanicking(id) || (S().meeting && S().agents[id]?.task === tr('Weekly meeting')) || S().agents[id]?.task === tr('Watering the plants');
  const settle = async (id) => { while (alive() && (S().agents[id]?.state === 'walking' || busy(id))) await wait(150); };
  const walk = async (id, cell, after) => { S().goTo(id, cell, after); await settle(id); };
  const toDesk = async (id) => { S().goToDesk(id); await settle(id); };
  const workers = new Set();

  async function worker(id, delay) {
    workers.add(id);
    await wait(delay);
    while (alive()) {
      const a = S().agents[id];
      if (!a) return;
      if (S().meeting || a.task === tr('Watering the plants')) { await wait(1500); continue; }
      if (a.kind === 'greenhouse' && Math.random() < 0.5) { await waterRound(id); await wait(2000); continue; }
      const w = workFor(a);
      await settle(id);
      if (!alive()) return;
      const task = tr(pick(w.tasks));
      S().patch(id, { task });
      await toDesk(id);
      if (!alive()) return;
      S().say(id, tr('Working on {task}', { task }));
      S().log(id, tr('Task: {task}', { task }));
      const steps = Math.floor(rand(3, 7));
      for (let i = 0; i < steps && alive(); i++) {
        await wait(rand(1500, 3200));
        if (!alive()) return;
        if (busy(id)) { await settle(id); continue; }
        const act = pick(w.acts);
        S().log(id, act);
        if (Math.random() < 0.35) S().say(id, act.split(' ')[0] + '…', 1800);
      }
      if (!alive()) return;
      if (busy(id)) continue;
      S().log(id, tr('✓ {task} done', { task }));
      S().say(id, tr('Done!'), 2000, 'ok');
      await wait(1200);
      if (!alive() || busy(id)) continue;
      if (S().team.find((t) => t.id === id)?.post) { await wait(rand(4000, 8000)); continue; } // nöbetçi yerinden ayrılmaz
      const r = Math.random();
      if (r < 0.35) {
        S().patch(id, { task: tr('Coffee break') });
        await walk(id, L().lounge.coffeeSpot, { state: 'idle' });
        if (!busy(id)) S().say(id, '☕', 2500);
        await wait(rand(3000, 5000));
        if (!busy(id)) S().goToLounge(id);
        await settle(id);
        await wait(rand(2000, 4000));
      } else if (r < 0.6) {
        S().patch(id, { task: tr('Meeting') });
        await walk(id, pick(L().meeting.seats), { state: 'talking' });
        if (!busy(id)) S().say(id, tr(pick(['When do we ship?', 'Did we agree on the API schema?', 'Tests passed'])), 3000);
        await wait(rand(4000, 6500));
      }
    }
  }

  async function manager() {
    const id = 'manager';
    await toDesk(id);
    while (alive()) {
      S().setState(id, 'thinking');
      S().patch(id, { task: tr('Planning') });
      S().log(id, tr('Splitting up the work'));
      await wait(rand(5000, 9000));
      if (!alive()) return;
      if (S().meeting) { await wait(2000); continue; }
      const candidates = S().team.filter(isStaffed).map((r) => r.id).filter((x) => S().agents[x] && !S().agents[x].down);
      if (!candidates.length) continue;
      const target = pick(candidates);
      const t = S().agents[target];
      const d = L().desks[t.deskId];
      if (!d) continue;
      S().patch(id, { task: tr('Talking to {name}', { name: t.name }) });
      await walk(id, [d.seat[0] + 1, d.seat[1] + 1], { state: 'talking' });
      if (!alive()) return;
      S().say(id, tr('{name}, how is it going?', { name: t.name }), 2500);
      await wait(2200);
      if (!alive()) return;
      if (!busy(target)) S().say(target, t.task ? tr('{task} — almost done', { task: t.task }) : tr('Starting now'), 2500);
      S().log(id, tr('Sync with {name}', { name: t.name }));
      await wait(2600);
      await toDesk(id);
      S().setState(id, 'working');
      S().patch(id, { task: tr('Code review') });
      await wait(rand(4000, 7000));
    }
  }

  const services = () => S().team.filter((r) => isStaffed(r) && !r.post && !r.stay && r.kind !== 'archive').map((r) => ({ id: `term:${r.id}`, name: `${r.id}-is`, kind: 'terminal', agent: r.id }));

  // To'rt darajaning hammasi navbat bilan: mayda → o'rtacha → katta → kritik, keyin xizmat nosozliklari
  const SAMPLES = [
    ['minor', 'WARNING urllib3 Retrying (Retry(total=2)) after connection broken'],
    ['moderate', '[ERROR/ForkPoolWorker-1] task.failed name=sync.process_queue'],
    ['major', 'IndexError: pop from empty list'],
    ['critical', 'FATAL:  role "smartshop" does not exist'],
    ['minor', 'DeprecationWarning: datetime.utcnow() is deprecated'],
    ['moderate', 'GET /api/orders 500'],
    ['major', 'Traceback (most recent call last):'],
    ['critical', 'asyncpg.exceptions.InvalidPasswordError: password authentication failed'],
  ];

  async function incidents() {
    for (const sv of services()) S().setService({ hook: 'Service', ...sv, state: 'up', severity: 'info', detail: 'Up 3 minutes' });
    await wait(rand(6000, 9000));
    let i = 0;
    while (alive()) {
      const ids = S().team.filter((r) => isStaffed(r) && !r.post && r.kind !== 'therapy').map((r) => r.id).filter((x) => S().agents[x] && !S().agents[x].down);
      const step = i % (SAMPLES.length + 2);
      if (step < SAMPLES.length && ids.length) {
        const [want, text] = SAMPLES[step];
        const id = pick(ids);
        const sev = severityOf(text) ?? want; // haqiqiy qoidalar bilan baholanadi
        // kritik postgres xatosi takrorlanib turadi — bitta guruhlangan yozuv + hisoblagich
        const repeat = sev === 'critical' ? 4 : 1;
        for (let k = 0; k < repeat && alive(); k++) {
          S().alert(id, sev, text, `app-${id}-1`, { key: `sim|${id}|${text}` });
          if (k < repeat - 1) await wait(2500);
        }
      } else if (step === SAMPLES.length) {
        // unhealthy → katta
        const sv = pick(services());
        S().setService({ hook: 'Service', ...sv, state: 'unhealthy', severity: 'major', detail: 'Up (unhealthy)' });
        await wait(rand(12000, 16000));
        if (!alive()) return;
        S().setService({ hook: 'Service', ...sv, state: 'up', severity: 'info', detail: 'Up 1 second' });
      } else {
        // konteyner yiqildi → kritik (dam olish xonasi)
        const sv = pick(services());
        S().setService({ hook: 'Service', ...sv, state: 'down', severity: 'critical', exitCode: 1, detail: 'Exited (1) 1 second ago' });
        S().log(sv.agent, 'FATAL: process crashed', 'critical', sv.name);
        await wait(rand(12000, 18000));
        if (!alive()) return;
        S().setService({ hook: 'Service', ...sv, state: 'up', severity: 'info', detail: 'Up 1 second' });
      }
      i++;
      await wait(rand(9000, 14000));
    }
  }

  // Jamoaga yangi rol qo'shilsa, uning ishchisi ham ishga tushadi
  const unsub = useOffice.subscribe((s, p) => {
    if (!alive()) { unsub(); return; }
    if (s.team !== p.team) for (const r of s.team.filter(isStaffed)) if (!workers.has(r.id)) worker(r.id, 1500);
  });

  // kapı nöbetçisi ve kütüphaneci simülasyonu
  const GUARD_SAMPLES = [
    { actor: 'avukat', tool: 'WebFetch', what: 'WebFetch → internete çıkma izni yok', decision: 'deny' },
    { actor: 'sanatci', tool: 'Bash', what: 'curl https://… (ağ komutu)', decision: 'deny' },
    { actor: 'muhasebe', tool: 'Read', what: '.env dosyasını okuma', decision: 'deny' },
    { actor: 'it', tool: 'Bash', what: 'winget upgrade --all (ağ komutu)', decision: 'ask' },
  ];
  async function gatekeeping() {
    await wait(rand(9000, 14000));
    let i = 0;
    while (alive()) {
      if (S().guardId()) S().guardEvent({ hook: 'Guard', ...GUARD_SAMPLES[i++ % GUARD_SAMPLES.length] });
      const lib = S().team.find((r) => r.kind === 'archive');
      if (lib) S().archiveEvent({ name: `oturum-${new Date().toISOString().slice(0, 10)}-${Math.floor(rand(100, 999))}.md` });
      await wait(rand(16000, 26000));
    }
  }

  manager();
  S().team.filter(isStaffed).forEach((r, i) => { if (S().agents[r.id]) worker(r.id, 300 + i * 600); });
  incidents();
  gatekeeping();
}

export function stopSim() { token++; }
