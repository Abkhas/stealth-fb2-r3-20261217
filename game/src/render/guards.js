// Guards and their vision cones. Cones are solid saturated red polygons with a
// clear apex and edge; a cone never merges with its neighbour (each is drawn
// with its own floor gap). A guard that has spotted you turns a hotter red.
import { PAL } from './palette.js';
import { conePolygon } from '../systems/vision-cones.js';

export function drawGuards(ctx, level) {
  for (const g of level.guards) {
    const pts = conePolygon(g, level);
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    for (const p of pts) ctx.lineTo(p.x, p.y);
    ctx.closePath();
    ctx.fillStyle = g.spotted ? 'rgba(255,80,40,0.62)' : 'rgba(232,64,47,0.58)';
    ctx.fill();
    ctx.strokeStyle = g.spotted ? '#ffb08a' : PAL.hazardEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const g of level.guards) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(g.x + 3, g.y + 7, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = g.state === 'hunt' ? PAL.guardAlt : PAL.guard;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1014';
    ctx.beginPath();
    ctx.arc(g.x + Math.cos(g.facing) * 4, g.y + Math.sin(g.facing) * 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    // The lantern the guard carries: a small warm dot at the cone's apex.
    ctx.fillStyle = PAL.beam;
    ctx.beginPath();
    ctx.arc(g.x + Math.cos(g.facing) * 10, g.y + Math.sin(g.facing) * 10, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}
