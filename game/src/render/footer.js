// Bottom strips: the count strip (every number reproduced by the verify tool),
// the controls line with the one-line rule, and the route strip (a small
// harbour map with the current position).
import { PAL } from './palette.js';

export function drawCounts(ctx, counts) {
  ctx.fillStyle = '#0a0e12';
  ctx.fillRect(0, 532, 1024, 36);
  ctx.font = '800 17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText(
    `${counts.nights} NIGHTS × ${counts.tides} TIDES = ${counts.levels} LEVELS · ${counts.medals} MEDALS · ${counts.coverKinds} COVER KINDS · BOT ${counts.botSolved}/${counts.levels} UNSEEN · WORST PEAK ${counts.worstPeak}%`,
    12,
    556,
  );
}

export function drawControls(ctx) {
  ctx.fillStyle = '#10161c';
  ctx.fillRect(0, 568, 1024, 32);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.ink;
  ctx.fillText('WASD move · Shift dash (priced) · E steal/lift · Q coin · F shove · R snuff · P pause · M mute', 12, 589);
  ctx.fillStyle = PAL.safe;
  ctx.textAlign = 'right';
  ctx.fillText('cover = hidden · red cone = seen · dashed = next safe gate', 1012, 589);
  ctx.textAlign = 'left';
}

export function drawRoute(ctx, level, index, takeLabel = '') {
  ctx.fillStyle = '#0c1116';
  ctx.fillRect(0, 600, 1024, 40);
  ctx.font = '700 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('HARBOUR ROUTE', 12, 624);
  const x0 = 130;
  for (let i = 0; i < 48; i++) {
    const x = x0 + (i % 24) * 18;
    const y = i < 24 ? 614 : 626;
    const here = Math.floor(index / 8) === i;
    ctx.fillStyle = here ? PAL.gold : i * 8 <= index ? PAL.safeDark : '#232c33';
    ctx.beginPath();
    ctx.arc(x, y, here ? 5 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.ink;
  ctx.fillText(`Night ${level.night + 1} · tide ${level.tide + 1}/8`, 620, 624);
  ctx.fillStyle = PAL.gold;
  ctx.fillText(`take ${takeLabel || '$0'}`, 800, 624);
}
