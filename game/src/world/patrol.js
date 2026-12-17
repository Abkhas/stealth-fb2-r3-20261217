// Patrol routes: each guard walks its waypoints, pauses, and turns to look.
// Learnable on purpose: fixed route, fixed pauses, a visible dotted line.
import { GUARD } from '../config.js';
import { angleTo, dist } from '../util.js';

export function stepPatrol(guard, dt) {
  if (guard.pause > 0) {
    guard.pause -= dt;
    if (guard.pause <= 0) {
      guard.target = (guard.target + 1) % guard.route.length;
    }
    return;
  }
  const goal = guard.route[guard.target];
  const d = dist(guard, goal);
  if (d < 2) {
    guard.pause = GUARD.pause;
    return;
  }
  const a = angleTo(guard, goal);
  guard.facing = turnToward(guard.facing, a, GUARD.turn * dt);
  guard.x += Math.cos(guard.facing) * GUARD.patrol * dt;
  guard.y += Math.sin(guard.facing) * GUARD.patrol * dt;
}

export function turnToward(from, to, maxStep) {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) <= maxStep) return to;
  return from + Math.sign(d) * maxStep;
}
