// The header band: title, level line, one objective chip, the WARY meter with
// the percent inside the bar, and the run timer against par. Nothing touches
// the band's edge; nothing is under 13 px.
import { HEADER } from '../config.js';
import { PAL } from './palette.js';
import { levelName } from '../world/harbours.js';
import { money, clock } from '../util.js';

function pill(ctx, x, y, w, h, fill, text, color, font = '700 14px "Trebuchet MS", sans-serif') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h / 2 + 5);
  ctx.textAlign = 'left';
}

export function drawHeader(ctx, s) {
  ctx.fillStyle = '#0a0e12';
  ctx.fillRect(0, 0, 1024, HEADER.h);
  ctx.fillStyle = '#1d2630';
  ctx.fillRect(0, HEADER.h - 1, 1024, 1);

  ctx.font = '800 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText('TIDELIGHT THIEF', 14, 27);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText(`Night ${s.night + 1} of 48 · ${levelName(s.night, s.tide)} · ${s.tideWord}`, 14, 40);

  pill(ctx, 342, 8, 318, 28, PAL.paper, `1 Steal the ${money(s.pearlValue)} pearl · 2 Out the gate unseen`, PAL.paperInk, '700 13px "Trebuchet MS", sans-serif');

  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = s.wary > 70 ? PAL.hazardEdge : PAL.ink;
  ctx.fillText('WARY', 686, 17);
  const bx = 686;
  const by = 22;
  const bw = 170;
  const bh = 16;
  ctx.fillStyle = '#222b33';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 8);
  ctx.fill();
  const frac = Math.min(1, s.wary / 100);
  if (frac > 0) {
    ctx.fillStyle = s.wary > 70 ? PAL.hazard : s.wary > 40 ? PAL.warn : PAL.safe;
    ctx.beginPath();
    ctx.roundRect(bx, by, Math.max(bh, bw * frac), bh, 8);
    ctx.fill();
  }
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#0c1116';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(s.wary)}%`, bx + bw / 2, by + 12.5);
  ctx.textAlign = 'left';

  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.ink;
  ctx.fillText(`${clock(s.time)} / par ${clock(s.par)}`, 868, 18);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.gold;
  ctx.fillText(`${s.alarmLabel} · take ${money(s.take)}`, 868, 36);
}

// One-line headline: a decision, its seconds, and what it costs.
export function drawHeadline(ctx, x, y, text, tone = 'paper') {
  ctx.font = '800 20px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = tone === 'bad' ? '#ffd9d2' : PAL.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 34, 5);
  ctx.fill();
  ctx.fillStyle = tone === 'bad' ? '#7a1a10' : PAL.paperInk;
  ctx.fillText(text, x + 14, y + 23);
  return w;
}
