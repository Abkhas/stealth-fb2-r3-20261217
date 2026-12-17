// Grid helpers: the harbour is a small tile map (26 x 16 by default).
// Pure functions over a level object, no DOM, so the bot and the verify tool reuse them.
import { PF, T } from '../config.js';

export const idx = (level, tx, ty) => ty * level.cols + tx;
export const inBounds = (level, tx, ty) => tx >= 0 && ty >= 0 && tx < level.cols && ty < level.rows;

export function tileAt(level, tx, ty) {
  if (!inBounds(level, tx, ty)) return T.WALL;
  return level.grid[idx(level, tx, ty)];
}

export function setTile(level, tx, ty, kind) {
  if (!inBounds(level, tx, ty)) return;
  level.grid[idx(level, tx, ty)] = kind;
}

export const isWater = (kind) => kind === T.WATER;
export const isChannel = (kind) => kind === T.CHANNEL;

// The player may swim (slow, loud) in harbour water; guards never do.
export function playerWalkable(level, tx, ty) {
  const k = tileAt(level, tx, ty);
  return k === T.DOCK || k === T.WATER || k === T.CHANNEL;
}

export function guardWalkable(level, tx, ty) {
  return tileAt(level, tx, ty) === T.DOCK;
}

export const tileCenter = (tx, ty) => ({ x: PF.x + (tx + 0.5) * PF.tile, y: PF.y + (ty + 0.5) * PF.tile });
export const worldToTile = (x, y) => ({
  tx: Math.floor((x - PF.x) / PF.tile),
  ty: Math.floor((y - PF.y) / PF.tile),
});

export function tileAtWorld(level, x, y) {
  const { tx, ty } = worldToTile(x, y);
  return tileAt(level, tx, ty);
}

// Cells of a rectangle, clipped to the grid.
export function rectCells(level, x0, y0, x1, y1) {
  const cells = [];
  for (let ty = Math.max(0, y0); ty <= Math.min(level.rows - 1, y1); ty++) {
    for (let tx = Math.max(0, x0); tx <= Math.min(level.cols - 1, x1); tx++) {
      cells.push({ tx, ty });
    }
  }
  return cells;
}
