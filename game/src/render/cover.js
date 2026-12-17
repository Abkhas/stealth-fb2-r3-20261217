// Cover props: big, hierarchised shapes (no confetti). Each is one block with a
// lit edge and a dark shadow; the three most common kinds carry an in-world tag.
import { PF } from '../config.js';
import { COVER_BY_ID } from '../world/cover-kinds.js';

const TAGGED = new Set(['crate', 'marketstall', 'netstack', 'lanterntree']);

export function drawCover(ctx, level) {
  const counts = {};
  for (const p of level.props) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
  const taggedShown = new Set();
  for (const p of level.props) {
    const k = COVER_BY_ID[p.kind];
    const x = PF.x + p.tx * PF.tile;
    const y = PF.y + p.ty * PF.tile;
    const s = PF.tile;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 3, y + 5, s - 2, s - 2);
    ctx.fillStyle = k.color;
    ctx.fillRect(x + 1, y + 1, s - 4, s - 4);
    ctx.fillStyle = k.edge;
    ctx.fillRect(x + 1, y + 1, s - 4, 3);
    ctx.fillRect(x + 1, y + 1, 3, s - 4);
    if (k.id === 'lanterntree') {
      ctx.fillStyle = '#ffcf6e';
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (k.id === 'crate') {
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 6);
      ctx.lineTo(x + s - 8, y + s - 8);
      ctx.moveTo(x + s - 8, y + 6);
      ctx.lineTo(x + 6, y + s - 8);
      ctx.stroke();
    }
    if (TAGGED.has(k.id) && !taggedShown.has(k.id) && counts[k.id] >= 2) {
      taggedShown.add(k.id);
      ctx.font = '600 9px "Trebuchet MS", sans-serif';
      ctx.fillStyle = 'rgba(12,17,22,0.85)';
      const w = ctx.measureText(k.name).width + 8;
      ctx.fillRect(x + s / 2 - w / 2, y - 11, w, 11);
      ctx.fillStyle = '#d8d2c2';
      ctx.textAlign = 'center';
      ctx.fillText(k.name, x + s / 2, y - 3);
      ctx.textAlign = 'left';
    }
  }
}
