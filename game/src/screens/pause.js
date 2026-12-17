// Pause overlay: dims the frame, shows the keys, and says what resumes.
import { PAL } from '../render/palette.js';

export function drawPause(ctx, s) {
  ctx.fillStyle = 'rgba(8,11,14,0.72)';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(300, 180, 424, 280, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.panelEdge;
  ctx.stroke();
  ctx.font = '800 34px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText('PAUSED', 320, 236);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('the harbour keeps its time while you think', 320, 262);
  const rows = [
    ['WASD', 'move'],
    ['Shift', 'dash'],
    ['E hold', 'steal / lift'],
    ['Q F R', 'coin · shove · snuff'],
    ['H', 'almanac'],
    ['Esc', 'resume'],
  ];
  rows.forEach(([k, v], i) => {
    ctx.font = '800 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.gold;
    ctx.fillText(k, 320, 306 + i * 26);
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.ink;
    ctx.fillText(v, 410, 306 + i * 26);
  });
}
