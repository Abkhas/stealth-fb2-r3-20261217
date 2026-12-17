// Floor and water: quiet, desaturated texture. Docks are planked, water is a
// flat cold slab with a thin bright edge, the channel is deeper and drawn with
// its gate state (flooded = full water, drained = mud bank).
import { PF, T } from '../config.js';
import { PAL } from './palette.js';
import { tileAt } from '../world/tiles.js';
import { gateLevel } from '../world/tide-gates.js';

export function drawFloor(ctx, level, t) {
  for (let ty = 0; ty < level.rows; ty++) {
    for (let tx = 0; tx < level.cols; tx++) {
      const k = tileAt(level, tx, ty);
      const x = PF.x + tx * PF.tile;
      const y = PF.y + ty * PF.tile;
      const s = PF.tile;
      if (k === T.WALL) {
        ctx.fillStyle = PAL.wall;
        ctx.fillRect(x, y, s, s);
      } else if (k === T.WATER) {
        ctx.fillStyle = PAL.water;
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = PAL.waterEdge;
        const shift = Math.sin(t * 0.8 + tx * 0.7 + ty) * 3;
        ctx.fillRect(x + 4, y + 12 + shift, s - 8, 1.5);
        ctx.fillRect(x + 7, y + 20 - shift, s - 14, 1.5);
      } else if (k === T.CHANNEL) {
        const lvl = gateLevel(t, level.gate.phase);
        ctx.fillStyle = PAL.channel;
        ctx.fillRect(x, y, s, s);
        if (lvl < 0.55) {
          ctx.fillStyle = '#4a4433';
          ctx.fillRect(x + 2, y + s * (0.35 + lvl * 0.5), s - 4, s * 0.4);
        } else {
          ctx.fillStyle = '#245264';
          ctx.fillRect(x + 2, y + 6, s - 4, s - 10);
        }
      } else {
        // Dock planks: horizontal boards with a thin seam, alternate tone.
        ctx.fillStyle = (ty % 2 === 0 ? PAL.floor : PAL.floorAlt);
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, y + s - 2, s, 1);
        ctx.fillRect(x + (tx % 3) * 9, y, 1, s);
      }
    }
  }
}
