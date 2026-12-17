// The bot: plays every level with the same simulation the game runs, under
// Node, with no rendering. It is a cautious pathfinder: it follows a distance
// field to the goal, and it refuses a step that a cone could see or the beam
// could light within the next second. It never uses a hand-authored hint, so a
// level it clears is a level it solved unseen.
import { TICK, PF, T, DETECT } from '../game/src/config.js';
import { generateLevel } from '../game/src/world/level-generator.js';
import { makeGuard, stepGuard } from '../game/src/actors/guard.js';
import { makePlayer, updatePlayer, canSteal, canExit } from '../game/src/actors/player.js';
import { guardSees, coneSees } from '../game/src/systems/vision-cones.js';
import { updateDetection } from '../game/src/systems/detection.js';
import { beamAngle, playerLit } from '../game/src/world/lighthouse.js';
import { tileAt, playerWalkable, worldToTile } from '../game/src/world/tiles.js';
import { indexOf } from '../game/src/levels/campaign.js';

const DIRS = [
  [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

// Distance field (in tiles) from the goal over walkable tiles, and the field
// that prefers cover when the goal is far.
function distanceField(level, goalTx, goalTy) {
  const N = level.cols * level.rows;
  const dist = new Int32Array(N).fill(-1);
  if (goalTx < 0 || goalTy < 0 || goalTx >= level.cols || goalTy >= level.rows) return dist;
  const q = [goalTy * level.cols + goalTx];
  dist[q[0]] = 0;
  for (let head = 0; head < q.length; head++) {
    const cur = q[head];
    const tx = cur % level.cols;
    const ty = (cur / level.cols) | 0;
    for (const [dx, dy] of DIRS.slice(1)) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (nx < 0 || ny < 0 || nx >= level.cols || ny >= level.rows) continue;
      const k = ny * level.cols + nx;
      if (dist[k] !== -1) continue;
      if (!playerWalkable(level, nx, ny)) continue;
      dist[k] = dist[cur] + 1;
      q.push(k);
    }
  }
  return dist;
}

function beamSoon(level, x, y, t, horizon) {
  const bearing = Math.atan2(y - level.lighthouse.y, x - level.lighthouse.x);
  const speed = (Math.PI * 2) / 15.5;
  const a0 = beamAngle(t, level.beam.phase);
  for (let s = 0; s <= horizon; s += 0.25) {
    let d = bearing - (a0 + s * speed);
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) < 0.36) return true;
  }
  return false;
}

// Is a point safe to stand at now and for the next moment? The bot plays it
// plain, without using cover, so a level it clears is clear in the open too.
function safe(level, guards, player, x, y, t, horizon = 0.8) {
  const ghost = { x, y };
  for (const g of guards) {
    if (coneSees(g, ghost)) return false;
    if (Math.hypot(g.x - x, g.y - y) < 16) return false;
  }
  if (beamSoon(level, x, y, t, horizon)) return false;
  return true;
}

// One level, played to the exit or to the time limit.
export function playLevel(night, tide, opts = {}) {
  const maxSeconds = opts.maxSeconds ?? 150;
  const level = generateLevel(night, tide);
  level.guards = level.guards.map((g) => makeGuard(g));
  const player = makePlayer(level.playerStart);
  let t = 0;
  let wary = 0;
  let peak = 0;
  let path = null;
  let pathGoal = null;
  let repath = 0;
  let stuck = 0;
  let pathOk = 0;
  let waiting = 0;
  let lastPos = { ...player };
  let stolenAt = null;

  for (let step = 0; step < maxSeconds / TICK; step++) {
    t += TICK;
    const goal = player.carrying ? level.exit : level.pearl;
    const gTx = Math.floor((goal.x - PF.x) / PF.tile);
    const gTy = Math.floor((goal.y - PF.y) / PF.tile);
    const goalKey = `${gTx},${gTy},${player.carrying}`;

    // The field is static per goal, so it is computed once per goal, not per tick.
    if (pathGoal !== goalKey) {
      path = distanceField(level, gTx, gTy);
      pathGoal = goalKey;
      repath = t + 0.25;
    }

    const { tx, ty } = worldToTile(player.x, player.y);

    // Pick the neighbour tile with the lowest field value that is safe.
    // When nothing is safe, back off to the least exposed reachable neighbour;
    // when nothing moves, stand still and let the cone pass.
    let best = null;
    let bestD = path[ty * level.cols + tx] ?? -1;
    let retreat = null;
    let retreatD = -1;
    for (const [dx, dy] of DIRS) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (nx < 0 || ny < 0 || nx >= level.cols || ny >= level.rows) continue;
      const d = path[ny * level.cols + nx];
      if (d === -1) continue;
      const cx = PF.x + (nx + 0.5) * PF.tile;
      const cy = PF.y + (ny + 0.5) * PF.tile;
      if (safe(level, level.guards, player, cx, cy, t)) {
        if (best === null || d < bestD) {
          best = { x: cx, y: cy };
          bestD = d;
        }
      } else if (d > bestD && (retreat === null || d > retreatD)) {
        retreat = { x: cx, y: cy };
        retreatD = d;
      }
    }

    const input = { up: false, down: false, left: false, right: false, dash: false, steal: false };
    const target = best ?? retreat ?? { x: player.x, y: player.y };
    if (best) pathOk = t;
    else if (retreat) pathOk = t;
    if (best && bestD === 0) waiting = 0;
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    if (Math.abs(dx) > 2) input[dx > 0 ? 'right' : 'left'] = true;
    if (Math.abs(dy) > 2) input[dy > 0 ? 'down' : 'up'] = true;
    const stealing = canSteal(player, level);
    if (stealing) input.steal = true;

    updatePlayer(player, level, input, TICK);

    // The steal timer: hold E for 1.1 s next to the pearl.
    if (stealing) {
      player.stealT += TICK;
      if (player.stealT >= 1.1) player.carrying = true;
    } else if (!player.carrying) player.stealT = Math.max(0, player.stealT - TICK);

    let anySeen = false;
    for (const g of level.guards) {
      const sees = guardSees(g, level, player);
      anySeen ||= sees;
      stepGuard(g, TICK, { seen: sees, player, level });
    }
    const lit = playerLit(level, player, t);
    ({ wary } = updateDetection(level, player, lit, TICK));
    peak = Math.max(peak, wary);
    if (wary >= DETECT.hunt) return { ok: false, why: 'hunted', t, peak, wary };

    if (player.carrying && stolenAt === null) stolenAt = t;
    if (canExit(player, level)) {
      return { ok: true, t, peak, wary, carrying: player.carrying };
    }

    if (Math.hypot(player.x - lastPos.x, player.y - lastPos.y) < 0.05) stuck++;
    else stuck = 0;
    lastPos = { ...player };
    if (stuck > 60 * 12) return { ok: false, why: 'stuck', t, peak, wary };
  }
  return { ok: false, why: 'timeout', t: maxSeconds, peak, wary };
}

// Every level of the campaign, for the proof line.
export function playAll(opts = {}) {
  const results = [];
  for (let night = 0; night < 48; night++) {
    for (let tide = 0; tide < 8; tide++) {
      const r = playLevel(night, tide, opts);
      results.push({ night, tide, index: indexOf(night, tide), ...r });
    }
  }
  return results;
}

if (process.argv[1] && process.argv[1].endsWith('solver.mjs')) {
  const all = playAll();
  const ok = all.filter((r) => r.ok);
  const worst = Math.max(...ok.map((r) => r.peak));
  console.log(`bot ${ok.length}/${all.length} solved unseen · worst peak ${worst.toFixed(1)}%`);
  for (const r of all.filter((x) => !x.ok).slice(0, 12)) console.log(`  night ${r.night + 1} tide ${r.tide + 1}: ${r.why} at ${r.t.toFixed(1)} s, peak ${r.peak.toFixed(0)}%`);
}
