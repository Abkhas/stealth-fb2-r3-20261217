// A harbour warden: patrol, look, grow suspicious, search, hunt, calm down.
// One guard is one small state machine; the detection module reads its cone.
import { DETECT, GUARD } from '../config.js';
import { stepPatrol, turnToward } from '../world/patrol.js';
import { angleTo, clamp, dist } from '../util.js';

export const STATE_LABEL = {
  patrol: 'on rounds',
  glance: 'glancing',
  search: 'searching',
  hunt: 'hunting',
  calm: 'losing interest',
};

export function makeGuard(def) {
  return {
    ...def,
    suspicion: 0,
    state: 'patrol',
    cooldown: 0,
    lastSeen: null,
    facing: def.facing,
    turns: def.turns ?? 0,
  };
}

// Called every tick with the player's state and the cone test result.
export function stepGuard(g, dt, ctx) {
  const { seen, player, level } = ctx;
  if (g.suspicion > 0 && !seen) {
    g.cooldown += dt;
    if (g.cooldown > DETECT.decayDelay) {
      g.suspicion = Math.max(0, g.suspicion - DETECT.decay * dt);
    }
  } else if (seen) {
    g.cooldown = 0;
  }

  if (g.suspicion >= DETECT.hunt) g.state = 'hunt';
  else if (g.suspicion >= DETECT.search) g.state = 'search';
  else if (g.suspicion >= DETECT.glance) g.state = 'glance';
  else if (g.state === 'calm') g.state = 'patrol';
  else if (g.state !== 'patrol' && g.suspicion <= 0.01) g.state = 'calm';

  if (g.state === 'patrol' || g.state === 'calm') {
    stepPatrol(g, dt);
    if (g.state === 'calm' && g.pause > 0) g.pause = Math.max(g.pause, 0.6);
  } else {
    // Searching and hunting: stand, turn toward the last known spot, then sweep.
    g.lastSeen = g.lastSeen ?? { x: player.x, y: player.y };
    const a = angleTo(g, g.lastSeen);
    g.facing = turnToward(g.facing, a, GUARD.turn * dt * 0.8);
    g.turns += dt;
    if (g.turns > 2.6) {
      g.turns = 0;
      g.lastSeen = null;
    }
  }
  g.spotted = seen;
  return g;
}

export function guardStateLine(g, t) {
  const label = STATE_LABEL[g.state] ?? g.state;
  const p = Math.round(g.suspicion);
  if (g.state === 'patrol') return `${g.name} · on rounds`;
  if (g.state === 'calm') return `${g.name} · losing interest ?${p}%`;
  return `${g.name} · ${label} ?${p}%`;
}

// How near the guard's cone edge the player is, 0 at the far edge, 1 at the apex.
export function coneStrength(g, player) {
  const d = dist(g, player);
  return clamp(1 - d / GUARD.coneRange, 0, 1);
}
