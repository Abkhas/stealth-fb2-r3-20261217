// The lighthouse beam, drawn as a lit wedge over the harbour, cut short where a
// wall stops it. The wedge is the same angle the simulation tests, so what you
// see is what exposes you.
import { PF } from '../config.js';
import { PAL } from './palette.js';
import { beamAngle } from '../world/lighthouse.js';
import { lineOfSight } from '../world/raycast.js';

export function drawBeam(ctx, level, t, dim = 0) {
  const lx = level.lighthouse.x;
  const ly = level.lighthouse.y;
  const angle = beamAngle(t, level.beam.phase);
  const half = 0.3;
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const a = angle - half + (i / 10) * half * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let reach = 460;
    for (let s = 34; s <= 460; s += 16) {
      if (!lineOfSight(level, lx, ly, lx + dx * s, ly + dy * s)) {
        reach = s;
        break;
      }
    }
    pts.push({ x: lx + dx * reach, y: ly + dy * reach });
  }
  const grad = ctx.createRadialGradient(lx, ly, 10, lx, ly, 420);
  grad.addColorStop(0, `rgba(255,225,160,${0.34 - dim})`);
  grad.addColorStop(1, 'rgba(255,225,160,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();
  // The tower itself.
  ctx.fillStyle = '#20262c';
  ctx.beginPath();
  ctx.arc(lx, ly, PF.tile * 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.beam;
  ctx.beginPath();
  ctx.arc(lx, ly, 7, 0, Math.PI * 2);
  ctx.fill();
}
