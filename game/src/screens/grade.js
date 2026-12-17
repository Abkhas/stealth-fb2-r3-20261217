// The grade card after a night: one giant letter, the three medals with their
// conditions and what you did, the numbers, and the next-night line.
import { PAL } from '../render/palette.js';
import { medalRows } from '../systems/scoring.js';
import { money, clock } from '../util.js';

export function drawGrade(ctx, s) {
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, 1024, 640);
  const g = s.grade ?? 'A';
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(180, 80, 664, 470, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.panelEdge;
  ctx.stroke();

  ctx.font = '800 120px "Trebuchet MS", sans-serif';
  ctx.fillStyle = g === 'S' ? PAL.gold : g === 'A' ? PAL.safe : g === 'B' ? '#6d8aa0' : PAL.bad;
  ctx.fillText(g, 210, 230);
  ctx.font = '800 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText(s.headline ?? 'NIGHT CLEARED', 330, 150);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText(`Night ${(s.night ?? 0) + 1} of 48 · ${s.harbour ?? 'The Lantern Quay'} · tide ${(s.tide ?? 0) + 1}/8`, 330, 176);

  const rows = medalRows(g).map((r) => ({
    ...r,
    rule: r.name === 'unseen exit' ? 'leave with a cone never on you' : r.name === 'under par' ? 'finish before the par time' : 'peak WARY stays under 28%',
    did: r.got ? 'won this night' : 'not this night',
  }));
  rows.forEach((r, i) => {
    const y = 250 + i * 62;
    ctx.fillStyle = r.won ? PAL.gold : '#333c44';
    ctx.beginPath();
    ctx.arc(230, y, 13, 0, Math.PI * 2);
    ctx.fill();
    if (r.won) {
      ctx.fillStyle = '#3a2a08';
      ctx.font = '800 15px "Trebuchet MS", sans-serif';
      ctx.fillText('✓', 224, y + 5);
    }
    ctx.font = '800 17px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.paper;
    ctx.fillText(r.name, 256, y + 1);
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PAL.inkDim;
    ctx.fillText(r.rule, 256, y + 20);
    ctx.fillStyle = r.won ? PAL.safe : PAL.inkDim;
    ctx.textAlign = 'right';
    ctx.fillText(r.did, 812, y + 1);
    ctx.textAlign = 'left';
  });

  ctx.font = '800 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText(`wary peak ${Math.round(s.peakWary ?? 0)}% · ${clock(s.time ?? 0)} / par ${clock(s.par ?? 60)} · take ${money(s.take ?? 0)}`, 210, 460);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText(s.nextLine ?? 'Next: The night bell rings in 9 s. Press ENTER.', 210, 500);
}
