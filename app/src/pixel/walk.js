// Moves agents along the cell paths the store hands out (this used to happen inside the 3D Agent component).
// Pure apart from mutating `positions` and calling `arrived`; the caller owns the walkers map.
export const WALK_SPEED = 4;   // cells per second
const MAX_DT = 250;

export function stepWalkers(walkers, state, positions, dtMs, arrived) {
  const dt = Math.min(Math.max(dtMs, 0), MAX_DT);
  for (const [id, a] of Object.entries(state.agents)) {
    const pos = positions[id];
    if (!pos || !a.path?.length) { walkers.delete(id); continue; }
    let w = walkers.get(id);
    if (!w || w.pathId !== a.pathId) { w = { pathId: a.pathId, i: 0 }; walkers.set(id, w); }
    let left = (WALK_SPEED * dt) / 1000;
    while (left > 1e-9 && w.i < a.path.length) {
      const [tx, tz] = a.path[w.i];
      const dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
      if (d > 1e-9) pos.rot = Math.atan2(dx, dz); // forward = (sin rot, cos rot)
      if (d <= left) { pos.x = tx; pos.z = tz; w.i++; left -= d; }
      else { pos.x += (dx / d) * left; pos.z += (dz / d) * left; left = 0; }
    }
    if (w.i >= a.path.length) {
      walkers.delete(id);
      const desk = state.layout?.desks?.[a.deskId];
      const last = a.path[a.path.length - 1];
      if (a.after?.face === 'desk' && desk && last[0] === desk.seat[0] && last[1] === desk.seat[1]) pos.rot = desk.face;
      arrived(id);
    }
  }
}
