// Vision cones: the one place that decides whether a guard can see you.
// A cone is a wedge from the guard; a sight line is cut by walls and blockers,
// and cover hides you even inside the wedge. The renderer draws exactly this.
import { GUARD } from '../config.js';
import { lineOfSight } from '../world/raycast.js';
import { angleTo, dist } from '../util.js';

export function coneSees(g, player) {
  const d = dist(g, player);
  if (d > GUARD.coneRange) return false;
  let a = angleTo(g, player) - g.facing;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  if (Math.abs(a) > GUARD.coneHalf) return false;
  return true;
}

// Full test: in wedge, in range, line clear, not behind cover.
export function guardSees(g, level, player) {
  if (player.cover) return false;
  if (!coneSees(g, player)) return false;
  return lineOfSight(level, g.x, g.y, player.x, player.y);
}

// The visible cone polygon, cut by walls: sampled bearings, each shortened by
// the first blocker. Returns a list of points in world space.
export function conePolygon(g, level, samples = 13) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const a = g.facing - GUARD.coneHalf + (i / samples) * GUARD.coneHalf * 2;
    let reach = GUARD.coneRange;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    for (let s = 12; s <= GUARD.coneRange; s += 12) {
      const x = g.x + dx * s;
      const y = g.y + dy * s;
      if (!lineOfSight(level, g.x, g.y, x, y)) {
        reach = s;
        break;
      }
    }
    pts.push({ x: g.x + dx * reach, y: g.y + dy * reach });
  }
  return pts;
}
