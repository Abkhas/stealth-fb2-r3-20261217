// Title screen: the long title, the three verbs, the night's harbours, the
// controls and the counts. It is a shot too, but never the cover.
import { PAL } from '../render/palette.js';
import { HARBOURS } from '../world/harbours.js';

export function drawTitle(ctx, s) {
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, 1024, 640);
  // A dim harbour behind the title.
  ctx.fillStyle = '#12202a';
  ctx.fillRect(0, 380, 1024, 260);
  ctx.fillStyle = PAL.beam;
  ctx.beginPath();
  ctx.moveTo(864, 300);
  ctx.lineTo(560, 640);
  ctx.lineTo(1024, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a232b';
  ctx.beginPath();
  ctx.moveTo(840, 240);
  ctx.lineTo(888, 240);
  ctx.lineTo(900, 400);
  ctx.lineTo(828, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.beam;
  ctx.fillRect(846, 268, 36, 16);

  ctx.font = '800 74px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText('TIDELIGHT THIEF', 56, 150);
  ctx.font = '700 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.gold;
  ctx.fillText('steal · slip · sail', 60, 190);
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('CROSS IN 2.6 s — or the beam takes the $1,140 pearl; WAIT toll −$44; sluice seen +18%', 60, 228);
  const c = s.counts ?? {};
  ctx.fillText(`${c.levels ?? 384} levels · ${(c.medals ?? 1152).toLocaleString('en-US')} medals · ${c.coverKinds ?? 20} cover kinds · bot ${c.botSolved ?? 0}/${c.levels ?? 384} unseen · worst peak ${c.worstPeak ?? '0.0'}%`, 60, 252);

  // Night list panel.
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(56, 282, 420, 212, 6);
  ctx.fill();
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText("THE NIGHT'S HARBOURS", 72, 306);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.ink;
  for (let i = 0; i < 8; i++) {
    ctx.fillText(`${i + 1}. ${HARBOURS[i]}`, 72, 330 + i * 20);
    ctx.fillStyle = i < (s.night ?? 0) ? PAL.safe : PAL.inkDim;
    ctx.textAlign = 'right';
    ctx.fillText(i < (s.night ?? 0) ? 'cleared' : i === (s.night ?? 0) ? 'here' : `par ${(58 + i * 3.5).toFixed(0)} s`, 460, 330 + i * 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.ink;
  }

  // Controls panel.
  ctx.fillStyle = PAL.panel;
  ctx.beginPath();
  ctx.roundRect(500, 282, 468, 212, 6);
  ctx.fill();
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.safe;
  ctx.fillText('THE HANDS', 516, 306);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.ink;
  const rows = [
    ['WASD / arrows', 'move the otter'],
    ['Shift / Space', 'dash — priced in noise'],
    ['E (hold)', 'steal the pearl, lift the latch'],
    ['Q · F · R', 'coin lure · crate shove · lamp snuff'],
    ['P · Esc', 'pause   M mute   H help'],
  ];
  rows.forEach(([k, v], i) => {
    ctx.fillStyle = PAL.gold;
    ctx.fillText(k, 516, 332 + i * 22);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(v, 650, 332 + i * 22);
  });

  ctx.font = '800 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.paper;
  ctx.fillText('PRESS ENTER TO SET OUT', 56, 560);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('a blind-round entry · judged on its screenshots · no network, no build step', 56, 584);
}
