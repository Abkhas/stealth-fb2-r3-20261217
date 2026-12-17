// The almanac: count tiles, the forecast schedule strip (next three beam
// passes), the warden portraits with their behaviour names, and the level grid.
// Every count here repeats the footer arithmetic exactly.
import { PAL } from '../render/palette.js';
import { HARBOURS } from '../world/harbours.js';
import { BEAM, GATE } from '../config.js';

const TILE = (ctx, x, y, w, h, big, small) => {
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = PAL.panelEdge;
  ctx.stroke();
  ctx.font = '800 28px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText(big, x + 14, y + 38);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText(small, x + 14, y + 56);
};

export function drawAlmanac(ctx, s) {
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, 1024, 640);
  ctx.font = '800 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText('ALMANAC', 28, 44);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('every count below is recomputed by tools/verify-counts.mjs', 28, 64);

  const c = s.counts;
  const tiles = [
    [String(c.levels), 'LEVELS (48 × 8)'],
    [String(c.nights), 'HARBOUR NIGHTS'],
    [String(c.tides), 'TIDE STAGES'],
    [String(c.coverKinds), 'COVER KINDS'],
    [String(c.medals), 'MEDALS (3 × level)'],
    ['4', 'WARDENS A NIGHT'],
  ];
  tiles.forEach(([big, small], i) => TILE(ctx, 28 + (i % 3) * 250, 84 + Math.floor(i / 3) * 80, 234, 68, big, small));

  // Forecast strip: the next three beam passes after now.
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(28, 254, 740, 84, 6);
  ctx.fill();
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText('LIGHT FORECAST SCHEDULE', 44, 278);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  const now = s.t ?? 0;
  for (let i = 0; i < 3; i++) {
    // Each row is the next pass of the same clock, plus a quarter of the earlier passes.
    const at = now + i * (BEAM.period / 3);
    const sweep = BEAM.period - (at % BEAM.period);
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(`beam ${i + 1}`, 44 + i * 240, 304);
    ctx.fillStyle = i === 0 ? PAL.warn : PAL.paper;
    ctx.font = '800 20px "Trebuchet MS", sans-serif';
    ctx.fillText(`in ${sweep.toFixed(1)} s`, 100 + i * 240, 305);
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(`gate ${(GATE.period - (at % GATE.period)).toFixed(1)} s`, 100 + i * 240, 324);
  }

  // Warden portraits.
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(784, 84, 212, 254, 6);
  ctx.fill();
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText('THE WARDENS', 800, 108);
  const folks = [
    ['Mara', 'dozes · wakes 0.8 s', '#c94a58'],
    ['Ivo', 'looks away · 1.4 s', '#b03a7a'],
    ['Petr', 'turns · ?82%', '#d97a3a'],
    ['Sana', 'on rounds · 2.2 s', '#7a4a52'],
  ];
  folks.forEach(([n, b, col], i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(806, 136 + i * 48, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1014';
    ctx.beginPath();
    ctx.arc(812, 134 + i * 48, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '800 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.paper;
    ctx.fillText(n, 830, 134 + i * 48);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(b, 830, 150 + i * 48);
  });

  // Level grid: 48 nights x 8 tides, filled by grade.
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText('HARBOUR GRID · 48 NIGHTS × 8 TIDES', 28, 372);
  const grades = s.save?.best ?? {};
  for (let n = 0; n < 8; n++) {
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(HARBOURS[n], 28, 396 + n * 24);
    for (let t = 0; t < 8; t++) {
      const idx = n * 8 + t;
      const g = grades[idx];
      ctx.fillStyle = g === 'S' ? PAL.gold : g === 'A' ? PAL.safe : g === 'B' ? '#6d8aa0' : g ? '#8a5a5a' : '#232c33';
      ctx.fillRect(220 + t * 34, 386 + n * 24, 26, 16);
      if (idx === (s.levelIndex ?? 0)) {
        ctx.strokeStyle = PAL.paper;
        ctx.strokeRect(220 + t * 34 - 2, 384 + n * 24, 30, 20);
      }
    }
  }
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('S gold · A safe · B paid · C caught · dark = unplayed', 28, 608);
  ctx.fillStyle = PAL.paper;
  ctx.fillText(`medals won ${s.save?.medalTotal ?? 0} / ${c.medals}`, 720, 608);
}
