// Priced tricks: a coin lure, a crate shove, a lamp snuff. Each costs money,
// noise or seen-percent, and each changes the board in a way you can see.
import { PF } from '../config.js';
import { dist } from '../util.js';

export const TRICKS = [
  { key: 'Q', id: 'coin', name: 'coin lure', cost: 20, noise: 2, uses: 3, desc: 'clatter draws the nearest warden' },
  { key: 'F', id: 'shove', name: 'crate shove', cost: 45, noise: 4, uses: 2, desc: 'blocks a cone for 4 s' },
  { key: 'E', id: 'snuff', name: 'lamp snuff', cost: 65, noise: 1, uses: 1, desc: 'beam dims, cover widens 5 s' },
];

export function makeTricks() {
  return Object.fromEntries(TRICKS.map((t) => [t.id, t.uses]));
}

export function useTrick(id, tricks, level, player, take) {
  const def = TRICKS.find((t) => t.id === id);
  if (!def || tricks[id] <= 0 || take < def.cost) return { ok: false, reason: 'no use or no coin' };
  tricks[id] -= 1;
  const out = { ok: true, def, coin: def.cost };
  if (id === 'coin') {
    let best = null;
    let bd = Infinity;
    for (const g of level.guards) {
      const d = dist(g, player);
      if (d < bd) {
        bd = d;
        best = g;
      }
    }
    if (best) {
      best.lastSeen = { x: player.x + Math.cos(player.face) * PF.tile * 3, y: player.y + Math.sin(player.face) * PF.tile * 3 };
      best.suspicion = Math.min(100, best.suspicion + 14);
      best.state = 'search';
    }
    out.at = best ? best.name : null;
  } else if (id === 'shove') {
    level.shove = { x: player.x + Math.cos(player.face) * 26, y: player.y + Math.sin(player.face) * 26, t: 4 };
  } else if (id === 'snuff') {
    level.snuffT = 5;
  }
  return out;
}
