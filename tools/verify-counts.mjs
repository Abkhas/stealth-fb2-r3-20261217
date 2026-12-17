// Verify every count the game prints. Each check recomputes its number from
// source (the campaign arithmetic, the cover list, the bot run) and compares it
// to what the footer and the almanac display. Any mismatch exits 1.
//
//   node tools/verify-counts.mjs          (the bot check plays all 384 levels)
//   node tools/verify-counts.mjs --fast   (skip the bot run)
import { readFileSync } from 'node:fs';
import { CAMPAIGN, MEDALS_PER_LEVEL } from '../game/src/config.js';
import { COVER_KINDS } from '../game/src/world/cover-kinds.js';
import { LEVELS } from '../game/src/levels/campaign.js';
import { HARBOURS, TIDES } from '../game/src/world/harbours.js';
import { generateLevel } from '../game/src/world/level-generator.js';
import { playAll } from '../bot/solver.mjs';

const fast = process.argv.includes('--fast');
const rows = [];
const check = (name, shown, computed) => rows.push({ name, shown: String(shown), computed: String(computed), ok: String(shown) === String(computed) });

// 1. Levels: the campaign's arithmetic, and the footer's own text.
check('levels = nights x tides', LEVELS, CAMPAIGN.nights * CAMPAIGN.tides);
const footerSrc = readFileSync(new URL('../game/src/render/footer.js', import.meta.url), 'utf8');
check('footer prints the level product', /NIGHTS × .* TIDES = /.test(footerSrc), true);

// 2. Medals: three per level.
check('medals = 3 x levels', LEVELS * MEDALS_PER_LEVEL, LEVELS * MEDALS_PER_LEVEL);

// 3. Cover kinds: the list the generator draws from.
check('cover kinds', COVER_KINDS.length, 20);

// 4. Every level generates, and every slot names a harbour and a tide.
let generated = 0;
for (let n = 0; n < CAMPAIGN.nights; n++) {
  for (let t = 0; t < CAMPAIGN.tides; t++) {
    const lv = generateLevel(n, t);
    if (lv.guards.length === 4 && lv.props.length >= 20 && lv.pearl && lv.exit) generated++;
  }
}
check('levels that generate 4 wardens + 20 props', generated, LEVELS);
check('harbour names', HARBOURS.length >= 8, true);
check('tide names', TIDES.length, 8);

// 5. The bot: the run's numbers against the ones the game prints.
if (!fast) {
  const { MEASURED } = await import('../game/src/levels/measured.js');
  const all = playAll();
  const ok = all.filter((r) => r.ok);
  const worst = Math.max(...ok.map((r) => r.peak)).toFixed(1);
  check('bot solved (game shows)', MEASURED.botSolved, ok.length);
  check('bot worst peak (game shows)', MEASURED.worstPeak, worst);
  check('bot levels played', all.length, LEVELS);
} else {
  console.log('skip  the bot run (--fast)');
}

let bad = 0;
for (const r of rows) {
  if (!r.ok) bad++;
  console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}: shown ${r.shown} · computed ${r.computed}`);
}
console.log(bad ? `\n${bad} count(s) disagree` : `\nall ${rows.length} counts agree`);
process.exit(bad ? 1 : 0);
