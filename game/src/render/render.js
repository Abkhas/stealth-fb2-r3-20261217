// One frame, in layer order: floor and water, the beam wedge, cover, ghosts,
// guards and cones, objectives, player, then the HUD bands. The HUD reads only
// the snapshot the simulation hands it, so a screenshot is reproducible.
import { PF } from '../config.js';
import { drawFloor } from './floor.js';
import { drawBeam } from './beam.js';
import { drawCover } from './cover.js';
import { drawGhostBand } from './ghost-band.js';
import { drawGuards } from './guards.js';
import { drawPearl, drawExit } from './objects.js';
import { drawPlayer } from './player.js';
import { drawHeader, drawHeadline } from './hud.js';
import { drawRail } from './rail.js';
import { drawGuardPills, drawPlayerPill, drawCountdownPill, drawAudioPill, drawNearMiss } from './labels.js';
import { drawCounts, drawControls, drawRoute } from './footer.js';

export function renderFrame(ctx, s) {
  ctx.fillStyle = '#0c1116';
  ctx.fillRect(0, 0, 1024, 640);

  // Playfield frame.
  ctx.fillStyle = '#080b0e';
  ctx.fillRect(PF.x, PF.y, PF.cols * PF.tile, PF.rows * PF.tile);
  ctx.save();
  ctx.beginPath();
  ctx.rect(PF.x, PF.y, PF.cols * PF.tile, PF.rows * PF.tile);
  ctx.clip();
  drawFloor(ctx, s.level, s.t);
  drawBeam(ctx, s.level, s.t, s.beamDim);
  drawCover(ctx, s.level);
  if (s.ghost) drawGhostBand(ctx, s.ghost, s.ghostSeconds);
  drawGuards(ctx, s.level);
  drawPearl(ctx, s.level, s.pearlValue, s.t, s.pearlTaken);
  drawExit(ctx, s.level, s.exitLocked, s.t);
  drawPlayer(ctx, s.player, s.hidden);
  ctx.restore();

  // Playfield HUD overlays.
  drawHeadline(ctx, 14, 58, s.headline, s.headlineTone);
  drawCountdownPill(ctx, s.pill.x, s.pill.y, s.pill.text, s.pill.tone);
  // The ghost band is drawn before objects; lift its label above the headline.
  drawAudioPill(ctx, 12, 462, s.audioCue);
  drawGuardPills(ctx, s.guards);
  drawPlayerPill(ctx, s.player, s.playerPill, s.hidden ? 'good' : 'bad');

  drawHeader(ctx, s);
  drawRail(ctx, s);
  drawNearMiss(ctx, s.nearMiss);
  drawCounts(ctx, s.counts);
  drawControls(ctx);
  drawRoute(ctx, s.level, s.levelIndex, s.takeLabel);
}
