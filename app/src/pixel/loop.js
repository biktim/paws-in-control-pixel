// Frame loop with a hard fps budget: 0 hidden, 4 idle, 12 busy. One timer chain, no rAF.
// Everything time-related is injectable so the budget can be tested with a fake clock.
const IDLE_MS = 250, BUSY_MS = 84, MAX_DT = 250; // 84 ms ≈ 11.9 fps, deliberately just under 12

export function fpsFor({ hidden, busy }) {
  if (hidden) return 0;
  return busy ? 12 : 4;
}
const intervalFor = (fps) => (fps >= 12 ? BUSY_MS : IDLE_MS);

export function createLoop({ draw, isBusy, isHidden, now = () => performance.now(), schedule = (cb, ms) => setTimeout(cb, ms), cancel = (h) => clearTimeout(h) }) {
  let running = false, handle = null, last = 0, draws = 0;

  const arm = (ms) => {
    if (handle !== null) cancel(handle);
    handle = schedule(tick, ms);
  };

  function tick() {
    handle = null;
    if (!running) return;
    const hidden = isHidden();
    if (hidden) { arm(IDLE_MS); return; } // cheap poll: no drawing, no work
    const t = now();
    const dt = Math.min(MAX_DT, Math.max(0, t - last));
    last = t;
    draws++;
    draw(dt);
    arm(intervalFor(fpsFor({ hidden: false, busy: isBusy() })));
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = now();
      arm(intervalFor(fpsFor({ hidden: isHidden(), busy: isBusy() })));
    },
    stop() {
      running = false;
      if (handle !== null) cancel(handle);
      handle = null;
    },
    // ask for one redraw soon, but never closer than the busy frame gap to the previous draw
    poke() {
      if (!running) return;
      arm(Math.max(0, BUSY_MS - (now() - last)));
    },
    stats: () => ({ draws }),
  };
}
