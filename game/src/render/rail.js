// The right rail, three stacked cards: NEXT MOVE (every option priced, WAIT
// included), LIGHT FORECAST (the same clock as the in-scene pill and ghost,
// with big seconds), and THE WARDEN WATCH (four rows mirroring the guard pills,
// plus the priced tricks).
import { RAIL } from '../config.js';
import { PAL } from './palette.js';
import { money } from '../util.js';

// Break one line at the card's width, on spaces.
function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function card(ctx, y, h, title) {
  ctx.fillStyle = PAL.paper;
  ctx.beginPath();
  ctx.roundRect(RAIL.x, y, RAIL.w, h, 6);
  ctx.fill();
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paperInk;
  ctx.fillText(title, RAIL.x + 12, y + 20);
  return y + 30;
}

export function drawRail(ctx, s) {
  // NEXT MOVE
  let y = card(ctx, RAIL.y, 190, 'NEXT MOVE — every one priced');
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a4f56';
  ctx.fillText(s.moveSituation, RAIL.x + 12, y + 2);
  let row = y + 22;
  for (const [i, opt] of s.moves.entries()) {
    ctx.font = '800 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.paperInk;
    ctx.fillText(`${i + 1} ${opt.label}`, RAIL.x + 12, row);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = opt.cost < 0 ? '#8a3a1a' : '#3f5a48';
    row += 16;
    for (const line of wrap(ctx, opt.detail, RAIL.w - 36)) {
      ctx.fillText(line, RAIL.x + 22, row);
      row += 14;
    }
    row += 4;
  }

  // FORECAST (dark card, big seconds)
  const fy = RAIL.y + 198;
  ctx.fillStyle = '#101820';
  ctx.beginPath();
  ctx.roundRect(RAIL.x, fy, RAIL.w, 142, 6);
  ctx.fill();
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText('LIGHT FORECAST — plannable', RAIL.x + 12, fy + 20);
  let fr = fy + 40;
  for (const row2 of s.forecast) {
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(row2.label, RAIL.x + 12, fr);
    ctx.font = '800 17px "Trebuchet MS", sans-serif';
    ctx.fillStyle = row2.hot ? PAL.warn : PAL.paper;
    ctx.textAlign = 'right';
    ctx.fillText(row2.value, RAIL.x + RAIL.w - 12, fr);
    ctx.textAlign = 'left';
    fr += 25;
  }

  // WATCH
  const wy = fy + 150;
  y = card(ctx, wy, 136, 'THE WARDEN WATCH');
  let wr = y + 8;
  for (const g of s.guards) {
    ctx.fillStyle = g.color;
    ctx.beginPath();
    ctx.arc(RAIL.x + 17, wr - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.paperInk;
    ctx.fillText(g.name, RAIL.x + 28, wr);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#4a4f56';
    ctx.textAlign = 'right';
    ctx.fillText(g.state, RAIL.x + RAIL.w - 12, wr);
    ctx.textAlign = 'left';
    wr += 19;
  }
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#4a4f56';
  ctx.fillText(s.tricksLine, RAIL.x + 12, wr + 8);
}
