// Rick'in garajındaki yeşil portal: kapalıyken koyu çerçeve + loş çekirdek, açıkken dönen yeşil girdap.
// Saf çizim: s.rect(x, y, w, h, color). open = null (kapalı) ya da ms cinsinden zaman (girdap fazı).
const FRAME = '#2b3a33', FRAME_HI = '#5b7a6a', CORE = '#0d3b24', CORE_HI = '#14633a';
const SWIRL = ['#39ff7a', '#b9ffd0', '#0b8a43'];

export function portalBox(L, v) {
  if (!L.portal) return null;
  const [x, z] = L.portal.ring[0];
  const n = L.portal.ring.length;
  return { x: v.ox + (x - 0.35) * v.scale, y: v.oy + (z - 0.25) * v.scale, w: 1.7 * v.scale, h: (n + 0.5) * v.scale };
}

export function drawPortal(s, L, v, open = null) {
  const box = portalBox(L, v);
  if (!box) return;
  const u = Math.max(1, Math.floor(v.scale / 6));
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2, ax = box.w / 2, by = box.h / 2;
  const isOpen = open != null;
  const t = isOpen ? open : 0;
  for (let py = box.y; py < box.y + box.h; py += u) {
    for (let px = box.x; px < box.x + box.w; px += u) {
      const nx = (px + u / 2 - cx) / ax, ny = (py + u / 2 - cy) / by;
      const r = Math.hypot(nx, ny);
      if (r > 1) {
        // açıkken çerçevenin dışında zayıf bir parıltı (dama deseni)
        if (isOpen && r <= 1.18 && (Math.round((px - box.x) / u) + Math.round((py - box.y) / u)) % 2 === 0) s.rect(Math.round(px), Math.round(py), u, u, '#1f7a46');
        continue;
      }
      let color;
      if (r > 0.78) color = nx + ny < -0.6 ? FRAME_HI : FRAME;
      else if (!isOpen) color = r < 0.35 ? CORE_HI : CORE;
      else {
        const theta = Math.atan2(ny, nx);
        const band = Math.floor(r * 5 + (theta / (2 * Math.PI)) * 3 + t / 180);
        color = SWIRL[((band % 3) + 3) % 3];
      }
      s.rect(Math.round(px), Math.round(py), u, u, color);
    }
  }
  if (isOpen) { // kıvılcımlar
    const f = Math.floor(t / 200);
    for (let k = 0; k < 6; k++) {
      const ang = (k * 1.7 + f * 0.9) % (2 * Math.PI), rad = 1.05 + ((k * 37 + f * 13) % 10) / 20;
      s.rect(Math.round(cx + Math.cos(ang) * ax * rad), Math.round(cy + Math.sin(ang) * by * rad), u, u, '#b9ffd0');
    }
  }
}
