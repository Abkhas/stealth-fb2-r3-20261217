// Objectives: the harbour pearl and the exit gate. Both are sized like
// objectives, not dots: the pearl glows with its dollar tag on the object
// itself, the exit is a big green badge you can read at 384 px.
import { PAL } from './palette.js';
import { money } from '../util.js';

export function drawPearl(ctx, level, value, t, taken) {
  const { x, y } = level.pearl;
  const pulse = 1 + Math.sin(t * 3) * 0.08;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 46 * pulse);
  glow.addColorStop(0, 'rgba(255,215,110,0.5)');
  glow.addColorStop(1, 'rgba(255,215,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 46 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.pearl;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.pearlGlow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  if (!taken) {
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#1c2026';
    const label = money(value);
    const w = ctx.measureText(label).width + 10;
    ctx.fillStyle = PAL.pearlGlow;
    ctx.fillRect(x - w / 2, y + 22, w, 17);
    ctx.fillStyle = '#1c2026';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 34.5);
    ctx.textAlign = 'left';
  }
}

export function drawExit(ctx, level, locked, t) {
  const { x, y } = level.exit;
  const w = 96;
  const h = 48;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x - w / 2 + 3, y - h / 2 + 4, w, h);
  ctx.fillStyle = locked ? '#3a3f2a' : PAL.exit;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = locked ? '#6d6a4a' : '#b8ffd0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.font = '800 19px "Trebuchet MS", sans-serif';
  ctx.fillStyle = locked ? '#a8a88a' : PAL.exitDark;
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', x - 6, y + 6);
  ctx.fillText('→', x + 32, y + 6);
  ctx.textAlign = 'left';
}
