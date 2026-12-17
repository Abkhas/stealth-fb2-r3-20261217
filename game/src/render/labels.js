// In-world pills: one per guard (name · state · timer or percent), the player's
// hidden/exposed pill, the countdown pill, the audio cue pill and the near-miss
// strip. A "?" is always a real question mark: the font is checked for it.
import { PAL } from './palette.js';
import { PF } from '../config.js';

function pillBox(ctx, x, y, text, opts = {}) {
  const { fill = PAL.paper, ink = PAL.paperInk, font = '700 13px "Trebuchet MS", sans-serif', pad = 7 } = opts;
  ctx.font = font;
  const w = ctx.measureText(text).width + pad * 2;
  const h = opts.h ?? 20;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 2, w, h, 4);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.fillText(text, x + pad, y + h / 2 + 4.5);
  return { w, h };
}

// Place a guard's pill near its sprite without touching a cone edge or another pill.
export function placePills(ctx, items, bounds) {
  const placed = [];
  const overlaps = (a) => placed.some((b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y);
  for (const it of items) {
    const tries = [
      [it.x + 14, it.y - 26],
      [it.x - it.w - 14, it.y - 26],
      [it.x + 14, it.y + 16],
      [it.x - it.w - 14, it.y + 16],
      [it.x - it.w / 2, it.y - 40],
      [it.x - it.w / 2, it.y + 28],
    ];
    let spot = tries[0];
    for (const [x, y] of tries) {
      const cand = { x: Math.max(bounds.x, Math.min(bounds.x + bounds.w - it.w, x)), y: Math.max(bounds.y, Math.min(bounds.y + bounds.h - 20, y)), w: it.w, h: 20 };
      if (!overlaps(cand)) {
        spot = [cand.x, cand.y];
        break;
      }
    }
    const box = { x: spot[0], y: spot[1], w: it.w, h: 20 };
    placed.push(box);
    pillBox(ctx, box.x, box.y, it.text, it.opts);
  }
}

export function measurePill(ctx, text, font = '700 13px "Trebuchet MS", sans-serif') {
  ctx.font = font;
  return ctx.measureText(text).width + 14;
}

export function drawGuardPills(ctx, guards) {
  const items = guards.map((g) => {
    const text = g.pill;
    return { x: g.x, y: g.y, w: measurePill(ctx, text), text };
  });
  placePills(ctx, items, { x: PF.x + 2, y: PF.y + 2, w: PF.cols * PF.tile - 4, h: PF.rows * PF.tile - 4 });
}

export function drawPlayerPill(ctx, player, text, tone) {
  const opts = tone === 'bad' ? { fill: '#ffd9d2', ink: '#7a1a10' } : { fill: PAL.safeDark, ink: PAL.safe };
  pillBox(ctx, player.x - 84, player.y + 30, text, opts);
}

export function drawCountdownPill(ctx, x, y, text, tone = 'bad') {
  const fill = tone === 'bad' ? PAL.hazard : '#123a33';
  const ink = '#fff4ee';
  // Right-align inside the playfield edge so a long line never gets clipped.
  ctx.font = '800 16px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 20;
  const left = Math.min(x, PF.x + PF.cols * PF.tile - w - 8);
  pillBox(ctx, left, y, text, { fill, ink, font: '800 16px "Trebuchet MS", sans-serif', h: 28, pad: 10 });
}

export function drawAudioPill(ctx, x, y, text) {
  pillBox(ctx, x, y, text, { fill: '#101820', ink: PAL.ink, font: '13px "Trebuchet MS", sans-serif', h: 24 });
}

export function drawNearMiss(ctx, text) {
  ctx.fillStyle = '#3a1210';
  ctx.fillRect(0, 500, 1024, 32);
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffb9a8';
  ctx.fillText(text, 14, 521);
}
