// Ofis planı — yukarıdan bakınca bir mandala, içinde bir yin-yang.
//
//   7x7'lik bir çekirdek; köşeleri basamak basamak kesilmiş, dört yanında birer uç (mandalanın dört kapısı).
//   Uçlar: kuzeyde Makam Odası [-1,3], güneyde giriş holü [7,3], batıda kriz odası [3,-1], doğuda Portal [3,7].
//   v3.2: köşeler yuvarlatıldı ([0,1] [0,5] [1,0] [1,6] [5,0] [5,6] [6,1] [6,5]) → yukarıdan daire gibi bir mandala.
//   Merkezde yin-yang bahçesi (3x3 hücre), kuzeyinde kütüphane (arşiv salonu), güneyinde kantin.
//   Batı yarısı Batman'in (gece, düzen), doğu yarısı Joker'in (gündüz, kaos). Batman ile Joker bahçenin
//   iki yanında, kapıları birbirine bakan iki odada oturur. Herkesin kendi odası var.
//   Ana giriş en güneydeki uçta (giriş holü), lobinin hizasında. Kriz odası batı yanında.
//
// Odalar .agent-office.json içinden yerleşir:
//   "rooms": { "manager": [0,3], "lobby": [6,3], "crisis": [3,0] }
//   "team":  [{ "id": "batman", "cell": [3,1], "kind": "batman", "door": "e" }, ...]
// Boş kalan her hücre "Skill aranıyor" odası olur.
import { tr } from './i18n.js';

// Ayardaki hücreler 7x7 çekirdeğe göre yazılır (0..6); uçlar -1 ve 7. İçeride hepsi +1 kaydırılır (9x9).
export const ROWS = 9, COLS = 9;
export const OFF = 1;
const IW = 10, ID = 10, CORR = 3;
const PX = IW + 2 + CORR; // 15
const PZ = ID + 2 + CORR; // 15
const GW = 1 + CORR + COLS * PX + 1; // 140
export const H = 1 + CORR + ROWS * PZ + 1; // 140
export const COL = PX;

// Mandala silüeti: her satırda dolu sütun aralığı
export const MASK = [[4, 4], [2, 6], [1, 7], [1, 7], [0, 8], [1, 7], [1, 7], [2, 6], [4, 4]];
export const inMask = (r, c) => r >= 0 && r < ROWS && c >= MASK[r][0] && c <= MASK[r][1];
// Birleşik alanlar (birden çok hücre)
const ZONES = {
  garden: { r0: 3, r1: 5, c0: 3, c1: 5 },
  library: { r0: 2, r1: 2, c0: 3, c1: 5 },
  canteen: { r0: 6, r1: 6, c0: 3, c1: 5 },
  foyer: { r0: 8, r1: 8, c0: 4, c1: 4 },
};
// ayardaki hücre (çekirdeğe göre) → iç ızgara
const I = (cell) => (Array.isArray(cell) ? [cell[0] + OFF, cell[1] + OFF] : cell);
const zoneAt = (r, c) => Object.entries(ZONES).find(([, z]) => r >= z.r0 && r <= z.r1 && c >= z.c0 && c <= z.c1)?.[0];

// Rol adından oda türü (ayarda "kind" yoksa)
export function kindOf(id = '') {
  const n = id.toLowerCase();
  if (/^bos|^empty|^skill/.test(n)) return 'skill';
  if (/arsiv|archive|librar/.test(n)) return 'archive';
  if (/batman/.test(n)) return 'batman';
  if (/ataturk|atatürk|cumhur|makam/.test(n)) return 'makam';
  if (/freud|psikanal|divan/.test(n)) return 'divan';
  if (/denetim|lucius|audit/.test(n)) return 'audit';
  if (/huzur|robot|sunucu|server/.test(n)) return 'server';
  if (/yenileyici|buddha|aydinlanma|aydınlanma/.test(n)) return 'light';
  if (/arge-yard|morty|portal/.test(n)) return 'portal';
  if (/^arge|rick|garaj|garage/.test(n)) return 'garage';
  if (/moral|lasso|^ted/.test(n)) return 'morale';
  if (/parti|randy|party/.test(n)) return 'party';
  if (/balkon|balcony/.test(n)) return 'balcony';
  if (/joker/.test(n)) return 'joker';
  if (/avukat|hukuk|legal|law/.test(n)) return 'law';
  if (/muhasebe|account|finans/.test(n)) return 'accounting';
  if (/proje|project|pm\b/.test(n)) return 'project';
  if (/^ik$|insan|hr\b|recruit/.test(n)) return 'hr';
  if (/sosyal|social|content/.test(n)) return 'social';
  if (/sanat|artist|design/.test(n)) return 'art';
  if (/holmes|sherlock|sorusturma|inspector|detective/.test(n)) return 'detective';
  if (/^house|teshis|teşhis|diagnos/.test(n)) return 'diagnostic';
  if (/strange|senaryo|zaman-tasi|timestone/.test(n)) return 'timestone';
  if (/beane|moneyball|karar-analist|decision/.test(n)) return 'moneyball';
  if (/junior/.test(n)) return 'research';
  if (/^it$|devops|infra|sistem/.test(n)) return 'it';
  if (/kapi|guard/.test(n)) return 'guard';
  if (/guvenlik|security|soc/.test(n)) return 'soc';
  if (/kripto|crypto|trade/.test(n)) return 'trading';
  if (/terap|therap/.test(n)) return 'therapy';
  if (/gamer|oyun|game/.test(n)) return 'gamer';
  if (/bahc|garden/.test(n)) return 'greenhouse';
  if (/egitmen|trainer|teach|egitim/.test(n)) return 'classroom';
  if (/sekreter|secret(ary)?|resepsiyon/.test(n)) return 'reception';
  return 'generic';
}

export const KIND_COLOR = {
  law: '#8b5a2b', accounting: '#3b82c4', project: '#14b8a6', hr: '#f59e0b', social: '#ec4899', art: '#a855f7',
  it: '#1f2329', soc: '#d9534f', trading: '#22c55e', therapy: '#e8a598', gamer: '#7c4dff', greenhouse: '#4d9e4a',
  classroom: '#0ea5e9', reception: '#c084fc', guard: '#b91c1c', archive: '#9a6b2f', skill: '#94a3b8', generic: '#14b8a6',
  batman: '#3a3f4b', joker: '#8e44ad', research: '#475569', detective: '#7c4a21', diagnostic: '#0e7490', timestone: '#34d399', moneyball: '#b45309', crisis: '#dc2626', makam: '#b91c1c', divan: '#8a5a44',
  audit: '#0f766e', server: '#16a34a', light: '#f5c542', garage: '#9ca3af', portal: '#7c3aed', morale: '#2563eb', party: '#db2777', balcony: '#a3e635',
  backend: '#3b82c4', frontend: '#b05cc2', devops: '#2f9e64', data: '#7c4dff', design: '#ec4899', docs: '#a0784a', security: '#d9534f',
};
const FLOOR = {
  manager: 'carpet:#b9a48a', canteen: 'terrazzo', crisis: 'dark', lobby: 'marble', courtyard: 'grass',
  law: 'parquet', accounting: 'carpet:#9aa8b6', project: 'carpet:#9fc9c2', hr: 'carpet:#e6c89a', social: 'carpet:#f5c6d8',
  art: 'checker', it: 'dark', soc: 'dark-blue', trading: 'dark-green', therapy: 'carpet:#e9c9b8', gamer: 'neon',
  greenhouse: 'soil', classroom: 'carpet:#b9d3e6', skill: 'carpet:#d6d3cc', generic: 'carpet:#93b8b0',
  batman: 'dark', joker: 'confetti', research: 'carpet:#aeb8c6', detective: 'parquet', diagnostic: 'carpet:#c9d6dc', moneyball: 'carpet:#a9bf94', guard: 'dark-blue', makam: 'parquet', divan: 'parquet', foyer: 'marble',
  audit: 'dark-blue', server: 'server', light: 'tatami', garage: 'concrete', portal: 'concrete', morale: 'carpet:#cfe3c6', party: 'disco', balcony: 'deck',
};
export const KIND_LABEL = { archive: tr('Archive'), skill: tr('Skill wanted') };

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SPECIAL = { it: 'IT', ik: 'İK', ai: 'AI', ui: 'UI' };
export const prettyName = (id) => id.split(/[-_ ]/).map((w) => SPECIAL[w.toLowerCase()] ?? cap(w)).join(' ');
const kindOfRole = (r) => r.kind || kindOf(r.id);

// hücre → iç koordinatlar
const cellX0 = (c) => 5 + c * PX;
const cellZ0 = (r) => 5 + r * PZ;
const CX = (GW - 1) / 2, CZ = (H - 1) / 2; // 69.5, 69.5

// Yin-yang: batı karanlık (Batman), doğu aydınlık (Joker). Kuzeydeki baş karanlık, güneydeki aydınlık;
// her yarının içinde öbür rengin bir noktası var. radius: yin-yangın yarıçapı (hücre).
export function yinYang(x, z, radius = 70, cx = CX, cz = CZ) {
  const dx = x - cx, dz = z - cz, h = radius / 2;
  const dTop = Math.hypot(dx, dz + h), dBot = Math.hypot(dx, dz - h);
  if (dTop < radius / 8) return 'light';
  if (dBot < radius / 8) return 'dark';
  if (dTop < h) return 'dark';
  if (dBot < h) return 'light';
  return dx < 0 ? 'dark' : 'light';
}

const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

export const DEFAULT_ROOMS = { manager: [0, 3], lobby: [6, 3], crisis: [3, -1], balcony: [6, 1] };
const FIXED_NAMES = () => ({ manager: tr('Manager'), lobby: tr('Lobby'), crisis: tr('Crisis room'), balcony: tr('Balcony') });

export function buildLayout(team, office = {}) {
  const all = team.filter((r) => r.id !== 'manager');
  const fixed = { ...DEFAULT_ROOMS, ...(office.rooms || {}) };
  const lobbyCell = I(fixed.lobby ?? [6, 3]);
  const archiveRole = all.find((r) => kindOfRole(r) === 'archive');
  const receptionRole = all.find((r) => r.desk === 'reception' || kindOfRole(r) === 'reception');
  // Başka bir odada masası olan roller (ör. Doctor Strange, yönetici odasında): kendi hücreleri yok.
  const managerDeskRole = all.find((r) => r.desk === 'manager');
  const roomRoles = all.filter((r) => kindOfRole(r) !== 'archive' && r !== receptionRole && r !== managerDeskRole && kindOfRole(r) !== 'skill');

  // ---------- hücrelere yerleştirme ----------
  const grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));
  const okCell = (cell) => Array.isArray(cell) && inMask(cell[0], cell[1]) && !zoneAt(cell[0], cell[1]);
  for (const [kind, cellL] of Object.entries(fixed)) {
    const cell = I(cellL);
    if (okCell(cell) && !grid[cell[0]][cell[1]]) grid[cell[0]][cell[1]] = { kind, id: kind, name: FIXED_NAMES()[kind] ?? kind };
  }
  const later = [];
  for (const r of roomRoles) {
    const room = { kind: kindOfRole(r), id: r.id, name: r.roomName || r.name || prettyName(r.id), role: true, door: r.door };
    const cell = I(r.cell);
    if (okCell(cell) && !grid[cell[0]][cell[1]]) grid[cell[0]][cell[1]] = room;
    else later.push(room);
  }
  const free = [];
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (okCell([rr, cc]) && !grid[rr][cc]) free.push([rr, cc]);
  for (const room of later) { const c = free.shift(); if (c) grid[c[0]][c[1]] = room; }
  let skillN = 0;
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) {
    if (okCell([rr, cc]) && !grid[rr][cc]) grid[rr][cc] = { kind: 'skill', id: `skill-${++skillN}`, name: tr('Skill wanted') };
  }

  // ---------- bina içi, dış duvar ----------
  const W = GW;
  const inside = Array.from({ length: H }, () => new Array(W).fill(false));
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) {
    if (!inMask(rr, cc)) continue;
    for (let z = 1 + rr * PZ; z <= 18 + rr * PZ; z++) for (let x = 1 + cc * PX; x <= 18 + cc * PX; x++) inside[z][x] = true;
  }
  const blocked = Array.from({ length: H }, (_, z) => inside[z].map((v) => !v));
  const wallSet = new Set(), outerSet = new Set(), stoneSet = new Set(), railSet = new Set();
  const walls = [];
  const inB = (x, z) => x >= 0 && z >= 0 && x < W && z < H;
  const block = (x, z) => { if (inB(x, z)) blocked[z][x] = true; };
  const wall = (x, z, { outer = false, stone = false } = {}) => {
    if (!inB(x, z)) return;
    block(x, z);
    const k = z * W + x;
    if (!wallSet.has(k)) { wallSet.add(k); walls.push([x, z]); }
    if (outer) outerSet.add(k);
    if (stone) stoneSet.add(k);
  };
  const toWorld = ([x, z]) => [x - W / 2 + 0.5, z - H / 2 + 0.5];

  const lx0 = cellX0(lobbyCell[1]);
  const entranceX = [lx0 + 4, lx0 + 5];
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (inside[z][x]) continue;
    let near = false;
    for (let dz = -1; dz <= 1 && !near; dz++) for (let dx = -1; dx <= 1; dx++) if (inB(x + dx, z + dz) && inside[z + dz][x + dx]) { near = true; break; }
    if (!near) continue;
    if (z === H - 1 && entranceX.includes(x)) continue;
    wall(x, z, { outer: true });
  }

  const rooms = [];
  const desks = {};
  const decor = [];
  const plants = [];
  const windows = [];
  const lounge = {};
  const meeting = {};
  const crisis = {};
  const garden = {};
  const catBeds = [];
  const dogBeds = [];
  const add = (type, cells, extra = {}) => { decor.push({ type, cells, ...extra }); for (const c of cells) block(...c); };
  const plant = (x, z) => { plants.push([x, z]); block(x, z); };
  // masa yönü: rot=0 → kişi masanın güneyinde, kuzeye bakar; rot=π → kişi kuzeyde, güneye bakar
  const seatOf = ([x, z], rot = 0) => [Math.round(x + Math.sin(rot)), Math.round(z + Math.cos(rot))];
  const deskAt = (id, desk, seat, extra = {}) => {
    const rot = extra.rot ?? 0;
    desks[id] = { ...extra, desk, seat: seat ?? seatOf(desk, rot), rot, face: rot + Math.PI };
    block(...desk);
  };
  const roomWalls = (xl, xr, zt, zb, doors, opts = {}) => {
    const gap = (x, z) => doors.some(([dx, dz]) => dx === x && dz === z);
    for (let x = xl; x <= xr; x++) { if (!gap(x, zt)) wall(x, zt, opts); if (!gap(x, zb)) wall(x, zb, opts); }
    for (let z = zt + 1; z < zb; z++) { if (!gap(xl, z)) wall(xl, z, opts); if (!gap(xr, z)) wall(xr, z, opts); }
  };
  let portal = null; // Rick'in garajındaki yeşil portal: { roomId, ring, mouth }
  const ctxBase = { add, plant, deskAt, desks, lounge, meeting, crisis, decor, catBeds, dogBeds, setPortal: (p) => { portal = p; } };

  // ---------- tek hücreli odalar ----------
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) {
    const g = grid[rr][cc];
    if (!g) continue;
    const x0 = cellX0(cc), z0 = cellZ0(rr);
    const xl = x0 - 1, xr = x0 + IW, zt = z0 - 1, zb = z0 + ID;
    const side = g.door || 's';
    const door = side === 'n' ? [[x0 + 4, zt], [x0 + 5, zt]] : side === 'e' ? [[xr, z0 + 4], [xr, z0 + 5]] : side === 'w' ? [[xl, z0 + 4], [xl, z0 + 5]] : [[x0 + 4, zb], [x0 + 5, zb]];
    const half = cc < 4 ? 'batman' : cc > 4 ? 'joker' : 'axis';
    const openRoom = g.kind === 'balcony';
    const yy = yinYang(x0 + IW / 2, z0 + ID / 2);
    let floor = FLOOR[g.kind] ?? FLOOR.generic;
    if (yy === 'dark' && floor.startsWith('carpet:')) floor = `carpet:${mix(floor.slice(7), '#1f2329', 0.55)}`;
    if (yy === 'light' && (floor === 'dark-blue' || floor === 'dark') && g.kind === 'guard') floor = 'carpet:#cbd5e1';
    const room = { id: g.id, kind: g.kind, name: g.name, role: !!g.role, cell: [rr - OFF, cc - OFF], x: [x0, x0 + IW - 1], z: [z0, z0 + ID - 1], floor, door, side, half, yy, open: openRoom || undefined };
    rooms.push(room);
    if (openRoom) {
      // balkon: iç duvar yok; dış duvar bu hücrenin önünde alçak bir korkuluğa döner
      for (let z = rr * PZ; z <= 19 + rr * PZ; z++) for (let x = cc * PX; x <= 19 + cc * PX; x++) if (inB(x, z) && outerSet.has(z * W + x)) railSet.add(z * W + x);
    } else roomWalls(xl, xr, zt, zb, door);
    furnish(g, { ...ctxBase, x0, z0, zt, zb, xl, xr, side, hasDeskGuest: !!managerDeskRole });
  }

  // sekreter: lobideki resepsiyon masası
  if (receptionRole && desks.__reception) { desks[receptionRole.id] = desks.__reception; delete desks.__reception; }
  else delete desks.__reception;
  // yönetici odasındaki ikinci masa
  if (managerDeskRole && desks.__manager2) { desks[managerDeskRole.id] = desks.__manager2; delete desks.__manager2; }
  else delete desks.__manager2;

  // ---------- kütüphane (arşiv salonu) — bahçenin kuzeyinde ----------
  let hall = null;
  {
    const z = ZONES.library;
    const x0 = cellX0(z.c0), x1 = cellX0(z.c1) + IW - 1, z0 = cellZ0(z.r0), z1 = cellZ0(z.r1) + ID - 1;
    const dx = Math.round((x0 + x1) / 2); // 55
    const door = [[dx - 1, z1 + 1], [dx, z1 + 1]];
    roomWalls(x0 - 1, x1 + 1, z0 - 1, z1 + 1, door, { outer: true, stone: true });
    hall = { x0, x1, z0, z1, door, carpet: { x: dx - 0.5, z0: z0 + 3.5, z1: z1 + 0.5 } };
    if (archiveRole) {
      rooms.push({ id: archiveRole.id, kind: 'archive', name: archiveRole.roomName || tr('Archive'), role: true, x: [x0, x1], z: [z0, z1], hall: true, floor: 'stone', half: 'axis', door });
      deskAt(archiveRole.id, [dx - 1, z0 + 3], null, { rot: Math.PI, room: archiveRole.id, archive: true, style: 'wood' });
    }
    for (let x = x0; x + 1 <= x1; x += 2) if (Math.abs(x + 0.5 - (dx - 0.5)) > 2) add('tallShelf', [[x, z0], [x + 1, z0]], { rot: 0 });
    for (let zz = z0 + 2; zz + 1 <= z1 - 1; zz += 2) { add('tallShelf', [[x0, zz], [x0, zz + 1]], { rot: Math.PI / 2 }); add('tallShelf', [[x1, zz], [x1, zz + 1]], { rot: -Math.PI / 2 }); }
    for (const [a, b] of [[x0 + 4, x0 + 14], [x1 - 14, x1 - 4]]) {
      const cells = [];
      for (let x = a; x <= b; x++) { cells.push([x, z0 + 5]); cells.push([x, z0 + 6]); }
      add('readingTable', cells);
    }
    add('lectern', [[dx - 4, z0 + 7]]);
    add('globe', [[dx + 3, z0 + 7]]);
    for (const c of [[x0 + 2, z1 - 1], [x1 - 2, z1 - 1], [dx - 4, z0 + 2], [dx + 3, z0 + 2]]) add('candleStand', [c]);
    decor.push({ type: 'chandelier', at: [x0 + 9.5, z0 + 5.5] }, { type: 'chandelier', at: [x1 - 9.5, z0 + 5.5] }, { type: 'chandelier', at: [dx - 0.5, z0 + 6] });
    decor.push({ type: 'archGate', at: [dx - 0.5, z1 + 1], rot: -Math.PI / 2 });
    decor.push({ type: 'castleTop', x0: x0 - 1, x1: x1 + 1, z0: z0 - 1, z1: z1 + 1 });
  }

  // ---------- kantin — bahçenin güneyinde, yeni nesil ----------
  {
    const z = ZONES.canteen;
    const x0 = cellX0(z.c0), x1 = cellX0(z.c1) + IW - 1, z0 = cellZ0(z.r0), z1 = cellZ0(z.r1) + ID - 1;
    const dx = Math.round((x0 + x1) / 2);
    const door = [[dx - 1, z0 - 1], [dx, z0 - 1], [dx - 1, z1 + 1], [dx, z1 + 1]];
    roomWalls(x0 - 1, x1 + 1, z0 - 1, z1 + 1, door);
    rooms.push({ id: 'canteen', kind: 'canteen', name: tr('Canteen'), x: [x0, x1], z: [z0, z1], floor: FLOOR.canteen, half: 'axis', door });
    const P = (a, b) => [x0 + a, z0 + b];
    add('coffeeBar', [P(0, 0), P(1, 0), P(2, 0), P(3, 0), P(4, 0)]);
    add('smoothieBar', [P(35, 0), P(36, 0), P(37, 0), P(38, 0), P(39, 0)]);
    const island = [];
    for (let a = 4; a <= 11; a++) for (const b of [4, 5]) island.push(P(a, b));
    add('islandCounter', island);
    add('pingPong', [P(13, 7), P(14, 7), P(15, 7), P(16, 7), P(13, 8), P(14, 8), P(15, 8), P(16, 8)]);
    decor.push({ type: 'neonSign', at: [x0 + 11.5, z0 - 1], text: 'HUZUR', color: '#5eead4', cells: [] });
    decor.push({ type: 'menuBoard', at: [x0 + 2, z0 - 1], cells: [] });
    decor.push({ type: 'pendantLights', at: [x0 + 7.5, z0 + 4.5], n: 4, len: 7, cells: [] });
    decor.push({ type: 'pendantLights', at: [x0 + 28.5, z0 + 4.5], n: 5, len: 9, cells: [] });
    for (const b of [P(36, 7), P(38, 6), P(38, 8)]) add('beanBag', [b]);
    add('catBowls', [P(39, 9)]);
    plant(...P(0, 9)); plant(...P(39, 3)); plant(...P(17, 0)); plant(...P(22, 0));
    Object.assign(meeting, {
      table: { x: [x0 + 24, x0 + 33], z: [z0 + 4, z0 + 5] },
      seats: [...Array.from({ length: 10 }, (_, i) => P(24 + i, 3)), ...Array.from({ length: 10 }, (_, i) => P(24 + i, 6))],
      screen: { x: x0 + 28.5, z: z0 - 1, near: [x0 + 28.5, z0 + 1] },
    });
    const tcells = [];
    for (let a = 24; a <= 33; a++) for (const b of [4, 5]) tcells.push(P(a, b));
    add('__block', tcells);
    const stools = [...Array.from({ length: 8 }, (_, i) => P(4 + i, 3)), ...Array.from({ length: 8 }, (_, i) => P(4 + i, 6))];
    Object.assign(lounge, { coffee: P(1, 0), coffeeSpot: P(2, 1), couchSeats: stools, stools, canteen: true });
  }

  // ---------- yin-yang bahçesi — merkez ----------
  {
    const z = ZONES.garden;
    const x0 = cellX0(z.c0), x1 = cellX0(z.c1) + IW - 1, z0 = cellZ0(z.r0), z1 = cellZ0(z.r1) + ID - 1;
    rooms.push({ id: 'garden', kind: 'courtyard', name: tr('Yin-yang garden'), x: [x0, x1], z: [z0, z1], floor: FLOOR.courtyard, half: 'axis', open: true });
    const R = 11;
    decor.push({ type: 'yinYang', at: [CX, CZ], r: R, cells: [] });
    const hedge = [], petals = [];
    for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) {
      const d = Math.hypot(xx - CX, zz - CZ);
      if (d >= 15.4 && d <= 16.4 && Math.abs(xx - CX) > 2.6 && Math.abs(zz - CZ) > 2.6) hedge.push([xx, zz]);
    }
    add('__block', hedge);
    decor.push({ type: 'hedgeRing', at: [CX, CZ], r: 15.9, gap: 2.6, cells: [] });
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * Math.PI / 4, px = Math.round(CX + Math.cos(a) * 13.3 - 0.5), pz = Math.round(CZ + Math.sin(a) * 13.3 - 0.5);
      add('flowerBed', [[px, pz], [px + 1, pz], [px, pz + 1], [px + 1, pz + 1]]);
      petals.push([px + 0.5, pz + 0.5]);
    }
    for (const [tx, tz] of [[x0 + 3, z0 + 3], [x1 - 3, z0 + 3], [x0 + 3, z1 - 3], [x1 - 3, z1 - 3]]) { decor.push({ type: 'tree', at: [tx, tz], big: true, cells: [] }); block(tx, tz); }
    // kırmızı alarmda herkesin yin-yangın çevresinde halka olacağı yerler
    const gather = [];
    for (const [n, rad] of [[28, 9], [22, 7]]) for (let k = 0; k < n; k++) {
      const a = ((k + (rad < 9 ? 0.5 : 0)) / n) * Math.PI * 2;
      const p = [Math.round(CX + Math.cos(a) * rad), Math.round(CZ + Math.sin(a) * rad)];
      if (!gather.some((q) => q[0] === p[0] && q[1] === p[1])) gather.push(p);
    }
    Object.assign(garden, { center: [CX, CZ], r: R, gather, petals, x: [x0, x1], z: [z0, z1] });
  }

  // ---------- giriş holü — en güneydeki uç, duvarsız ----------
  {
    const z = ZONES.foyer;
    const x0 = cellX0(z.c0), x1 = x0 + IW - 1, z0 = cellZ0(z.r0), z1 = z0 + ID - 1;
    rooms.push({ id: 'foyer', kind: 'foyer', name: tr('Entrance hall'), x: [x0, x1], z: [z0, z1], floor: FLOOR.foyer, half: 'axis', open: true });
    for (const c of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) plant(...c);
    add('bench', [[x0, z0 + 4], [x0, z0 + 5]], { rot: Math.PI / 2 });
    add('bench', [[x1, z0 + 4], [x1, z0 + 5]], { rot: -Math.PI / 2 });
  }

  // ---------- giriş, mandalanın kapıları ----------
  const ex = entranceX[0];
  const entrance = { x: ex + 0.5, z: H - 1 };
  add('turnstile', [], { at: [ex + 0.5, H - 2.6], rot: Math.PI / 2 });
  decor.push({ type: 'entrance', at: [ex + 0.5, H - 1], rot: Math.PI / 2 });
  decor.push({ type: 'mandalaGate', at: [CX, 0], out: [0, -1], cells: [] }, { type: 'mandalaGate', at: [CX, H - 1], out: [0, 1], open: true, cells: [] });
  decor.push({ type: 'mandalaGate', at: [0, CZ], out: [-1, 0], cells: [] }, { type: 'mandalaGate', at: [W - 1, CZ], out: [1, 0], cells: [] });

  // koridor (tüm sokaklar)
  const corridor = { id: 'corridor', kind: 'corridor', name: '', x: [1, W - 2], z: [1, H - 2] };
  rooms.push(corridor);
  add('waterCooler', [[cellX0(3) - 3, cellZ0(7) + 2]]);
  add('vending', [[cellX0(5) + IW + 2, cellZ0(7) + 2]]);
  decor.push({ type: 'clock', at: [lx0 + 1.5, cellZ0(lobbyCell[0]) - 1] });

  // kantindeki boş yerler: takılma noktaları; kedi yatakları Joker'in odasında
  {
    const c = rooms.find((r) => r.id === 'canteen');
    const spots = [];
    for (let zz = c.z[0] + 1; zz <= c.z[1] - 1; zz += 2) for (let xx = c.x[0] + 1; xx <= c.x[1] - 1; xx += 3) {
      if (!blocked[zz][xx] && !meeting.seats.some((s) => s[0] === xx && s[1] === zz)) spots.push([xx, zz]);
    }
    // balkon da bir takılma yeri (kural 9: kantinde ya da balkonda muhabbet)
    const b = rooms.find((r) => r.kind === 'balcony');
    if (b) for (let zz = b.z[0] + 1; zz <= b.z[1]; zz += 2) for (let xx = b.x[0] + 1; xx <= b.x[1] - 1; xx += 2) if (!blocked[zz][xx]) spots.push([xx, zz]);
    lounge.spots = spots;
    lounge.catBeds = catBeds.length ? catBeds : spots.slice(0, 3);
    lounge.dogBeds = dogBeds.length ? dogBeds : spots.slice(3, 5);
    lounge.beanBags = [];
  }

  // duvar parçaları (görsel) — dış duvar batıda koyu, doğuda açık
  const isWall = (x, z) => inB(x, z) && wallSet.has(z * W + x);
  const kindAt = (x, z) => (railSet.has(z * W + x) ? 'rail' : outerSet.has(z * W + x) ? (stoneSet.has(z * W + x) ? 'stone' : 'outer') : 'glass');
  const wallSegments = [];
  const push = (seg) => wallSegments.push({ ...seg, dark: yinYang(seg.dir === 'h' ? (seg.a + seg.b) / 2 : seg.at, seg.dir === 'h' ? seg.at : (seg.a + seg.b) / 2) === 'dark' });
  for (let z = 0; z < H; z++) {
    let s = null, k = null;
    for (let x = 0; x <= W; x++) {
      const w = x < W && isWall(x, z);
      const kk = w ? kindAt(x, z) : null;
      if (w && s !== null && kk === k && x !== CX + 0.5) continue;
      if (s !== null && x - s >= 2) push({ dir: 'h', a: s, b: x - 1, at: z, outer: k !== 'glass', stone: k === 'stone', rail: k === 'rail' || undefined });
      s = w ? x : null; k = kk;
    }
  }
  for (let x = 0; x < W; x++) {
    let s = null, k = null;
    for (let z = 0; z <= H; z++) {
      const w = z < H && isWall(x, z);
      const kk = w ? kindAt(x, z) : null;
      if (w && s !== null && kk === k && z !== CZ + 0.5) continue;
      if (s !== null && z - s >= 2) push({ dir: 'v', a: s, b: z - 1, at: x, outer: k !== 'glass', stone: k === 'stone', rail: k === 'rail' || undefined });
      s = w ? z : null; k = kk;
    }
  }

  const isFree = (x, z) => inB(x, z) && !blocked[z][x];
  const roomOf = (id) => rooms.find((r) => r.id === id);
  const roomAt = ([x, z]) => rooms.find((r) => r.kind !== 'corridor' && x >= r.x[0] && x <= r.x[1] && z >= r.z[0] && z <= r.z[1]) ?? corridor;
  const spawn = [[entranceX[0], H - 3], [entranceX[1], H - 3]];

  return {
    W, H, gridW: GW, cols: COLS, rows: ROWS, toWorld, isFree, walls, wallSegments, rooms, desks, decor, plants, windows, lounge, meeting, crisis, garden, hall, portal,
    inside, center: [CX, CZ], roomOf, roomAt, entrance, spawn, bossStart: [entranceX[0] + 0.5, H - 3], bossRot: Math.PI, grid,
    key: `${rooms.map((r) => r.id).join('|')}#${Object.keys(desks).join('|')}`,
  };
}

// ---------- Her odanın kendine has eşyası ----------
// Hücre içi göreli koordinatlar: dx 0..9 (batı→doğu), dz 0..9 (arka duvar→ön). Kapı çoğunlukla güneyde, dx 4–5.
function furnish(g, ctx) {
  const { x0, z0, zt, add, plant, deskAt, crisis, decor, catBeds, dogBeds, setPortal } = ctx;
  const P = (dx, dz) => [x0 + dx, z0 + dz];
  const wallItem = (type, dx, extra = {}) => decor.push({ type, cells: [], at: [x0 + dx, zt], room: g.id, ...extra });
  const work = (dx, dz, extra = {}) => deskAt(g.id, P(dx, dz), null, { room: g.id, ...extra });

  switch (g.kind) {
    case 'manager':
      deskAt('manager', P(4, 3), null, { room: g.id, style: 'executive' });
      if (ctx.hasDeskGuest) {
        // Zaman Taşı köşesi: koyu masa, yeşil halı, duvarda saat
        deskAt('__manager2', P(6, 6), null, { rot: Math.PI, room: g.id, style: 'dark' });
        decor.push({ type: 'rug', at: [x0 + 6.5, z0 + 5.5], w: 3.4, d: 2.6, colors: ['#064e3b', '#34d399', '#1e293b'], cells: [] });
        wallItem('motivationPoster', 7.5, { text: 'A mı, B mi?', sub: 'simüle et · kıyasla · uygulama', bg: '#052e2b', fg: '#6ee7b7' });
      }
      add('bookshelf', [P(6, 0), P(7, 0)]);
      add('armchairs', [P(0, 6), P(0, 7)]);
      add('globe', [P(8, 6)]);
      add('floorLamp', [P(9, 7)]);
      plant(...P(0, 0)); plant(...P(9, 0));
      // Max ile Duke'un yatakları: yöneticinin hemen yanında
      dogBeds.push(P(7, 9), P(8, 9));
      for (const d of [P(7, 9), P(8, 9)]) decor.push({ type: 'dogBed', at: d, cells: [] });
      add('dogBowl', [P(9, 9)]);
      // v3.3: kendi tarzı — koyu büfe, boks torbası, koyu halı
      add('sideboard', [P(2, 0), P(3, 0)]);
      add('punchingBag', [P(9, 2)]);
      decor.push({ type: 'rug', at: [x0 + 4.5, z0 + 4.5], w: 4, d: 3, colors: ['#1f2329', '#3b3f46', '#8b1d1d'], cells: [] });
      break;
    case 'makam':
      // Makam Odası: sade ve ağırbaşlı. Kapıya bakan masa, arkasında bayrak, iki yanda kitaplık.
      deskAt(g.id, P(4, 4), null, { rot: Math.PI, room: g.id, style: 'executive' });
      add('flagStand', [P(6, 1)]);
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('bookshelf', [P(8, 0), P(9, 0)]);
      wallItem('officeMap', 3);
      add('armchairs', [P(0, 6), P(0, 7)]);
      add('globe', [P(9, 6)]);
      decor.push({ type: 'rug', at: [x0 + 4.5, z0 + 6], w: 5, d: 3, colors: ['#7f1d1d', '#e7d8b8', '#b45309'], cells: [] });
      add('tallClock', [P(9, 1)], { rot: -Math.PI / 2 });
      plant(...P(0, 9)); plant(...P(9, 9));
      break;
    case 'divan':
      // Divan Odası: klasik analiz düzeni — divan, başucunun arkasında koltuk, kitaplıklar, antika rafı.
      deskAt(g.id, P(3, 4), null, { rot: -Math.PI / 2, room: g.id, style: 'armchair' });
      add('divan', [P(4, 5), P(5, 5), P(6, 5)]);
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('bookshelf', [P(8, 0), P(9, 0)]);
      add('lowShelf', [P(4, 0), P(5, 0)]);
      add('pendulumClock', [P(2, 0)]);
      decor.push({ type: 'figurines', at: [x0 + 4.5, z0], cells: [] });
      add('floorLamp', [P(9, 7)]);
      decor.push({ type: 'rug', at: [x0 + 5, z0 + 5.5], w: 6, d: 4, colors: ['#6b2d2d', '#d6b98c', '#1e3a5f'], cells: [] });
      plant(...P(0, 9)); plant(...P(9, 9));
      break;
    case 'lobby':
      deskAt('__reception', P(4, 4), null, { rot: Math.PI, room: g.id, style: 'reception' });
      add('receptionCounter', [P(3, 4), P(5, 4)]);
      add('mailShelf', [P(7, 0), P(8, 0)]);
      add('sofa', [P(0, 6), P(0, 7)], { rot: Math.PI / 2, color: '#6b7a8f' });
      wallItem('sign', 2.5);
      plant(...P(0, 0)); plant(...P(9, 0)); plant(...P(9, 7));
      add('magazineRack', [P(0, 8)], { rot: Math.PI / 2 });
      decor.push({ type: 'flowerVase', at: [x0 + 2.6, z0 + 4.42], lift: 1.11, cells: [] });
      break;
    case 'crisis': {
      const cells = [];
      for (let a = 4; a <= 6; a++) for (let b = 3; b <= 5; b++) cells.push(P(a, b));
      add('crisisTable', cells);
      Object.assign(crisis, {
        center: P(5, 4),
        seats: [P(3, 3), P(3, 4), P(3, 5), P(7, 3), P(7, 4), P(7, 5), P(4, 2), P(5, 2), P(6, 2), P(4, 6), P(5, 6), P(6, 6)],
        room: g.id,
      });
      wallItem('cctvWall', 2.5);
      wallItem('officeMap', 7.5);
      decor.push({ type: 'siren', at: [x0 + 5, z0 + 4], cells: [] });
      add('standBoard', [P(9, 6)], { chart: true });
      plant(...P(0, 9)); plant(...P(9, 9));
      break;
    }
    case 'batman':
      // gece yarısı: koyu oda, ekran duvarı, iki taş muhafız. Kapı doğuda, bahçeye bakar.
      work(4, 4, { style: 'dark' });
      add('monitorWall', [P(3, 0), P(4, 0)]);
      wallItem('cctvWall', 7.5);
      wallItem('skyline', 1.5);
      add('gargoyle', [P(0, 9)]); add('gargoyle', [P(9, 0)]);
      add('armchairs', [P(1, 7)], { color: '#1b1d22' });
      add('radar', [P(7, 8)]);
      add('trainingDummy', [P(1, 1)]);
      add('gadgetBench', [P(0, 3), P(0, 4)], { rot: Math.PI / 2 });
      break;
    case 'joker':
      // kaos ve kahkaha: konfeti zemin, balonlar, eğri çerçeveler, kedi köşesi. Kapı batıda, bahçeye bakar.
      work(5, 3, { style: 'wood' });
      add('catTree', [P(9, 1)]);
      catBeds.push(P(7, 9), P(8, 9), P(9, 9));
      for (const b of [P(7, 9), P(8, 9), P(9, 9)]) decor.push({ type: 'catBed', at: b, cells: [] });
      add('balloons', [P(1, 1)]);
      wallItem('tiltedFrames', 5);
      decor.push({ type: 'spiralRug', at: [x0 + 5, z0 + 6.5], cells: [] });
      add('beanBag', [P(1, 8)]);
      add('jackBox', [P(8, 5)]);
      add('cardHouse', [P(3, 1)]);
      add('wobblyBooks', [P(7, 1)]);
      break;
    case 'courtyard':
      break;
    case 'skill':
      add('skillSign', [P(4, 3), P(5, 3)]);
      add('boxes', [P(1, 0), P(2, 0)]);
      plant(...P(9, 0));
      break;
    case 'law':
      work(3, 3, { style: 'wood' });
      add('bookshelf', [P(0, 0), P(1, 0)], { law: true });
      add('bookshelf', [P(7, 0), P(8, 0)], { law: true });
      add('scales', [P(5, 0)]);
      add('chesterfield', [P(7, 6), P(8, 6)]);
      add('armchairs', [P(0, 6)], { color: '#5b2a1f' });
      wallItem('wainscot', 4.5, { len: 10 });
      add('recordPlayer', [P(3, 0)]);
      wallItem('diplomaWall', 3.4);
      decor.push({ type: 'rug', at: [x0 + 3.5, z0 + 5], w: 4, d: 2.6, colors: ['#5b2a1f', '#d6b98c', '#1e3a5f'], cells: [] });
      plant(...P(9, 9));
      break;
    case 'accounting':
      work(2, 3);
      add('filingCabinets', [P(0, 0), P(1, 0), P(2, 0)]);
      wallItem('vaultDoor', 6.5);
      add('standBoard', [P(9, 3)], { chart: true });
      add('safe', [P(9, 7)]);
      add('ledgerShelf', [P(3, 0), P(4, 0), P(5, 0)]);
      add('piggyBank', [P(9, 9)]);
      add('abacus', [P(9, 5)], { rot: -Math.PI / 2 });
      plant(...P(0, 9));
      break;
    case 'project':
      work(2, 3);
      wallItem('kanban', 5.5);
      add('standBoard', [P(9, 2)], { chart: true });
      add('standupTable', [P(6, 6)]);
      add('binderShelf', [P(1, 0), P(2, 0)]);
      wallItem('wallCalendar', 8.6);
      add('trophyShelf', [P(0, 6), P(0, 7)], { rot: Math.PI / 2 });
      plant(...P(0, 0)); plant(...P(9, 9));
      break;
    case 'hr':
      work(2, 2);
      add('roundTable', [P(6, 4), P(7, 4), P(6, 5), P(7, 5)]);
      wallItem('greenWall', 6.5);
      add('standBoard', [P(9, 1)], { org: true });
      add('sofa', [P(1, 7), P(2, 7)], { color: '#c98a5a' });
      add('filingCabinets', [P(0, 0), P(1, 0)]);
      add('suggestionBox', [P(9, 4)]);
      add('waitingChairs', [P(9, 7), P(9, 8)], { rot: -Math.PI / 2 });
      wallItem('motivationPoster', 3.2);
      break;
    case 'social':
      work(2, 3);
      add('ringLight', [P(6, 2)]);
      add('phoneTripod', [P(6, 4)]);
      wallItem('backdrop', 6.5);
      wallItem('neonHeart', 2);
      add('beanBag', [P(8, 7)]); add('beanBag', [P(9, 6)]);
      add('vanityMirror', [P(0, 0), P(1, 0)]);
      add('clothesRack', [P(0, 6), P(0, 7)], { rot: Math.PI / 2 });
      decor.push({ type: 'likeBubbles', at: [x0 + 4.5, z0 + 1.2], cells: [] });
      break;
    case 'art':
      work(2, 4);
      add('easel', [P(5, 2)]);
      add('giantEye', [P(8, 1)]);
      add('stairsNowhere', [P(1, 1), P(1, 2)]);
      add('loneDoor', [P(8, 7)]);
      add('piano', [P(0, 7), P(1, 7)]);
      decor.push({ type: 'floatingThings', at: [x0 + 6.5, z0 + 4], cells: [] });
      add('paintBuckets', [P(8, 9)]);
      add('abstractSculpture', [P(9, 4)]);
      decor.push({ type: 'splatRug', at: [x0 + 5, z0 + 5.5], cells: [] });
      break;
    case 'it':
      work(5, 4, { style: 'dark' });
      add('serverRack', [P(0, 0), P(1, 0)], { alert: true });
      add('serverRack', [P(2, 0), P(3, 0)], { alert: true });
      add('ups', [P(4, 0)]);
      wallItem('darkPanels', 4.5, { len: 10 });
      wallItem('networkBoard', 7.5);
      decor.push({ type: 'hangingLamp', at: [x0 + 5, z0 + 4.4], cells: [] });
      add('fireExtinguisher', [P(9, 9)]);
      add('cableReel', [P(9, 1)]);
      add('sofa', [P(9, 6), P(9, 7), P(9, 8)], { rot: -Math.PI / 2, color: '#18181b' });
      break;
    case 'research':
      work(3, 3);
      wallItem('whiteboard', 6.5);
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('standBoard', [P(9, 2)], { chart: true });
      add('beanBag', [P(8, 8)]);
      plant(...P(0, 9));
      add('miniFridge', [P(9, 0)]);
      add('globe', [P(0, 5)]);
      wallItem('motivationPoster', 3.0, { text: 'Önce araştır', sub: 'kaynak · tarih · kısa özet', bg: '#e0e7ff', fg: '#3730a3' });
      break;
    case 'detective':
      work(3, 3);
      wallItem('whiteboard', 6.5);
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('standBoard', [P(9, 2)], { chart: true });
      plant(...P(0, 9));
      add('globe', [P(0, 5)]);
      wallItem('motivationPoster', 3.0, { text: 'Kanıt, iddia değil', sub: 'doğrula · karşılaştır · işaretle', bg: '#fef3c7', fg: '#78350f' });
      break;
    case 'diagnostic':
      // Teşhis Odası: ayırıcı tanı tahtası, kanıt grafiği, hastane yeşili halı
      work(4, 4, { style: 'wood' });
      wallItem('whiteboard', 5.0);
      wallItem('motivationPoster', 1.8, { text: 'Herkes yalan söyler', sub: 'neden ne? · kanıta göre sırala', bg: '#e0f2fe', fg: '#0c4a6e' });
      add('standBoard', [P(9, 3)], { chart: true });
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('globe', [P(0, 5)]);
      plant(...P(0, 9)); plant(...P(9, 9));
      decor.push({ type: 'rug', at: [x0 + 4.5, z0 + 6.5], w: 4, d: 2.6, colors: ['#0e7490', '#cffafe', '#164e63'], cells: [] });
      break;
    case 'moneyball':
      // Moneyball Odası: rakam panoları, sezgiye değil veriye bakan düzen
      work(4, 3, { style: 'dark' });
      wallItem('whiteboard', 6.5);
      wallItem('motivationPoster', 2.4, { text: 'Rakam konuşur', sub: 'kıyasla · öner · karar senin', bg: '#fef3c7', fg: '#78350f' });
      add('standBoard', [P(9, 2)], { chart: true });
      add('standBoard', [P(9, 5)], { chart: true });
      add('bookshelf', [P(0, 0), P(1, 0)]);
      plant(...P(0, 9));
      decor.push({ type: 'rug', at: [x0 + 4.5, z0 + 6], w: 4, d: 2.6, colors: ['#3f6212', '#d9f99d', '#1a2e05'], cells: [] });
      break;
    case 'guard':
      work(4, 4, { style: 'dark' });
      add('monitorWall', [P(7, 0), P(8, 0)]);
      wallItem('cctvWall', 3);
      add('filingCabinets', [P(0, 0), P(1, 0)]);
      wallItem('keyCabinet', 5.2);
      add('beetPlanter', [P(0, 8), P(1, 8)]);
      add('lockers', [P(9, 5), P(9, 6), P(9, 7)], { rot: -Math.PI / 2 });
      plant(...P(9, 9));
      break;
    case 'soc':
      work(4, 3, { style: 'dark' });
      add('monitorWall', [P(6, 0), P(7, 0)]);
      wallItem('cctvWall', 2.5);
      add('radar', [P(8, 6)]);
      add('serverRack', [P(0, 6), P(0, 7)], { alert: true, rot: Math.PI / 2 });
      add('telescope', [P(2, 8)]);
      add('planetHolo', [P(8, 2)]);
      break;
    case 'trading':
      work(4, 4, { style: 'trading' });
      wallItem('chartWall', 4.5);
      wallItem('ticker', 4.5, { high: true });
      add('coinHolo', [P(8, 2)]);
      add('bullStatue', [P(1, 8)]);
      add('goldBars', [P(8, 8)]);
      add('miningRig', [P(9, 4), P(9, 5)], { rot: -Math.PI / 2 });
      add('standBoard', [P(0, 3)], { chart: true });
      plant(...P(9, 9));
      break;
    case 'audit':
      // Lucius Fox — Denetim: her işlemin zincirli kaydı. Güvenlik Merkezi'nin hemen batısında.
      work(4, 4, { style: 'dark' });
      add('monitorWall', [P(3, 0), P(4, 0)]);
      wallItem('ledgerWall', 7.5);
      add('filingCabinets', [P(0, 0), P(1, 0)]);
      add('chainHolo', [P(7, 6)]);
      add('displayCase', [P(9, 3), P(9, 4)], { rot: -Math.PI / 2 });
      add('archiveBoxes', [P(5, 0)]);
      plant(...P(0, 9)); plant(...P(9, 9));
      break;
    case 'server':
      // Mr. Robot — Sunucu Odası: perde arkasında, yalnız. Rafların ışıkları, köşede tek bir masa.
      work(2, 6, { style: 'dark' });
      add('serverRack', [P(0, 0), P(1, 0)]);
      add('serverRack', [P(3, 0), P(4, 0)]);
      add('serverRack', [P(6, 0), P(7, 0)]);
      add('ups', [P(9, 0)]);
      add('integrityBoard', [P(9, 5)]);
      add('coatRack', [P(0, 9)]);
      add('aquarium', [P(8, 9), P(9, 9)], { rot: Math.PI });
      decor.push({ type: 'hangingLamp', at: [x0 + 2, z0 + 5.4], cells: [] });
      break;
    case 'light':
      // Buddha — Aydınlanma Odası: sade, aydınlık. Lotus havuzu, fenerler, bir ağaç.
      work(4, 3, { style: 'cushion' });
      add('lotusPond', [P(5, 6), P(6, 6), P(7, 6), P(5, 7), P(6, 7), P(7, 7)]);
      decor.push({ type: 'lanterns', at: [x0 + 4.5, z0 + 4.5], cells: [] });
      decor.push({ type: 'rug', at: [x0 + 4.5, z0 + 3.5], w: 4, d: 3, colors: ['#f3e3c3', '#e0a84a', '#c2410c'], cells: [] });
      add('tree', [P(9, 1)], { small: true });
      add('candleStand', [P(0, 0)]); add('candleStand', [P(9, 8)]);
      add('zenGarden', [P(1, 1), P(2, 1), P(1, 2), P(2, 2)]);
      decor.push({ type: 'meditationCushions', at: [x0 + 7.5, z0 + 2.5], cells: [] });
      plant(...P(0, 9));
      break;
    case 'garage':
      // Rick — Ar-Ge Garajı: tezgâh, alet panosu, kutular. Haftada bir gün dolu, gerisi macerada.
      work(2, 3);
      add('workbench', [P(5, 0), P(6, 0), P(7, 0)]);
      wallItem('pegboard', 2.5);
      add('toolChest', [P(0, 8)]);
      add('boxes', [P(9, 0)]); add('boxes', [P(9, 1)]);
      add('chemTable', [P(0, 5), P(0, 6)], { rot: Math.PI / 2 });
      add('oilDrum', [P(9, 8)]);
      add('standBoard', [P(9, 6)], { chart: true });
      // yeşil portal: doğu duvarında bir halka; ağzı (mouth) bir hücre önünde
      add('greenPortal', [P(8, 3), P(8, 4)]);
      setPortal({ roomId: g.id, ring: [P(8, 3), P(8, 4)], mouth: P(7, 3) });
      break;
    case 'portal':
      // Morty — Portal: mandalanın doğu ucunda, maceraya açılan kapı. Günlük rapor panosu.
      work(2, 3);
      add('portalRing', [P(8, 4), P(8, 5)]);
      wallItem('whiteboard', 4.5, { title: 'Günlük Ar-Ge raporu', lines: ['Fikir / keşif', 'Bize faydası', 'Ofis kararı'] });
      add('beanBag', [P(1, 8)]);
      plant(...P(0, 0)); plant(...P(9, 9));
      add('alienPlant', [P(6, 8)]);
      add('lockers', [P(9, 1), P(9, 2)], { rot: -Math.PI / 2 });
      decor.push({ type: 'backpack', at: [x0 + 3.4, z0 + 3.3], cells: [] });
      break;
    case 'morale':
      // Ted Lasso — Moral: sıcak bir oda; küçük bir kale, top, kanepe, çay ve bisküvi.
      work(4, 3);
      add('miniGoal', [P(0, 6), P(0, 7)]);
      decor.push({ type: 'soccerBall', at: [x0 + 2.5, z0 + 6.5], cells: [] });
      wallItem('whiteboard', 7.5, { title: 'Bugün kime teşekkür ettin?', lines: ['☕ çay hazır', '🍪 bisküvi masada', '🙂 kapı açık'] });
      add('sofa', [P(6, 7), P(7, 7), P(8, 7)], { color: '#2563eb' });
      add('teaTable', [P(7, 5)]);
      wallItem('dartboard', 2.5);
      wallItem('bunting', 4.5);
      add('trophyShelf', [P(9, 2), P(9, 3)], { rot: -Math.PI / 2 });
      plant(...P(0, 0)); plant(...P(9, 0));
      break;
    case 'party':
      // Randy Marsh — Parti: disko topu, hoparlörler, DJ masası, minderler.
      work(2, 3);
      decor.push({ type: 'discoBall', at: [x0 + 5, z0 + 5], cells: [] });
      add('speaker', [P(0, 0)]); add('speaker', [P(9, 0)]);
      add('djBooth', [P(5, 0), P(6, 0)]);
      add('beanBag', [P(6, 7)]); add('beanBag', [P(8, 6)]);
      decor.push({ type: 'ledStrips', at: [x0 + 4.5, z0 + 4.5], cells: [], w: IW, d: ID });
      decor.push({ type: 'balloons', at: [x0 + 9, z0 + 8.5], cells: [] });
      add('snackTable', [P(0, 6), P(0, 7)], { rot: Math.PI / 2 });
      add('micStand', [P(8, 2)]);
      decor.push({ type: 'confetti', at: [x0 + 4.5, z0 + 5], cells: [] });
      break;
    case 'balcony':
      // Balkon: kapalı alan (pergola altında kanepe ve çay) + açık alan (şezlong, çiçekler, ışık zinciri).
      decor.push({ type: 'pergola', at: [x0 + 4.5, z0 + 2], w: IW, d: 5, cells: [] });
      add('sofa', [P(2, 1), P(3, 1), P(4, 1)], { color: '#6b8f71' });
      add('teaTable', [P(3, 3)]);
      add('lounger', [P(1, 7), P(1, 8)]);
      add('lounger', [P(3, 7), P(3, 8)]);
      decor.push({ type: 'stringLights', at: [x0 + 4.5, z0 + 7], w: IW, cells: [] });
      for (const c of [P(0, 5), P(9, 5), P(9, 9), P(6, 9)]) plant(...c);
      add('catBowls', [P(8, 9)]);
      break;
    case 'therapy':
      deskAt(g.id, P(2, 4), null, { rot: -Math.PI / 2, room: g.id, style: 'armchair' });
      add('therapyCouch', [P(5, 5), P(6, 5), P(7, 5)]);
      add('bookshelf', [P(0, 0), P(1, 0)]);
      add('floorLamp', [P(0, 7)]);
      add('teaTable', [P(4, 7)]);
      add('secretCloset', [P(7, 0), P(8, 0), P(9, 0), P(7, 1), P(8, 1), P(9, 1), P(7, 2), P(8, 2), P(9, 2)], { at: [x0 + 8, z0 + 1] });
      plant(...P(9, 9)); plant(...P(3, 0));
      add('fireplace', [P(4, 0), P(5, 0), P(6, 0)]);
      add('knittingBasket', [P(1, 6)]);
      decor.push({ type: 'rug', at: [x0 + 5.5, z0 + 6], w: 4, d: 2.4, colors: ['#9a3412', '#fde68a', '#7c2d12'], cells: [] });
      break;
    case 'gamer':
      work(2, 2, { style: 'gaming' });
      decor.push({ type: 'ledStrips', at: [x0 + 4.5, z0 + 4.5], cells: [], w: IW, d: ID });
      wallItem('consoleTV', 7.5);
      add('sofa', [P(6, 6), P(7, 6), P(8, 6)], { color: '#2d2a4a' });
      add('beanBag', [P(9, 8)]);
      wallItem('posters', 2.5);
      add('arcade', [P(0, 0)]);
      add('guitarStand', [P(9, 1)]);
      break;
    case 'greenhouse':
      work(2, 2, { style: 'potting' });
      add('flowerBed', [P(5, 1), P(6, 1), P(7, 1), P(8, 1)]);
      add('flowerBed', [P(5, 6), P(6, 6), P(7, 6), P(8, 6)]);
      add('tree', [P(9, 4)], { small: true });
      add('wateringCan', [P(0, 7)]);
      decor.push({ type: 'sunLamp', at: [x0 + 6.5, z0 + 3.5], cells: [] });
      plant(...P(0, 0)); plant(...P(1, 0)); plant(...P(0, 4)); plant(...P(9, 9));
      add('pottingShelf', [P(2, 0), P(3, 0), P(4, 0)]);
      add('wheelbarrow', [P(8, 8)]);
      add('beeHive', [P(9, 2)]);
      decor.push({ type: 'butterflies', at: [x0 + 6.5, z0 + 4], cells: [] });
      break;
    case 'classroom':
      work(4, 2, { rot: Math.PI });
      wallItem('whiteboard', 2.5);
      wallItem('projector', 7.5);
      for (const [dx, dz] of [[1, 5], [3, 5], [6, 5], [8, 5], [1, 7], [8, 7]]) add('studentDesk', [P(dx, dz)]);
      add('bookshelf', [P(8, 0), P(9, 0)]);
      add('globe', [P(0, 0)]);
      add('microscope', [P(0, 3)], { rot: Math.PI / 2 });
      decor.push({ type: 'planetMobile', at: [x0 + 5, z0 + 4], cells: [] });
      break;
    default:
      work(2, 3);
      plant(...P(0, 0));
      break;
  }
}
