// Canvas 2D renderer: cached static layer → animals + agents (sorted by z) → labels → bubbles → alarm rings.
// All view math happens in device pixels so the integer scale holds at any devicePixelRatio.
import { crewFor } from '../crew.js';
import { colorOf } from '../severity.js';
import { paletteFor } from './palette.js';
import { SPRITE_W, SPRITE_H, ANIMAL_W, ANIMAL_H, spritePixels, animalPixels, frameFor, toCanvas } from './sprites.js';
import { overviewView, roomView, spriteScale, roomIdAt } from './camera.js';
import { drawStatic, staticKey } from './tiles.js';
import { drawPortal } from './portal.js';
import { createAnimals, stepAnimals, scatterAnimals } from './animals.js';
import { labelFont, wrapBubble, fitText } from './text.js';

// forward = (sin rot, cos rot) in (x, z); z grows downward on screen, so rot = π walks north (up)
export function dirFromRot(rot) {
  const fx = Math.sin(rot), fz = Math.cos(rot);
  if (!Number.isFinite(fx) || !Number.isFinite(fz)) return 's';
  if (Math.abs(fx) > Math.abs(fz)) return fx > 0 ? 'e' : 'w';
  return fz >= 0 ? 's' : 'n';
}

export function isBusy(state, now) {
  if (state.alarms?.length) return true;
  if (state.portal?.until > now) return true; // portal animasyonu
  for (const a of Object.values(state.agents ?? {})) {
    if (a.path?.length || a.bubbleUntil > now) return true;
  }
  return false;
}

export function createRenderer(canvas, deps) {
  const ctx = canvas.getContext('2d');
  const makeCanvas = deps.createCanvas ?? (() => document.createElement('canvas'));
  let W = 0, H = 0, dpr = 1;
  let zoomRoom = null;
  let staticCv = null, staticId = '', lastL = null;
  let animals = [], animalsKey = '', alarmCount = 0;
  const sprites = new Map();
  let spritesKey = '';
  let lastHits = []; // [{ id, x, y, w, h }] in device px, back-to-front

  const viewFor = (L) => (zoomRoom ? roomView(L, zoomRoom, W, H) : overviewView(L, W, H));

  const spriteFor = (key, make) => {
    let c = sprites.get(key);
    if (!c) { c = toCanvas(make()); sprites.set(key, c); }
    return c;
  };

  function rebuildStatic(L, theme, view) {
    if (!staticCv) staticCv = makeCanvas();
    staticCv.width = W; staticCv.height = H;
    const sc = staticCv.getContext('2d');
    sc.imageSmoothingEnabled = false;
    sc.fillStyle = paletteFor(theme).bg;
    sc.fillRect(0, 0, W, H);
    let last = '';
    drawStatic({
      rect(x, y, w, h, color) {
        if (color !== last) { sc.fillStyle = color; last = color; }
        sc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      },
    }, L, theme, view);
  }

  function draw(dtMs) {
    const state = deps.getState();
    const L = state.layout;
    if (!L || W < 1 || H < 1) return;
    const theme = deps.getTheme(), lang = deps.getLang();
    const p = paletteFor(theme);
    const view = viewFor(L);
    const now = Date.now();

    ctx.imageSmoothingEnabled = false;
    const sid = `${staticKey(L, theme, view.scale)}|${view.ox},${view.oy}|${W}x${H}`;
    if (L !== lastL) { staticId = ''; animalsKey = null; lastL = L; }
    if (sid !== staticId) { rebuildStatic(L, theme, view); staticId = sid; }
    ctx.drawImage(staticCv, 0, 0);

    if (L.key !== animalsKey) { animals = createAnimals(L); animalsKey = L.key; sprites.clear(); }
    if ((state.alarms?.length ?? 0) > alarmCount) scatterAnimals(animals, L);
    alarmCount = state.alarms?.length ?? 0;
    stepAnimals(animals, dtMs, L, Math.random, deps.positions?.manager ?? null);

    const ss = spriteScale(view.scale);
    const at = (x, z) => [view.ox + x * view.scale, view.oy + z * view.scale];
    const items = [];
    for (const a of animals) items.push({ z: a.z, animal: a });
    for (const [id, ag] of Object.entries(state.agents)) {
      const pos = deps.positions[id];
      if (pos && !ag.hidden) items.push({ z: pos.z, id, ag, pos });
    }
    items.sort((a, b) => a.z - b.z);

    lastHits = [];
    const labelPx = Math.max(8, ss * 4);
    const rings = [], labels = [], bubbles = [];
    for (const it of items) {
      if (it.animal) {
        const a = it.animal;
        const frame = a.path.length ? ((Math.floor(now / 160) % 2)) : 0;
        const img = spriteFor(`${a.id}|${a.dir}|${frame}|${theme}`, () => animalPixels(a.kind, a.coat, a.dir, frame));
        const [cx, cy] = at(a.x + 0.5, a.z + 1);
        const dw = ANIMAL_W * ss, dh = ANIMAL_H * ss;
        ctx.drawImage(img, Math.round(cx - dw / 2), Math.round(cy - dh), dw, dh);
        continue;
      }
      const { id, ag, pos } = it;
      const dir = dirFromRot(pos.rot);
      const frame = frameFor(!!ag.path?.length, now);
      const look = ag.look ?? crewFor(id);
      const img = spriteFor(`${id}|${JSON.stringify(look)}|${dir}|${frame}|${theme}`, () => spritePixels(look, dir, frame));
      const [cx, cy] = at(pos.x + 0.5, pos.z + 1);
      const dw = SPRITE_W * ss, dh = SPRITE_H * ss;
      const x0 = Math.round(cx - dw / 2), y0 = Math.round(cy - dh);
      if (x0 + dw < 0 || x0 > W || y0 + dh < 0 || y0 > H) continue; // outside the zoomed view: no sprite, label, bubble or hit box
      ctx.drawImage(img, x0, y0, dw, dh);
      lastHits.push({ id, x: x0, y: y0, w: dw, h: dh });
      const ringColor = colorOf(ag.sev, state.settings ?? {});
      if (ringColor && (ag.alarmId || ag.state === 'panic')) rings.push({ x0, y0, dw, dh, color: ringColor });
      if (state.selected === id) rings.push({ x0, y0, dw, dh, color: p.text });
      if (view.scale >= 4) labels.push({ text: ag.name ?? id, cx, y: y0 + dh + labelPx });
      if (ag.bubble && ag.bubbleUntil > now) bubbles.push({ text: ag.bubble, cx, y: y0 });
    }

    // Rick'in yeşil portalı açıkken dönen girdap (kapalı hâli statik katmanda)
    if (state.portal?.until > now && L.portal) {
      drawPortal({ rect: (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); } }, L, view, now);
    }

    for (const r of rings) {
      ctx.strokeStyle = r.color; ctx.lineWidth = Math.max(1, ss);
      ctx.strokeRect(r.x0 - ss, r.y0 - ss, r.dw + 2 * ss, r.dh + 2 * ss);
    }
    ctx.font = labelFont(lang, labelPx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, ss * 2); ctx.strokeStyle = p.bubbleBg;
    const maxLabel = Math.max(40, ss * 22);
    for (const l of labels) { // halo keeps names readable on dark floors
      l.text = fitText(ctx, l.text, maxLabel);
      ctx.strokeText(l.text, Math.round(l.cx), Math.round(l.y));
      ctx.fillStyle = p.label; ctx.fillText(l.text, Math.round(l.cx), Math.round(l.y));
    }
    for (const b of bubbles) {
      const lines = wrapBubble(b.text, 24, 3);
      if (!lines.length) continue;
      const lh = labelPx + 2, pad = ss * 2;
      const tw = Math.max(...lines.map((s) => ctx.measureText(s).width));
      const bw = Math.ceil(tw + pad * 2), bh = lines.length * lh + pad * 2;
      const bx = Math.round(Math.min(Math.max(b.cx - bw / 2, 2), W - bw - 2)), by = Math.round(Math.max(2, b.y - bh - ss * 2));
      ctx.fillStyle = p.bubbleBg; ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = p.wallShade; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      ctx.fillStyle = p.bubbleText; ctx.textAlign = 'left';
      lines.forEach((s, i) => ctx.fillText(s, bx + pad, by + pad + lh * (i + 1) - 3));
      ctx.textAlign = 'center';
    }
  }

  return {
    draw,
    resize(cssW, cssH, ratio) {
      dpr = ratio > 0 ? ratio : 1;
      W = Math.max(0, Math.round(cssW * dpr)); H = Math.max(0, Math.round(cssH * dpr));
      canvas.width = W; canvas.height = H;
      staticId = '';
      if (W > 0 && H > 0) { try { draw(0); } catch { /* first paint happens on the next tick */ } } // setting width clears the bitmap; repaint in the same task so it never flashes
    },
    zoomTo(roomId) { zoomRoom = roomId || null; staticId = ''; },
    scatter() { const L = deps.getState().layout; if (L) scatterAnimals(animals, L); },
    hit(px, py) {
      const x = px * dpr, y = py * dpr;
      for (let i = lastHits.length - 1; i >= 0; i--) {
        const h = lastHits[i];
        if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return { agentId: h.id };
      }
      const L = deps.getState().layout;
      const id = L && W > 0 ? roomIdAt(L, viewFor(L), x, y) : null;
      return id ? { roomId: id } : {};
    },
    destroy() { sprites.clear(); lastHits = []; staticCv = null; animals = []; },
  };
}
