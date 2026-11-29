// Label fonts and speech-bubble wrapping. Pure: no DOM.
const GENERIC = 'monospace';
const CJK_STACK = '"JetBrains Mono", "PingFang SC", "Microsoft YaHei", sans-serif';
const PIXEL_STACK = `"Pixelify Sans", "JetBrains Mono", ${GENERIC}`;

// Mandarin needs a CJK-capable stack; every other language uses the pixel font first.
export function labelFont(lang, px) {
  const zh = typeof lang === 'string' && lang.toLowerCase().startsWith('zh');
  return `${px}px ${zh ? CJK_STACK : PIXEL_STACK}`;
}

// Whole user-perceived characters: a ZWJ family emoji, a flag or a skin-tone emoji stays in one piece.
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
export function graphemes(str) { return seg ? Array.from(seg.segment(str), (x) => x.segment) : Array.from(str); }

// Shortens a one-line label with an ellipsis so it never exceeds maxPx (needs ctx.measureText).
export function fitText(ctx, text, maxPx) {
  const t = String(text ?? '');
  if (ctx.measureText(t).width <= maxPx) return t;
  const g = graphemes(t);
  while (g.length > 1 && ctx.measureText(g.join('') + '…').width > maxPx) g.pop();
  return g.join('').trimEnd() + '…';
}

const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹯＀-｠￠-￦\u{1f300}-\u{1faff}]/u;
const width = (ch) => (WIDE.test(ch) || /\u200d|\ufe0f/.test(ch) ? 2 : 1);
const textWidth = (chars) => chars.reduce((n, c) => n + width(c), 0);

// Splits by code point (never inside a surrogate pair). Prefers breaking at spaces.
export function wrapBubble(text, maxCols, maxLines) {
  const chars = graphemes(String(text ?? '').replace(/\s+/g, ' ').trim());
  if (!chars.length || maxCols < 2 || maxLines < 1) return [];
  const lines = [];
  let cur = [], w = 0;
  const flush = (upTo = cur.length) => {
    lines.push(cur.slice(0, upTo).join('').trimEnd());
    cur = cur.slice(upTo);
    while (cur[0] === ' ') cur.shift();
    w = textWidth(cur);
  };
  for (const ch of chars) {
    if (ch === ' ' && !cur.length) continue;
    const cw = width(ch);
    if (w + cw > maxCols) {
      const sp = cur.lastIndexOf(' ');
      if (sp > 0 && ch !== ' ') flush(sp); else flush();
      if (ch === ' ') continue;
    }
    cur.push(ch); w += cw;
  }
  if (cur.length) flush();
  if (lines.length <= maxLines) return lines;
  const out = lines.slice(0, maxLines);
  const last = Array.from(out[maxLines - 1]);
  while (last.length && textWidth(last) > maxCols - 1) last.pop();
  out[maxLines - 1] = last.join('').trimEnd() + '…';
  return out;
}
