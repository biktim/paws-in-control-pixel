// Pixel sprites built from rectangles per body part. Reads only generic look fields from crew.js
// (skin, hair, style, outfit, colors, accessories) and never the person's name.
export const SPRITE_W = 16, SPRITE_H = 24, ANIMAL_W = 16, ANIMAL_H = 12;

const mk = (w, h) => ({ w, h, data: new Uint8ClampedArray(w * h * 4) });
const rgb = (hex, fb = '#808080') => {
  const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : fb;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const rect = (px, x, y, w, h, hex, fb) => {
  if (!hex && !fb) return;
  const [r, g, b] = rgb(hex, fb);
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    if (xx < 0 || yy < 0 || xx >= px.w || yy >= px.h) continue;
    const i = (yy * px.w + xx) * 4;
    px.data[i] = r; px.data[i + 1] = g; px.data[i + 2] = b; px.data[i + 3] = 255;
  }
};
const dot = (px, x, y, hex, fb) => rect(px, x, y, 1, 1, hex, fb);
const shade = (hex, k) => '#' + rgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('');
const flipX = (px) => {
  const o = mk(px.w, px.h);
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const s = (y * px.w + x) * 4, d = (y * px.w + (px.w - 1 - x)) * 4;
    for (let c = 0; c < 4; c++) o.data[d + c] = px.data[s + c];
  }
  return o;
};

const INK = '#1b1b22';

// ---- hair --------------------------------------------------------------
function hairFront(px, look, hair) {
  const st = look.style;
  if (st === 'buzz') { rect(px, 5, 2, 6, 1, hair); return; }
  if (st === 'curly') { rect(px, 4, 1, 8, 3, hair); return; }
  rect(px, 5, 1, 6, 2, hair);
  rect(px, 5, 3, st === 'side' ? 4 : 6, 1, hair);
  if (st === 'bun') rect(px, 6, 0, 4, 1, hair);
  if (st === 'ponytail') rect(px, 11, 3, 1, 4, hair);
  if (st === 'long') { rect(px, 4, 3, 1, 8, hair); rect(px, 11, 3, 1, 8, hair); }
}
function hairBack(px, look, hair) {
  const st = look.style;
  if (st === 'buzz') { rect(px, 5, 2, 6, 5, hair); return; }
  if (st === 'curly') { rect(px, 4, 1, 8, 7, hair); return; }
  rect(px, 5, 1, 6, 7, hair);
  if (st === 'bun') rect(px, 6, 0, 4, 1, hair);
  if (st === 'ponytail') rect(px, 7, 8, 2, 4, hair);
  if (st === 'long') rect(px, 4, 3, 8, 8, hair);
}

function hat(px, look, side) {
  if (!look.hat) return;
  const c = look.hatColor;
  if (look.hat === 'straw') { rect(px, 3, 2, 10, 1, c, '#d6b36a'); rect(px, 5, 0, 6, 2, c, '#d6b36a'); }
  else if (look.hat === 'beret') rect(px, 4, 0, 7, 2, c, '#7f1d1d');
  else if (look.hat === 'visor') { rect(px, 5, 2, 6, 1, c, '#1e3a8a'); if (side) rect(px, 11, 2, 2, 1, c, '#1e3a8a'); }
  else rect(px, 5, 0, 6, 2, c, '#555b66');
}

// ---- outfits: details drawn over the plain torso -------------------------
// v = { cx0, cx1 } is the x-range of the visible chest centre (front edge when seen from the side)
const OUTFITS = {
  suit: (px, l, v) => { rect(px, v.cx0, 10, v.cx1 - v.cx0 + 1, 4, l.shirt, '#f4f4f4'); if (l.tieColor) rect(px, v.cx1, 11, 1, 4, l.tieColor); },
  blazer: (px, l, v) => rect(px, v.cx0, 10, v.cx1 - v.cx0 + 1, 3, l.shirt, '#f8fafc'),
  vest: (px, l, v) => { rect(px, v.cx0, 10, v.cx1 - v.cx0 + 1, 4, l.shirt, '#e0f2fe'); },
  cardigan: (px, l, v) => rect(px, v.cx0, 10, v.cx1 - v.cx0 + 1, 8, l.shirt, '#e2e8f0'),
  dress: (px) => px.skirt = true,
  smock: (px) => px.skirt = true,
  jacket: (px, l, v) => rect(px, v.cx1, 10, 1, 8, l.shirt, '#3f3f46'),
  polo: (px, l, v) => { dot(px, v.cx0 - 1, 10, '#f8fafc'); dot(px, v.cx1 + 1, 10, '#f8fafc'); rect(px, v.cx0, 11, v.cx1 - v.cx0 + 1, 1, '#f8fafc'); },
  coat: (px) => px.skirt = true,
  shirtTie: (px, l, v) => { rect(px, v.cx1, 10, 1, 5, l.tieColor, '#1e3a8a'); },
  tee: () => {},
  apron: (px, l, v) => rect(px, v.cx0 - 1, 12, v.cx1 - v.cx0 + 3, 6, l.apron, '#3f6212'),
  turtleneck: () => {},
  hoodie: (px, l, v) => { rect(px, v.cx0 - 1, 9, v.cx1 - v.cx0 + 3, 1, l.top); dot(px, v.cx0, 12, '#9ca3af'); dot(px, v.cx1, 12, '#9ca3af'); },
  robe: (px, l) => { rect(px, 4, 14, 8, 1, l.sash, '#c2410c'); px.skirt = true; },
  labcoat: (px, l, v) => { rect(px, v.cx0, 10, v.cx1 - v.cx0 + 1, 8, l.shirt, '#9ca3af'); px.skirt = true; },
  coach: (px, l) => rect(px, 4, 12, 8, 1, '#f8fafc'),
  hawaiian: (px) => { for (let y = 11; y < 17; y += 2) for (let x = 4 + (y % 4 ? 0 : 1); x < 12; x += 2) dot(px, x, y, '#fde047'); },
  patchwork: (px, l) => { rect(px, 4, 10, 4, 4, '#16a34a'); rect(px, 8, 14, 4, 4, '#f59e0b'); },
  tweed: (px, l) => { for (let y = 10; y < 18; y++) for (let x = 4; x < 12; x++) if ((x * 7 + y * 3) % 5 === 0) dot(px, x, y, shade(l.top || '#7c5a3a', 0.8)); },
};

function person(look, dir, frame) {
  const l = look || {};
  const skin = l.skin, hair = l.hair || '#3a2a20';
  const top = l.top || '#6b7280', pants = l.pants || '#2f3542', shoes = l.shoes || '#1c1c20';
  const px = mk(SPRITE_W, SPRITE_H);
  const side = dir === 'e', back = dir === 'n';
  const sk = (x, y, w, h) => rect(px, x, y, w, h, skin, '#ecbd96');
  px.skirt = false;

  // legs (frame 1/2 lift one leg a row, or swing in x when seen from the side)
  const liftL = frame === 1 ? 1 : 0, liftR = frame === 2 ? 1 : 0;
  if (!side) {
    for (const [x, lift] of [[5, liftL], [9, liftR]]) { rect(px, x, 18, 2, 4 - lift, pants); rect(px, x, 22 - lift, 2, 2, shoes); }
  } else {
    const sw = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    rect(px, 6 - sw, 18, 2, 4, pants); rect(px, 6 - sw, 22, 3, 2, shoes);
    rect(px, 8 + sw, 18, 2, 4, shade(pants, 0.85)); rect(px, 8 + sw, 22, 3, 2, shade(shoes, 0.9));
  }
  // backpack (visible from behind)
  if (back && l.backpack) rect(px, 5, 11, 6, 5, l.backpack);
  // torso and arms
  if (!side) {
    rect(px, 4, 10, 8, 8, top);
    const sleeve = l.outfit === 'tee' || l.outfit === 'polo' || l.outfit === 'hawaiian' ? 2 : 5;
    for (const x of [3, 12]) { rect(px, x, 10, 1, sleeve, top); sk(x, 10 + sleeve, 1, Math.max(1, 6 - sleeve)); }
    if (l.outfit === 'vest') for (const x of [3, 12]) rect(px, x, 10, 1, 5, l.shirt, '#e0f2fe');
  } else {
    rect(px, 5, 10, 6, 8, top);
    rect(px, 7, 10, 2, 5, shade(top, 0.85)); sk(7, 15, 2, 1);
  }
  const v = side ? { cx0: 9, cx1: 10 } : { cx0: 7, cx1: 8 };
  if (!back) (OUTFITS[l.outfit] || (() => {}))(px, l, v);
  else if (['dress', 'smock', 'coat', 'robe', 'labcoat'].includes(l.outfit)) px.skirt = true;
  if (px.skirt) rect(px, side ? 5 : 4, 17, side ? 6 : 8, 3, l.outfit === 'labcoat' ? '#f8fafc' : top);
  delete px.skirt;

  // neck + head
  if (l.outfit === 'turtleneck') rect(px, 7, 9, 2, 1, top); else sk(7, 9, 2, 1);
  if (!side) {
    sk(5, 3, 6, 6);
    if (back) hairBack(px, l, hair); else hairFront(px, l, hair);
    if (!back) {
      dot(px, 6, 5, INK); dot(px, 9, 5, INK);
      if (l.glasses) { for (const x of [5, 7, 8, 10]) dot(px, x, 5, '#22262e'); dot(px, 6, 4, '#22262e'); dot(px, 9, 4, '#22262e'); }
      if (l.beard) rect(px, 5, 7, 6, 2, hair);
      else if (l.mustache) rect(px, 6, 7, 4, 1, hair);
      if (l.headset) { rect(px, 4, 5, 1, 2, '#22262e'); rect(px, 11, 5, 1, 2, '#22262e'); }
    }
  } else {
    sk(5, 3, 6, 6); sk(11, 5, 1, 2);
    rect(px, 5, 1, 6, 2, hair); rect(px, 5, 3, 3, 5, hair);
    if (l.style === 'long') rect(px, 5, 3, 3, 8, hair);
    if (l.style === 'curly') rect(px, 4, 1, 7, 4, hair);
    if (l.style === 'bun') rect(px, 5, 0, 3, 1, hair);
    if (l.style === 'ponytail') rect(px, 3, 3, 2, 5, hair);
    dot(px, 9, 5, INK);
    if (l.glasses) { dot(px, 10, 5, '#22262e'); dot(px, 8, 5, '#22262e'); }
    if (l.beard) rect(px, 8, 7, 3, 2, hair); else if (l.mustache) dot(px, 10, 7, hair);
  }
  hat(px, l, side);
  return px;
}

export function spritePixels(look, dir, frame = 0) {
  if (dir === 'w') return flipX(person(look, 'e', frame));
  return person(look, dir === 'n' || dir === 'e' ? dir : 's', frame);
}

// ---- animals -------------------------------------------------------------
function animal(kind, coat, dir, frame) {
  const px = mk(ANIMAL_W, ANIMAL_H);
  const c = /^#[0-9a-f]{6}$/i.test(coat) ? coat : '#c58b4e', dk = shade(c, 0.7), lg = frame ? 1 : 0;
  const dog = kind === 'dog';
  if (dir === 'e' || dir === 'w') {
    const o = mk(ANIMAL_W, ANIMAL_H);
    rect(o, dog ? 2 : 3, dog ? 4 : 5, dog ? 9 : 8, 4, c);        // body
    rect(o, 10, dog ? 2 : 2, 5, 5, c);                            // head
    if (dog) { rect(o, 10, 3, 1, 3, dk); rect(o, 14, 4, 2, 2, dk); rect(o, 1, 2, 1, 3, c); }
    else { dot(o, 10, 1, c); dot(o, 13, 1, c); rect(o, 1, 3, 2, 4, c); }
    dot(o, 13, 4, INK); dot(o, 14, 5, '#e58aa0');
    // legs: the alternate frame shortens the middle pair by a row
    for (const [x, short] of [[3, 0], [5, 1], [9, 1], [11, 0]]) rect(o, x, 8, 1, 3 - (short && lg ? 1 : 0), dk);
    return dir === 'w' ? flipX(o) : o;
  }
  // front / back
  rect(px, 4, 6, 8, 4, c);
  rect(px, 5, 2, 6, 5, c);
  if (dog) { rect(px, 4, 2, 1, 4, dk); rect(px, 11, 2, 1, 4, dk); } else { dot(px, 5, 1, c); dot(px, 10, 1, c); }
  if (dir === 's') { dot(px, 6, 4, INK); dot(px, 9, 4, INK); dot(px, 7, 5, '#e58aa0'); dot(px, 8, 5, '#e58aa0'); }
  else rect(px, 7, 6, 2, 2, dk);
  rect(px, 5, 10 - lg, 2, 2 + lg, dk); rect(px, 9, 10, 2, 2, dk);
  return px;
}
export const animalPixels = (kind, coat, dir, frame = 0) => animal(kind === 'dog' ? 'dog' : 'cat', coat, dir, frame ? 1 : 0);

// 0 = standing; walking cycles stand → step A → stand → step B
export function frameFor(moving, timeMs) {
  if (!moving) return 0;
  return [1, 0, 2, 0][Math.floor(Math.abs(timeMs) / 140) % 4];
}

// Browser only; callers memoize the canvas per (look, dir, frame).
export function toCanvas(px) {
  const cv = document.createElement('canvas');
  cv.width = px.w; cv.height = px.h;
  cv.getContext('2d').putImageData(new ImageData(px.data, px.w, px.h), 0, 0);
  return cv;
}
