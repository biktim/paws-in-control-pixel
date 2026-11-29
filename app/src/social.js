// Ofisin sosyal hayatı (saf kısım): kim ne kadar sosyal, kimler birlikte hareket eder,
// ne zaman bir grup kantine ya da toplantı odasına gider. Rastgelelik ve saat dışarıdan verilir (testler için).

// 0..1: kantine/sohbete çıkma isteği. Listede olmayan roller kimliğinden türetilen sabit bir değer alır.
const SOCIAL = {
  joker: 0.9, moral: 0.9, parti: 0.9, 'sosyal-medya': 0.8, gamer: 0.7, sanatci: 0.7, egitmen: 0.6, bahcivan: 0.6,
  sekreter: 0.5, ik: 0.5, terapist: 0.5, proje: 0.5, arge: 0.5, 'arge-yardimci': 0.5, muhasebe: 0.4, avukat: 0.35, kripto: 0.35,
  'junior-it': 0.3, 'huzur-muhafizi': 0.3, psikanalist: 0.3, cumhurbaskani: 0.2, yenileyici: 0.2, arsivci: 0.2, manager: 0.2,
  it: 0.15, batman: 0.1, guvenlik: 0.1, denetim: 0.1, kapi: 0,
};

const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

export function sociability(def) {
  if (!def) return 0;
  if (def.post) return 0; // nöbetçi yerinden ayrılmaz
  if (def.id in SOCIAL) return SOCIAL[def.id];
  return 0.15 + hash(def.id) * 0.5;
}

// Karşılıklı `pair` bağı olanlar birlikte hareket eder (en çok 4 kişilik gruplar).
export function groupsOf(team) {
  const by = new Map(team.map((r) => [r.id, r]));
  const parent = new Map(team.map((r) => [r.id, r.id]));
  const find = (x) => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
  for (const r of team) for (const p of r.pair ?? []) if (by.get(p)?.pair?.includes(r.id)) parent.set(find(r.id), find(p));
  const out = new Map();
  for (const r of team) { const k = find(r.id); if (!out.has(k)) out.set(k, []); out.get(k).push(r.id); }
  const groups = [];
  for (const g of out.values()) for (let i = 0; i < g.length; i += 4) groups.push(g.slice(i, i + 4));
  return groups;
}

export const LEVELS = {
  calm: { chance: 0.2, maxActive: 1 },
  normal: { chance: 0.45, maxActive: 2 },
  busy: { chance: 0.8, maxActive: 3 },
};
export const LEVEL_IDS = Object.keys(LEVELS);

const isLunch = (now) => { const m = now.getHours() * 60 + now.getMinutes(); return m >= 12 * 60 + 30 && m < 13 * 60 + 30; };
const between = (rng, a, b) => Math.round(a + rng() * (b - a));

function weightedPick(items, weight, rng) {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

// → { kind: 'coffee' | 'meeting', ids: [...], stayMs } ya da null
export function planSocial({ team, eligible, now = new Date(), level = 'calm', rng = Math.random, active = 0 }) {
  const cfg = LEVELS[level] ?? LEVELS.calm;
  if (active >= cfg.maxActive) return null;
  const lunch = isLunch(now);
  if (rng() > Math.min(0.95, cfg.chance * (lunch ? 2.5 : 1))) return null;
  const ok = new Set(eligible);
  const by = new Map(team.map((r) => [r.id, r]));
  const pool = [...ok].filter((id) => by.has(id));
  if (pool.length < 2) return null;
  const kind = rng() < 0.4 ? 'meeting' : 'coffee';
  const weight = (id) => (kind === 'coffee' ? sociability(by.get(id)) : 0.3 + 0.7 * sociability(by.get(id)));
  const seed = weightedPick(pool, weight, rng);
  if (!seed) return null;
  let ids = (groupsOf(team).find((g) => g.includes(seed)) ?? [seed]).filter((id) => ok.has(id));
  if (kind === 'meeting') {
    const want = 2 + Math.floor(rng() * 3);
    for (const p of by.get(seed).pair ?? []) if (ids.length < want && ok.has(p) && !ids.includes(p)) ids.push(p);
    for (const id of pool) if (ids.length < Math.min(want, 2) && !ids.includes(id) && sociability(by.get(id)) >= 0.2) ids.push(id);
    ids = ids.slice(0, 4);
    if (ids.length < 2) return null;
    return { kind, ids, stayMs: between(rng, 60000, 120000) };
  }
  ids = ids.filter((id) => sociability(by.get(id)) > 0);
  if (!ids.length || (ids.length === 1 && sociability(by.get(ids[0])) < 0.5)) return null;
  return { kind, ids, stayMs: lunch ? between(rng, 60000, 120000) : between(rng, 30000, 70000) };
}

// ---------- çalışma zamanı (yalnızca canlı modda; simülasyonun kendi molaları var) ----------
import { useOffice, positions } from './store.js';
import { tr } from './i18n.js';

const S = () => useOffice.getState();
const realSleep = (ms) => new Promise((r) => setTimeout(r, ms));
const taken = new Set();
let activeGroups = 0;

export const eligibleIds = (s) => Object.values(s.agents)
  .filter((a) => a.id !== 'manager' && a.state === 'idle' && !a.task && !a.down && !a.alarm && !a.hidden && !a.path?.length && !taken.has(a.id) && s.layout.desks[a.deskId])
  .map((a) => a.id);

const LINES = ['Kahve alalım mı? ☕', 'Bir mola iyi gelir 🙂', 'Bugün çok sessiz…', 'Şu işi bir konuşalım 📋', 'Şöyle yapsak? 💡', 'Not alıyorum 📝'];
const pickOf = (a) => a[Math.floor(Math.random() * a.length)];

// Bir grup birlikte kantine ya da toplantı odasına yürür, bir süre kalır, sonra masalarına döner.
export async function runPlan(plan, { sleep = realSleep } = {}) {
  const L = S().layout;
  const ids = plan.ids.filter((id) => S().agents[id]);
  if (!ids.length) return;
  const coffee = plan.kind === 'coffee';
  const label = coffee ? tr('Coffee break') : tr('Short meeting');
  const spots = coffee ? L.lounge.spots : L.meeting.seats;
  if (!spots?.length) return;
  ids.forEach((id) => taken.add(id));
  activeGroups++;
  try {
    const base = Math.floor(Math.random() * spots.length);
    ids.forEach((id, i) => {
      S().patch(id, { task: label });
      S().goTo(id, spots[(base + i) % spots.length], { state: coffee ? 'idle' : 'talking' });
    });
    S().say(ids[0], coffee ? '☕' : pickOf(LINES), 2600);
    await sleep(plan.stayMs);
    for (const id of ids) {
      const a = S().agents[id];
      if (a && a.task === label) { S().patch(id, { task: '' }); S().goToDesk(id, { state: 'idle' }); }
    }
  } finally {
    ids.forEach((id) => taken.delete(id));
    activeGroups--;
  }
}

async function waitArrive(ids, sleep) {
  for (let i = 0; i < 300 && ids.some((id) => S().agents[id]?.state === 'walking'); i++) await sleep(200);
}

// Rick ve Morty portala girip kaybolur, bir süre sonra yeşil ışıkla birlikte çıkar.
export async function runPortalTrip({ sleep = realSleep, awayMs = 30000 } = {}) {
  const L = S().layout;
  const ids = ['arge', 'arge-yardimci'].filter((id) => S().agents[id]);
  if (!L.portal || !ids.length || ids.some((id) => taken.has(id))) return false;
  const label = tr('Portal trip');
  ids.forEach((id) => taken.add(id));
  activeGroups++;
  try {
    for (const id of ids) { S().patch(id, { task: label }); S().goTo(id, L.portal.mouth, { state: 'idle' }); }
    await waitArrive(ids, sleep);
    S().setPortal({ until: Date.now() + awayMs + 8000 });
    S().say(ids[0], 'Morty, hadi gidiyoruz! 🌀', 2500);
    await sleep(1200);
    for (const id of ids) S().patch(id, { hidden: true });
    await sleep(awayMs);
    for (const id of ids) {
      positions[id] = { x: L.portal.mouth[0], z: L.portal.mouth[1], rot: Math.PI / 2 };
      S().patch(id, { hidden: false, task: '' });
    }
    S().say(ids[0], '*geğirir* Hâlâ buradayız Morty 💚', 3000);
    await sleep(1500);
    S().setPortal(null);
    for (const id of ids) S().goToDesk(id, { state: 'idle' });
    return true;
  } finally {
    ids.forEach((id) => { taken.delete(id); if (S().agents[id]?.hidden) S().patch(id, { hidden: false }); });
    if (S().portal) S().setPortal(null);
    activeGroups--;
  }
}

let started = false;
export function startSocial() {
  if (started) return;
  started = true;
  const quiet = (s) => s.mode !== 'live' || s.meeting || s.alarms.length > 0;
  setInterval(() => {
    const s = S();
    if (quiet(s)) return;
    const plan = planSocial({ team: s.team, eligible: eligibleIds(s), now: new Date(), level: s.social, rng: Math.random, active: activeGroups });
    if (plan) runPlan(plan);
  }, 20000).unref?.();
  const PORTAL_CHANCE = { calm: 0.1, normal: 0.2, busy: 0.35 };
  setInterval(() => {
    const s = S();
    if (quiet(s) || activeGroups >= (LEVELS[s.social]?.maxActive ?? 1)) return;
    if (Math.random() < (PORTAL_CHANCE[s.social] ?? 0.1)) runPortalTrip({ awayMs: 20000 + Math.random() * 20000 });
  }, 30000).unref?.();
}
