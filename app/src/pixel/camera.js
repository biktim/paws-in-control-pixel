// View math for the 2D renderer. Pure functions, no DOM. All view numbers are integer device pixels.
const num = (n) => (Number.isFinite(n) ? n : 0);

export function fitScale(viewW, viewH, L) {
  const s = Math.floor(Math.min(num(viewW) / L.W, num(viewH) / L.H));
  return Number.isFinite(s) ? Math.max(1, s) : 1;
}

export const spriteScale = (scale) => Math.max(1, Math.round(scale / 10));

export function overviewView(L, viewW, viewH) {
  const scale = fitScale(viewW, viewH, L);
  return {
    scale,
    ox: Math.floor((num(viewW) - L.W * scale) / 2),
    oy: Math.floor((num(viewH) - L.H * scale) / 2),
  };
}

const MARGIN = 2;
export function roomView(L, roomId, viewW, viewH) {
  const overview = overviewView(L, viewW, viewH);
  const r = L.rooms.find((q) => q.id === roomId) || L.rooms.find((q) => q.kind === roomId);
  if (!r) return overview;
  const bw = r.x[1] - r.x[0] + 1 + MARGIN * 2, bh = r.z[1] - r.z[0] + 1 + MARGIN * 2;
  const fit = Math.floor(Math.min(num(viewW) / bw, num(viewH) / bh));
  const scale = Math.max(overview.scale, Number.isFinite(fit) ? fit : 1);
  const cx = (r.x[0] + r.x[1] + 1) / 2, cz = (r.z[0] + r.z[1] + 1) / 2;
  return { scale, ox: Math.round(num(viewW) / 2 - cx * scale), oy: Math.round(num(viewH) / 2 - cz * scale) };
}

export const cellToScreen = (v, x, z) => [v.ox + x * v.scale, v.oy + z * v.scale];
export const screenToCell = (v, px, py) => [(px - v.ox) / v.scale, (py - v.oy) / v.scale];

export function roomIdAt(L, v, px, py) {
  const [x, z] = screenToCell(v, px, py);
  if (x < 0 || z < 0 || x >= L.W || z >= L.H) return null;
  const r = L.roomAt([Math.floor(x), Math.floor(z)]);
  return r && r.kind !== 'corridor' ? r.id : null;
}
