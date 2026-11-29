import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { fpsFor, createLoop } = await import('../src/pixel/loop.js');

// fake clock + scheduler: advance(ms) fires due timers in order
function harness(o = {}) {
  let t = 0, seq = 0;
  const timers = new Map();
  const h = {
    busy: false, hidden: false, draws: [],
    now: () => t,
    schedule: (cb, ms) => { const id = ++seq; timers.set(id, { at: t + ms, cb, id }); return id; },
    cancel: (id) => void timers.delete(id),
    advance(ms) {
      const end = t + ms;
      for (;;) {
        const next = [...timers.values()].filter((x) => x.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
        if (!next) break;
        timers.delete(next.id);
        t = Math.max(t, next.at);
        next.cb();
      }
      t = end;
    },
  };
  h.loop = createLoop({ draw: (dt) => h.draws.push(dt), isBusy: () => h.busy, isHidden: () => h.hidden, now: h.now, schedule: h.schedule, cancel: h.cancel, ...o });
  return h;
}

test('fpsFor: hidden 0, idle 4, busy 12', () => {
  assert.equal(fpsFor({ hidden: true, busy: true }), 0);
  assert.equal(fpsFor({ hidden: true, busy: false }), 0);
  assert.equal(fpsFor({ hidden: false, busy: false }), 4);
  assert.equal(fpsFor({ hidden: false, busy: true }), 12);
});

test('10 simulated seconds idle draws at most 40 frames', () => {
  const h = harness(); h.loop.start(); h.advance(10_000);
  assert.ok(h.draws.length >= 30 && h.draws.length <= 40, h.draws.length);
});

test('10 simulated seconds busy draws between 100 and 120 frames', () => {
  const h = harness(); h.busy = true; h.loop.start(); h.advance(10_000);
  assert.ok(h.draws.length >= 100 && h.draws.length <= 120, h.draws.length);
});

test('hidden draws nothing', () => {
  const h = harness(); h.hidden = true; h.loop.start(); h.advance(10_000);
  assert.equal(h.draws.length, 0);
});

test('hidden to visible gives exactly one prompt draw with a clamped dt', () => {
  const h = harness(); h.hidden = true; h.loop.start(); h.advance(5_000);
  h.hidden = false; h.advance(250);
  assert.equal(h.draws.length, 1);
  assert.ok(h.draws[0] <= 250, h.draws[0]);
});

test('start twice still stays within the idle budget', () => {
  const h = harness(); h.loop.start(); h.loop.start(); h.advance(10_000);
  assert.ok(h.draws.length <= 40, h.draws.length);
});

test('stop stops draws, start resumes', () => {
  const h = harness(); h.loop.start(); h.advance(1_000);
  h.loop.stop(); const n = h.draws.length; h.advance(5_000);
  assert.equal(h.draws.length, n);
  h.loop.start(); h.advance(1_000);
  assert.ok(h.draws.length > n);
});

test('1000 pokes within one second draw at most 12 frames', () => {
  const h = harness(); h.loop.start();
  for (let i = 0; i < 1000; i++) h.loop.poke();
  h.advance(1_000);
  assert.ok(h.draws.length >= 1 && h.draws.length <= 12, h.draws.length);
  assert.equal(h.loop.stats().draws, h.draws.length);
});

test('a poke on an idle loop redraws promptly', () => {
  const h = harness(); h.loop.start(); h.advance(10);
  h.loop.poke(); h.advance(100);
  assert.equal(h.draws.length, 1);
});
