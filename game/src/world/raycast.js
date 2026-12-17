// Grid raycast used for guard vision and for the beam's occlusion.
// Walks the tile line (DDA) and stops at the first wall or blocking prop.
import { PF, T } from '../config.js';
import { COVER_BY_ID } from './cover-kinds.js';
import { inBounds, idx } from './tiles.js';

export function blocksSight(level, tx, ty) {
  if (!inBounds(level, tx, ty)) return true;
  const k = level.grid[idx(level, tx, ty)];
  if (k === T.WALL) return true;
  for (const p of level.props) {
    if (p.tx === tx && p.ty === ty && COVER_BY_ID[p.kind].blocks) return true;
  }
  return false;
}

// True when nothing blocks between (x0,y0) and (x1,y1). `ignore` lists tiles to pass.
export function lineOfSight(level, x0, y0, x1, y1) {
  let tx = Math.floor((x0 - PF.x) / PF.tile);
  let ty = Math.floor((y0 - PF.y) / PF.tile);
  const ex = Math.floor((x1 - PF.x) / PF.tile);
  const ey = Math.floor((y1 - PF.y) / PF.tile);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const stepX = dx > 0 ? 1 : -1;
  const stepY = dy > 0 ? 1 : -1;
  const tDeltaX = dx === 0 ? Infinity : Math.abs(PF.tile / dx);
  const tDeltaY = dy === 0 ? Infinity : Math.abs(PF.tile / dy);
  let tMaxX = dx === 0 ? Infinity : ((dx > 0 ? (tx + 1) * PF.tile + PF.x - x0 : x0 - (tx * PF.tile + PF.x)) / Math.abs(dx));
  let tMaxY = dy === 0 ? Infinity : ((dy > 0 ? (ty + 1) * PF.tile + PF.y - y0 : y0 - (ty * PF.tile + PF.y)) / Math.abs(dy));
  for (let i = 0; i < 80; i++) {
    if (tx === ex && ty === ey) return true;
    if (tMaxX < tMaxY) {
      if (tMaxX > 1) return true;
      tx += stepX;
      tMaxX += tDeltaX;
    } else {
      if (tMaxY > 1) return true;
      ty += stepY;
      tMaxY += tDeltaY;
    }
    if (blocksSight(level, tx, ty)) return false;
  }
  return true;
}

// The beam is a rotating wedge from the lighthouse; a sight line is lit when it
// crosses the wedge and reaches the lamp unobstructed.
export function inBeam(level, x, y, angle) {
  const lx = level.lighthouse.x;
  const ly = level.lighthouse.y;
  const a = Math.atan2(y - ly, x - lx);
  let d = a - angle;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) > 0.3) return false;
  return lineOfSight(level, lx, ly, x, y);
}
