// Ofisin rutinleri: haftalık ekip toplantısı ve bahçıvanın sulama turları.
// Toplantı saati .agent-office.json → "weeklyMeeting": { "day": 5, "start": "16:00", "minutes": 60 }
// (day: 0 Pazar … 5 Cuma, 6 Cumartesi). Panelden ☕ ile 2 dakikalık deneme toplantısı başlatılabilir.
import { useOffice } from './store.js';
import { tr } from './i18n.js';

const S = () => useOffice.getState();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const MEETING_TASK = () => tr('Weekly meeting');
const WATER_TASK = () => tr('Watering the plants');

const FUN = [
  'Bu hafta güzel iş çıkardık! 🎉', 'Kahve kimden? ☕', 'Pamuk yine klavyede uyudu 🐈', 'Haftaya daha da iyisi 💪',
  'Alkışlar ekibe! 👏', 'Kek getiren var mı? 🍰', 'Bu toplantı da e-posta olabilirdi 😄', 'Not alıyorum 📝',
];
const LINES = {
  terapist: ['Herkes iyi mi bu hafta? 🫖', 'Bir çay koyayım mı canım?'], sanatci: ['Bir rüya gördüm, tablosunu yaptım 🎨', 'Gerçeklik biraz eriyor bu hafta…'],
  proje: ['Plan yolunda ✅', 'Gelecek haftanın listesi hazır 📋'], avukat: ['Sözleşmeler temiz ⚖️', 'Bir maddeye itirazım var 🙂'],
  muhasebe: ['Bütçe dengede 📊', 'Abonelikleri kontrol ettim'], gamer: ['Yeni oyun ayarlarını çözdüm 🎮', 'FPS sorunu tarihe karıştı'],
  'sosyal-medya': ['Gönderiler planlandı 📱', 'Bu haftanın içeriği hazır ✨'], ik: ['İki aday görüştük 🤝'], kripto: ['Piyasa bu hafta dalgalıydı 📈', 'Bot defteri güncel'],
  bahcivan: ['Çiçekler açtı 🌸', 'Ficus biraz su istedi 💧'], egitmen: ['Bu hafta 2 ders bitti 🎓'], guvenlik: ['Kapı kayıtları temiz 🛡'],
  it: ['Sistemler sağlam.', 'Kararı verdim. Bitti.'], 'junior-it': ['Güzel bir araştırma çıkardım 🔍'], sekreter: ['3 taslak hazır, sizi bekliyor ✉️'],
  arsivci: ['Her şeyi deftere yazdım 📜'], manager: ['Herkese teşekkürler! 🙌', 'Gündemin sonuna geldik'],
};

// ---------- haftalık toplantı ----------
function windowEnd(cfg, now = new Date()) {
  if (!cfg) return null;
  const day = Number(cfg.day ?? 5);
  const [h, m] = String(cfg.start || '16:00').split(':').map(Number);
  if (now.getDay() !== day % 7) return null; // 1 Pazartesi … 5 Cuma … 7 (ya da 0) Pazar
  const start = new Date(now); start.setHours(h || 0, m || 0, 0, 0);
  const end = new Date(+start + Number(cfg.minutes ?? 60) * 60000);
  return now >= start && now < end ? +end : null;
}

export function startMeeting(until, demo = false) {
  const s = S();
  if (s.meeting) return;
  s.setMeeting({ until, demo });
  const seats = s.layout.meeting.seats || [];
  const ids = ['manager', ...s.team.filter((r) => r.kind !== 'empty' && r.kind !== 'skill' && !r.post && s.agents[r.id]).map((r) => r.id)];
  ids.forEach((id, i) => {
    const seat = seats[i % Math.max(1, seats.length)];
    if (!seat || S().agents[id]?.down) return;
    S().patch(id, { task: MEETING_TASK() });
    S().goTo(id, seat, { state: 'talking' }, true);
  });
  const guard = s.team.find((r) => r.post === 'entrance');
  if (guard && s.agents[guard.id]) s.say(guard.id, '📻 Kapıdan dinliyorum', 4000);
  s.notice('☕', '#e0a03a', tr('Weekly team meeting started'), 'info');
  (async () => {
    await sleep(5000);
    while (S().meeting) {
      const talking = Object.values(S().agents).filter((a) => a.task === MEETING_TASK() && a.state === 'talking');
      if (talking.length) { const a = pick(talking); S().say(a.id, pick(Math.random() < 0.6 ? (LINES[a.id] ?? FUN) : FUN), 3200); }
      if (Date.now() > S().meeting.until) { endMeeting(); break; }
      await sleep(2400 + Math.random() * 1800);
    }
  })();
}

export function endMeeting() {
  const s = S();
  if (!s.meeting) return;
  s.setMeeting(null);
  for (const a of Object.values(S().agents)) {
    if (a.task !== MEETING_TASK()) continue;
    S().patch(a.id, { task: '' });
    if (a.id === 'manager' || S().mode === 'sim') S().goToDesk(a.id, { state: S().mode === 'sim' ? 'working' : 'idle' });
    else S().goToLounge(a.id);
  }
  const lib = S().team.find((r) => r.kind === 'archive')?.id;
  if (lib && S().agents[lib]) S().say(lib, `📝 ${tr('Meeting notes go to the library')}`, 4000);
  S().notice('📝', '#9a6b2f', tr('Meeting notes go to the library'), 'info');
}

// ---------- bahçıvan ----------
const near = (L, [x, z]) => {
  for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const c = [Math.round(x + dx), Math.round(z + dz)];
    if (L.isFree(...c)) return c;
  }
  return null;
};
async function arrive(id, ms) {
  const until = Date.now() + ms;
  while (Date.now() < until && S().agents[id]?.state === 'walking') await sleep(200);
}
export async function waterRound(id) {
  const s = S();
  const L = s.layout;
  const spots = [...L.plants, ...L.decor.filter((d) => (d.type === 'tree' || d.type === 'flowerBed') && d.cells?.length).map((d) => d.cells[0])];
  const picks = spots.sort(() => Math.random() - 0.5).slice(0, 4);
  s.patch(id, { task: WATER_TASK() });
  for (const p of picks) {
    const t = near(L, p);
    if (!t) continue;
    S().goTo(id, t, { state: 'idle' });
    await arrive(id, 30000);
    if (S().agents[id]?.task !== WATER_TASK()) return; // gerçek bir iş geldi
    S().say(id, pick(['💧🌱', '💧🌸', '💧🌳', 'Su içtin mi güzelim? 💧']), 2200);
    await sleep(2600);
  }
  if (S().agents[id]?.task === WATER_TASK()) { S().patch(id, { task: '' }); S().goToDesk(id, { state: S().mode === 'sim' ? 'working' : 'idle' }); }
}

let started = false;
export function startRoutines() {
  if (started) return;
  started = true;
  setInterval(() => {
    const s = S();
    if (s.meeting) { if (Date.now() > s.meeting.until) endMeeting(); return; }
    const end = windowEnd(s.office?.weeklyMeeting);
    if (end) startMeeting(end, false);
  }, 15000);
  // canlı modda bahçıvan boştayken ara ara sulama turuna çıkar (simülasyonda sim.js yönetir)
  (async () => {
    await sleep(25000);
    for (;;) {
      const s = S();
      const g = s.team.find((r) => r.kind === 'greenhouse');
      const a = g && s.agents[g.id];
      if (s.mode === 'live' && a && !s.meeting && !a.down && a.state !== 'panic' && (!a.task || a.task === '')) await waterRound(g.id);
      await sleep(70000 + Math.random() * 60000);
    }
  })();
}
