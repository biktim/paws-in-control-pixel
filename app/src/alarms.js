// Üç seviyeli alarm.
//   1 🟡 Sarı — Dikkat: bir engel, bir hata, şüpheli bir e-posta. İlgili karakter, ekip eşi, The Watcher ve konunun
//                 sorumlusu sorunun çıktığı odada buluşur. Başlığında "zaaf" geçen alarmda Joker ile Batman birlikte gelir.
//   2 🟠 Turuncu — Tehlike: tekrarlayan engeller, onay dışı denemeler, panik. Batman, Gilfoyle, The Watcher, Dwight,
//                 John Wick ve ilgili karakter kriz odasında toplanır.
//   3 🔴 Kırmızı — Kriz: bir kediye bir şey oldu (bir korkuluk bozuldu), gizli dosya ya da yıkıcı komut denemesi.
//                 Herkes yin-yang bahçesinde halka olur; Batman ile Joker yan yana durur.
// Çözülmeyen alarm kendiliğinden bir üst seviyeye taşınır (canlı modda sunucu, denemede bu dosya yükseltir).
import { useOffice } from './store.js';
import { tr } from './i18n.js';
import { alarmSound } from './sound.js';

const S = () => useOffice.getState();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ALARM_TASK = () => tr('Alarm');
export const LEVELS = {
  1: { name: tr('Yellow'), icon: '🟡', color: '#facc15', sev: 'minor' },
  2: { name: tr('Orange'), icon: '🟠', color: '#fb923c', sev: 'major' },
  3: { name: tr('Red'), icon: '🔴', color: '#ef4444', sev: 'critical' },
};
// konuya göre sorumlu: para → Oscar, e-posta → Pam, sistem → Gilfoyle, hukuk → Harvey; yoksa Batman
const LEAD = [[/Mr\. Robot|bütünlük|zincir|karakter dosyası/i, 'huzur-muhafizi'], [/sızıntı|internet|WebSearch|WebFetch/i, 'denetim'], [/kripto|para|muhasebe|ödeme|fatura/i, 'muhasebe'], [/e-?posta|mail|gmail|sekreter/i, 'sekreter'], [/ağ|sistem|komut|sunucu|it\b/i, 'it'], [/hukuk|sözleşme|kvkk/i, 'avukat']];
const has = (id) => !!S().agents[id];

function teamFor(a) {
  const all = Object.keys(S().agents);
  if (a.level >= 3) return all;
  if (a.level === 2) {
    const extra = a.trap ? ['joker'] : /Mr\. Robot|zincir|bütünlük/i.test(a.title || '') ? ['huzur-muhafizi'] : [];
    return ['batman', 'denetim', ...extra, 'it', 'guvenlik', 'kapi', 'manager', a.actor].filter((id, i, l) => id && has(id) && l.indexOf(id) === i);
  }
  const text = `${a.title} ${a.detail ?? ''}`;
  const lead = LEAD.find(([re]) => re.test(text))?.[1] ?? 'batman';
  const office = S().office ?? {};
  const me = (S().team ?? office.team ?? []).find((t) => t.id === a.actor);
  const pair = a.actor === 'manager' ? office.managerPair : me?.pair;
  const pairs = Array.isArray(pair) ? pair : pair ? [pair] : [];
  // kural 5: zaafla şaka yapılırsa karşısında Joker ile Batman'i aynı anda bulur
  const zaaf = /zaaf/i.test(text) ? ['joker', 'batman'] : [];
  return [a.actor, ...zaaf, ...pairs, 'guvenlik', lead].filter((id, i, l) => id && has(id) && l.indexOf(id) === i);
}
function placesFor(a, n) {
  const L = S().layout;
  if (a.level >= 3) return L.garden?.gather ?? L.lounge.spots;
  if (a.level === 2) return L.crisis?.seats ?? L.meeting.seats;
  const room = L.roomOf(L.desks[a.actor] ? a.actor : 'guvenlik') ?? L.roomOf('guvenlik');
  const list = [];
  if (room) for (let z = room.z[0] + 1; z <= room.z[1] - 1 && list.length < n + 6; z += 2) for (let x = room.x[0] + 1; x <= room.x[1] - 1; x += 2) if (L.isFree(x, z)) list.push([x, z]);
  return list.length ? list : L.lounge.spots;
}

const LINES = {
  1: ['Bakıyorum 👀', 'Hemen geliyorum', 'Not aldım 📝'],
  2: ['Kriz odasına! 🟠', 'Ekranları açıyorum', 'Kayıtları getirdim', 'Planı konuşalım'],
  3: ['Herkes bahçeye! 🔴', 'Önce kediler', 'Birlikte çözeriz', 'Huzur önce gelir'],
};
function gather(a) {
  const ids = teamFor(a);
  const places = placesFor(a, ids.length);
  // kırmızıda Batman ile Joker halkanın kuzeyinde yan yana
  let order = ids;
  if (a.level >= 3) order = ['batman', 'joker', ...ids.filter((x) => x !== 'batman' && x !== 'joker')].filter(has);
  const start = a.level >= 3 ? Math.round(places.length * 0.75) : 0;
  order.forEach((id, i) => {
    const p = places[(start + i) % places.length];
    if (!p || S().agents[id]?.down) return;
    S().patch(id, { task: ALARM_TASK(), alarmId: a.id });
    S().goTo(id, p, { state: 'talking' }, true);
  });
  (async () => {
    await sleep(2500);
    if (a.level >= 3 && has('batman') && has('joker')) {
      S().say('batman', 'Bu sefer aynı taraftayız.', 4000);
      await sleep(1600);
      S().say('joker', 'Kediler için her şey 🐈', 4000);
    }
    for (let k = 0; k < 3 && S().alarms.some((x) => x.id === a.id && x.level === a.level); k++) {
      const talking = order.filter((id) => S().agents[id]?.task === ALARM_TASK());
      if (talking.length) S().say(talking[Math.floor(Math.random() * talking.length)], LINES[Math.min(3, a.level)][k % LINES[3].length], 2600);
      await sleep(3000);
    }
  })();
  return order;
}

function release(ids) {
  for (const id of ids) {
    const ag = S().agents[id];
    if (!ag || ag.task !== ALARM_TASK()) continue;
    S().patch(id, { task: '', alarmId: null });
    if (id === 'manager' || S().mode === 'sim') S().goToDesk(id, { state: S().mode === 'sim' ? 'working' : 'idle' });
    else S().goToLounge(id);
  }
}

const timers = new Map();
// a: { id, level, title, detail, actor, source, cat, escalateAt, demo }
export function raiseAlarm(a) {
  const prev = S().alarms.find((x) => x.id === a.id);
  const alarm = { ...prev, ...a, at: prev?.at ?? Date.now() };
  S().upsertAlarm(alarm);
  if (alarm.cat) S().setCatHurt({ name: alarm.cat, reason: alarm.title });
  // 🪤 tuzak: tuzağı kuran kedi, yakalanan karakterin yanına koşar
  if (alarm.trap && alarm.actor) S().setCatCatch({ name: alarm.trap, actor: alarm.actor, at: Date.now() });
  const lv = LEVELS[alarm.level];
  S().notice(lv.icon, lv.color, `${lv.name} alarm: ${alarm.title}`, lv.sev);
  if (!S().muted) try { alarmSound(lv.sev); } catch { /* ses yoksa sorun değil */ }
  alarm.team = gather(alarm);
  S().upsertAlarm(alarm);
  if (alarm.demo) {
    clearTimeout(timers.get(alarm.id));
    if (alarm.level < 3) {
      const ms = 25000;
      S().upsertAlarm({ ...alarm, escalateAt: Date.now() + ms });
      timers.set(alarm.id, setTimeout(() => escalate(alarm.id), ms));
    }
  }
  return alarm;
}
export function escalate(id) {
  const a = S().alarms.find((x) => x.id === id);
  if (!a || a.level >= 3) return;
  release(a.team ?? []);
  raiseAlarm({ ...a, level: a.level + 1, escalateAt: null, title: a.title });
}
export function resolveAlarm(id, quiet = false) {
  const a = S().alarms.find((x) => x.id === id);
  clearTimeout(timers.get(id));
  timers.delete(id);
  S().removeAlarm(id);
  if (!a) return;
  release(a.team ?? Object.keys(S().agents));
  if (a.cat && !S().alarms.some((x) => x.cat === a.cat)) S().setCatHurt(null);
  if (!quiet) S().notice('✅', '#22c55e', tr('Alarm resolved: {title}', { title: a.title }), 'info');
}

// Panelden deneme alarmları (simülasyon/deneme): 25 sn içinde çözülmezse bir üst seviyeye çıkar.
let n = 0;
const DEMO = {
  1: { title: 'Kapı bir internet aramasını engelledi', actor: 'sosyal-medya', detail: 'WebSearch' },
  2: { title: 'Aynı agent 10 dakikada 3 kez engellendi', actor: 'gamer', detail: 'ağ komutu' },
  3: { title: 'Gizli dosyaya erişim denemesi', actor: 'kripto', detail: '.env' },
};
export function demoAlarm(level) {
  return raiseAlarm({ id: `demo-${++n}`, level, ...DEMO[level], source: 'demo', demo: true });
}
export function demoCat() {
  const cats = S().office?.cats ?? [{ name: 'Duman' }];
  const c = cats[Math.floor(Math.random() * cats.length)];
  return raiseAlarm({ id: `cat-${++n}`, level: 3, title: `${c.name}'a bir şey oldu: ${c.guards || 'korkuluk'} bozuldu`, cat: c.name, actor: null, source: 'demo', demo: true });
}
