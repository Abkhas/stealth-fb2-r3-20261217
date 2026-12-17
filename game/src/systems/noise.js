// Noise: footfall, splashing, gravel, dashes, and the bell's mask window.
// Every sound is measured in tiles and lands somewhere: a guard walks to it.
import { GUARD, PF } from '../config.js';
import { dist } from '../util.js';
import { bellMasking } from '../world/harbour-bell.js';

export function noiseTiles(player) {
  return player.noise;
}

export function makeNoise(level, t, x, y, tiles, kind) {
  const masked = bellMasking(t, level.bell.phase);
  const heard = [];
  if (!masked) {
    for (const g of level.guards) {
      if (dist(g, { x, y }) <= tiles * PF.tile) {
        heard.push(g.name);
        g.lastSeen = { x, y };
        g.suspicion = Math.min(100, g.suspicion + (kind === 'loud' ? 22 : 9));
      }
    }
  }
  return { masked, heard, tiles };
}

export function footfallLabel(player) {
  if (player.inWater) return 'splash';
  if (player.dashLeft > 0) return 'dash';
  if (player.noise > 4) return 'loud';
  return 'soft';
}

export const hearRange = (kind) => (kind === 'loud' ? GUARD.hearLoud : GUARD.hearWalk);
