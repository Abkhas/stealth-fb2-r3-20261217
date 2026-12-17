// The otter thief: move, dash (priced), wait (priced), steal, and carry the take.
// Keeps its own small state; the level owns where it can stand.
import { PLAYER } from '../config.js';
import { clamp, dist } from '../util.js';
import { PF, T } from '../config.js';
import { tileAtWorld, playerWalkable, worldToTile } from '../world/tiles.js';
import { COVER_BY_ID } from '../world/cover-kinds.js';

export function makePlayer(start) {
  return {
    x: start.x,
    y: start.y,
    r: PLAYER.radius,
    face: 0,
    dashLeft: 0,
    dashCool: 0,
    moving: false,
    cover: null,
    inWater: false,
    carrying: false,
    stealT: 0,
    take: 0,
    toll: 0,
    noise: 0,
    steps: 0,
  };
}

export function propAt(level, tx, ty) {
  for (const p of level.props) if (p.tx === tx && p.ty === ty) return COVER_BY_ID[p.kind];
  return null;
}

export function updatePlayer(player, level, input, dt) {
  player.dashCool = Math.max(0, player.dashCool - dt);
  if (input.dash && player.dashCool <= 0) {
    player.dashLeft = PLAYER.dashTime;
    player.dashCool = PLAYER.dashCooldown;
    player.noise += 3;
  }
  const dashing = player.dashLeft > 0;
  if (dashing) player.dashLeft -= dt;

  const speed = dashing ? PLAYER.dash : player.inWater ? PLAYER.swim : PLAYER.walk;
  let vx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let vy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const m = Math.hypot(vx, vy);
  player.moving = m > 0;
  if (m > 0) {
    vx /= m;
    vy /= m;
    player.face = Math.atan2(vy, vx);
    const nx = player.x + vx * speed * dt;
    const ny = player.y + vy * speed * dt;
    const { tx, ty } = worldToTile(nx, ny);
    if (playerWalkable(level, tx, ty)) {
      player.x = nx;
      player.y = ny;
    } else if (playerWalkable(level, tx, worldToTile(player.x, player.y).ty)) {
      player.x = nx;
    } else if (playerWalkable(level, worldToTile(player.x, player.y).tx, ty)) {
      player.y = ny;
    }
    player.steps += dt;
    if (player.steps > 0.34) {
      player.steps = 0;
      player.noise += dashing ? 2 : player.inWater ? 1.4 : 0.5;
    }
  }

  const { tx, ty } = worldToTile(player.x, player.y);
  const k = tileAtWorld(level, player.x, player.y);
  player.inWater = k === T.WATER || k === T.CHANNEL;
  const prop = propAt(level, tx, ty);
  player.cover = prop && prop.cover ? prop.id : null;
  if (prop && prop.noisy && player.moving) player.noise += dt * 1.2;
  return player;
}

export function canSteal(player, level) {
  return !player.carrying && dist(player, level.pearl) < 34;
}

export function canExit(player, level) {
  return player.carrying && dist(player, level.exit) < 30;
}

export function tileKindAt(level, player) {
  const { tx, ty } = worldToTile(player.x, player.y);
  return tileAtWorld(level, player.x, player.y);
}

export const clampField = clamp;
export const PLAYFIELD = PF;
