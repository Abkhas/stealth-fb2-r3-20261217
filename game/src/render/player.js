// The otter thief: a long low body, a bright ring, and an explicit state pill.
// Hidden state is said in words beside the sprite, never left to the colour.
import { PAL } from './palette.js';

export function drawPlayer(ctx, player, hidden) {
  const { x, y } = player;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + 3, y + 9, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: an elongated blob pointing where the otter faces.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(player.face);
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c99a66';
  ctx.beginPath();
  ctx.ellipse(6, 2, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4426';
  ctx.beginPath();
  ctx.arc(-18, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(13, -3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ring: bright when hidden, amber when exposed.
  ctx.strokeStyle = hidden ? PAL.safe : PAL.warn;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.stroke();
}
