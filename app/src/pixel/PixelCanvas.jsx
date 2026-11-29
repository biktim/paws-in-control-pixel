import { useEffect, useRef } from 'react';
import { useOffice, positions } from '../store.js';
import { lang } from '../i18n.js';
import { createRenderer, isBusy } from './Renderer.js';
import { createLoop } from './loop.js';
import { stepWalkers } from './walk.js';
import { resolveTheme } from './palette.js';

// Handle for UI outside the canvas (overview button, cat patrol). Filled while the canvas is mounted.
export const pixel = { zoomTo: () => {}, scatter: () => {} };

export default function PixelCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
    const renderer = createRenderer(canvas, {
      getState: () => useOffice.getState(),
      positions,
      getTheme: () => resolveTheme(useOffice.getState().themeMode, !!mq?.matches),
      getLang: () => lang,
    });
    const walkers = new Map();
    const loop = createLoop({
      draw: (dt) => {
        const st = useOffice.getState();
        stepWalkers(walkers, st, positions, dt, st.arrived); // agents walk their store paths
        renderer.draw(dt);
      },
      isBusy: () => isBusy(useOffice.getState(), Date.now()),
      isHidden: () => document.hidden,
    });
    let zoomed = false;
    const zoomTo = (id) => { zoomed = !!id; renderer.zoomTo(id); loop.poke(); };
    pixel.zoomTo = zoomTo;
    pixel.scatter = () => { renderer.scatter(); loop.poke(); };

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      renderer.resize(r.width, r.height, window.devicePixelRatio || 1);
      loop.poke();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    fit();
    const onVis = () => loop.poke();
    document.addEventListener('visibilitychange', onVis);
    mq?.addEventListener?.('change', onVis);
    // redraw promptly for things that change the picture without moving anyone
    const unsub = useOffice.subscribe((s, prev) => {
      if (s.themeMode !== prev.themeMode || s.layout !== prev.layout || s.selected !== prev.selected || s.alarms !== prev.alarms) loop.poke();
    });

    window.__office = { renderer, loop, zoomTo, scatter: pixel.scatter, useOffice, positions };
    Object.defineProperty(window, '__pixelStats', { get: () => loop.stats(), configurable: true });
    loop.start();
    loop.poke();

    return () => {
      loop.stop(); ro.disconnect(); unsub();
      document.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener?.('change', onVis);
      pixel.zoomTo = () => {}; pixel.scatter = () => {};
      renderer.destroy();
      delete window.__office;
    };
  }, []);

  const onClick = (e) => {
    const r = ref.current.getBoundingClientRect();
    const hit = window.__office.renderer.hit(e.clientX - r.left, e.clientY - r.top);
    if (hit.agentId) useOffice.getState().select(hit.agentId);
    else if (hit.roomId) window.__office.zoomTo(hit.roomId);
    else window.__office.zoomTo(null);
  };

  return <canvas ref={ref} className="pixel-stage" onClick={onClick} role="img" aria-label="Paws in Control Pixel office" />;
}
