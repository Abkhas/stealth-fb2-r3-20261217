// The ghost of the next safe position: a dashed outline with a seconds label.
// Hard rule: it is drawn on a lane chosen to touch no cone, no guard, no pearl,
// no exit. The layout module picks that lane; this module only paints it.
import { PAL } from './palette.js';

export function drawGhostBand(ctx, band, seconds) {
  if (!band) return;
  const { x, y, w, h } = band;
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = PAL.ghost;
  ctx.lineWidth = 2.5;
  ctx.fillStyle = 'rgba(191,233,255,0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
  const label = `NEXT SAFE GATE → in ${seconds.toFixed(1)} s`;
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(label).width + 10;
  ctx.fillStyle = 'rgba(12,25,33,0.92)';
  ctx.fillRect(x, y - 15, tw, 14);
  ctx.fillStyle = PAL.ghost;
  ctx.fillText(label, x + 5, y - 4);
}
